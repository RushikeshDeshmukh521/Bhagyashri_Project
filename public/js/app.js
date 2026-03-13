// API Base URL - Automatically detects the current port and host
const API_URL = `${window.location.origin}/api`;
// Check authentication status
function checkAuth() {
    const token = localStorage.getItem('token');
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');

    if (token) {
        if (authButtons) authButtons.style.display = 'none';
        if (userMenu) userMenu.style.display = 'flex';
    } else {
        if (authButtons) authButtons.style.display = 'flex';
        if (userMenu) userMenu.style.display = 'none';
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Fetch and display courses
async function loadCourses(category = null, searchQuery = null) {
    const container = document.getElementById('courseContainer');
    if (!container) return; // Silent return if container doesn't exist on this page

    try {
        let url = `${API_URL}/courses`;
        const params = new URLSearchParams();

        if (category) params.append('category', category);
        if (searchQuery) url = `${API_URL}/courses/search?q=${encodeURIComponent(searchQuery)}`;
        else if (params.toString()) url += '?' + params.toString();

        const response = await fetch(url);
        const data = await response.json();

        if (data.courses && data.courses.length > 0) {
            displayCourses(data.courses);
        } else {
            container.innerHTML = '<p style="text-align: center; color: #6b7280;">No courses found</p>';
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        container.innerHTML = '<p style="text-align: center; color: #ef4444;">Failed to load courses</p>';
    }
}

// Display courses in grid
function displayCourses(courses) {
    const container = document.getElementById('courseContainer');
    if (!container) return;

    const grid = document.createElement('div');
    grid.className = 'course-grid';

    courses.forEach(course => {
        const card = document.createElement('div');
        card.className = 'course-card';

        // Ensure price is a number
        const price = Number(course.price) || 0;

        card.innerHTML = `
      ${course.is_free
                ? '<span class="course-badge badge-free">Free</span>'
                : '<span class="course-badge badge-paid">Paid</span>'}
      <img src="${course.thumbnail_url || '/uploads/default-course.jpg'}" alt="${course.title}" class="course-thumbnail">
      <div class="course-content">
        <div class="course-category">${course.category}</div>
        <h3>${course.title}</h3>
        <p>${course.description ? course.description.substring(0, 100) + '...' : 'Comprehensive course to help you succeed'}</p>
        <div class="course-footer">
          <div class="course-price ${course.is_free ? 'free' : ''}">
            ${course.is_free ? 'FREE' : '₹' + price.toFixed(0)}
          </div>
          <a href="/course-detail.html?id=${course.id}" class="btn-enroll">View Details</a>
        </div>
      </div>
    `;

        grid.appendChild(card);
    });

    container.innerHTML = '';
    container.appendChild(grid);
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadCourses();

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Search functionality
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => {
            const query = searchInput.value.trim();
            if (query) {
                loadCourses(null, query);
            }
        });

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const query = searchInput.value.trim();
                if (query) {
                    loadCourses(null, query);
                }
            }
        });
    }

    // Category filtering
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.getAttribute('data-category');
            loadCourses(category);

            // Scroll to courses section
            document.getElementById('courses').scrollIntoView({ behavior: 'smooth' });
        });
    });
});
