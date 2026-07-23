const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mini_banking_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const fallbackFile = path.join(__dirname, '..', 'data', 'fallback-db.json');
let pool = null;
let initializationPromise = null;
let fallbackMode = false;
let fallbackState = null;

function ensureFallbackState() {
  if (fallbackState) {
    return fallbackState;
  }

  if (fs.existsSync(fallbackFile)) {
    fallbackState = JSON.parse(fs.readFileSync(fallbackFile, 'utf8'));
  } else {
    fallbackState = {
      users: [
        {
          user_id: 1,
          username: 'admin',
          password: 'admin123',
          full_name: 'System Administrator',
          role: 'admin'
        }
      ],
      customers: [
        {
          customer_id: 1,
          full_name: 'Aman Sharma',
          mobile: '9876543210',
          email: 'aman@example.com',
          address: 'Delhi'
        },
        {
          customer_id: 2,
          full_name: 'Priya Verma',
          mobile: '9876543211',
          email: 'priya@example.com',
          address: 'Mumbai'
        },
        {
          customer_id: 3,
          full_name: 'Ravi Kumar',
          mobile: '9876543212',
          email: 'ravi@example.com',
          address: 'Chennai'
        }
      ],
      accounts: [],
      transactions: []
    };
  }

  return fallbackState;
}

function saveFallbackState() {
  fs.mkdirSync(path.dirname(fallbackFile), { recursive: true });
  fs.writeFileSync(fallbackFile, JSON.stringify(fallbackState, null, 2));
}

