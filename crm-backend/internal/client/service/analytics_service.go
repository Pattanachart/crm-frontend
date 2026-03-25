package service

import (
	"context"
	"time"

	"crm-backend/internal/client/model"
	"crm-backend/internal/client/repository"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

type AnalyticsService interface {
	GetClientAUMHistory(ctx context.Context, clientID, requestingUserID uuid.UUID, userRole string) ([]model.AUMHistoryResponse, time.Time, error)
	GetAUMTrend(ctx context.Context, advisorID uuid.UUID, userRole string, days int) ([]model.AUMTrendResponse, time.Time, error)
	GetTopClients(ctx context.Context, advisorID uuid.UUID, userRole string, limit int, offset int) ([]model.ClientResponse, time.Time, error)
}

type analyticsService struct {
	repo   repository.ClientRepository
	logger *zap.Logger
}

func NewAnalyticsService(repo repository.ClientRepository, logger *zap.Logger) AnalyticsService {
	return &analyticsService{
		repo:   repo,
		logger: logger,
	}
}

func (s *analyticsService) GetClientAUMHistory(ctx context.Context, clientID, requestingUserID uuid.UUID, userRole string) ([]model.AUMHistoryResponse, time.Time, error) {
	// 1. Enforce IDOR
	client, err := s.repo.GetByID(ctx, clientID)
	if err != nil {
		return nil, time.Time{}, ErrClientNotFound
	}
	if userRole != "ADMIN" && client.AdvisorID != requestingUserID {
		return nil, time.Time{}, ErrClientNotFound
	}

	// 2. Fetch history
	histories, err := s.repo.GetClientAUMHistory(ctx, clientID)
	if err != nil {
		s.logger.Error("failed to get client aum history", zap.Error(err), zap.String("client_id", clientID.String()))
		return nil, time.Time{}, err
	}

	lastUpdated, _ := s.repo.GetLastAUMDate(ctx)

	// 3. Map to DTO
	var res []model.AUMHistoryResponse
	for _, h := range histories {
		res = append(res, model.AUMHistoryResponse{
			Date:       h.AUMDate.Format(time.RFC3339),
			Currency:   h.Currency,
			Amount:     h.AUMAmount,
			BaseAmount: h.BaseAmount,
		})
	}
	if res == nil {
		res = make([]model.AUMHistoryResponse, 0)
	}
	return res, lastUpdated, nil
}

func (s *analyticsService) GetAUMTrend(ctx context.Context, advisorID uuid.UUID, userRole string, days int) ([]model.AUMTrendResponse, time.Time, error) {
	if days <= 0 || days > 365 {
		days = 30 // Default 30 days
	}

	trends, err := s.repo.GetAUMTrend(ctx, advisorID, userRole, days)
	if err != nil {
		s.logger.Error("failed to get aum trend", zap.Error(err))
		return nil, time.Time{}, err
	}

	lastUpdated, _ := s.repo.GetLastAUMDate(ctx)

	var res []model.AUMTrendResponse
	for _, t := range trends {
		res = append(res, model.AUMTrendResponse{
			Date:     t.AUMDate.Format("2006-01-02"),
			TotalAUM: t.TotalBase,
		})
	}
	if res == nil {
		res = make([]model.AUMTrendResponse, 0)
	}
	return res, lastUpdated, nil
}

func (s *analyticsService) GetTopClients(ctx context.Context, advisorID uuid.UUID, userRole string, limit int, offset int) ([]model.ClientResponse, time.Time, error) {
	if limit <= 0 || limit > 100 {
		limit = 10 // Default top 10
	}
	if offset < 0 {
		offset = 0
	}

	clients, err := s.repo.GetTopClients(ctx, advisorID, userRole, limit, offset)
	if err != nil {
		s.logger.Error("failed to get top clients", zap.Error(err))
		return nil, time.Time{}, err
	}

	lastUpdated, _ := s.repo.GetLastAUMDate(ctx)

	var res []model.ClientResponse
	for _, c := range clients {
		res = append(res, *model.MapToResponse(&c))
	}
	if res == nil {
		res = make([]model.ClientResponse, 0)
	}
	return res, lastUpdated, nil
}
