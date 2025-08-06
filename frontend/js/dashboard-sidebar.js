class DashboardSidebar {
    constructor() {
        this.sidebar = document.getElementById('sidebar');
        this.sidebarCollapse = document.getElementById('sidebarCollapse');
        this.content = document.getElementById('content');
        this.initializeSidebar();
    }

    initializeSidebar() {
        // Add ARIA attributes for accessibility
        this.sidebar.setAttribute('aria-expanded', 'true');
        this.sidebarCollapse?.setAttribute('aria-label', 'Toggle Sidebar');

        // Toggle sidebar
        this.sidebarCollapse?.addEventListener('click', () => {
            this.toggleSidebar();
        });

        // Add hover animations for sidebar items
        document.querySelectorAll('.components li a').forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.classList.add('hovered');
            });
            item.addEventListener('mouseleave', () => {
                item.classList.remove('hovered');
            });
        });

        // Handle navigation items
        document.querySelectorAll('.components li a').forEach(item => {
            item.addEventListener('click', (e) => {
                this.handleNavigation(e);
            });
        });

        // Handle logout
        document.getElementById('logoutBtn')?.addEventListener('click', () => {
            this.handleLogout();
        });

        // Handle responsive behavior
        this.handleResponsive();
    }

    toggleSidebar() {
        this.sidebar.classList.toggle('active');
        this.content.classList.toggle('active');
        this.sidebar.style.transition = 'all 0.3s ease-in-out';
        this.content.style.transition = 'all 0.3s ease-in-out';
    }

    handleNavigation(e) {
        e.preventDefault();
        
        // Remove active class from all items
        document.querySelectorAll('.components li').forEach(item => {
            item.classList.remove('active');
        });

        // Add active class to clicked item
        e.target.closest('li').classList.add('active');

        // Handle page navigation
        const page = e.target.dataset.page;
        if (page) {
            this.navigateToPage(page);
        }

        // Close sidebar on mobile after navigation
        if (window.innerWidth <= 768) {
            this.sidebar.classList.add('active');
        }
    }

    navigateToPage(page) {
        // Add your page navigation logic here
        console.log(`Navigating to ${page}`);
    }

    handleLogout() {
        Swal.fire({
            title: 'Logout',
            text: 'Are you sure you want to logout?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, logout',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                // Clear storage and redirect to login
                localStorage.clear();
                sessionStorage.clear();
                window.location.href = 'login.html';
            }
        });
    }

    handleResponsive() {
        const handleResize = () => {
            if (window.innerWidth <= 768) {
                this.sidebar.classList.add('active');
                this.content.classList.add('active');
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize(); // Initial check
    }
}

// Initialize sidebar
const dashboardSidebar = new DashboardSidebar();