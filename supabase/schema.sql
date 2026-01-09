-- PackForge Supabase Schema
-- Run this SQL in Supabase SQL Editor

-- ============================================
-- CLEANUP (안전하게 기존 객체 삭제)
-- ============================================

-- Drop tables with CASCADE (이렇게 하면 관련 트리거도 자동 삭제됨)
DROP TABLE IF EXISTS tickets CASCADE;
DROP TABLE IF EXISTS workers CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop enum types
DROP TYPE IF EXISTS ticket_status CASCADE;
DROP TYPE IF EXISTS ticket_type CASCADE;
DROP TYPE IF EXISTS worker_role CASCADE;
DROP TYPE IF EXISTS employment_type CASCADE;
DROP TYPE IF EXISTS worker_status CASCADE;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- ============================================
-- Enable UUID extension
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUM TYPES
-- ============================================

CREATE TYPE ticket_status AS ENUM ('Unassigned', 'Assigned', 'Done');
CREATE TYPE ticket_type AS ENUM ('Care', 'Repair');
CREATE TYPE worker_role AS ENUM ('Manager', 'Staff');
CREATE TYPE employment_type AS ENUM ('Full-time', 'Contract');
CREATE TYPE worker_status AS ENUM ('Active', 'Inactive', 'OnLeave');

-- ============================================
-- WORKERS TABLE
-- ============================================

CREATE TABLE workers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7) NOT NULL DEFAULT '#3B82F6',
    phone_number VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role worker_role NOT NULL DEFAULT 'Staff',
    hourly_rate DECIMAL(10, 2) NOT NULL DEFAULT 0,
    employment_type employment_type NOT NULL DEFAULT 'Full-time',
    status worker_status NOT NULL DEFAULT 'Active',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- TICKETS TABLE
-- ============================================

CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    status ticket_status NOT NULL DEFAULT 'Unassigned',
    type ticket_type NOT NULL DEFAULT 'Care',
    customer_name VARCHAR(100) NOT NULL,
    customer_address TEXT NOT NULL,
    schedule_start TIMESTAMPTZ NOT NULL,
    schedule_end TIMESTAMPTZ NOT NULL,
    result_check_in_time TIMESTAMPTZ,
    result_form_data JSONB DEFAULT '{}',
    result_signature TEXT,
    assigned_worker_id UUID REFERENCES workers(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- USERS TABLE
-- ============================================

CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    company VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'owner',
    plan VARCHAR(20) NOT NULL DEFAULT 'starter',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_assigned_worker ON tickets(assigned_worker_id);
CREATE INDEX idx_tickets_schedule_start ON tickets(schedule_start);
CREATE INDEX idx_workers_status ON workers(status);
CREATE INDEX idx_workers_email ON workers(email);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all for authenticated" ON workers FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON tickets FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Users manage own" ON users FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ============================================
-- SAMPLE DATA
-- ============================================

INSERT INTO workers (name, color, phone_number, email, role, hourly_rate, employment_type, status) VALUES
('김철수', '#3B82F6', '010-1234-5678', 'kim@example.com', 'Manager', 25000, 'Full-time', 'Active'),
('이영희', '#10B981', '010-2345-6789', 'lee@example.com', 'Staff', 20000, 'Full-time', 'Active'),
('박민수', '#F59E0B', '010-3456-7890', 'park@example.com', 'Staff', 18000, 'Contract', 'Active'),
('정지연', '#EF4444', '010-4567-8901', 'jung@example.com', 'Staff', 22000, 'Full-time', 'Active'),
('최동현', '#8B5CF6', '010-5678-9012', 'choi@example.com', 'Staff', 19000, 'Contract', 'OnLeave');

INSERT INTO tickets (title, status, type, customer_name, customer_address, schedule_start, schedule_end) VALUES
('에어컨 점검 요청', 'Unassigned', 'Repair', '홍길동', '서울시 강남구 테헤란로 123', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 2 hours'),
('정기 케어 서비스', 'Unassigned', 'Care', '김민지', '서울시 서초구 반포대로 456', NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 2 hours');

-- Assign workers to some tickets
UPDATE tickets SET assigned_worker_id = (SELECT id FROM workers WHERE name = '김철수' LIMIT 1), status = 'Assigned' WHERE title = '에어컨 점검 요청';

-- ============================================
-- TRIGGER FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_workers_updated_at BEFORE UPDATE ON workers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tickets_updated_at BEFORE UPDATE ON tickets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ✅ Success! All tables created.
