-- Seed admin and customer users
INSERT INTO users (username, email, password_hash, role) VALUES
('admin', 'admin@retailtech.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('customer', 'customer@retailtech.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer')
ON CONFLICT (email) DO NOTHING;

-- Create customer profiles for the users
INSERT INTO customers (user_id, first_name, last_name, phone, address, city, state, zip_code, country) 
SELECT 
    u.id,
    CASE 
        WHEN u.role = 'admin' THEN 'Admin'
        ELSE 'John'
    END,
    CASE 
        WHEN u.role = 'admin' THEN 'User'
        ELSE 'Doe'
    END,
    '+1234567890',
    '123 Main Street',
    'Mumbai',
    'Maharashtra',
    '400001',
    'India'
FROM users u 
WHERE u.email IN ('admin@retailtech.com', 'customer@retailtech.com')
AND NOT EXISTS (SELECT 1 FROM customers c WHERE c.user_id = u.id);
