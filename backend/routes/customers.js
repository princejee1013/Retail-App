const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Get all customers (admin only)
router.get('/', authenticateToken, authorizeRole(['admin']), async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT c.*, u.username, u.email 
      FROM customers c 
      JOIN users u ON c.user_id = u.id
    `;
    let params = [];

    if (search) {
      query += ` WHERE c.first_name ILIKE $1 OR c.last_name ILIKE $1 OR u.email ILIKE $1`;
      params.push(`%${search}%`);
    }

    query += ` ORDER BY c.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM customers c JOIN users u ON c.user_id = u.id';
    let countParams = [];
    if (search) {
      countQuery += ` WHERE c.first_name ILIKE $1 OR c.last_name ILIKE $1 OR u.email ILIKE $1`;
      countParams.push(`%${search}%`);
    }

    const countResult = await db.query(countQuery, countParams);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      customers: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
        hasNext: offset + limit < totalCount,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// Get customer by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is admin or accessing their own profile
    if (req.user.role !== 'admin') {
      const userCustomer = await db.query('SELECT id FROM customers WHERE user_id = $1', [req.user.id]);
      if (userCustomer.rows.length === 0 || userCustomer.rows[0].id !== parseInt(id)) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    const result = await db.query(`
      SELECT c.*, u.username, u.email 
      FROM customers c 
      JOIN users u ON c.user_id = u.id 
      WHERE c.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json({ customer: result.rows[0] });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
});

// Create customer profile
router.post('/', authenticateToken, [
  body('first_name').isLength({ min: 1 }).trim().escape(),
  body('last_name').isLength({ min: 1 }).trim().escape(),
  body('phone').optional().isMobilePhone(),
  body('address').optional().trim(),
  body('city').optional().trim().escape(),
  body('state').optional().trim().escape(),
  body('zip_code').optional().trim().escape(),
  body('country').optional().trim().escape()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { first_name, last_name, phone, address, city, state, zip_code, country } = req.body;

    // Check if customer profile already exists for this user
    const existingCustomer = await db.query('SELECT id FROM customers WHERE user_id = $1', [req.user.id]);
    if (existingCustomer.rows.length > 0) {
      return res.status(400).json({ error: 'Customer profile already exists' });
    }

    const result = await db.query(`
      INSERT INTO customers (user_id, first_name, last_name, phone, address, city, state, zip_code, country)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `, [req.user.id, first_name, last_name, phone, address, city, state, zip_code, country || 'India']);

    res.status(201).json({
      message: 'Customer profile created successfully',
      customer: result.rows[0]
    });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({ error: 'Failed to create customer profile' });
  }
});

// Update customer
router.put('/:id', authenticateToken, [
  body('first_name').optional().isLength({ min: 1 }).trim().escape(),
  body('last_name').optional().isLength({ min: 1 }).trim().escape(),
  body('phone').optional().isMobilePhone(),
  body('address').optional().trim(),
  body('city').optional().trim().escape(),
  body('state').optional().trim().escape(),
  body('zip_code').optional().trim().escape(),
  body('country').optional().trim().escape()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;

    // Check if user is admin or updating their own profile
    if (req.user.role !== 'admin') {
      const userCustomer = await db.query('SELECT id FROM customers WHERE user_id = $1', [req.user.id]);
      if (userCustomer.rows.length === 0 || userCustomer.rows[0].id !== parseInt(id)) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    const updateFields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        updateFields.push(`${key} = $${paramCount}`);
        values.push(req.body[key]);
        paramCount++;
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `UPDATE customers SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await db.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json({
      message: 'Customer updated successfully',
      customer: result.rows[0]
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({ error: 'Failed to update customer' });
  }
});

// Delete customer (admin only)
router.delete('/:id', authenticateToken, authorizeRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM customers WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

module.exports = router;
