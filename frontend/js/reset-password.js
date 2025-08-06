document.addEventListener('DOMContentLoaded', function() {
    const resetForm = document.getElementById('resetPasswordForm');
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const toggleNewPasswordBtn = document.getElementById('toggleNewPassword');
    const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPassword');
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const API_URL = "http://localhost:5000/api/auth"; // Ensure this is consistent

    if (!token) {
        Swal.fire({
            icon: 'error',
            title: 'Invalid Reset Link',
            text: 'Please request a new password reset link.',
            confirmButtonText: 'Back to Login'
        }).then(() => {
            window.location.href = 'login.html';
        });
        return;
    }

    // Toggle password visibility
    function togglePassword(input, button) {
        const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
        input.setAttribute('type', type);
        
        const icon = button.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
    }

    // Add event listeners for password toggles
    toggleNewPasswordBtn.addEventListener('click', () => togglePassword(newPasswordInput, toggleNewPasswordBtn));
    toggleConfirmPasswordBtn.addEventListener('click', () => togglePassword(confirmPasswordInput, toggleConfirmPasswordBtn));

    // Form submission
    resetForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const password = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        if (password !== confirmPassword) {
            Swal.fire({
                icon: 'error',
                title: 'Passwords Do Not Match',
                text: 'Please make sure both passwords are identical'
            });
            return;
        }

        try {
            const submitBtn = resetForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Resetting...';

            const response = await fetch(`${API_URL}/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    token: token,
                    password: password
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to reset password');
            }

            const data = await response.json();

            console.log('Reset successful:', data);

            await Swal.fire({
                icon: 'success',
                title: 'Password Reset Successful!',
                text: 'Please login with your new password',
                confirmButtonText: 'Go to Login'
            });

            // Clear any stored tokens
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');
            
            window.location.href = 'login.html';

        } catch (error) {
            console.error('Reset error:', error);
            Swal.fire({
                icon: 'error',
                title: 'Reset Failed',
                text: error.message || 'Please try again later'
            });
        } finally {
            const submitBtn = resetForm.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Reset Password';
        }
    });
});