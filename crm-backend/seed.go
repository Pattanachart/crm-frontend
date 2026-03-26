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
	db.Exec(`INSERT INTO roles (id, name) VALUES (gen_random_uuid(), 'ADVISOR') ON CONFLICT (name) DO NOTHING;`)
	
	db.Exec(`INSERT INTO permissions (name) VALUES ('client:read'), ('client:write') ON CONFLICT (name) DO NOTHING;`)
	
	// Map roles to permissions for ADMIN
	db.Exec(`
		INSERT INTO role_permissions (role_id, permission_id) 
		SELECT r.id, p.id FROM roles r, permissions p 
		WHERE r.name = 'ADMIN' 
		ON CONFLICT DO NOTHING;
	`)

	// Map roles to permissions for ADVISOR
	db.Exec(`
		INSERT INTO role_permissions (role_id, permission_id) 
		SELECT r.id, p.id FROM roles r, permissions p 
		WHERE r.name = 'ADVISOR' 
		ON CONFLICT DO NOTHING;
	`)

	// 3. Create Demo Admin User
	var count int64
	db.Table("users").Where("email = ?", "admin@wealth360.com").Count(&count)
	if count == 0 {
		db.Exec(`
			INSERT INTO users (id, email, password_hash, role_id, is_active)
			VALUES (
				gen_random_uuid(),
				'admin@wealth360.com',
				crypt('P@ssw0rd123', gen_salt('bf', 12)),
				(SELECT id FROM roles WHERE name = 'ADMIN'),
				TRUE
			)
		`)
	}

	// 4. Create Advisor 1
	db.Table("users").Where("email = ?", "advisor1@wealth360.com").Count(&count)
	if count == 0 {
		db.Exec(`
			INSERT INTO users (id, email, password_hash, role_id, is_active)
			VALUES (
				gen_random_uuid(),
				'advisor1@wealth360.com',
				crypt('P@ssw0rd123', gen_salt('bf', 12)),
				(SELECT id FROM roles WHERE name = 'ADVISOR'),
				TRUE
			)
		`)
	}

	// 5. Create Advisor 2
	db.Table("users").Where("email = ?", "advisor2@wealth360.com").Count(&count)
	if count == 0 {
		db.Exec(`
			INSERT INTO users (id, email, password_hash, role_id, is_active)
			VALUES (
				gen_random_uuid(),
				'advisor2@wealth360.com',
				crypt('P@ssw0rd123', gen_salt('bf', 12)),
				(SELECT id FROM roles WHERE name = 'ADVISOR'),
				TRUE
			)
		`)
	}

	// 6. Create Test Clients for Advisors
	// Client for Advisor 1
	db.Table("clients").Where("full_name = ?", "John Doe (Adv 1)").Count(&count)
	if count == 0 {
		db.Exec(`
			INSERT INTO clients (id, full_name, aum, aum_tier, risk_profile, advisor_id, created_at, updated_at)
			VALUES (
				gen_random_uuid(),
				'John Doe (Adv 1)',
				150000.00,
				'HNW',
				'Aggressive',
				(SELECT id FROM users WHERE email = 'advisor1@wealth360.com'),
				NOW(),
				NOW()
			)
		`)
	}

	// Client for Advisor 2
	db.Table("clients").Where("full_name = ?", "Jane Smith (Adv 2)").Count(&count)
	if count == 0 {
		db.Exec(`
			INSERT INTO clients (id, full_name, aum, aum_tier, risk_profile, advisor_id, created_at, updated_at)
			VALUES (
				gen_random_uuid(),
				'Jane Smith (Adv 2)',
				45000.00,
				'Retail',
				'Conservative',
				(SELECT id FROM users WHERE email = 'advisor2@wealth360.com'),
				NOW(),
				NOW()
			)
		`)
	}

	fmt.Println("Database Seeding Successful! Test Accounts Created:")
	fmt.Println("- Admin: admin@wealth360.com (P@ssw0rd123) -> Can view all clients")
	fmt.Println("- Advisor 1: advisor1@wealth360.com (P@ssw0rd123) -> Only sees John Doe")
	fmt.Println("- Advisor 2: advisor2@wealth360.com (P@ssw0rd123) -> Only sees Jane Smith")
}
