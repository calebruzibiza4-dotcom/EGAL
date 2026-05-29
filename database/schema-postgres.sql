-- EqualSupport PostgreSQL Schema

CREATE DATABASE equal_support;
\c equal_support;

CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE NULL
);

CREATE INDEX IF NOT EXISTS idx_admins_username ON admins(username);
CREATE INDEX IF NOT EXISTS idx_admins_active ON admins(active);

CREATE TABLE IF NOT EXISTS reports (
    id SERIAL PRIMARY KEY,
    tracking_code VARCHAR(64) UNIQUE NOT NULL,
    reporter_name VARCHAR(255),
    category VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    is_anonymous BOOLEAN DEFAULT TRUE,
    submitted_ip VARCHAR(45),
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_reports_tracking_code ON reports(tracking_code);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_category ON reports(category);
CREATE INDEX IF NOT EXISTS idx_reports_submitted_at ON reports(submitted_at);

CREATE TABLE IF NOT EXISTS report_attachments (
    id SERIAL PRIMARY KEY,
    report_id INTEGER NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    file_hash VARCHAR(64),
    file_size INTEGER,
    mime_type VARCHAR(50),
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_report_attachments_report_id ON report_attachments(report_id);

CREATE TABLE IF NOT EXISTS report_notes (
    id SERIAL PRIMARY KEY,
    report_id INTEGER NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    admin_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
    note_text TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_report_notes_report_id_created_at ON report_notes(report_id, created_at);

CREATE TABLE IF NOT EXISTS report_status_history (
    id SERIAL PRIMARY KEY,
    report_id INTEGER NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    old_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_report_status_history_report_id_changed_at ON report_status_history(report_id, changed_at);

CREATE TABLE IF NOT EXISTS resources (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    resource_type VARCHAR(50) NOT NULL,
    contact_info VARCHAR(255),
    website_url VARCHAR(255),
    availability VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

INSERT INTO admins (username, password_hash, email, active)
VALUES ('admin', '$2a$10$eoM1jKHZNE7O1mlKLWLN4eWZ1Q1bQxAd8r8.N0gDKyGSs3TvDcWe6', 'admin@equalsupport.local', TRUE)
ON CONFLICT (username) DO NOTHING;

INSERT INTO resources (title, description, resource_type, contact_info, website_url, availability, is_active) VALUES
  ('National Police', 'Emergency police assistance', 'Emergency', '999', 'https://police.example.com', '24/7', TRUE),
  ('Crisis Helpline', 'Mental health crisis support', 'Counseling', '1-800-CRISIS-1', 'https://crisisline.example.com', '24/7', TRUE),
  ('Legal Aid Network', 'Free legal assistance for discrimination cases', 'Legal', 'contact@legalaId.org', 'https://legalaid.example.com', 'Mon-Fri 9AM-5PM', TRUE),
  ('Human Rights First', 'Advocacy and support for human rights violations', 'NGO', 'info@humanrightsfirst.org', 'https://humanrightsfirst.example.com', 'Mon-Fri 9AM-6PM', TRUE),
  ('Women Empowerment Initiative', 'Gender-based support services', 'Community', 'support@womenempowerment.org', 'https://womenempowerment.example.com', 'Mon-Sun 10AM-8PM', TRUE);
