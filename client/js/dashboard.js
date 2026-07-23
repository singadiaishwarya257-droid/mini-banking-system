const API_BASE_URL = window.location.origin;
console.log("API_BASE_URL===>",API_BASE_URL)
async function loadDashboardSummary() {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboard`);
    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      throw new Error('The server returned an invalid response format.');
    }

    if (!response.ok || !data?.success) {
      throw new Error(data?.message || 'Failed to load dashboard');
    }

    document.getElementById('totalCustomers').textContent = data.data.totalCustomers;
    document.getElementById('totalAccounts').textContent = data.data.totalAccounts;
    document.getElementById('totalBalance').textContent = `₹${Number(data.data.totalBalance).toFixed(2)}`;
  } catch (error) {
    console.error(error);
    document.getElementById('alertBox').innerHTML = `<div class='alert alert-danger'>${error.message}</div>`;
  }
}

loadDashboardSummary();
