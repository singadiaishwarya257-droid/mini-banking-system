const db = require('../config/db');

const deposit = async (req, res) => {
  try {
    const { account_id, amount, description } = req.body;

    if (!account_id || !amount) {
      return res.status(400).json({ success: false, message: 'Account ID and amount are required' });
    }

    const parsedAmount = parseFloat(amount);
    if (parsedAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Deposit amount must be greater than zero' });
    }

    const [accountRows] = await db.query('SELECT balance FROM accounts WHERE account_id = ?', [account_id]);
    if (accountRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    const newBalance = accountRows[0].balance + parsedAmount;
    await db.query('UPDATE accounts SET balance = ? WHERE account_id = ?', [newBalance, account_id]);
    await db.query(
      'INSERT INTO transactions (account_id, transaction_type, amount, description, transaction_date) VALUES (?, ?, ?, ?, NOW())',
      [account_id, 'deposit', parsedAmount, description || 'Deposit']
    );

    res.json({ success: true, message: 'Deposit successful', balance: newBalance });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: `Deposit failed: ${error.message}` });
  }
};

const withdraw = async (req, res) => {
  try {
    const { account_id, amount, description } = req.body;

    if (!account_id || !amount) {
      return res.status(400).json({ success: false, message: 'Account ID and amount are required' });
    }

    const parsedAmount = parseFloat(amount);
    if (parsedAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Withdrawal amount must be greater than zero' });
    }

    const [accountRows] = await db.query('SELECT balance FROM accounts WHERE account_id = ?', [account_id]);
    if (accountRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    if (accountRows[0].balance < parsedAmount) {
      return res.status(400).json({ success: false, message: 'Insufficient balance' });
    }

    const newBalance = accountRows[0].balance - parsedAmount;
    await db.query('UPDATE accounts SET balance = ? WHERE account_id = ?', [newBalance, account_id]);
    await db.query(
      'INSERT INTO transactions (account_id, transaction_type, amount, description, transaction_date) VALUES (?, ?, ?, ?, NOW())',
      [account_id, 'withdraw', parsedAmount, description || 'Withdrawal']
    );

    res.json({ success: true, message: 'Withdrawal successful', balance: newBalance });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: `Withdrawal failed: ${error.message}` });
  }
};

const getTransactions = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT t.transaction_id, t.transaction_type, t.amount, t.description, t.transaction_date, a.account_number, c.full_name
      FROM transactions t
      JOIN accounts a ON t.account_id = a.account_id
      JOIN customers c ON a.customer_id = c.customer_id
      ORDER BY t.transaction_id DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch transactions' });
  }
};

module.exports = { deposit, withdraw, getTransactions };
