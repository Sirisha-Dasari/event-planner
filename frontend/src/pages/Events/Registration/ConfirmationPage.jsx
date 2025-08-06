import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Card, Row, Col, Button } from 'react-bootstrap';
import { CheckCircleFill, Calendar2, GeoAlt, People, Receipt } from 'react-bootstrap-icons';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext';
import './ConfirmationPage.css';

const ConfirmationPage = () => {
    const { paymentId } = useParams();
    const { token } = useAuth();
    const [confirmation, setConfirmation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchConfirmationDetails();
    }, [paymentId]);

    const fetchConfirmationDetails = async () => {
        try {
            const response = await axios.get(
                `http://localhost:5000/api/payments/${paymentId}/confirmation`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            setConfirmation(response.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to load confirmation details');
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center py-5">Loading...</div>;
    if (error) return <div className="text-center py-5 text-danger">{error}</div>;
    if (!confirmation) return <div className="text-center py-5">No confirmation found</div>;

    return (
        <Container className="py-5">
            <Card className="confirmation-card">
                <Card.Body>
                    <div className="text-center mb-4">
                        <CheckCircleFill className="success-icon" />
                        <h2>Payment Successful!</h2>
                        <p className="text-muted">
                            Thank you for your purchase. Your registration is confirmed.
                        </p>
                    </div>

                    <Row className="confirmation-details">
                        <Col md={6}>
                            <Card className="h-100">
                                <Card.Body>
                                    <h4>Event Details</h4>
                                    <div className="detail-item">
                                        <Calendar2 className="icon" />
                                        <div>
                                            <strong>Date & Time</strong>
                                            <p>{new Date(confirmation.event.date).toLocaleDateString()} at {confirmation.event.time}</p>
                                        </div>
                                    </div>
                                    <div className="detail-item">
                                        <GeoAlt className="icon" />
                                        <div>
                                            <strong>Location</strong>
                                            <p>
                                                {confirmation.event.type === 'virtual' 
                                                    ? 'Virtual Event'
                                                    : `${confirmation.event.location.name}, ${confirmation.event.location.city}`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="detail-item">
                                        <People className="icon" />
                                        <div>
                                            <strong>Attendees</strong>
                                            <p>{confirmation.registration.attendees.length} tickets</p>
                                        </div>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col md={6}>
                            <Card className="h-100">
                                <Card.Body>
                                    <h4>Payment Details</h4>
                                    <div className="detail-item">
                                        <Receipt className="icon" />
                                        <div>
                                            <strong>Order Number</strong>
                                            <p>{confirmation.payment.orderId}</p>
                                        </div>
                                    </div>
                                    <div className="payment-summary">
                                        <div className="summary-row">
                                            <span>Ticket Price</span>
                                            <span>${confirmation.registration.ticketTier.price}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>Quantity</span>
                                            <span>x{confirmation.registration.attendees.length}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>Processing Fee</span>
                                            <span>${confirmation.registration.processingFee}</span>
                                        </div>
                                        <div className="summary-row total">
                                            <span>Total Paid</span>
                                            <span>${confirmation.payment.amount}</span>
                                        </div>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    <div className="text-center mt-4">
                        <p className="confirmation-message">
                            A confirmation email has been sent to {confirmation.registration.attendees[0].email}
                        </p>
                        <div className="action-buttons">
                            <Button 
                                variant="outline-primary" 
                                as={Link} 
                                to={`/events/${confirmation.event._id}`}
                                className="me-3"
                            >
                                View Event Details
                            </Button>
                            <Button 
                                variant="primary" 
                                as={Link} 
                                to="/dashboard/tickets"
                            >
                                View My Tickets
                            </Button>
                        </div>
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default ConfirmationPage; 