const db = require('../config/db');

const getAccounts = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.account_id, a.account_number, a.account_type, a.balance, a.opening_date, c.customer_id, c.full_name
      FROM accounts a
      JOIN customers c ON a.customer_id = c.customer_id
      ORDER BY a.account_id DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch accounts' });
  }
};

const createAccount = async (req, res) => {
  try {
    const { customer_id, account_type, opening_balance } = req.body;

    if (!customer_id || !account_type || opening_balance === undefined) {
      return res.status(400).json({ success: false, message: 'Customer, account type, and opening balance are required' });
    }

    const parsedCustomerId = Number(customer_id);
    const parsedOpeningBalance = Number(opening_balance);

    if (!Number.isInteger(parsedCustomerId) || parsedCustomerId <= 0) {
      return res.status(400).json({ success: false, message: 'Customer ID must be a valid positive number' });
    }

    if (Number.isNaN(parsedOpeningBalance) || parsedOpeningBalance < 0) {
      return res.status(400).json({ success: false, message: 'Opening balance must be a valid non-negative number' });
    }

    const [customerRows] = await db.query('SELECT customer_id FROM customers WHERE customer_id = ?', [parsedCustomerId]);
    if (customerRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const account_number = `ACC${Date.now()}`;
    const [result] = await db.query(
      'INSERT INTO accounts (customer_id, account_number, account_type, balance) VALUES (?, ?, ?, ?)',
      [parsedCustomerId, account_number, account_type, parsedOpeningBalance]
    );

    res.status(201).json({ success: true, message: 'Account created successfully', account_id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: `Failed to create account: ${error.message}` });
  }
};

module.exports = { getAccounts, createAccount };
