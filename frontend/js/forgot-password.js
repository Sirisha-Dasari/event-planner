document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('forgotPasswordForm');
    const emailInput = document.getElementById('email');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const email = emailInput.value.trim();
        const submitButton = form.querySelector('button[type="submit"]');

        try {
            // Disable button and show loading state
            submitButton.disabled = true;
            submitButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';

            console.log('Sending reset request for:', email);

            const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            const data = await response.json();
            console.log('Reset response:', data);

            if (!response.ok) {
                throw new Error(data.message || 'Failed to send reset email');
            }

            // Show success message
            await Swal.fire({
                icon: 'success',
                title: 'Reset Link Sent!',
                text: 'Please check your email for password reset instructions',
                confirmButtonText: 'OK'
            });

            // Clear form
            emailInput.value = '';

            // Optionally redirect to login page
            // window.location.href = 'login.html';

        } catch (error) {
            console.error('Reset request error:', error);
            
            await Swal.fire({
                icon: 'error',
                title: 'Request Failed',
                text: error.message || 'Failed to send reset email. Please try again.',
                confirmButtonText: 'OK'
            });

        } finally {
            // Reset button state
            submitButton.disabled = false;
            submitButton.innerHTML = '<i class="fas fa-paper-plane me-2"></i>Send Reset Link';
        }
    });
}); 