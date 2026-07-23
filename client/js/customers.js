const API_BASE_URL = window.location.origin;
const customerForm = document.getElementById('customerForm');
const customerTableBody = document.getElementById('customerTableBody');
const alertBox = document.getElementById('alertBox');
const cancelEditButton = document.getElementById('cancelEdit');

function showAlert(message, type = 'danger') {
  alertBox.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
}

function resetForm() {
  customerForm.reset();
  document.getElementById('customerId').value = '';
}

async function loadCustomers() {
  try {
    const response = await fetch(`${API_BASE_URL}/customers`);
    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      throw new Error('The server returned an invalid response format.');
    }

    if (!response.ok || !data?.success) {
      throw new Error(data?.message || 'Failed to load customers');
    }

    customerTableBody.innerHTML = '';
    data.data.forEach(
      
      (customer) => {

      // console.log(customer.customer_id)
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${customer.customer_id}</td>
        <td>${customer.full_name}</td>
        <td>${customer.mobile}</td>
        <td>${customer.email}</td>
        <td>${customer.address}</td>
        <td>
          <button class="btn btn-sm btn-warning me-2" onclick="editCustomer(${customer.customer_id})">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteCustomer(${customer.customer_id})">Delete</button>
        </td>
      `;
      customerTableBody.appendChild(row);
    }
  
  );
  } catch (error) {
    console.error(error);
    showAlert(error.message || 'Unable to connect to the database. Please start MySQL and import the schema.');
  }
}

window.editCustomer = async (id) => {
  // console.log(id);
  try {
    const response = await fetch(`${API_BASE_URL}/customers`);
    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      throw new Error('The server returned an invalid response format.');
    }

    const customer = data?.data?.find((item) => item.customer_id === id);
console.log('edit form data===>',customer)
    if (!customer) {
      throw new Error('Customer not found');
    }

    console.log(document.getElementById('fullName').value)

    document.getElementById('customerId').value = customer.customer_id;
    document.getElementById('fullName').value = customer.full_name;
    document.getElementById('mobile').value = customer.mobile;
    document.getElementById('email').value = customer.email;
    document.getElementById('address').value = customer.address;
  } catch (error) {
    console.error(error);
    showAlert(error.message);
  }
};

window.deleteCustomer = async (id) => {
  if (!confirm('Delete this customer?')) return;

  try {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, { method: 'DELETE' });
    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      throw new Error('The server returned an invalid response format.');
    }

    if (!response.ok || !data?.success) {
      throw new Error(data?.message || 'Delete failed');
    }

    showAlert(data.message, 'success');
    loadCustomers();
  } catch (error) {
    console.error(error);
    showAlert(error.message);
  }
};

customerForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const customerId = document.getElementById('customerId').value;
  const payload = {
    full_name: document.getElementById('fullName').value.trim(),
    mobile: document.getElementById('mobile').value.trim(),
    email: document.getElementById('email').value.trim(),
    address: document.getElementById('address').value.trim()
  };

  if (!payload.full_name || !payload.mobile || !payload.email || !payload.address) {
    showAlert('Please fill all fields');
    return;
  }

  try {
    const response = customerId
      ? await fetch(`${API_BASE_URL}/customers/${customerId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      : await fetch(`${API_BASE_URL}/customers`, {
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
      throw new Error(data?.message || 'Operation failed');
    }

    showAlert(data.message, 'success');
    resetForm();
    loadCustomers();
  } catch (error) {
    console.error(error);
    showAlert(error.message);
  }
});

cancelEditButton.addEventListener('click', resetForm);
loadCustomers();
