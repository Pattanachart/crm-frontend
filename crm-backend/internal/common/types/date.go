package types

import (
	"database/sql/driver"
	"fmt"
	"strings"
	"time"
)

// DateOnly wraps time.Time for JSON en/decoding in YYYY-MM-DD format
type DateOnly time.Time

const DateFormat = "2006-01-02"

// UnmarshalJSON parses JSON YYYY-MM-DD
func (d *DateOnly) UnmarshalJSON(b []byte) error {
	str := strings.Trim(string(b), `"`)
	if str == "null" || str == "" {
		return nil
	}
	
	t, err := time.Parse(DateFormat, str)
	if err != nil {
		return fmt.Errorf("invalid date format, expected YYYY-MM-DD")
	}
	
	*d = DateOnly(t)
	return nil
}

// MarshalJSON returns JSON YYYY-MM-DD
func (d DateOnly) MarshalJSON() ([]byte, error) {
	t := time.Time(d)
	if t.IsZero() {
		return []byte(`null`), nil
	}
	return []byte(fmt.Sprintf(`"%s"`, t.Format(DateFormat))), nil
}

// Value provides driver.Valuer interface for database
func (d DateOnly) Value() (driver.Value, error) {
	t := time.Time(d)
	if t.IsZero() {
		return nil, nil
	}
	return t.Format(DateFormat), nil
}

// Scan provides sql.Scanner interface for database
func (d *DateOnly) Scan(value interface{}) error {
	if value == nil {
		*d = DateOnly(time.Time{})
		return nil
	}
	
	t, ok := value.(time.Time)
	if ok {
		*d = DateOnly(t)
		return nil
	}
	return fmt.Errorf("cannot scan %T into DateOnly", value)
}
