const db = require('../config/db');

const getCustomers = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM customers ORDER BY customer_id ASC');
    // console.log([rows]);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch customers' });
  }
};

const createCustomer = async (req, res) => {
  try {
    const { full_name, mobile, email, address } = req.body;

    console.log("REQUEST BODy : CUSTOMERS =>", req.body);

    if (!full_name || !mobile || !email || !address) {
      return res.status(400).json({ success: false, message: 'All customer fields are required' });
    }

    const [result] = await db.query(
      'INSERT INTO customers (full_name, mobile, email, address) VALUES (?, ?, ?, ?)',
      [full_name, mobile, email, address]
    );
    console.log("CUSTOMERS =>",rows);

    res.status(201).json({ success: true, message: 'Customer created successfully', customer_id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to create customer' });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, mobile, email, address } = req.body;

    await db.query(
      'UPDATE customers SET full_name = ?, mobile = ?, email = ?, address = ? WHERE customer_id = ?',
      [full_name, mobile, email, address, id]
    );

    res.json({ success: true, message: 'Customer updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to update customer' });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const [accounts] = await db.query('SELECT account_id FROM accounts WHERE customer_id = ?', [id]);
    if (accounts.length > 0) {
      return res.status(400).json({ success: false, message: 'Customer has active accounts and cannot be deleted' });
    }

    await db.query('DELETE FROM customers WHERE customer_id = ?', [id]);
    res.json({ success: true, message: 'Customer deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to delete customer' });
  }
};

module.exports = { getCustomers, createCustomer, updateCustomer, deleteCustomer };
