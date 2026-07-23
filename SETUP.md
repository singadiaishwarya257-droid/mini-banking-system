# Setup Instructions

## 1. Install MySQL
- Install XAMPP, WAMP, or a standalone MySQL server.
- Start the MySQL service.

## 2. Create the Database
- Open phpMyAdmin or MySQL Workbench.
- Create a database named mini_banking_db.
- Import the SQL file from database/banking.sql.

## 3. Configure the Server
- Open the server folder.
- Update the values in server/.env if needed.

## 4. Install Dependencies
Run:
```bash
cd server
npm install
```

## 5. Start the Server
Run:
```bash
npm start
```

## 6. Open the Frontend
Open your browser at:
```text
http://localhost:3000
```

## 7. Login Credentials
- Username: admin
- Password: admin123
