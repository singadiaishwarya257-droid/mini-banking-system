CREATE DATABASE IF NOT EXISTS mini_banking_db;
USE mini_banking_db;

CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role VARCHAR(20) DEFAULT 'admin'
);

CREATE TABLE IF NOT EXISTS customers (
  customer_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  mobile VARCHAR(15) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  address VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS accounts (
  account_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  account_number VARCHAR(20) NOT NULL UNIQUE,
  account_type ENUM('Savings', 'Current') NOT NULL,
  balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  opening_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS transactions (
  transaction_id INT AUTO_INCREMENT PRIMARY KEY,
  account_id INT NOT NULL,
  transaction_type ENUM('deposit', 'withdraw') NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  description VARCHAR(255) DEFAULT 'Transaction',
  transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE CASCADE
);

INSERT INTO users (username, password, full_name, role) VALUES
('admin', 'admin123', 'System Administrator', 'admin');

INSERT INTO customers (full_name, mobile, email, address) VALUES
('Aman Sharma', '9876543210', 'aman@example.com', 'Delhi'),
('Priya Verma', '9876543211', 'priya@example.com', 'Mumbai'),
('Ravi Kumar', '9876543212', 'ravi@example.com', 'Chennai');

INSERT INTO accounts (customer_id, account_number, account_type, balance) VALUES
(1, 'ACC1001', 'Savings', 15000.00),
(2, 'ACC1002', 'Current', 25000.00),
(3, 'ACC1003', 'Savings', 18000.00);

INSERT INTO transactions (account_id, transaction_type, amount, description) VALUES
(1, 'deposit', 5000.00, 'Initial Deposit'),
(2, 'deposit', 10000.00, 'Initial Deposit'),
(3, 'withdraw', 2000.00, 'ATM Withdrawal');
