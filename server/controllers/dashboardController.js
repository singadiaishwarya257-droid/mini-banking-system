const db = require('../config/db');

const getDashboardSummary = async (req, res) => {
  try {
    const [customerRows] = await db.query('SELECT COUNT(*) AS totalCustomers FROM customers');
    const [accountRows] = await db.query('SELECT COUNT(*) AS totalAccounts FROM accounts');
    const [balanceRows] = await db.query('SELECT COALESCE(SUM(balance), 0) AS totalBalance FROM accounts');

    res.json({
      success: true,
      data: {
        totalCustomers: customerRows[0].totalCustomers,
        totalAccounts: accountRows[0].totalAccounts,
        totalBalance: balanceRows[0].totalBalance
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard summary' });
  }
};

module.exports = { getDashboardSummary };
