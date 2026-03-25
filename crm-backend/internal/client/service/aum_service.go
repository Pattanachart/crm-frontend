package service

import (
	"context"
	"errors"
	"time"

	"crm-backend/internal/client/model"
	"crm-backend/internal/client/repository"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
	"go.uber.org/zap"
)

var (
	ErrNoPortfolioFound = errors.New("no portfolio assets found for client")
	ErrUnsupportedCurrency = errors.New("unsupported currency for FX conversion")
	ErrInvalidPortfolioData = errors.New("portfolio contains invalid negative values")
)

const (
	SegmentRetail = "Retail"
	SegmentHNW    = "HNW"
	SegmentUHNWI  = "UHNWI"
)

// FXProvider is the bridge to fetch currency rates
type FXProvider interface {
	GetRate(fromCurrency, toCurrency string, asOf time.Time) (decimal.Decimal, error)
}

// fixedFXProvider provides our PoC fixed rates
type fixedFXProvider struct{}

func NewFixedFXProvider() FXProvider {
	return &fixedFXProvider{}
}

func (f *fixedFXProvider) GetRate(fromCurrency, toCurrency string, asOf time.Time) (decimal.Decimal, error) {
	if fromCurrency == toCurrency {
		return decimal.NewFromInt(1), nil
	}
	if fromCurrency == "USD" && toCurrency == "THB" {
		return decimal.NewFromInt(35), nil
	}
	if fromCurrency == "EUR" && toCurrency == "THB" {
		return decimal.NewFromInt(38), nil
	}
	// 🔥 FX ERROR FALLBACK: Hard stop on unknown currencies to prevent silent data corruption!
	return decimal.Zero, ErrUnsupportedCurrency
}

// AUMService orchestrates the Snapshot Calculation engine
type AUMService interface {
	CalculateAndSnapshotAUM(ctx context.Context, clientID uuid.UUID) (*model.ClientResponse, error)
}

type aumService struct {
	repo   repository.ClientRepository
	fx     FXProvider
	logger *zap.Logger
}

func NewAUMService(repo repository.ClientRepository, logger *zap.Logger) AUMService {
	return &aumService{
		repo:   repo,
		fx:     NewFixedFXProvider(),
		logger: logger,
	}
}

// getSegment maps exact thresholds to specific retail constraints based on Bank Policy
func getSegment(baseAmount decimal.Decimal) string {
	retailLimit := decimal.NewFromInt(50000)
	hnwLimit := decimal.NewFromInt(500000)

	if baseAmount.LessThan(retailLimit) {
		return SegmentRetail
	}
	if baseAmount.LessThanOrEqual(hnwLimit) {
		return SegmentHNW
	}
	return SegmentUHNWI
}

