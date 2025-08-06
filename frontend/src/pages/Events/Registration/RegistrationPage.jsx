import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext';
import './RegistrationPage.css';

const RegistrationPage = () => {
    const { registrationId } = useParams();
    const navigate = useNavigate();
    const { token } = useAuth();
    const [registration, setRegistration] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        attendees: [{ name: '', email: '', phone: '' }],
        specialRequirements: '',
        agreeToTerms: false
    });

    useEffect(() => {
        fetchRegistrationDetails();
    }, [registrationId]);

    const fetchRegistrationDetails = async () => {
        try {
            const response = await axios.get(
                `http://localhost:5000/api/registrations/${registrationId}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            setRegistration(response.data);
            setLoading(false);
        } catch (error) {
            setError('Failed to load registration details');
            setLoading(false);
        }
    };

    const handleAttendeeChange = (index, field, value) => {
        const newAttendees = [...formData.attendees];
        newAttendees[index] = { ...newAttendees[index], [field]: value };
        setFormData({ ...formData, attendees: newAttendees });
    };

    const addAttendee = () => {
        setFormData({
            ...formData,
            attendees: [...formData.attendees, { name: '', email: '', phone: '' }]
        });
    };

    const removeAttendee = (index) => {
        const newAttendees = formData.attendees.filter((_, i) => i !== index);
        setFormData({ ...formData, attendees: newAttendees });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.put(
                `http://localhost:5000/api/registrations/${registrationId}`,
                formData,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            navigate(`/payment/${registrationId}`);
        } catch (error) {
            setError('Failed to update registration');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <Alert variant="danger">{error}</Alert>;

    return (
        <Container className="py-4">
            <Card>
                <Card.Header>
                    <h3>Event Registration</h3>
                </Card.Header>
                <Card.Body>
                    <Form onSubmit={handleSubmit}>
                        <div className="registration-summary mb-4">
                            <h5>Registration Summary</h5>
                            <Row>
                                <Col md={6}>
                                    <p><strong>Event:</strong> {registration.event.title}</p>
                                    <p><strong>Date:</strong> {new Date(registration.event.date).toLocaleDateString()}</p>
                                </Col>
                                <Col md={6}>
                                    <p><strong>Ticket Type:</strong> {registration.ticketTier.name}</p>
                                    <p><strong>Price:</strong> ${registration.ticketTier.price}</p>
                                </Col>
                            </Row>
                        </div>

                        <h5>Attendee Information</h5>
                        {formData.attendees.map((attendee, index) => (
                            <Card key={index} className="mb-3 attendee-card">
                                <Card.Body>
                                    <div className="d-flex justify-content-between">
                                        <h6>Attendee {index + 1}</h6>
                                        {index > 0 && (
                                            <Button 
                                                variant="outline-danger" 
                                                size="sm"
                                                onClick={() => removeAttendee(index)}
                                            >
                                                Remove
                                            </Button>
                                        )}
                                    </div>
                                    <Row>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Full Name</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    required
                                                    value={attendee.name}
                                                    onChange={(e) => handleAttendeeChange(index, 'name', e.target.value)}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Email</Form.Label>
                                                <Form.Control
                                                    type="email"
                                                    required
                                                    value={attendee.email}
                                                    onChange={(e) => handleAttendeeChange(index, 'email', e.target.value)}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Phone</Form.Label>
                                                <Form.Control
                                                    type="tel"
                                                    value={attendee.phone}
                                                    onChange={(e) => handleAttendeeChange(index, 'phone', e.target.value)}
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>
                                </Card.Body>
                            </Card>
                        ))}

                        <Button 
                            variant="outline-primary" 
                            className="mb-4"
                            onClick={addAttendee}
                        >
                            Add Another Attendee
                        </Button>

                        <Form.Group className="mb-3">
                            <Form.Label>Special Requirements</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                value={formData.specialRequirements}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    specialRequirements: e.target.value
                                })}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Check
                                type="checkbox"
                                label="I agree to the terms and conditions"
                                required
                                checked={formData.agreeToTerms}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    agreeToTerms: e.target.checked
                                })}
                            />
                        </Form.Group>

                        <div className="d-grid">
                            <Button variant="primary" type="submit" size="lg">
                                Proceed to Payment
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default RegistrationPage; 