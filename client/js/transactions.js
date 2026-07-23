const API_BASE_URL = window.location.origin;
const depositForm = document.getElementById('depositForm');
const withdrawForm = document.getElementById('withdrawForm');
const transactionTableBody = document.getElementById('transactionTableBody');
const alertBox = document.getElementById('alertBox');

function showAlert(message, type = 'danger') {
  alertBox.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
}

async function loadTransactions() {
  try {
    const response = await fetch(`${API_BASE_URL}/transactions`);
    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      throw new Error('The server returned an invalid response format.');
    }

    if (!response.ok || !data?.success) {
      throw new Error(data?.message || 'Failed to load transactions');
    }

    transactionTableBody.innerHTML = '';
    data.data.forEach((transaction) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${transaction.transaction_id}</td>
        <td>${transaction.full_name}</td>
        <td>${transaction.account_number}</td>
        <td>${transaction.transaction_type}</td>
        <td>₹${Number(transaction.amount).toFixed(2)}</td>
        <td>${transaction.description}</td>
        <td>${new Date(transaction.transaction_date).toLocaleString()}</td>
      `;
      transactionTableBody.appendChild(row);
    });
  } catch (error) {
    console.error(error);
    showAlert(error.message);
  }
}

depositForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    account_id: document.getElementById('depositAccountId').value,
    amount: document.getElementById('depositAmount').value,
    description: document.getElementById('depositDescription').value
  };

  try {
    const response = await fetch(`${API_BASE_URL}/deposit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      throw new Error('The server returned an invalid response format.');
    }

    if (!response.ok || !data?.success) {
      throw new Error(data?.message || 'Deposit failed');
    }

    showAlert(data.message, 'success');
    depositForm.reset();
    loadTransactions();
  } catch (error) {
    console.error(error);
    showAlert(error.message);
  }
});

withdrawForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    account_id: document.getElementById('withdrawAccountId').value,
    amount: document.getElementById('withdrawAmount').value,
    description: document.getElementById('withdrawDescription').value
  };

  try {
    const response = await fetch(`${API_BASE_URL}/withdraw`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      throw new Error('The server returned an invalid response format.');
    }

    if (!response.ok || !data?.success) {
      throw new Error(data?.message || 'Withdrawal failed');
    }

    showAlert(data.message, 'success');
    withdrawForm.reset();
    loadTransactions();
  } catch (error) {
    console.error(error);
    showAlert(error.message);
  }
});

loadTransactions();
