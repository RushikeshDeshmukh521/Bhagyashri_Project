document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    // Handle Auth state for DESKTOP navbar
    const updateDesktopAuth = () => {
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
    };

    // Handle Auth state for MOBILE menu
    const updateMobileMenuAuth = () => {
        const token = localStorage.getItem('token');
        const authItems = document.querySelectorAll('.auth-item');
        const userItems = document.querySelectorAll('.user-item');

        if (token) {
            authItems.forEach(item => item.style.display = 'none');
            userItems.forEach(item => item.style.display = 'block');
        } else {
            authItems.forEach(item => item.style.display = 'block');
            userItems.forEach(item => item.style.display = 'none');
        }
    };

    updateDesktopAuth();
    updateMobileMenuAuth();

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navLinks.classList.toggle('active');
            menuToggle.classList.toggle('is-active', isOpen);
            document.body.classList.toggle('menu-open', isOpen);

            if (isOpen) updateMobileMenuAuth();
        });

        // Close menu when clicking any link inside it
        navLinks.addEventListener('click', (e) => {
            if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON' || e.target.closest('a') || e.target.closest('button')) {
                // Delay closing the menu to allow navigation click to register on mobile devices
                setTimeout(() => {
                    navLinks.classList.remove('active');
                    menuToggle.classList.remove('is-active');
                    document.body.classList.remove('menu-open');
                }, 300);
            }
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('active') &&
                !navLinks.contains(e.target) &&
                !menuToggle.contains(e.target)) {
                navLinks.classList.remove('active');
                menuToggle.classList.remove('is-active');
                document.body.classList.remove('menu-open');
            }
        });
    }

    // Handle logout from mobile menu (for all logout buttons in header)
    document.querySelectorAll('#logoutBtn, #mobileLogoutBtn').forEach(btn => {
        btn.addEventListener('click', () => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/';
        });
    });
});
