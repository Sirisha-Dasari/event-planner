document.addEventListener('DOMContentLoaded', () => {
    // Password visibility toggle
    function togglePassword(inputId, event) {
        const input = document.getElementById(inputId);
        const icon = document.getElementById('showPasswordBtn').querySelector('i');

        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }

    // Check password strength
    function checkPasswordStrength(password) {
        const strengthMeter = document.querySelector('#strengthMeter');
        const requirements = [
            { id: 'lengthRequirement', regex: /.{8,}/ },
            { id: 'uppercaseRequirement', regex: /[A-Z]/ },
            { id: 'numberRequirement', regex: /\d/ },
            { id: 'specialCharRequirement', regex: /[!@#$%^&*(),.?":{}|<>]/ }
        ];

        if (!strengthMeter) {
            console.error('Strength meter element not found');
            return;
        }

        let strength = 0;

        requirements.forEach(req => {
            const element = document.querySelector(`#${req.id}`);
            if (!element) {
                console.warn(`Requirement element with id ${req.id} not found`);
                return;
            }

            if (req.regex.test(password)) {
                element.classList.add('valid');
                element.querySelector('i').className = 'fas fa-check';
                strength++;
            } else {
                element.classList.remove('valid');
                element.querySelector('i').className = 'fas fa-times';
            }
        });

        // Update the strength meter based on the strength value
        strengthMeter.className = 'strength-meter';
        if (strength === 4) {
            strengthMeter.classList.add('strength-strong');
        } else if (strength === 3) {
            strengthMeter.classList.add('strength-good');
        } else if (strength === 2) {
            strengthMeter.classList.add('strength-fair');
        } else {
            strengthMeter.classList.add('strength-weak');
        }
    }

    // Check if passwords match
    function checkPasswordMatch() {
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const matchText = document.getElementById('passwordMatch');

        if (confirmPassword) {
            if (password === confirmPassword) {
                matchText.textContent = 'Passwords match';
                matchText.className = 'form-text text-success';
            } else {
                matchText.textContent = 'Passwords do not match';
                matchText.className = 'form-text text-danger';
            }
        } else {
            matchText.textContent = '';
        }

        checkFormValidity();
    }

    // Check form validity
    function checkFormValidity() {
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const registerButton = document.getElementById('registerButton');

        const requirements = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /[0-9]/.test(password),
            special: /[@$!%*?&]/.test(password)
        };

        const allRequirementsMet = Object.values(requirements).every(Boolean);
        const passwordsMatch = password === confirmPassword && confirmPassword !== '';

        registerButton.disabled = !(allRequirementsMet && passwordsMatch);
    }

    // Handle form submission
    async function handleRegister(e) {
        e.preventDefault();

        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const phone = document.getElementById('registerPhone').value;
        const password = document.getElementById('registerPassword').value;

        try {
            const submitBtn = e.target.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Loading...';

            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    email,
                    phone,
                    password
                })
            });

            const data = await response.json();
            console.log('Server response:', data);

            // Show animated success message
            console.log(response.status, response.ok, data);
            if(response.ok){
                await Swal.fire({
                    title: 'Registration Successful!',
                    text: 'You will be redirected to the login page shortly.',
                    icon: 'success',
                    showConfirmButton: false,
                    timer: 2000,
                    timerProgressBar: true,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });
                window.location.href = '../pages/login.html';
                return;
            }
            else{
                throw new Error(data.message || 'Registration failed');
            }

        } catch (error) {
            console.error('Registration error:', error);
            Swal.fire({
                title: 'Error!',
                text: error.message || 'Registration failed',
                icon: 'error',
                confirmButtonText: 'Try Again'
            });
        } finally {
            const submitBtn = e.target.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Register';
        }
    }

    // Add event listeners
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    const passwordInput = document.getElementById('registerPassword');
    const eyeIcon = document.getElementById('showPasswordBtn');

    if (eyeIcon) {
        eyeIcon.addEventListener('click', (event) => togglePassword('registerPassword', event));
    }

    if (passwordInput) {
        passwordInput.addEventListener('keyup', (e) => checkPasswordStrength(e.target.value));
    }

    const confirmPasswordInput = document.getElementById('confirmPassword');
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('keyup', checkPasswordMatch);
    }

    // Make functions globally available
    window.togglePassword = togglePassword;
    window.checkPasswordStrength = checkPasswordStrength;
    window.checkPasswordMatch = checkPasswordMatch;
});
