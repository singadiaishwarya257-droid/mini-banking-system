const http = require('http');

const payload = JSON.stringify({ customer_id: '1', account_type: 'Savings', opening_balance: '1000' });

const req = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/accounts',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload)
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('status=' + res.statusCode);
    console.log(data);
  });
});

req.on('error', (err) => {
  console.error(err);
  process.exit(1);
});

req.write(payload);
req.end();
