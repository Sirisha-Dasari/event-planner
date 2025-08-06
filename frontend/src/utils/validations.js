export const validateCardNumber = (number) => {
    const regex = /^[0-9]{16}$/;
    if (!regex.test(number.replace(/\s/g, ''))) {
        return 'Card number must be 16 digits';
    }
    return '';
};

export const validateExpiryDate = (date) => {
    const regex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
    if (!regex.test(date)) {
        return 'Invalid expiry date format (MM/YY)';
    }

    const [month, year] = date.split('/');
    const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
    const today = new Date();

    if (expiry < today) {
        return 'Card has expired';
    }
    return '';
};

export const validateCVV = (cvv) => {
    const regex = /^[0-9]{3,4}$/;
    if (!regex.test(cvv)) {
        return 'CVV must be 3 or 4 digits';
    }
    return '';
};

export const formatCardNumber = (number) => {
    const cleaned = number.replace(/\s/g, '');
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(' ') : cleaned;
}; 