document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.querySelector('.admin-sidebar');
    if (!sidebar) return;

    // Create toggle button if it doesn't exist
    let toggleBtn = document.querySelector('.admin-sidebar-toggle');
    if (!toggleBtn) {
        toggleBtn = document.createElement('button');
        toggleBtn.className = 'admin-sidebar-toggle';
        toggleBtn.innerHTML = `
            <div class="hamburger-box">
                <div class="hamburger-inner"></div>
            </div>
        `;
        toggleBtn.setAttribute('aria-label', 'Toggle Sidebar');
        document.body.appendChild(toggleBtn);
    }

    // Toggle logic
    const toggleSidebar = (e) => {
        if (e) e.stopPropagation();
        const isOpen = sidebar.classList.toggle('active');
        document.body.classList.toggle('sidebar-open', isOpen);
        toggleBtn.classList.toggle('is-active', isOpen);
    };

    toggleBtn.addEventListener('click', toggleSidebar);

    // Close sidebar when clicking outside
    document.addEventListener('click', (e) => {
        if (sidebar.classList.contains('active') &&
            !sidebar.contains(e.target) &&
            !toggleBtn.contains(e.target)) {
            closeSidebar();
        }
    });

    // Close sidebar on link click (mobile)
    sidebar.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                setTimeout(() => {
                    closeSidebar();
                }, 300);
            }
        });
    });

    function closeSidebar() {
        sidebar.classList.remove('active');
        document.body.classList.remove('sidebar-open');
        toggleBtn.classList.remove('is-active');
    }

    // Handle window resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            closeSidebar();
        }
    });
});
