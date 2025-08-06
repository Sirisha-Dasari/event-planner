import React, { useState, useEffect } from 'react';
import { ListGroup, Badge, Button, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './NotificationList.css';

const NotificationList = () => {
    const { token } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, [page]);

    const fetchNotifications = async () => {
        try {
            const response = await axios.get(
                `http://localhost:5000/api/notifications?page=${page}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            
            const { notifications: newNotifications, totalPages } = response.data;
            
            setNotifications(prev => 
                page === 1 ? newNotifications : [...prev, ...newNotifications]
            );
            setHasMore(page < totalPages);
            setLoading(false);
        } catch (err) {
            setError('Failed to load notifications');
            setLoading(false);
        }
    };

    const markAsRead = async (notificationId) => {
        try {
            await axios.put(
                'http://localhost:5000/api/notifications/mark-read',
                { notificationIds: [notificationId] },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            
            setNotifications(prev =>
                prev.map(notif =>
                    notif._id === notificationId
                        ? { ...notif, read: true }
                        : notif
                )
            );
        } catch (err) {
            setError('Failed to mark notification as read');
        }
    };

    const loadMore = () => {
        setPage(prev => prev + 1);
    };

    if (loading && page === 1) return <Spinner animation="border" />;
    if (error) return <div className="text-danger">{error}</div>;

    return (
        <div className="notification-list">
            <ListGroup>
                {notifications.map(notification => (
                    <ListGroup.Item
                        key={notification._id}
                        className={`d-flex justify-content-between align-items-start ${
                            !notification.read ? 'unread' : ''
                        }`}
                    >
                        <div className="ms-2 me-auto">
                            <div className="fw-bold">{notification.title}</div>
                            {notification.message}
                            <div className="text-muted small">
                                {new Date(notification.createdAt).toLocaleString()}
                            </div>
                        </div>
                        {!notification.read && (
                            <Badge 
                                bg="primary" 
                                pill
                                className="cursor-pointer"
                                onClick={() => markAsRead(notification._id)}
                            >
                                Mark as read
                            </Badge>
                        )}
                    </ListGroup.Item>
                ))}
            </ListGroup>
            
            {hasMore && (
                <div className="text-center mt-3">
                    <Button 
                        variant="outline-primary" 
                        onClick={loadMore}
                        disabled={loading}
                    >
                        {loading ? 'Loading...' : 'Load More'}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default NotificationList; 