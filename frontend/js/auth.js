// ==================== AUTH CONFIGURATION ====================
const API_BASE_URL = 'http://localhost:5000';

// ==================== REGISTER PAGE ====================
if (document.getElementById('registerForm')) {
    document.getElementById('registerForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const age = parseInt(document.getElementById('age').value);
        const weight = parseFloat(document.getElementById('weight').value);
        const height = parseFloat(document.getElementById('height').value);
        const goal = document.getElementById('goal').value;
        const diet = document.getElementById('diet').value;

        // Validation
        if (password !== confirmPassword) {
            showError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            showError('Password must be at least 6 characters');
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    age,
                    weight,
                    height,
                    goal,
                    diet_preference: diet
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Store user info
                localStorage.setItem('user_id', data.user.id);
                localStorage.setItem('user_name', data.user.name);
                
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            } else {
                showError(data.error || 'Registration failed');
            }
        } catch (error) {
            showError('Network error. Please check if the server is running.');
            console.error('Registration error:', error);
        }
    });
}

// ==================== LOGIN PAGE ====================
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Store user info
                localStorage.setItem('user_id', data.user.id);
                localStorage.setItem('user_name', data.user.name || 'User');
                
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            } else {
                showError(data.error || 'Login failed');
            }
        } catch (error) {
            showError('Network error. Please check if the server is running.');
            console.error('Login error:', error);
        }
    });
}

// ==================== HELPER FUNCTIONS ====================
function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.add('show');
        
        // Hide error after 5 seconds
        setTimeout(() => {
            errorDiv.classList.remove('show');
        }, 5000);
    }
}

function checkAuth() {
    const userId = localStorage.getItem('user_id');
    if (!userId) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function logout() {
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_name');
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

// ==================== LOGOUT BUTTON ====================
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
}

// ==================== CHECK AUTH ON PROTECTED PAGES ====================
// Add this check to pages that require login
if (window.location.pathname.includes('dashboard.html') || 
    window.location.pathname.includes('chat.html') || 
    window.location.pathname.includes('progress.html')) {
    // This will be handled in each page's JS file
}
