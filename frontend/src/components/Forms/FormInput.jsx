import React, { useState } from 'react';
import { Form } from 'react-bootstrap';
import './FormInput.css';

const FormInput = ({
    label,
    type = 'text',
    value,
    onChange,
    validate,
    format,
    placeholder,
    required = false,
    maxLength,
    className = '',
    errorMessage
}) => {
    const [touched, setTouched] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        let newValue = e.target.value;
        
        // Apply formatting if provided
        if (format) {
            newValue = format(newValue);
        }

        // Validate input if validation function is provided
        if (validate) {
            const validationError = validate(newValue);
            setError(validationError);
        }

        onChange(newValue);
    };

    const handleBlur = () => {
        setTouched(true);
        if (validate) {
            const validationError = validate(value);
            setError(validationError);
        }
    };

    return (
        <Form.Group className={`custom-form-group ${className}`}>
            {label && (
                <Form.Label>
                    {label}
                    {required && <span className="required-asterisk">*</span>}
                </Form.Label>
            )}
            <Form.Control
                type={type}
                value={value}
                onChange={handleChange}
                onBlur={handleBlur}
                isInvalid={touched && (error || errorMessage)}
                placeholder={placeholder}
                maxLength={maxLength}
                required={required}
                className={touched && error ? 'is-invalid' : ''}
            />
            {touched && (error || errorMessage) && (
                <Form.Control.Feedback type="invalid">
                    {error || errorMessage}
                </Form.Control.Feedback>
            )}
        </Form.Group>
    );
};

export default FormInput; 