function executeFallbackQuery(sql, params = []) {
  const state = ensureFallbackState();
  const normalizedSql = sql.trim();

  if (normalizedSql === 'SELECT * FROM users WHERE username = ? AND password = ?') {
    const rows = state.users.filter((user) => user.username === params[0] && user.password === params[1]);
    return [rows];
  }

  if (normalizedSql === 'SELECT COUNT(*) AS count FROM users') {
    return [[{ count: state.users.length }]];
  }

  if (normalizedSql === 'SELECT COUNT(*) AS count FROM customers') {
    return [[{ count: state.customers.length }]];
  }

  if (normalizedSql === 'SELECT * FROM customers ORDER BY customer_id ASC') {
    console.log(normalizedSql)
    return [state.customers.slice().sort((a, b) => b.customer_id - a.customer_id)];
  }

  if (normalizedSql === 'INSERT INTO customers (full_name, mobile, email, address) VALUES (?, ?, ?, ?)') {
    const nextId = state.customers.length > 0 ? Math.max(...state.customers.map((item) => item.customer_id)) + 1 : 1;
    const customer = {
      customer_id: nextId,
      full_name: params[0],
      mobile: params[1],
      email: params[2],
      address: params[3]
    };
    state.customers.push(customer);
    saveFallbackState();
    return [{ insertId: customer.customer_id, affectedRows: 1 }];
  }

  if (normalizedSql === 'UPDATE customers SET full_name = ?, mobile = ?, email = ?, address = ? WHERE customer_id = ?') {
    state.customers = state.customers.map((customer) => {
      if (customer.customer_id === Number(params[4])) {
        return {
          ...customer,
          full_name: params[0],
          mobile: params[1],
          email: params[2],
          address: params[3]
        };
      }
      return customer;
    });
    saveFallbackState();
    return [{ affectedRows: 1 }];
  }

  if (normalizedSql === 'SELECT account_id FROM accounts WHERE customer_id = ?') {
    const rows = state.accounts.filter((account) => account.customer_id === Number(params[0]));
    return [rows];
  }

  if (normalizedSql === 'DELETE FROM customers WHERE customer_id = ?') {
    state.customers = state.customers.filter((customer) => customer.customer_id !== Number(params[0]));
    saveFallbackState();
    return [{ affectedRows: 1 }];
  }

  if (normalizedSql.startsWith('SELECT a.account_id, a.account_number, a.account_type, a.balance, a.opening_date, c.customer_id, c.full_name')) {
    const rows = state.accounts
      .slice()
      .sort((a, b) => b.account_id - a.account_id)
      .map((account) => {
        const customer = state.customers.find((item) => item.customer_id === account.customer_id);
        return {
          account_id: account.account_id,
          account_number: account.account_number,
          account_type: account.account_type,
          balance: account.balance,
          opening_date: account.opening_date,
          customer_id: customer ? customer.customer_id : account.customer_id,
          full_name: customer ? customer.full_name : ''
        };
      });
    return [rows];
  }

  if (normalizedSql === 'INSERT INTO accounts (customer_id, account_number, account_type, balance) VALUES (?, ?, ?, ?)') {
    const nextId = state.accounts.length > 0 ? Math.max(...state.accounts.map((item) => item.account_id)) + 1 : 1;
    const account = {
      account_id: nextId,
      customer_id: Number(params[0]),
      account_number: params[1],
      account_type: params[2],
      balance: Number(params[3]),
      opening_date: new Date().toISOString()
    };
    state.accounts.push(account);
    saveFallbackState();
    return [{ insertId: account.account_id, affectedRows: 1 }];
  }

  if (normalizedSql === 'SELECT customer_id FROM customers WHERE customer_id = ?') {
    const rows = state.customers.filter((customer) => customer.customer_id === Number(params[0]));
    return [rows];
  }

  if (normalizedSql === 'SELECT balance FROM accounts WHERE account_id = ?') {
    const account = state.accounts.find((item) => item.account_id === Number(params[0]));
    return [account ? [{ balance: account.balance }] : []];
  }

  if (normalizedSql === 'UPDATE accounts SET balance = ? WHERE account_id = ?') {
    state.accounts = state.accounts.map((account) => {
      if (account.account_id === Number(params[1])) {
        return { ...account, balance: Number(params[0]) };
      }
      return account;
    });
    saveFallbackState();
    return [{ affectedRows: 1 }];
  }

  if (normalizedSql === 'INSERT INTO transactions (account_id, transaction_type, amount, description, transaction_date) VALUES (?, ?, ?, ?, NOW())') {
    const nextId = state.transactions.length > 0 ? Math.max(...state.transactions.map((item) => item.transaction_id)) + 1 : 1;
    const transaction = {
      transaction_id: nextId,
      account_id: Number(params[0]),
      transaction_type: params[1],
      amount: Number(params[2]),
      description: params[3],
      transaction_date: new Date().toISOString()
    };
    state.transactions.push(transaction);
    saveFallbackState();
    return [{ insertId: transaction.transaction_id, affectedRows: 1 }];
  }

  if (normalizedSql.startsWith('SELECT t.transaction_id, t.transaction_type, t.amount, t.description, t.transaction_date, a.account_number, c.full_name')) {
    const rows = state.transactions
      .slice()
      .sort((a, b) => b.transaction_id - a.transaction_id)
      .map((transaction) => {
        const account = state.accounts.find((item) => item.account_id === transaction.account_id);
        const customer = account ? state.customers.find((item) => item.customer_id === account.customer_id) : null;
        return {
          transaction_id: transaction.transaction_id,
          transaction_type: transaction.transaction_type,
          amount: transaction.amount,
          description: transaction.description,
          transaction_date: transaction.transaction_date,
          account_number: account ? account.account_number : '',
          full_name: customer ? customer.full_name : ''
        };
      });
    return [rows];
  }

  if (normalizedSql === 'SELECT COUNT(*) AS totalCustomers FROM customers') {
    return [[{ totalCustomers: state.customers.length }]];
  }

  if (normalizedSql === 'SELECT COUNT(*) AS totalAccounts FROM accounts') {
    return [[{ totalAccounts: state.accounts.length }]];
  }

  if (normalizedSql === 'SELECT COALESCE(SUM(balance), 0) AS totalBalance FROM accounts') {
    const totalBalance = state.accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0);
    return [[{ totalBalance }]];
  }

  throw new Error(`Unsupported fallback query: ${sql}`);
}

