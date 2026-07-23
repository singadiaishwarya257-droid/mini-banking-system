# Mini Banking Management System

A beginner-friendly banking management application built with HTML5, CSS3, Bootstrap 5, JavaScript, Node.js, Express.js, and MySQL.

## Features
- Admin login
- Dashboard summary
- Customer management
- Account management
- Deposit and withdraw operations
- Transaction history

## Project Structure
- client/: frontend pages and scripts
- server/: Express.js backend with MVC structure
- database/: MySQL schema and sample data
- postman/: API collection

## Technologies Used
- HTML5
- CSS3
- Bootstrap 5
- JavaScript (Vanilla)
- Node.js
- Express.js
- MySQL

## Setup Instructions
1. Install XAMPP / WAMP / MySQL.
2. Start MySQL and Apache.
3. Import database/banking.sql into MySQL.
4. Open server folder and run:
   - npm install
   - npm start
5. Open http://localhost:3000 in your browser.

## Database Import Guide
1. Open phpMyAdmin or MySQL Workbench.
2. Create a database named mini_banking_db.
3. Import database/banking.sql.

## API Endpoints
- POST /login
- GET /customers
- POST /customers
- PUT /customers/:id
- DELETE /customers/:id
- GET /accounts
- POST /accounts
- POST /deposit
- POST /withdraw
- GET /transactions
- GET /dashboard

## Notes
- The app uses simple admin login with username: admin and password: admin123.
- For a production system, add password hashing and authentication middleware.
