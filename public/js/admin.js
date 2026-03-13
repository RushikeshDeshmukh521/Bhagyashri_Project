// Admin JavaScript utilities
const API_URL = `${window.location.origin}/api`;
const token = localStorage.getItem('adminToken');
const user = JSON.parse(localStorage.getItem('adminUser') || '{}');

// Check admin access
function checkAdminAccess() {
    if (!token || !user.isAdmin) {
        window.location.href = '/admin/login.html';
        return false;
    }
    // Set up a global interceptor for fetch to handle 401s if possible
    // For now, we'll just advise using a wrapper or check status in pages.
    return true;
}

// Global error handler for 401
async function handleApiResponse(response) {
    if (response.status === 401) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        window.location.href = '/admin/login.html';
        return null;
    }
    return response.json();
}

// Logout
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');

    const handleLogout = (e) => {
        if (e) e.preventDefault();
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        window.location.href = '/admin/login.html';
    };

    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    if (mobileLogoutBtn) mobileLogoutBtn.addEventListener('click', handleLogout);
});

// Show success message
function showSuccess(message) {
    alert('✅ ' + message);
}

// Show error message
function showError(message) {
    alert('❌ ' + message);
}

// Format date
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Format currency
function formatCurrency(amount) {
    return '₹' + parseFloat(amount).toLocaleString('en-IN');
}
