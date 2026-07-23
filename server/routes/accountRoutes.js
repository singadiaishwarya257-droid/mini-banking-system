const express = require('express');
const { getAccounts, createAccount } = require('../controllers/accountController');

const router = express.Router();

router.get('/accounts', getAccounts);
router.post('/accounts', createAccount);

module.exports = router;
