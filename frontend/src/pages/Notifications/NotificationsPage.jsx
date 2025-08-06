import React, { useState } from 'react';
import { Card, Tabs, Tab, Button } from 'react-bootstrap';
import NotificationList from '../../components/Notifications/NotificationList';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const NotificationsPage = () => {
    const { token } = useAuth();
    const [activeTab, setActiveTab] = useState('all');
    const [loading, setLoading] = useState(false);

    const handleMarkAllRead = async () => {
        try {
            setLoading(true);
            await axios.put(
                'http://localhost:5000/api/notifications/mark-read',
                { all: true },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            // Refresh notifications
            window.location.reload();
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-4">
            <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                    <h4 className="mb-0">Notifications</h4>
                    <Button 
                        variant="outline-primary"
                        size="sm"
                        onClick={handleMarkAllRead}
                        disabled={loading}
                    >
                        Mark All as Read
                    </Button>
                </Card.Header>
                <Card.Body>
                    <Tabs
                        activeKey={activeTab}
                        onSelect={(k) => setActiveTab(k)}
                        className="mb-3"
                    >
                        <Tab eventKey="all" title="All">
                            <NotificationList filter="all" />
                        </Tab>
                        <Tab eventKey="unread" title="Unread">
                            <NotificationList filter="unread" />
                        </Tab>
                        <Tab eventKey="events" title="Events">
                            <NotificationList filter="event" />
                        </Tab>
                        <Tab eventKey="system" title="System">
                            <NotificationList filter="system" />
                        </Tab>
                    </Tabs>
                </Card.Body>
            </Card>
        </div>
    );
};

export default NotificationsPage; 