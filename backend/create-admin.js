const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function createAdminUser() {
  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash('admin123', 10);
    console.log('Hashed password:', hashedPassword);

    // Insert admin user
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash, role) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (email) DO UPDATE SET 
       password_hash = $3, role = $4
       RETURNING id, username, email, role`,
      ['admin', 'admin@retailtech.com', hashedPassword, 'admin']
    );

    console.log('Admin user created/updated:', result.rows[0]);

    // Also create customer user
    const customerHash = await bcrypt.hash('customer123', 10);
    const customerResult = await pool.query(
      `INSERT INTO users (username, email, password_hash, role) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (email) DO UPDATE SET 
       password_hash = $3, role = $4
       RETURNING id, username, email, role`,
      ['customer', 'customer@retailtech.com', customerHash, 'customer']
    );

    console.log('Customer user created/updated:', customerResult.rows[0]);

    // Create customer profiles
    for (const user of [result.rows[0], customerResult.rows[0]]) {
      await pool.query(
        `INSERT INTO customers (user_id, first_name, last_name, phone, address, city, state, zip_code, country) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT DO NOTHING`,
        [
          user.id,
          user.role === 'admin' ? 'Admin' : 'John',
          user.role === 'admin' ? 'User' : 'Doe',
          '+1234567890',
          '123 Main Street',
          'Mumbai',
          'Maharashtra',
          '400001',
          'India'
        ]
      );
    }

    console.log('✅ Admin and customer users created successfully!');
    console.log('Login credentials:');
    console.log('Admin: admin@retailtech.com / admin123');
    console.log('Customer: customer@retailtech.com / customer123');

  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    await pool.end();
  }
}

createAdminUser();
