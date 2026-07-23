const API_BASE_URL = window.location.origin;

const loginForm = document.getElementById('loginForm');
const alertBox = document.getElementById('alertBox');

function showAlert(message, type = 'danger') {
  alertBox.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!username || !password) {
    showAlert('Please enter both username and password');
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      showAlert('The server returned an invalid response format.');
      return;
    }

    if (!response.ok || !data?.success) {
      showAlert(data?.message || 'Login failed');
      return;
    }

    showAlert('Login successful', 'success');
    window.location.href = 'dashboard.html';
  } catch (error) {
    console.error(error);
    showAlert('Unable to connect to the server');
  }
});
