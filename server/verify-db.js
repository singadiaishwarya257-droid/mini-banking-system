const db = require('./config/db');

(async () => {
  try {
    const [rows] = await db.query('SELECT account_id, account_number, customer_id, account_type, balance FROM accounts ORDER BY account_id DESC');
    console.log(JSON.stringify(rows, null, 2));
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
