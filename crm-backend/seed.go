package main

import (
	"fmt"
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	dsn := "postgresql://postgres.unvrynibfbizndbvtulg:CKRLNofXWcecDJ1u@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require"
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect: %v", err)
	}

	// 1. Enable pgcrypto
	err = db.Exec(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`).Error
	if err != nil {
		log.Printf("Create pgcrypto extension error: %v", err)
	}

	// 2. Create roles and permissions
	db.Exec(`INSERT INTO roles (id, name) VALUES (gen_random_uuid(), 'ADMIN') ON CONFLICT (name) DO NOTHING;`)
	db.Exec(`INSERT INTO permissions (name) VALUES ('client:read'), ('client:write') ON CONFLICT (name) DO NOTHING;`)
	
	// Map roles to permissions
	db.Exec(`
		INSERT INTO role_permissions (role_id, permission_id) 
		SELECT r.id, p.id FROM roles r, permissions p 
		WHERE r.name = 'ADMIN' 
		ON CONFLICT DO NOTHING;
	`)

	// 3. Create Demo Admin User
	var count int64
	db.Table("users").Where("email = ?", "admin@wealth360.com").Count(&count)
	if count == 0 {
		err = db.Exec(`
			INSERT INTO users (id, email, password_hash, role_id, is_active)
			VALUES (
				gen_random_uuid(),
				'admin@wealth360.com',
				crypt('P@ssw0rd123', gen_salt('bf', 12)),
				(SELECT id FROM roles WHERE name = 'ADMIN'),
				TRUE
			)
		`).Error
	}

	if err != nil {
		log.Fatalf("Failed to run script: %v", err)
	}

	fmt.Println("Database Seeding Successful! Admin User 'admin@wealth360.com' Created!")
}
