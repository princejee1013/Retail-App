const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Get all sales transactions (admin only)
router.get('/', authenticateToken, authorizeRole(['admin']), async (req, res) => {
  try {
    const { page = 1, limit = 10, startDate, endDate, paymentMethod } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT s.*, o.customer_id, c.first_name, c.last_name, u.email
      FROM sales s
      JOIN orders o ON s.order_id = o.id
      JOIN customers c ON o.customer_id = c.id
      JOIN users u ON c.user_id = u.id
      WHERE 1=1
    `;
    let params = [];
    let paramCount = 1;

    if (startDate) {
      query += ` AND s.transaction_date >= $${paramCount}`;
      params.push(startDate);
      paramCount++;
    }

    if (endDate) {
      query += ` AND s.transaction_date <= $${paramCount}`;
      params.push(endDate);
      paramCount++;
    }

    if (paymentMethod) {
      query += ` AND s.payment_method = $${paramCount}`;
      params.push(paymentMethod);
      paramCount++;
    }

    query += ` ORDER BY s.transaction_date DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    // Get total count
    let countQuery = `
      SELECT COUNT(*) FROM sales s
      JOIN orders o ON s.order_id = o.id
      WHERE 1=1
    `;
    let countParams = [];
    let countParamCount = 1;

    if (startDate) {
      countQuery += ` AND s.transaction_date >= $${countParamCount}`;
      countParams.push(startDate);
      countParamCount++;
    }

    if (endDate) {
      countQuery += ` AND s.transaction_date <= $${countParamCount}`;
      countParams.push(endDate);
      countParamCount++;
    }

    if (paymentMethod) {
      countQuery += ` AND s.payment_method = $${countParamCount}`;
      countParams.push(paymentMethod);
    }

    const countResult = await db.query(countQuery, countParams);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      sales: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
        hasNext: offset + limit < totalCount,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get sales error:', error);
    res.status(500).json({ error: 'Failed to fetch sales' });
  }
});

// Get sales analytics (admin only)
router.get('/analytics', authenticateToken, authorizeRole(['admin']), async (req, res) => {
  try {
    const { period = 'month' } = req.query; // day, week, month, year

    let dateFormat;
    switch (period) {
      case 'day':
        dateFormat = 'YYYY-MM-DD';
        break;
      case 'week':
        dateFormat = 'YYYY-"W"WW';
        break;
      case 'year':
        dateFormat = 'YYYY';
        break;
      default:
        dateFormat = 'YYYY-MM';
    }

    // Total sales summary
    const summaryResult = await db.query(`
      SELECT 
        COUNT(*) as total_transactions,
        SUM(amount) as total_revenue,
        AVG(amount) as average_transaction,
        COUNT(DISTINCT order_id) as unique_orders
      FROM sales 
      WHERE status = 'completed'
    `);

    // Sales by period
    const periodResult = await db.query(`
      SELECT 
        TO_CHAR(transaction_date, $1) as period,
        COUNT(*) as transactions,
        SUM(amount) as revenue
      FROM sales 
      WHERE status = 'completed'
      GROUP BY TO_CHAR(transaction_date, $1)
      ORDER BY period DESC
      LIMIT 12
    `, [dateFormat]);

    // Sales by payment method
    const paymentMethodResult = await db.query(`
      SELECT 
        payment_method,
        COUNT(*) as transactions,
        SUM(amount) as revenue
      FROM sales 
      WHERE status = 'completed'
      GROUP BY payment_method
      ORDER BY revenue DESC
    `);

    // Top customers by sales
    const topCustomersResult = await db.query(`
      SELECT 
        c.first_name,
        c.last_name,
        u.email,
        COUNT(s.id) as total_transactions,
        SUM(s.amount) as total_spent
      FROM sales s
      JOIN orders o ON s.order_id = o.id
      JOIN customers c ON o.customer_id = c.id
      JOIN users u ON c.user_id = u.id
      WHERE s.status = 'completed'
      GROUP BY c.id, c.first_name, c.last_name, u.email
      ORDER BY total_spent DESC
      LIMIT 10
    `);

    res.json({
      summary: summaryResult.rows[0],
      salesByPeriod: periodResult.rows,
      salesByPaymentMethod: paymentMethodResult.rows,
      topCustomers: topCustomersResult.rows
    });
  } catch (error) {
    console.error('Get sales analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch sales analytics' });
  }
});

