class DashboardSidebar {
    constructor() {
        this.sidebar = document.getElementById('sidebar');
        this.sidebarCollapse = document.getElementById('sidebarCollapse');
        this.content = document.getElementById('content');

        // Bind the outside click handler
        this.boundHandleOutsideClick = this.handleOutsideClick.bind(this);

        this.initializeSidebar();
    }

    initializeSidebar() {
        this.sidebar.setAttribute('aria-expanded', 'true');
        this.sidebarCollapse?.setAttribute('aria-label', 'Toggle Sidebar');

        this.sidebarCollapse?.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent immediate outside click
            this.toggleSidebar();
        });

        document.querySelectorAll('.components li a').forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.classList.add('hovered');
            });
            item.addEventListener('mouseleave', () => {
                item.classList.remove('hovered');
            });
            item.addEventListener('click', (e) => this.handleNavigation(e));
        });

        document.getElementById('logoutBtn')?.addEventListener('click', () => {
            this.handleLogout();
        });

        this.handleResponsive();
    }

    toggleSidebar() {
        const isActive = this.sidebar.classList.contains('active');
        this.sidebar.classList.toggle('active');
        this.content.classList.toggle('active');
        this.sidebar.style.transition = 'all 0.3s ease-in-out';
        this.content.style.transition = 'all 0.3s ease-in-out';

        if (!isActive) {
            // Now open – listen for outside click
            document.addEventListener('click', this.boundHandleOutsideClick);
        } else {
            // Now closed – remove listener
            document.removeEventListener('click', this.boundHandleOutsideClick);
        }
    }

    handleOutsideClick(event) {
        const isClickInsideSidebar = this.sidebar.contains(event.target);
        const isClickOnToggle = this.sidebarCollapse.contains(event.target);

        if (!isClickInsideSidebar && !isClickOnToggle) {
            this.sidebar.classList.remove('active');
            this.content.classList.remove('active');
            document.removeEventListener('click', this.boundHandleOutsideClick);
        }
    }

    handleNavigation(e) {
        e.preventDefault();

        document.querySelectorAll('.components li').forEach(item => {
            item.classList.remove('active');
        });

        e.target.closest('li').classList.add('active');

        const page = e.target.dataset.page;
        if (page) {
            this.navigateToPage(page);
        }

        if (window.innerWidth <= 768) {
            this.sidebar.classList.add('active');
        }
    }

    navigateToPage(page) {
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
        handleResize();
    }
}

const dashboardSidebar = new DashboardSidebar();
