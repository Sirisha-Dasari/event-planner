class SidebarMenu {
    constructor() {
        this.isOpen = false;
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.initializeSidebar();
    }

    initializeSidebar() {
        this.createSidebarHTML();
        this.setupEventListeners();
        this.loadUserPreferences();
        
        // Add this new line to handle the hamburger menu click
        document.querySelector('.navbar-toggler')?.addEventListener('click', () => {
            this.toggleSidebar();
        });
    }

    createSidebarHTML() {
        const sidebarHTML = `
            <div class="sidebar-wrapper" id="sidebarWrapper">
                <div class="sidebar-overlay" id="sidebarOverlay"></div>
                <div class="sidebar-menu">
                    <div class="sidebar-header">
                        <div class="user-info">
                            <div class="user-avatar">
                                <img src="../assets/default-avatar.png" id="userAvatar" alt="User Avatar">
                                <span class="status-indicator online"></span>
                            </div>
                            <div class="user-details">
                                <h5 id="userName">John Doe</h5>
                                <span id="userRole">Administrator</span>
                            </div>
                        </div>
                    </div>

                    <div class="sidebar-content">
                        <!-- Quick Actions -->
                        <div class="menu-section">
                            <h6 class="menu-title">Quick Actions</h6>
                            <div class="quick-actions">
                                <button class="action-btn" data-action="createEvent">
                                    <i class="fas fa-calendar-plus"></i>
                                    <span>New Event</span>
                                </button>
                                <button class="action-btn" data-action="createReport">
                                    <i class="fas fa-file-alt"></i>
                                    <span>New Report</span>
                                </button>
                                <button class="action-btn" data-action="inviteUser">
                                    <i class="fas fa-user-plus"></i>
                                    <span>Invite User</span>
                                </button>
                            </div>
                        </div>

                        <!-- Main Navigation -->
                        <div class="menu-section">
                            <h6 class="menu-title">Navigation</h6>
                            <ul class="menu-items">
                                <li class="menu-item active" data-page="dashboard">
                                    <i class="fas fa-home"></i>
                                    <span>Dashboard</span>
                                </li>
                                <li class="menu-item" data-page="events">
                                    <i class="fas fa-calendar"></i>
                                    <span>Events</span>
                                    <span class="badge bg-primary">3</span>
                                </li>
                                <li class="menu-item" data-page="reports">
                                    <i class="fas fa-chart-bar"></i>
                                    <span>Reports</span>
                                </li>
                                <li class="menu-item" data-page="analytics">
                                    <i class="fas fa-chart-line"></i>
                                    <span>Analytics</span>
                                </li>
                                <li class="menu-item" data-page="settings">
                                    <i class="fas fa-cog"></i>
                                    <span>Settings</span>
                                </li>
                            </ul>
                        </div>

                        <!-- Settings & Preferences -->
                        <div class="menu-section">
                            <h6 class="menu-title">Preferences</h6>
                            <div class="preferences">
                                <div class="preference-item">
                                    <span>Dark Mode</span>
                                    <label class="switch">
                                        <input type="checkbox" id="themeToggle">
                                        <span class="slider round"></span>
                                    </label>
                                </div>
                                <div class="preference-item">
                                    <span>Notifications</span>
                                    <label class="switch">
                                        <input type="checkbox" id="notificationToggle">
                                        <span class="slider round"></span>
                                    </label>
                                </div>
                                <div class="preference-item">
                                    <span>Auto Refresh</span>
                                    <label class="switch">
                                        <input type="checkbox" id="refreshToggle">
                                        <span class="slider round"></span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- User Actions -->
                        <div class="menu-section">
                            <h6 class="menu-title">Account</h6>
                            <ul class="menu-items">
                                <li class="menu-item" data-action="profile">
                                    <i class="fas fa-user"></i>
                                    <span>Profile</span>
                                </li>
                                <li class="menu-item" data-action="notifications">
                                    <i class="fas fa-bell"></i>
                                    <span>Notifications</span>
                                    <span class="badge bg-danger">5</span>
                                </li>
                                <li class="menu-item" data-action="help">
                                    <i class="fas fa-question-circle"></i>
                                    <span>Help & Support</span>
                                </li>
                                <li class="menu-item" data-action="logout">
                                    <i class="fas fa-sign-out-alt"></i>
                                    <span>Logout</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div class="sidebar-footer">
                        <div class="version">Version 1.0.0</div>
                        <div class="copyright">© 2024 EventPro</div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', sidebarHTML);
    }

    setupEventListeners() {
        // Toggle Sidebar
        document.getElementById('menuToggle')?.addEventListener('click', () => {
            this.toggleSidebar();
        });

        // Close on overlay click
        document.getElementById('sidebarOverlay')?.addEventListener('click', () => {
            this.closeSidebar();
        });

        // Theme Toggle
        document.getElementById('themeToggle')?.addEventListener('change', (e) => {
            this.toggleTheme(e.target.checked);
        });

        // Menu Items Click
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', () => {
                this.handleMenuItemClick(item);
            });
        });

        // Quick Actions
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleQuickAction(e.currentTarget.dataset.action);
            });
        });
    }

    toggleSidebar() {
        const wrapper = document.getElementById('sidebarWrapper');
        if (!wrapper) return; // Add safety check
        
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            wrapper.classList.add('open');
            document.body.style.overflow = 'hidden';
        } else {
            wrapper.classList.remove('open');
            document.body.style.overflow = '';
        }
        
        // Add this for debugging
        console.log('Sidebar toggled:', this.isOpen);
    }

    closeSidebar() {
        const wrapper = document.getElementById('sidebarWrapper');
        this.isOpen = false;
        wrapper.classList.remove('open');
        document.body.style.overflow = '';
    }

    toggleTheme(isDark) {
        this.currentTheme = isDark ? 'dark' : 'light';
        document.body.setAttribute('data-theme', this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);
    }

    handleMenuItemClick(item) {
        // Remove active class from all items
        document.querySelectorAll('.menu-item').forEach(i => {
            i.classList.remove('active');
        });

        // Add active class to clicked item
        item.classList.add('active');

        // Handle navigation or action
        const page = item.dataset.page;
        const action = item.dataset.action;

        if (page) {
            this.navigateToPage(page);
        } else if (action) {
            this.handleAction(action);
        }

        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            this.closeSidebar();
        }
    }

    handleQuickAction(action) {
        switch (action) {
            case 'createEvent':
                this.showCreateEventModal();
                break;
            case 'createReport':
                this.showCreateReportModal();
                break;
            case 'inviteUser':
                this.showInviteUserModal();
                break;
        }
    }

    // Navigation and Action Handlers
    navigateToPage(page) {
        window.location.href = `${page}.html`;
    }

    handleAction(action) {
        switch (action) {
            case 'profile':
                this.showProfileModal();
                break;
            case 'notifications':
                this.showNotificationsPanel();
                break;
            case 'help':
                this.showHelpCenter();
                break;
            case 'logout':
                this.handleLogout();
                break;
        }
    }

    // Modal Handlers
    showCreateEventModal() {
        // Implementation for create event modal
    }

    showCreateReportModal() {
        // Implementation for create report modal
    }

    showInviteUserModal() {
        // Implementation for invite user modal
    }

    showProfileModal() {
        // Implementation for profile modal
    }

    showNotificationsPanel() {
        // Implementation for notifications panel
    }

    showHelpCenter() {
        // Implementation for help center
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
}

// Export singleton instance
export const sidebarMenu = new SidebarMenu(); 