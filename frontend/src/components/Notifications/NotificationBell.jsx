import React, { useState, useEffect } from 'react';
import { Bell } from 'react-bootstrap-icons';
import { Badge, Dropdown } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './NotificationBell.css';

const NotificationBell = () => {
    const { token } = useAuth();
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, 60000); // Check every minute
        return () => clearInterval(interval);
    }, []);

    const fetchUnreadCount = async () => {
        try {
            const response = await axios.get(
                'http://localhost:5000/api/notifications/unread-count',
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            setUnreadCount(response.data.unreadCount);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch unread count:', err);
            setLoading(false);
        }
    };

    return (
        <Dropdown align="end" className="notification-bell">
            <Dropdown.Toggle variant="link" className="nav-link">
                <Bell size={20} />
                {!loading && unreadCount > 0 && (
                    <Badge bg="danger" pill className="notification-badge">
                        {unreadCount}
                    </Badge>
                )}
            </Dropdown.Toggle>

            <Dropdown.Menu className="notification-dropdown">
                <div className="notification-header">
                    <h6 className="mb-0">Notifications</h6>
                </div>
                <NotificationList limit={5} compact />
                <Dropdown.Divider />
                <Dropdown.Item href="/notifications" className="text-center">
                    View All Notifications
                </Dropdown.Item>
            </Dropdown.Menu>
        </Dropdown>
    );
};

export default NotificationBell; 