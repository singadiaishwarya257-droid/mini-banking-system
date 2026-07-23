require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const logger = require('./middleware/logger');

const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const accountRoutes = require('./routes/accountRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('port', PORT);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

app.use(express.static(path.join(__dirname, '..', 'client')));

app.get('/', (req, res) => {
  res.redirect('/login.html');
});

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Mini Banking API is running' });
});

app.use(authRoutes);
app.use(customerRoutes);
app.use(accountRoutes);
app.use(transactionRoutes);
app.use(dashboardRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Something went wrong on the server'
  });
});

app.listen(PORT, () => {
  console.log(`Mini Banking server is running on http://localhost:${PORT}`);
});

module.exports = app;
