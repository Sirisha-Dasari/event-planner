import { useState, useCallback } from 'react';
import NotificationService from '../services/NotificationService';
import { useAuth } from '../contexts/AuthContext';

export const useNotification = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const { user } = useAuth();

    // Send payment confirmation
    const sendPaymentConfirmation = useCallback(async (paymentId) => {
        setLoading(true);
        setError(null);
        setSuccess(false);
        try {
            const result = await NotificationService.sendPaymentConfirmation(paymentId);
            setSuccess(true);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Send ticket information
    const sendTicketInformation = useCallback(async (registrationId) => {
        setLoading(true);
        setError(null);
        setSuccess(false);
        try {
            const result = await NotificationService.sendTicketInformation(registrationId);
            setSuccess(true);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Send event reminder
    const sendEventReminder = useCallback(async (eventId) => {
        setLoading(true);
        setError(null);
        setSuccess(false);
        try {
            const result = await NotificationService.sendEventReminder(eventId, user?.id);
            setSuccess(true);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Send refund confirmation
    const sendRefundConfirmation = useCallback(async (refundId) => {
        setLoading(true);
        setError(null);
        setSuccess(false);
        try {
            const result = await NotificationService.sendRefundConfirmation(refundId);
            setSuccess(true);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Send event update
    const sendEventUpdate = useCallback(async (eventId, updateType, message) => {
        setLoading(true);
        setError(null);
        setSuccess(false);
        try {
            const result = await NotificationService.sendEventUpdate(eventId, updateType, message);
            setSuccess(true);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Send custom email
    const sendCustomEmail = useCallback(async (recipients, subject, content, templateId) => {
        setLoading(true);
        setError(null);
        setSuccess(false);
        try {
            const result = await NotificationService.sendCustomEmail(
                recipients,
                subject,
                content,
                templateId
            );
            setSuccess(true);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Update email preferences
    const updateEmailPreferences = useCallback(async (preferences) => {
        setLoading(true);
        setError(null);
        setSuccess(false);
        try {
            const result = await NotificationService.updateEmailPreferences(user?.id, preferences);
            setSuccess(true);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Get email templates
    const getEmailTemplates = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await NotificationService.getEmailTemplates();
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Clear error
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    // Clear success
    const clearSuccess = useCallback(() => {
        setSuccess(false);
    }, []);

    // Reset all states
    const reset = useCallback(() => {
        setLoading(false);
        setError(null);
        setSuccess(false);
    }, []);

    return {
        loading,
        error,
        success,
        sendPaymentConfirmation,
        sendTicketInformation,
        sendEventReminder,
        sendRefundConfirmation,
        sendEventUpdate,
        sendCustomEmail,
        updateEmailPreferences,
        getEmailTemplates,
        clearError,
        clearSuccess,
        reset
    };
}; 