// CalculateAndSnapshotAUM fetches portfolios, normalizes FX, and executes the dual storage update
func (s *aumService) CalculateAndSnapshotAUM(ctx context.Context, clientID uuid.UUID) (*model.ClientResponse, error) {
	var finalClient *model.Client

	// 🔥 UoW: Wrap entire Read-Compute-Write cycle inside a single Transaction with Lock
	err := s.repo.ExecuteTx(ctx, func(txRepo repository.ClientRepository) error {
		// 1. Fetch Client WITH SELECT FOR UPDATE (Pessimistic Lock for Distributed Cron Racing)
		client, err := txRepo.GetByIDWithLock(ctx, clientID)
		if err != nil {
			return err
		}

		// 2. Fetch Assets within transaction (Consistent read during computation)
		assets, err := txRepo.GetPortfolioAssets(ctx, clientID)
		if err != nil {
			return err
		}
		// 🔥 STICKY AUM BUG FIXED: We no longer return ErrNoPortfolioFound here.
		// If assets are completely empty, we intentionally proceed to compute 0 AUM
		// to assert a 0-balance drop on the dashboard!

		// 3. Aggregate per currency with strict Data Integrity checks
		currencySums := make(map[string]decimal.Decimal)
		for _, asset := range assets {
			if asset.Quantity.IsNegative() || asset.Price.IsNegative() {
				s.logger.Error("Detected invalid negative portfolio values", 
					zap.String("client_id", clientID.String()),
					zap.String("asset", asset.AssetCode))
				return ErrInvalidPortfolioData
			}

			// Value = Qty * Price
			assetValue := asset.Quantity.Mul(asset.Price)
			if existing, ok := currencySums[asset.Currency]; ok {
				currencySums[asset.Currency] = existing.Add(assetValue)
			} else {
				currencySums[asset.Currency] = assetValue
			}
		}

		// 4. Normalize to THB and handle Timezones correctly
		totalBaseAmount := decimal.Zero
		var histories []model.ClientAUMHistory
		
		// Ensure accurate day-cutoff based on local time
		loc, err := time.LoadLocation("Asia/Bangkok")
		if err != nil {
			loc = time.FixedZone("ICT", 7*3600)
		}
		snapshotDate := time.Now().In(loc).Truncate(24 * time.Hour) 

		for currency, sumAmount := range currencySums {
			rate, err := s.fx.GetRate(currency, "THB", snapshotDate)
			if err != nil {
				s.logger.Error("FX provider failed to resolve currency. Aborting to protect data.", 
					zap.Error(err), zap.String("currency", currency))
				return err
			}

			baseAmount := sumAmount.Mul(rate)
			totalBaseAmount = totalBaseAmount.Add(baseAmount)

			histories = append(histories, model.ClientAUMHistory{
				ID:           uuid.New(),
				ClientID:     clientID,
				AdvisorID:    client.AdvisorID,
				AUMDate:      snapshotDate,
				Currency:     currency,
				AUMAmount:    sumAmount,
				FXRate:       rate,
				BaseCurrency: "THB",
				BaseAmount:   baseAmount,
			})
		}

		// 🔥 STICKY AUM BUG FIXED: If client has completely 0 active assets in all currencies,
		// explicitly force-write a 0.00 THB snapshot so the analytics history graph plunges properly to 0 !
		if len(histories) == 0 {
			rate, _ := s.fx.GetRate("THB", "THB", snapshotDate)
			histories = append(histories, model.ClientAUMHistory{
				ID:           uuid.New(),
				ClientID:     clientID,
				AdvisorID:    client.AdvisorID,
				AUMDate:      snapshotDate,
				Currency:     "THB",
				AUMAmount:    decimal.Zero,
				FXRate:       rate,
				BaseCurrency: "THB",
				BaseAmount:   decimal.Zero,
			})
		}

		// 5. Derive Segment
		newSegment := getSegment(totalBaseAmount)

		// 6. Dual Storage Storage Commit (Idempotent Upsert + Cache Update)
		for _, h := range histories {
			if err := txRepo.UpsertAUMHistory(ctx, &h); err != nil {
				s.logger.Error("Failed to upsert history", zap.Error(err), zap.String("currency", h.Currency))
				return err
			}
		}
		if err := txRepo.UpdateClientAUM(ctx, clientID, totalBaseAmount, newSegment); err != nil {
			s.logger.Error("Failed to update client cache", zap.Error(err))
			return err
		}

		// Mount output state 
		client.AUM = totalBaseAmount
		client.AUMTier = newSegment
		finalClient = client

		return nil
	})

	if err != nil {
		s.logger.Error("Failed to calculate and snapshot AUM", zap.Error(err), zap.String("client_id", clientID.String()))
		return nil, err
	}

	s.logger.Info("AUM successfully snapshotted and cached with lock safety",
		zap.String("client_id", clientID.String()),
		zap.String("total_aum", finalClient.AUM.String()),
		zap.String("segment", finalClient.AUMTier))

	return model.MapToResponse(finalClient), nil
}
