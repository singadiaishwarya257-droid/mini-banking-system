const API_BASE_URL = window.location.origin;
const accountForm = document.getElementById('accountForm');
const accountTableBody = document.getElementById('accountTableBody');
const alertBox = document.getElementById('alertBox');

function showAlert(message, type = 'danger') {
  alertBox.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
}

async function loadAccounts() {
  try {
    const response = await fetch(`${API_BASE_URL}/accounts`);
    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      throw new Error('The server returned an invalid response format.');
    }

    if (!response.ok || !data?.success) {
      throw new Error(data?.message || 'Failed to load accounts');
    }

    accountTableBody.innerHTML = '';
    data.data.forEach((account) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${account.account_id}</td>
        <td>${account.account_number}</td>
        <td>${account.full_name}</td>
        <td>${account.account_type}</td>
        <td>₹${Number(account.balance).toFixed(2)}</td>
        <td>${new Date(account.opening_date).toLocaleDateString()}</td>
      `;
      accountTableBody.appendChild(row);
    });
  } catch (error) {
    console.error(error);
    showAlert(error.message || 'Unable to connect to the database. Please start MySQL and import the schema.');
  }
}

accountForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    customer_id: document.getElementById('customerId').value,
    account_type: document.getElementById('accountType').value,
    opening_balance: document.getElementById('openingBalance').value
  };

  if (!payload.customer_id || payload.opening_balance === '') {
    showAlert('Please fill all fields');
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/accounts`, {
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
      throw new Error(data?.message || 'Account creation failed');
    }

    showAlert(data.message, 'success');
    accountForm.reset();
    loadAccounts();
  } catch (error) {
    console.error(error);
    showAlert(error.message);
  }
});

loadAccounts();
