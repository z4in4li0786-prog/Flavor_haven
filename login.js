// ========== WAIT FOR DOM TO LOAD ==========
document.addEventListener('DOMContentLoaded', function() {

    // ========== PASSWORD SHOW/HIDE TOGGLE ==========
    const togglePassword = document.querySelector('.toggle-password');
    const passwordInput = document.getElementById('password');

    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }

    // ========== LOGIN FORM SUBMISSION ==========
    const loginForm = document.getElementById('loginForm');

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();
            const rememberMe = document.querySelector('.remember-me input')?.checked || false;

            // Clear previous errors
            clearErrors();

            // Validation
            let hasError = false;

            if (email === '') {
                showError('email', 'Email address is required');
                hasError = true;
            } else if (!isValidEmail(email)) {
                showError('email', 'Please enter a valid email address');
                hasError = true;
            }

            if (password === '') {
                showError('password', 'Password is required');
                hasError = true;
            } else if (password.length < 6) {
                showError('password', 'Password must be at least 6 characters');
                hasError = true;
            }

            if (hasError) {
                return;
            }

            // Send to API instead of localStorage
            	fetch('http://localhost:8000/api.php?action=login', { // <--- YAHAN LINK UPDATE KIYA HAI
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email, password: password })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Store logged in user
                    localStorage.setItem('currentUser', JSON.stringify(data.user));

                    if (rememberMe) {
                        localStorage.setItem('savedEmail', email);
                    } else {
                        localStorage.removeItem('savedEmail');
                    }

                    showNotification('Login successful! Redirecting...');
                    
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 1500);
                } else {
                    showNotification(data.message);
                    showError('email', 'Invalid credentials');
                    showError('password', 'Invalid credentials');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('Connection error. Please try again.');
            });
        });
    }

    // ========== EMAIL VALIDATION FUNCTION ==========
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // ========== SHOW ERROR MESSAGE ==========
    function showError(fieldId, message) {
        const inputGroup = document.getElementById(fieldId).closest('.input-group');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.color = '#e74c3c';
        errorDiv.style.fontSize = '0.75rem';
        errorDiv.style.marginTop = '5px';
        errorDiv.style.marginLeft = '15px';
        errorDiv.textContent = message;
        
        inputGroup.appendChild(errorDiv);
        document.getElementById(fieldId).style.borderColor = '#e74c3c';
    }

    // ========== CLEAR ALL ERRORS ==========
    function clearErrors() {
        const errors = document.querySelectorAll('.error-message');
        errors.forEach(error => error.remove());
        
        const inputs = document.querySelectorAll('.input-group input');
        inputs.forEach(input => {
            input.style.borderColor = '#e0e0e0';
        });
    }

    // ========== NOTIFICATION FUNCTION ==========
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'login-notification';
        notification.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(notification);

        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.right = '20px';
        notification.style.backgroundColor = '#e67e22';
        notification.style.color = 'white';
        notification.style.padding = '12px 24px';
        notification.style.borderRadius = '50px';
        notification.style.display = 'flex';
        notification.style.alignItems = 'center';
        notification.style.gap = '10px';
        notification.style.zIndex = '9999';
        notification.style.fontWeight = '500';
        notification.style.boxShadow = '0 5px 20px rgba(0,0,0,0.2)';
        notification.style.animation = 'slideInRight 0.3s ease';

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 2000);
    }

    // ========== CHECK IF USER IS ALREADY LOGGED IN ==========
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser && window.location.pathname.includes('login.html')) {
        showNotification('You are already logged in!');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    }

    // ========== REMEMBER ME FUNCTIONALITY ==========
    const savedEmail = localStorage.getItem('savedEmail');
    if (savedEmail && document.getElementById('email')) {
        document.getElementById('email').value = savedEmail;
        const rememberCheckbox = document.querySelector('.remember-me input');
        if (rememberCheckbox) {
            rememberCheckbox.checked = true;
        }
    }

    // ========== ADD CSS ANIMATIONS ==========
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(styleSheet);

    // ========== SOCIAL LOGIN BUTTONS ==========
    const googleBtn = document.querySelector('.social-btn.google');
    const facebookBtn = document.querySelector('.social-btn.facebook');

    if (googleBtn) {
        googleBtn.addEventListener('click', function() {
            showNotification('Google login coming soon!');
        });
    }

    if (facebookBtn) {
        facebookBtn.addEventListener('click', function() {
            showNotification('Facebook login coming soon!');
        });
    }

    // ========== FORGOT PASSWORD ==========
    const forgotLink = document.querySelector('.forgot-password');
    if (forgotLink) {
        forgotLink.addEventListener('click', function(e) {
            e.preventDefault();
            showNotification('Password reset link sent to your email!');
        });
    }

    console.log('%c🔐 Login page loaded', 'color: #e67e22; font-size: 12px;');
});