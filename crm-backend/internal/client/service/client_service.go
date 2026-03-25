package service

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"crm-backend/internal/client/model"
	"crm-backend/internal/client/repository"
	appdb "crm-backend/internal/common/db"

	"github.com/google/uuid"
	"github.com/microcosm-cc/bluemonday"
	"github.com/shopspring/decimal"
	"go.uber.org/zap"
	"golang.org/x/text/unicode/norm"
)

var (
	ErrInvalidAUM    = errors.New("aum cannot be negative")
	ErrMissingFields = errors.New("required fields are missing")
	ErrClientNotFound = errors.New("client not found or forbidden")
)

// ClientService defines the interface for our Business Brain
type ClientService interface {
	CreateClient(ctx context.Context, req *model.CreateClientRequest, advisorID uuid.UUID) (*model.ClientResponse, error)
	ListClients(ctx context.Context, advisorID uuid.UUID, userRole string, page, limit int) ([]model.ClientResponse, int64, error)
	GetClientByID(ctx context.Context, clientID, requestingUserID uuid.UUID, userRole string) (*model.ClientResponse, error)
	UpdateClient(ctx context.Context, clientID uuid.UUID, req *model.UpdateClientRequest, requestingUserID uuid.UUID, userRole string) (*model.ClientResponse, error)
}

type clientService struct {
	repo   repository.ClientRepository
	logger *zap.Logger
}

// NewClientService constructs the Service Layer injecting the Repository Dependency and Logger
func NewClientService(repo repository.ClientRepository, logger *zap.Logger) ClientService {
	return &clientService{
		repo:   repo,
		logger: logger,
	}
}

// clean performs FINTECH SAFE data integrity pipeline serialization on string input
func clean(input string) string {
	s := norm.NFC.String(input)
	s = strings.TrimSpace(s)
	s = bluemonday.StrictPolicy().Sanitize(s)
	return s
}

// CreateClient evaluates Business Rules to onboard a new Client
func (s *clientService) CreateClient(ctx context.Context, req *model.CreateClientRequest, advisorID uuid.UUID) (*model.ClientResponse, error) {
	// Input Normalization & Security Sanitation
	req.FullName = clean(req.FullName)
	req.RiskProfile = clean(req.RiskProfile)

	// Rule 1: Validate Required Fields
	if req.FullName == "" || req.RiskProfile == "" {
		return nil, ErrMissingFields
	}

	// Rule 2: AUM cannot be negative
	if req.AUM.IsNegative() {
		return nil, ErrInvalidAUM
	}

	// Rule 3: Auto-calculate and assign AUM Tier based on Segment Policy
	retailThreshold := decimal.NewFromInt(50000)
	hnwThreshold := decimal.NewFromInt(500000)

	var tier string
	if req.AUM.LessThan(retailThreshold) {
		tier = "Retail"
	} else if req.AUM.LessThanOrEqual(hnwThreshold) {
		tier = "HNW"
	} else {
		tier = "UHNWI" // VIP Segment
	}

	companyID, err := appdb.GetCompanyID(ctx)
	if err != nil {
		return nil, ErrClientNotFound // Or some other appropriate error
	}

	// Model mapping: Setup new Client entity
	client := &model.Client{
		ID:          uuid.New(),
		CompanyID:   companyID,
		FullName:    req.FullName,
		AUM:         req.AUM,
		AUMTier:     tier,
		RiskProfile: req.RiskProfile,
		DateOfBirth: req.DateOfBirth,
		AdvisorID:   advisorID, // 🔥 IDOR Protection
	}

	// Audit Trail Logging: Serialize new state
	newData, _ := json.Marshal(client)
	auditLog := &model.ClientAuditLog{
		ID:        uuid.New(),
		CompanyID: client.CompanyID,
		ClientID:  client.ID,
		ChangedBy: advisorID,
		Action:    "CREATE",
		OldData:   nil,
		NewData:   newData,
	}

	// Safe Record using UoW (Transaction)
	err = s.repo.ExecuteTx(ctx, func(txRepo repository.ClientRepository) error {
		if err := txRepo.Create(ctx, client); err != nil {
			return err
		}
		if err := txRepo.CreateAuditLog(ctx, auditLog); err != nil {
			return err
		}
		return nil
	})

	if err != nil {
		s.logger.Error("Failed to create client and audit in database", zap.Error(err), zap.String("client_name", req.FullName))
		return nil, err
	}

	// Audit Trail Logging
	s.logger.Info("Client assigned to tier",
		zap.String("client_name", client.FullName),
		zap.String("tier", client.AUMTier),
		zap.String("risk_profile", client.RiskProfile))

	// Safely map Database entity back to DTO
	return model.MapToResponse(client), nil
}

