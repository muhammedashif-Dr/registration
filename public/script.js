const API_URL = 'http://localhost:3000/api';

// Helper: Show Alert
function showAlert(elementId, message, type = 'success') {
    const alertBox = document.getElementById(elementId);
    if (alertBox) {
        alertBox.textContent = message;
        alertBox.className = `alert alert-${type}`;
        alertBox.style.display = 'block';
        setTimeout(() => {
            alertBox.style.display = 'none';
        }, 5000);
    }
}

// Handle Login
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('role', data.role);
                showAlert('login-alert', 'Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    if (data.role === 'admin') {
                        window.location.href = 'admin.html';
                    } else {
                        window.location.href = 'dashboard.html';
                    }
                }, 1500);
            } else {
                showAlert('login-alert', data.message, 'error');
            }
        } catch (error) {
            showAlert('login-alert', 'Server error. Please try again.', 'error');
        }
    });
}

// Handle Register (Signup)
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();

            if (response.ok) {
                showAlert('auth-alert', 'Registration successful! You can now login.', 'success');
                registerForm.reset();
            } else {
                showAlert('auth-alert', data.message || 'Registration failed.', 'error');
            }
        } catch (error) {
            showAlert('auth-alert', 'Server error. Please try again.', 'error');
        }
    });
}

// Handle Dashboard (Add Participant)
const participantForm = document.getElementById('participant-form');
if (participantForm) {
    participantForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const college = document.getElementById('college').value;
        const event = document.getElementById('event').value;
        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`${API_URL}/participants`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name, college, event })
            });
            const data = await response.json();

            if (response.ok) {
                showAlert('dashboard-alert', 'Details submitted successfully!', 'success');
                participantForm.reset();
                loadMyDetails(); // Refresh table
            } else {
                showAlert('dashboard-alert', data.message || 'Submission failed.', 'error');
            }
        } catch (error) {
            showAlert('dashboard-alert', 'Server error.', 'error');
        }
    });
}

// Load User Details
async function loadMyDetails() {
    const tableBody = document.querySelector('#my-details-table tbody');
    if (!tableBody) return;

    const token = localStorage.getItem('token');
    try {
        const response = await fetch(`${API_URL}/participants/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();

        if (response.ok) {
            tableBody.innerHTML = '';
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="3">No registrations found.</td></tr>';
                return;
            }
            data.forEach(item => {
                const row = `<tr>
                    <td>${item.name}</td>
                    <td>${item.college}</td>
                    <td>${item.event}</td>
                </tr>`;
                tableBody.innerHTML += row;
            });
        }
    } catch (error) {
        console.error('Error loading details:', error);
    }
}

// Load Admin Data
async function loadAllParticipants() {
    const tableBody = document.querySelector('#admin-table tbody');
    if (!tableBody) return;

    const token = localStorage.getItem('token');
    try {
        const response = await fetch(`${API_URL}/admin/participants`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();

        if (response.ok) {
            tableBody.innerHTML = '';
            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="5">No participants found.</td></tr>';
                return;
            }
            data.forEach(item => {
                const row = `<tr>
                    <td>${item.id}</td>
                    <td>${item.username}</td>
                    <td>${item.name}</td>
                    <td>${item.college}</td>
                    <td>${item.event}</td>
                </tr>`;
                tableBody.innerHTML += row;
            });
        } else {
            showAlert('admin-alert', 'Failed to load data. You might not be admin.', 'error');
        }
    } catch (error) {
        console.error('Error loading admin data:', error);
    }
}

// Logout
const logoutBtns = document.querySelectorAll('.logout-btn');
logoutBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        window.location.href = 'login.html';
    });
});
