package repository

import (
	"context"
	"errors"
	"time"

	"crm-backend/internal/client/model"

	"github.com/sony/gobreaker"
	"gorm.io/gorm"
)

var (
	ErrClientNotFound     = errors.New("client not found")
	ErrServiceUnavailable = errors.New("service unavailable")
)

type ClientRepository interface {
	Create(ctx context.Context, client *model.Client) error
	FindAll(ctx context.Context, limit int, offset int) ([]model.Client, int64, error)
	WithTx(tx *gorm.DB) ClientRepository
}

type clientRepository struct {
	db *gorm.DB
	cb *gobreaker.CircuitBreaker
}

func NewClientRepository(db *gorm.DB, cb *gobreaker.CircuitBreaker) ClientRepository {
	return &clientRepository{db: db, cb: cb}
}

func (r *clientRepository) WithTx(tx *gorm.DB) ClientRepository {
	return &clientRepository{db: tx, cb: r.cb}
}

func (r *clientRepository) Create(ctx context.Context, client *model.Client) error {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	_, err := r.cb.Execute(func() (interface{}, error) {
		res := r.db.WithContext(ctx).Create(client)
		return nil, res.Error
	})

	if err != nil {
		if errors.Is(err, gobreaker.ErrOpenState) {
			return ErrServiceUnavailable
		}
		return err
	}

	return nil
}

type FindAllResult struct {
	Clients []model.Client
	Count   int64
}

func (r *clientRepository) FindAll(ctx context.Context, limit int, offset int) ([]model.Client, int64, error) {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	res, err := r.cb.Execute(func() (interface{}, error) {
		var count int64
		err := r.db.WithContext(ctx).Model(&model.Client{}).Count(&count).Error
		if err != nil {
			return nil, err
		}

		var clients []model.Client
		err = r.db.WithContext(ctx).Limit(limit).Offset(offset).Order("created_at DESC").Find(&clients).Error
		return FindAllResult{Clients: clients, Count: count}, err
	})

	if err != nil {
		if errors.Is(err, gobreaker.ErrOpenState) {
			return nil, 0, ErrServiceUnavailable
		}
		return nil, 0, err
	}

	result := res.(FindAllResult)
	return result.Clients, result.Count, nil
}
