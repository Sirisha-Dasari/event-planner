import { useState, useCallback } from 'react';
import PaymentService from '../services/PaymentService';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const usePayment = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [confirmation, setConfirmation] = useState(null);
    const navigate = useNavigate();
    const { token } = useAuth();

    // Process payment
    const processPayment = useCallback(async (paymentData) => {
        setLoading(true);
        setError(null);
        try {
            // Validate payment details
            const { isValid, errors } = PaymentService.validatePaymentDetails(paymentData.cardDetails);
            
            if (!isValid) {
                throw new Error(Object.values(errors)[0]);
            }

            const result = await PaymentService.processPayment(paymentData);
            setConfirmation(result);
            navigate(`/registration/confirmation/${result.paymentId}`);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    // Get payment confirmation
    const getConfirmation = useCallback(async (paymentId) => {
        setLoading(true);
        setError(null);
        try {
            const result = await PaymentService.getConfirmation(paymentId);
            setConfirmation(result);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Request refund
    const requestRefund = useCallback(async (paymentId, reason) => {
        setLoading(true);
        setError(null);
        try {
            const result = await PaymentService.requestRefund(paymentId, reason);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Get payment history
    const getPaymentHistory = useCallback(async (filters) => {
        setLoading(true);
        setError(null);
        try {
            const result = await PaymentService.getPaymentHistory(filters);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Download receipt
    const downloadReceipt = useCallback(async (paymentId) => {
        setLoading(true);
        setError(null);
        try {
            const result = await PaymentService.getReceipt(paymentId);
            
            // Create and download PDF
            const blob = new Blob([result], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `receipt-${paymentId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Calculate payment summary
    const calculatePaymentSummary = useCallback((registration) => {
        return PaymentService.generatePaymentSummary(registration);
    }, []);

    // Format card number
    const formatCardNumber = useCallback((number) => {
        return PaymentService.formatCardNumber(number);
    }, []);

    // Clear error
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    // Reset state
    const reset = useCallback(() => {
        setLoading(false);
        setError(null);
        setConfirmation(null);
    }, []);

    return {
        loading,
        error,
        confirmation,
        processPayment,
        getConfirmation,
        requestRefund,
        getPaymentHistory,
        downloadReceipt,
        calculatePaymentSummary,
        formatCardNumber,
        clearError,
        reset
    };
}; 