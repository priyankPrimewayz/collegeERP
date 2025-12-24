-- Default Admin User Migration
-- This creates a default super admin user for initial setup

-- Insert default admin user (password: defaultPassword123)
-- BCrypt hash for "defaultPassword123": $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
INSERT INTO users (email, password, role, status, created_at, updated_at)
SELECT 
    'admin@college.edu',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'ADMIN',
    'ACTIVE',
    NOW(),
    NOW()
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE email = 'admin@college.edu'
);

-- Insert admin record for the default user
INSERT INTO admins (user_id, designation, created_at, updated_at)
SELECT 
    u.id,
    'Super Administrator',
    NOW(),
    NOW()
FROM users u
WHERE u.email = 'admin@college.edu'
  AND u.role = 'ADMIN'
  AND NOT EXISTS (
      SELECT 1 FROM admins WHERE user_id = u.id
  );

