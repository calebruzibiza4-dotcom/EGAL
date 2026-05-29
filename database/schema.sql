-- EqualSupport Database Schema
-- Run this in phpMyAdmin or MySQL CLI to initialize the database

CREATE DATABASE IF NOT EXISTS equal_support;
USE equal_support;

-- Admin users table
CREATE TABLE IF NOT EXISTS admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    active TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX(username),
    INDEX(active)
);

-- Reports table (main incident reports)
CREATE TABLE IF NOT EXISTS reports (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tracking_code VARCHAR(64) UNIQUE NOT NULL,
    reporter_name VARCHAR(255),
    category ENUM('Education', 'Gender', 'Employment', 'Disability', 'Healthcare', 'Other') NOT NULL,
    description LONGTEXT NOT NULL,
    status ENUM('Pending', 'Under Review', 'Resolved') DEFAULT 'Pending',
    is_anonymous TINYINT DEFAULT 1,
    submitted_ip VARCHAR(45),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX(tracking_code),
    INDEX(status),
    INDEX(category),
    INDEX(submitted_at)
);

-- Report attachments
CREATE TABLE IF NOT EXISTS report_attachments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    report_id INT NOT NULL,
    filename VARCHAR(255) NOT NULL,
    file_hash VARCHAR(64),
    file_size INT,
    mime_type VARCHAR(50),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(report_id) REFERENCES reports(id) ON DELETE CASCADE,
    INDEX(report_id)
);

-- Report timeline/notes (admin annotations)
CREATE TABLE IF NOT EXISTS report_notes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    report_id INT NOT NULL,
    admin_id INT,
    note_text TEXT NOT NULL,
    is_internal TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(report_id) REFERENCES reports(id) ON DELETE CASCADE,
    FOREIGN KEY(admin_id) REFERENCES admins(id) ON DELETE SET NULL,
    INDEX(report_id, created_at)
);

-- Status change history (audit trail)
CREATE TABLE IF NOT EXISTS report_status_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    report_id INT NOT NULL,
    old_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_by INT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reason TEXT,
    FOREIGN KEY(report_id) REFERENCES reports(id) ON DELETE CASCADE,
    FOREIGN KEY(changed_by) REFERENCES admins(id) ON DELETE SET NULL,
    INDEX(report_id, changed_at)
);

-- Support resources (displayed on Help page)
CREATE TABLE IF NOT EXISTS resources (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description LONGTEXT,
    resource_type ENUM('Emergency', 'Legal', 'NGO', 'Community', 'Counseling') NOT NULL,
    contact_info VARCHAR(255),
    website_url VARCHAR(255),
    availability VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active TINYINT DEFAULT 1,
    INDEX(resource_type, is_active)
);

-- Insert default admin user (username: admin, password: Admin@123)
INSERT INTO admins (username, password_hash, email, active) 
VALUES ('admin', '$2y$10$eoM1jKHZNE7O1mlKLWLN4eWZ1Q1bQxAd8r8.N0gDKyGSs3TvDcWe6', 'admin@equalsupport.local', 1)
ON DUPLICATE KEY UPDATE id=id;

-- Insert sample resources
INSERT INTO resources (title, description, resource_type, contact_info, website_url, availability, is_active) VALUES
('National Police', 'Emergency police assistance', 'Emergency', '999', 'https://police.example.com', '24/7', 1),
('Crisis Helpline', 'Mental health crisis support', 'Counseling', '1-800-CRISIS-1', 'https://crisisline.example.com', '24/7', 1),
('Legal Aid Network', 'Free legal assistance for discrimination cases', 'Legal', 'contact@legalaId.org', 'https://legalaid.example.com', 'Mon-Fri 9AM-5PM', 1),
('Human Rights First', 'Advocacy and support for human rights violations', 'NGO', 'info@humanrightsfirst.org', 'https://humanrightsfirst.example.com', 'Mon-Fri 9AM-6PM', 1),
('Women Empowerment Initiative', 'Gender-based support services', 'Community', 'support@womenempowerment.org', 'https://womenemp.example.com', 'Mon-Sun 10AM-8PM', 1);
