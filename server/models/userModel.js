const pool = require('../config/db');

const findByCredentials = async (username, password) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE username = ? AND password = ?', [username, password]);
  return rows;
};

module.exports = { findByCredentials };