// Get sale by ID (admin only)
router.get('/:id', authenticateToken, authorizeRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT s.*, o.customer_id, c.first_name, c.last_name, u.email
      FROM sales s
      JOIN orders o ON s.order_id = o.id
      JOIN customers c ON o.customer_id = c.id
      JOIN users u ON c.user_id = u.id
      WHERE s.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    res.json({ sale: result.rows[0] });
  } catch (error) {
    console.error('Get sale error:', error);
    res.status(500).json({ error: 'Failed to fetch sale' });
  }
});

// Create sale transaction (admin only)
router.post('/', authenticateToken, authorizeRole(['admin']), [
  body('order_id').isInt({ min: 1 }),
  body('amount').isFloat({ min: 0 }),
  body('payment_method').isIn(['credit_card', 'debit_card', 'upi', 'cash_on_delivery']),
  body('transaction_id').optional().trim().escape(),
  body('status').optional().isIn(['completed', 'failed', 'pending'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { order_id, amount, payment_method, transaction_id, status = 'completed' } = req.body;

    // Verify order exists
    const orderResult = await db.query('SELECT id, total_amount FROM orders WHERE id = $1', [order_id]);
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if sale already exists for this order
    const existingSale = await db.query('SELECT id FROM sales WHERE order_id = $1', [order_id]);
    if (existingSale.rows.length > 0) {
      return res.status(400).json({ error: 'Sale transaction already exists for this order' });
    }

    const result = await db.query(`
      INSERT INTO sales (order_id, amount, payment_method, transaction_id, status)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [order_id, amount, payment_method, transaction_id, status]);

    // Update order payment status if sale is completed
    if (status === 'completed') {
      await db.query(
        'UPDATE orders SET payment_status = $1 WHERE id = $2',
        ['completed', order_id]
      );
    }

    res.status(201).json({
      message: 'Sale transaction created successfully',
      sale: result.rows[0]
    });
  } catch (error) {
    console.error('Create sale error:', error);
    res.status(500).json({ error: 'Failed to create sale transaction' });
  }
});

// Update sale status (admin only)
router.patch('/:id/status', authenticateToken, authorizeRole(['admin']), [
  body('status').isIn(['completed', 'failed', 'pending'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { status } = req.body;

    const result = await db.query(
      'UPDATE sales SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    // Update corresponding order payment status
    const sale = result.rows[0];
    await db.query(
      'UPDATE orders SET payment_status = $1 WHERE id = $2',
      [status, sale.order_id]
    );

    res.json({
      message: 'Sale status updated successfully',
      sale: result.rows[0]
    });
  } catch (error) {
    console.error('Update sale status error:', error);
    res.status(500).json({ error: 'Failed to update sale status' });
  }
});

// Process refund (admin only)
router.post('/:id/refund', authenticateToken, authorizeRole(['admin']), [
  body('refund_amount').isFloat({ min: 0 }),
  body('reason').isLength({ min: 1 }).trim().escape()
], async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await client.query('ROLLBACK');
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { refund_amount, reason } = req.body;

    // Get sale details
    const saleResult = await client.query('SELECT * FROM sales WHERE id = $1', [id]);
    if (saleResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Sale not found' });
    }

    const sale = saleResult.rows[0];

    if (sale.status !== 'completed') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Can only refund completed transactions' });
    }

    if (refund_amount > sale.amount) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Refund amount cannot exceed original transaction amount' });
    }

    // Create refund record (you might want to create a separate refunds table)
    // For now, we'll update the sale status and add a note
    const updatedSale = await client.query(`
      UPDATE sales 
      SET status = 'refunded', 
          transaction_id = CONCAT(transaction_id, ' - REFUNDED: ', $1, ' - REASON: ', $2)
      WHERE id = $3 
      RETURNING *
    `, [refund_amount, reason, id]);

    // Update order status
    await client.query(
      'UPDATE orders SET status = $1, payment_status = $2 WHERE id = $3',
      ['cancelled', 'refunded', sale.order_id]
    );

    await client.query('COMMIT');

    res.json({
      message: 'Refund processed successfully',
      sale: updatedSale.rows[0],
      refund_amount
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Process refund error:', error);
    res.status(500).json({ error: 'Failed to process refund' });
  } finally {
    client.release();
  }
});

module.exports = router;
