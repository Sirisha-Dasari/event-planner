import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Button, Alert } from 'react-bootstrap';
import { Calendar2, GeoAlt, Clock, People, Cash } from 'react-bootstrap-icons';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './EventDetails.css';

const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedTier, setSelectedTier] = useState(null);

    useEffect(() => {
        fetchEventDetails();
    }, [id]);

    const fetchEventDetails = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/events/${id}`);
            setEvent(response.data);
            setLoading(false);
        } catch (error) {
            setError('Failed to load event details');
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        if (!user) {
            navigate('/login', { state: { from: `/events/${id}` } });
            return;
        }

        try {
            const response = await axios.post(
                `http://localhost:5000/api/events/${id}/register`,
                { ticketTier: selectedTier?._id },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            navigate(`/registration/${response.data.registrationId}`);
        } catch (error) {
            setError('Failed to register for event');
        }
    };

    if (loading) return <div className="text-center py-5">Loading...</div>;
    if (error) return <Alert variant="danger">{error}</Alert>;
    if (!event) return <Alert variant="warning">Event not found</Alert>;

    return (
        <Container className="py-4">
            <Row>
                <Col md={8}>
                    <div className="event-header mb-4">
                        <h1>{event.title}</h1>
                        <div className="event-meta">
                            <Badge bg="primary" className="me-2">{event.category}</Badge>
                            <Badge bg="info">{event.type}</Badge>
                        </div>
                    </div>

                    <Card className="mb-4">
                        <Card.Img 
                            variant="top" 
                            src={event.images?.[0]?.url || '/default-event.jpg'} 
                            className="event-main-image"
                        />
                        <Card.Body>
                            <h4>About This Event</h4>
                            <p>{event.description}</p>

                            <div className="event-details-grid">
                                <div className="detail-item">
                                    <Calendar2 className="icon" />
                                    <div>
                                        <strong>Date</strong>
                                        <p>{new Date(event.date).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="detail-item">
                                    <Clock className="icon" />
                                    <div>
                                        <strong>Time</strong>
                                        <p>{event.time}</p>
                                    </div>
                                </div>

                                <div className="detail-item">
                                    <GeoAlt className="icon" />
                                    <div>
                                        <strong>Location</strong>
                                        <p>
                                            {event.type === 'virtual' 
                                                ? 'Virtual Event'
                                                : `${event.location.name}, ${event.location.city}`}
                                        </p>
                                    </div>
                                </div>

                                <div className="detail-item">
                                    <People className="icon" />
                                    <div>
                                        <strong>Capacity</strong>
                                        <p>{event.capacity} attendees</p>
                                    </div>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={4}>
                    <Card className="ticket-selection-card">
                        <Card.Body>
                            <h4>Select Tickets</h4>
                            {event.ticketTiers.map(tier => (
                                <div 
                                    key={tier._id}
                                    className={`ticket-tier ${selectedTier?._id === tier._id ? 'selected' : ''}`}
                                    onClick={() => setSelectedTier(tier)}
                                >
                                    <div className="tier-header">
                                        <h5>{tier.name}</h5>
                                        <span className="price">${tier.price}</span>
                                    </div>
                                    <p>{tier.description}</p>
                                    <small>
                                        {tier.quantity - tier.soldCount} tickets remaining
                                    </small>
                                </div>
                            ))}

                            <Button 
                                variant="primary" 
                                size="lg" 
                                block 
                                onClick={handleRegister}
                                disabled={!selectedTier}
                                className="mt-3"
                            >
                                Register Now
                            </Button>
                        </Card.Body>
                    </Card>

                    <Card className="mt-3">
                        <Card.Body>
                            <h5>Organizer</h5>
                            <div className="organizer-info">
                                <img 
                                    src={event.organizer.avatar || '/default-avatar.jpg'} 
                                    alt="Organizer" 
                                    className="organizer-avatar"
                                />
                                <div>
                                    <p className="mb-0"><strong>{event.organizer.fullName}</strong></p>
                                    <small>{event.organizer.email}</small>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default EventDetails; 