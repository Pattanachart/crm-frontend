package server

import (
	"context"
	"encoding/json"
	"errors"
	"strings"

	"github.com/go-playground/validator/v10"
	"github.com/jackc/pgx/v5/pgconn"
	"gorm.io/gorm"
)

// AppError is the structured core error representation for the application
type AppError struct {
	Code       string      `json:"code"`
	Message    string      `json:"message"`
	HTTPStatus int         `json:"-"`
	RequestID  string      `json:"request_id"`
	Details    interface{} `json:"details,omitempty"`
}

func (e *AppError) Error() string {
	return e.Message
}

// New creates a new AppError
func New(code, message string, status int) *AppError {
	return &AppError{
		Code:       code,
		Message:    message,
		HTTPStatus: status,
	}
}

// NewWithDetails creates a new AppError with extra detail payload
func NewWithDetails(code, message string, status int, details interface{}) *AppError {
	return &AppError{
		Code:       code,
		Message:    message,
		HTTPStatus: status,
		Details:    details,
	}
}

// isPQErrorCode checks if the error is a PostgreSQL error of a given code
func isPQErrorCode(err error, code string) bool {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) {
		return pgErr.Code == code
	}
	return false
}

// MapError translates generic/database/validation errors into standard AppError
func MapError(err error) *AppError {
	switch {

	case errors.Is(err, gorm.ErrRecordNotFound):
		return New("NOT_FOUND", "resource not found", 404)

	case errors.Is(err, gorm.ErrDuplicatedKey): // if gorm directly provides this
		return New("CONFLICT", "duplicate resource", 409)

	case isPQErrorCode(err, "23505"): // unique constraint violation
		return New("CONFLICT", "duplicate resource", 409)

	case func(e error) bool { _, ok := e.(validator.ValidationErrors); return ok }(err):
		ve := err.(validator.ValidationErrors)
		details := map[string]string{}
		for _, fe := range ve {
			details[fe.Field()] = fe.Tag()
		}
		return NewWithDetails("VALIDATION_ERROR", "invalid input", 400, details)

	case errors.Is(err, context.DeadlineExceeded):
		return New("GATEWAY_TIMEOUT", "request took too long to process", 504)

	case func(e error) bool { _, ok := e.(*json.UnmarshalTypeError); return ok }(err),
		func(e error) bool { _, ok := e.(*json.SyntaxError); return ok }(err),
		strings.Contains(err.Error(), "parsing time"):
		return New("INVALID_PAYLOAD", "invalid data format", 400)

	default:
		// NEVER LEAK INTERNAL ERROR
		return New("INTERNAL_ERROR", "unexpected error", 500)
	}
}