async function initializeDatabase() {
  if (pool) {
    return pool;
  }

  if (!initializationPromise) {
    initializationPromise = (async () => {
      try {
        const adminConnection = await mysql.createConnection({
          host: dbConfig.host,
          port: dbConfig.port,
          user: dbConfig.user,
          password: dbConfig.password
        });

        try {
          await adminConnection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
          await adminConnection.query(`USE ${dbConfig.database}`);

          await adminConnection.query(`
            CREATE TABLE IF NOT EXISTS users (
              user_id INT AUTO_INCREMENT PRIMARY KEY,
              username VARCHAR(50) NOT NULL UNIQUE,
              password VARCHAR(100) NOT NULL,
              full_name VARCHAR(100) NOT NULL,
              role VARCHAR(20) DEFAULT 'admin'
            )
          `);

          await adminConnection.query(`
            CREATE TABLE IF NOT EXISTS customers (
              customer_id INT AUTO_INCREMENT PRIMARY KEY,
              full_name VARCHAR(100) NOT NULL,
              mobile VARCHAR(15) NOT NULL UNIQUE,
              email VARCHAR(100) NOT NULL UNIQUE,
              address VARCHAR(255) NOT NULL,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
          `);

          await adminConnection.query(`
            CREATE TABLE IF NOT EXISTS accounts (
              account_id INT AUTO_INCREMENT PRIMARY KEY,
              customer_id INT NOT NULL,
              account_number VARCHAR(20) NOT NULL UNIQUE,
              account_type ENUM('Savings', 'Current') NOT NULL,
              balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
              opening_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
            )
          `);

          await adminConnection.query(`
            CREATE TABLE IF NOT EXISTS transactions (
              transaction_id INT AUTO_INCREMENT PRIMARY KEY,
              account_id INT NOT NULL,
              transaction_type ENUM('deposit', 'withdraw') NOT NULL,
              amount DECIMAL(12,2) NOT NULL,
              description VARCHAR(255) DEFAULT 'Transaction',
              transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE CASCADE
            )
          `);

          const [userRows] = await adminConnection.query('SELECT COUNT(*) AS count FROM users');
          if (userRows[0].count === 0) {
            await adminConnection.query(
              'INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)',
              ['admin', 'admin123', 'System Administrator', 'admin']
            );
          }

          const [customerRows] = await adminConnection.query('SELECT COUNT(*) AS count FROM customers');
          if (customerRows[0].count === 0) {
            await adminConnection.query(
              'INSERT INTO customers (full_name, mobile, email, address) VALUES (?, ?, ?, ?)',
              ['Aman Sharma', '9876543210', 'aman@example.com', 'Delhi']
            );
            await adminConnection.query(
              'INSERT INTO customers (full_name, mobile, email, address) VALUES (?, ?, ?, ?)',
              ['Priya Verma', '9876543211', 'priya@example.com', 'Mumbai']
            );
            await adminConnection.query(
              'INSERT INTO customers (full_name, mobile, email, address) VALUES (?, ?, ?, ?)',
              ['Ravi Kumar', '9876543212', 'ravi@example.com', 'Chennai']
            );
          }

          pool = mysql.createPool(dbConfig);
          return pool;
        } finally {
          await adminConnection.end();
        }
      } catch (error) {
        fallbackMode = true;
        ensureFallbackState();
        return null;
      }
    })();
  }

  return initializationPromise;
}

const db = {
  async query(sql, params = []) {
    const activePool = await initializeDatabase();
    if (activePool) {
      return activePool.query(sql, params);
    }
    return executeFallbackQuery(sql, params);
  },
  async getConnection() {
    if (pool) {
      return pool.getConnection();
    }
    return null;
  }
};

module.exports = db;
