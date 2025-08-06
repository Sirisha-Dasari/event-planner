import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { CreditCard, Paypal } from 'react-bootstrap-icons';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext';
import { usePayment } from '../../../hooks/usePayment';
import FormInput from '../../../components/Forms/FormInput';
import { 
    validateCardNumber, 
    validateExpiryDate, 
    validateCVV, 
    formatCardNumber 
} from '../../../utils/validations';
import './PaymentPage.css';

const PaymentPage = () => {
    const { registrationId } = useParams();
    const navigate = useNavigate();
    const { token } = useAuth();
    const { 
        loading: paymentLoading,
        error: paymentError,
        processPayment,
        calculatePaymentSummary,
        formatCardNumber: usePaymentFormatCardNumber,
        clearError
    } = usePayment();

    const [registration, setRegistration] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paymentMethod, setPaymentMethod] = useState('credit-card');
    const [cardDetails, setCardDetails] = useState({
        cardNumber: '',
        cardName: '',
        expiryDate: '',
        cvv: ''
    });
    const [formErrors, setFormErrors] = useState({});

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
        } catch (err) {
            setLoading(false);
        }
    };

    const handlePayment = async (e) => {
        e.preventDefault();
        clearError();

        try {
            await processPayment({
                registrationId,
                paymentMethod,
                cardDetails: paymentMethod === 'credit-card' ? {
                    ...cardDetails,
                    cardNumber: cardDetails.cardNumber.replace(/\s/g, '')
                } : null
            });
        } catch (error) {
            // Error handling is managed by the hook
            console.error('Payment failed:', error);
        }
    };

    const handleCardDetailsChange = (field, value) => {
        setCardDetails(prev => ({
            ...prev,
            [field]: field === 'cardNumber' ? usePaymentFormatCardNumber(value) : value
        }));
        
        // Clear error when user starts typing
        if (formErrors[field]) {
            setFormErrors(prev => ({
                ...prev,
                [field]: ''
            }));
        }
    };

    if (loading) return <div className="text-center py-5">Loading...</div>;
    if (!registration) return <Alert variant="danger">Registration not found</Alert>;

    const paymentSummary = calculatePaymentSummary(registration);

    return (
        <Container className="py-4">
            <Row>
                <Col md={8}>
                    <Card>
                        <Card.Header>
                            <h3>Payment Details</h3>
                        </Card.Header>
                        <Card.Body>
                            {paymentError && (
                                <Alert variant="danger" dismissible onClose={clearError}>
                                    {paymentError}
                                </Alert>
                            )}

                            <Form onSubmit={handlePayment}>
                                <div className="payment-methods mb-4">
                                    <h5>Select Payment Method</h5>
                                    <div className="payment-options">
                                        <Card 
                                            className={`payment-option ${paymentMethod === 'credit-card' ? 'selected' : ''}`}
                                            onClick={() => setPaymentMethod('credit-card')}
                                        >
                                            <CreditCard size={24} />
                                            <span>Credit Card</span>
                                        </Card>
                                        <Card 
                                            className={`payment-option ${paymentMethod === 'paypal' ? 'selected' : ''}`}
                                            onClick={() => setPaymentMethod('paypal')}
                                        >
                                            <Paypal size={24} />
                                            <span>PayPal</span>
                                        </Card>
                                    </div>
                                </div>

                                {paymentMethod === 'credit-card' && (
                                    <div className="credit-card-form">
                                        <FormInput
                                            label="Card Number"
                                            value={cardDetails.cardNumber}
                                            onChange={(value) => handleCardDetailsChange('cardNumber', value)}
                                            validate={validateCardNumber}
                                            placeholder="1234 5678 9012 3456"
                                            required
                                            maxLength={19}
                                            errorMessage={formErrors.cardNumber}
                                        />

                                        <FormInput
                                            label="Cardholder Name"
                                            value={cardDetails.cardName}
                                            onChange={(value) => handleCardDetailsChange('cardName', value)}
                                            required
                                            errorMessage={formErrors.cardName}
                                        />

                                        <Row>
                                            <Col md={6}>
                                                <FormInput
                                                    label="Expiry Date"
                                                    value={cardDetails.expiryDate}
                                                    onChange={(value) => handleCardDetailsChange('expiryDate', value)}
                                                    validate={validateExpiryDate}
                                                    placeholder="MM/YY"
                                                    required
                                                    maxLength={5}
                                                    errorMessage={formErrors.expiryDate}
                                                />
                                            </Col>
                                            <Col md={6}>
                                                <FormInput
                                                    label="CVV"
                                                    value={cardDetails.cvv}
                                                    onChange={(value) => handleCardDetailsChange('cvv', value)}
                                                    validate={validateCVV}
                                                    type="password"
                                                    placeholder="123"
                                                    required
                                                    maxLength={4}
                                                    errorMessage={formErrors.cvv}
                                                />
                                            </Col>
                                        </Row>
                                    </div>
                                )}

                                <div className="d-grid">
                                    <Button 
                                        variant="primary" 
                                        type="submit" 
                                        size="lg"
                                        disabled={paymentLoading}
                                    >
                                        {paymentLoading ? 'Processing...' : `Pay $${paymentSummary.total}`}
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={4}>
                    <Card className="order-summary-card">
                        <Card.Header>
                            <h4>Order Summary</h4>
                        </Card.Header>
                        <Card.Body>
                            <div className="order-summary">
                                <div className="summary-item">
                                    <span>Ticket Price</span>
                                    <span>${registration.ticketTier.price}</span>
                                </div>
                                <div className="summary-item">
                                    <span>Quantity</span>
                                    <span>{registration.attendees.length}</span>
                                </div>
                                <div className="summary-item">
                                    <span>Subtotal</span>
                                    <span>${paymentSummary.subtotal}</span>
                                </div>
                                <div className="summary-item">
                                    <span>Processing Fee</span>
                                    <span>${paymentSummary.processingFee}</span>
                                </div>
                                <hr />
                                <div className="summary-item total">
                                    <span>Total</span>
                                    <span>${paymentSummary.total}</span>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default PaymentPage; 