// ListClients fetches all clients and transforms them into safe Response DTOs using Advisor IDOR scoping
func (s *clientService) ListClients(ctx context.Context, advisorID uuid.UUID, userRole string, page, limit int) ([]model.ClientResponse, int64, error) {
	// Pagination Guard Edge-Case Safe
	if limit <= 0 {
		limit = 1
	}
	if limit > 100 {
		limit = 100
	}
	if page < 1 {
		page = 1
	}
	offset := (page - 1) * limit

	clients, count, err := s.repo.FindAll(ctx, advisorID, userRole, limit, offset)
	if err != nil {
		s.logger.Error("Failed to fetch clients from database", zap.Error(err))
		return nil, 0, err
	}

	var responses []model.ClientResponse
	for _, c := range clients {
		responses = append(responses, *model.MapToResponse(&c))
	}

	if responses == nil {
		responses = make([]model.ClientResponse, 0)
	}

	return responses, count, nil
}

// GetClientByID fetches a client and enforces IDOR / Ownership rules
func (s *clientService) GetClientByID(ctx context.Context, clientID, requestingUserID uuid.UUID, userRole string) (*model.ClientResponse, error) {
	client, err := s.repo.GetByID(ctx, clientID)
	if err != nil {
		s.logger.Warn("client not found in database", zap.String("client_id", clientID.String()))
		return nil, ErrClientNotFound
	}

	// 🔒 RBAC + IDOR Protection: Check Ownership
	if userRole != "ADMIN" && client.AdvisorID != requestingUserID {
		s.logger.Warn("security breach attempt: unauthorized access to client", 
			zap.String("client_id", clientID.String()), 
			zap.String("attacker_id", requestingUserID.String()),
		)
		// Mask the true reason to prevent ID Enumeration attacks
		return nil, ErrClientNotFound 
	}

	return model.MapToResponse(client), nil
}

// UpdateClient handles partial updates and records the exact delta in the Audit Trail
func (s *clientService) UpdateClient(ctx context.Context, clientID uuid.UUID, req *model.UpdateClientRequest, requestingUserID uuid.UUID, userRole string) (*model.ClientResponse, error) {
	// 1. Fetch current domain state (re-uses existing IDOR logic!)
	client, err := s.repo.GetByID(ctx, clientID)
	if err != nil {
		return nil, ErrClientNotFound
	}

	if userRole != "ADMIN" && client.AdvisorID != requestingUserID {
		return nil, ErrClientNotFound 
	}

	// 2. Snapshot Old Data
	oldData, _ := json.Marshal(client)

	// 3. Apply Mutations (Business Rules)
	if req.RiskProfile != nil {
		client.RiskProfile = clean(*req.RiskProfile)
	}

	if req.AUM != nil {
		if req.AUM.IsNegative() {
			return nil, ErrInvalidAUM
		}
		client.AUM = *req.AUM

		// Re-evaluate Tier
		retailThreshold := decimal.NewFromInt(50000)
		hnwThreshold := decimal.NewFromInt(500000)

		if client.AUM.LessThan(retailThreshold) {
			client.AUMTier = "Retail"
		} else if client.AUM.LessThanOrEqual(hnwThreshold) {
			client.AUMTier = "HNW"
		} else {
			client.AUMTier = "UHNWI"
		}
	}

	client.UpdatedAt = time.Now().UTC()

	// 4. Snapshot New Data
	newData, _ := json.Marshal(client)

	// 5. Construct Audit Record
	auditLog := &model.ClientAuditLog{
		ID:        uuid.New(),
		CompanyID: client.CompanyID,
		ClientID:  client.ID,
		ChangedBy: requestingUserID,
		Action:    "UPDATE",
		OldData:   oldData,
		NewData:   newData,
	}

	// 6. DB Transaction Execution
	err = s.repo.ExecuteTx(ctx, func(txRepo repository.ClientRepository) error {
		if err := txRepo.Update(ctx, client); err != nil {
			return err
		}
		return txRepo.CreateAuditLog(ctx, auditLog)
	})

	if err != nil {
		s.logger.Error("Failed to update client and audit", zap.Error(err), zap.String("client_id", clientID.String()))
		return nil, err
	}

	s.logger.Info("Client updated safely with audit trail", zap.String("client_id", clientID.String()))
	return model.MapToResponse(client), nil
}
