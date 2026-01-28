// Form State Management
const formState = {
    currentMode: 'login',
    validFields: new Set()
};

// DOM Elements
const loginTab = document.getElementById('login-tab');
const signupTab = document.getElementById('signup-tab');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');

// Validation Regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
const NAME_REGEX = /^[a-zA-Z\s]{2,}$/;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Load saved state
    loadSavedState();
    
    // Setup event listeners
    setupToggleButtons();
    setupFormValidation();
    setupFormSubmission();
    setupRippleEffect();
    setupEnterKeySubmit();
    setupSwitchFormLinks();
    
    // Load remember me data if exists
    loadRememberMeData();
}

// Toggle Between Login and Signup
function setupToggleButtons() {
    loginTab.addEventListener('click', () => toggleForm('login'));
    signupTab.addEventListener('click', () => toggleForm('signup'));
}

function toggleForm(mode) {
    if (formState.currentMode === mode) return;
    
    formState.currentMode = mode;
    
    // Update buttons
    if (mode === 'login') {
        loginTab.classList.add('active');
        signupTab.classList.remove('active');
        loginTab.setAttribute('aria-selected', 'true');
        signupTab.setAttribute('aria-selected', 'false');
        
        // Toggle forms with animation
        signupForm.classList.remove('active');
        setTimeout(() => {
            loginForm.classList.add('active');
        }, 100);
    } else {
        signupTab.classList.add('active');
        loginTab.classList.remove('active');
        signupTab.setAttribute('aria-selected', 'true');
        loginTab.setAttribute('aria-selected', 'false');
        
        // Toggle forms with animation
        loginForm.classList.remove('active');
        setTimeout(() => {
            signupForm.classList.add('active');
        }, 100);
    }
    
    // Save state to localStorage
    localStorage.setItem('formMode', mode);
    
    // Reset validation
    formState.validFields.clear();
}

// Setup Switch Form Links
function setupSwitchFormLinks() {
    document.querySelectorAll('.switch-form').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            toggleForm(target);
        });
    });
}

// Form Validation Setup
function setupFormValidation() {
    // Login form inputs
    const loginEmail = document.getElementById('login-email');
    const loginPassword = document.getElementById('login-password');
    
    addValidationListeners(loginEmail, validateEmail);
    addValidationListeners(loginPassword, validatePassword);
    
    // Signup form inputs
    const signupName = document.getElementById('signup-name');
    const signupEmail = document.getElementById('signup-email');
    const signupPassword = document.getElementById('signup-password');
    const signupConfirm = document.getElementById('signup-confirm');
    
    addValidationListeners(signupName, validateName);
    addValidationListeners(signupEmail, validateEmail);
    addValidationListeners(signupPassword, (input) => validatePasswordWithStrength(input));
    addValidationListeners(signupConfirm, validateConfirmPassword);
}

function addValidationListeners(input, validator) {
    input.addEventListener('input', () => {
        if (input.value.length > 0) {
            validator(input);
        } else {
            clearValidation(input);
        }
    });
    
    input.addEventListener('blur', () => {
        if (input.value.length > 0) {
            validator(input);
        }
    });
    
    // Floating label effect
    input.addEventListener('focus', () => {
        input.parentElement.parentElement.querySelector('label').style.color = 'rgba(66, 133, 244, 0.9)';
    });
    
    input.addEventListener('blur', () => {
        input.parentElement.parentElement.querySelector('label').style.color = 'rgba(255, 255, 255, 0.9)';
    });
}

// Validation Functions
function validateEmail(input) {
    const value = input.value.trim();
    const isValid = EMAIL_REGEX.test(value);
    
    if (!isValid) {
        setInvalid(input, 'Please enter a valid email address');
        return false;
    }
    
    setValid(input);
    return true;
}

function validatePassword(input) {
    const value = input.value;
    
    if (value.length < 8) {
        setInvalid(input, 'Password must be at least 8 characters');
        return false;
    }
    
    if (!PASSWORD_REGEX.test(value)) {
        setInvalid(input, 'Password must contain uppercase, lowercase, and number/symbol');
        return false;
    }
    
    setValid(input);
    return true;
}

function validatePasswordWithStrength(input) {
    const value = input.value;
    const strengthBar = input.parentElement.parentElement.querySelector('.password-strength');
    const bar = strengthBar.querySelector('.strength-bar');
    const text = strengthBar.querySelector('.strength-text');
    
    if (value.length === 0) {
        strengthBar.classList.remove('show');
        clearValidation(input);
        return false;
    }
    
    strengthBar.classList.add('show');
    
    // Calculate strength
    let strength = 0;
    if (value.length >= 8) strength++;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) strength++;
    if (/[\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) strength++;
    
    // Update UI
    bar.className = 'strength-bar';
    if (strength === 1) {
        bar.classList.add('weak');
        text.textContent = 'Weak password';
        text.style.color = '#ea4335';
    } else if (strength === 2) {
        bar.classList.add('medium');
        text.textContent = 'Good password';
        text.style.color = '#fbbc04';
    } else if (strength === 3) {
        bar.classList.add('strong');
        text.textContent = 'Strong password';
        text.style.color = '#34a853';
    }
    
    // Validate
    if (value.length < 8) {
        setInvalid(input, 'Password must be at least 8 characters');
        return false;
    }
    
    if (!PASSWORD_REGEX.test(value)) {
        setInvalid(input, 'Add uppercase, lowercase, and number/symbol');
        return false;
    }
    
    setValid(input);
    return true;
}

function validateConfirmPassword(input) {
    const password = document.getElementById('signup-password').value;
    const confirm = input.value;
    
    if (confirm !== password) {
        setInvalid(input, "Passwords don't match");
        return false;
    }
    
    setValid(input);
    return true;
}

function validateName(input) {
    const value = input.value.trim();
    
    if (value.length < 2) {
        setInvalid(input, 'Name must be at least 2 characters');
        return false;
    }
    
    if (!NAME_REGEX.test(value)) {
        setInvalid(input, 'Name can only contain letters');
        return false;
    }
    
    setValid(input);
    return true;
}

// Validation UI Updates
function setValid(input) {
    input.classList.remove('invalid');
    input.classList.add('valid');
    const errorMsg = input.parentElement.parentElement.querySelector('.error-message');
    errorMsg.classList.remove('show');
    errorMsg.textContent = '';
    formState.validFields.add(input.id);
}

function setInvalid(input, message) {
    input.classList.remove('valid');
    input.classList.add('invalid');
    const errorMsg = input.parentElement.parentElement.querySelector('.error-message');
    errorMsg.textContent = message;
    errorMsg.classList.add('show');
    formState.validFields.delete(input.id);
}

function clearValidation(input) {
    input.classList.remove('valid', 'invalid');
    const errorMsg = input.parentElement.parentElement.querySelector('.error-message');
    errorMsg.classList.remove('show');
    errorMsg.textContent = '';
    formState.validFields.delete(input.id);
}

// Form Submission
function setupFormSubmission() {
    loginForm.addEventListener('submit', handleLoginSubmit);
    signupForm.addEventListener('submit', handleSignupSubmit);
}

function handleLoginSubmit(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email');
    const password = document.getElementById('login-password');
    const remember = document.getElementById('login-remember');
    
    // Validate all fields
    const emailValid = validateEmail(email);
    const passwordValid = validatePassword(password);
    
    if (!emailValid || !passwordValid) {
        return;
    }
    
    // Save remember me
    if (remember.checked) {
        localStorage.setItem('rememberMe', 'true');
        localStorage.setItem('savedEmail', email.value);
    } else {
        localStorage.removeItem('rememberMe');
        localStorage.removeItem('savedEmail');
    }
    
    // Save user data
    const userData = {
        email: email.value,
        timestamp: new Date().toISOString()
    };
    localStorage.setItem('currentUser', JSON.stringify(userData));
    
    // Success feedback
    showSuccessMessage('Login successful! Redirecting...', loginForm);
}

function handleSignupSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('signup-name');
    const email = document.getElementById('signup-email');
    const password = document.getElementById('signup-password');
    const confirm = document.getElementById('signup-confirm');
    const remember = document.getElementById('signup-remember');
    
    // Validate all fields
    const nameValid = validateName(name);
    const emailValid = validateEmail(email);
    const passwordValid = validatePasswordWithStrength(password);
    const confirmValid = validateConfirmPassword(confirm);
    
    if (!nameValid || !emailValid || !passwordValid || !confirmValid) {
        return;
    }
    
    // Save remember me
    if (remember.checked) {
        localStorage.setItem('rememberMe', 'true');
        localStorage.setItem('savedEmail', email.value);
    }
    
    // Save user data
    const userData = {
        name: name.value,
        email: email.value,
        timestamp: new Date().toISOString()
    };
    localStorage.setItem('currentUser', JSON.stringify(userData));
    localStorage.setItem('registeredUser', JSON.stringify(userData));
    
    // Success feedback
    showSuccessMessage('Account created! Redirecting...', signupForm);
}

function showSuccessMessage(message, form) {
    const submitBtn = form.querySelector('.submit-btn');
    const originalText = submitBtn.querySelector('span').textContent;
    
    submitBtn.querySelector('span').textContent = message;
    submitBtn.style.background = 'linear-gradient(135deg, #34a853 0%, #0f9d58 100%)';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        alert(message);
        submitBtn.querySelector('span').textContent = originalText;
        submitBtn.disabled = false;
        submitBtn.style.background = '';
    }, 1500);
}

// Ripple Effect
function setupRippleEffect() {
    document.querySelectorAll('.submit-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = this.querySelector('.ripple');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.style.transform = 'scale(0)';
            
            // Trigger reflow
            void ripple.offsetWidth;
            
            ripple.style.transform = 'scale(4)';
            ripple.style.opacity = '0';
            
            setTimeout(() => {
                ripple.style.transform = 'scale(0)';
                ripple.style.opacity = '1';
            }, 600);
        });
    });
}

// Enter Key Submit
function setupEnterKeySubmit() {
    [loginForm, signupForm].forEach(form => {
        form.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') {
                e.preventDefault();
                form.querySelector('.submit-btn').click();
            }
        });
    });
}

// LocalStorage Management
function loadSavedState() {
    const savedMode = localStorage.getItem('formMode');
    if (savedMode === 'signup') {
        toggleForm('signup');
    }
}

function loadRememberMeData() {
    const rememberMe = localStorage.getItem('rememberMe');
    const savedEmail = localStorage.getItem('savedEmail');
    
    if (rememberMe === 'true' && savedEmail) {
        const loginEmail = document.getElementById('login-email');
        const loginRemember = document.getElementById('login-remember');
        
        loginEmail.value = savedEmail;
        loginRemember.checked = true;
        
        // Trigger validation to show check mark
        validateEmail(loginEmail);
    }
}

// Focus Trap for Accessibility
function setupFocusTrap() {
    const formContainer = document.querySelector('.form-container');
    const focusableElements = formContainer.querySelectorAll(
        'button, input, select, textarea, a[href]'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    formContainer.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        
        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    });
}

// Additional Features

// Password visibility toggle (optional enhancement)
function addPasswordToggle() {
    document.querySelectorAll('input[type="password"]').forEach(input => {
        const wrapper = input.parentElement;
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'password-toggle';
        toggleBtn.innerHTML = '👁';
        toggleBtn.style.cssText = `
            position: absolute;
            right: 45px;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            color: rgba(255, 255, 255, 0.6);
            cursor: pointer;
            font-size: 18px;
            padding: 5px;
            transition: all 0.3s ease;
        `;
        
        toggleBtn.addEventListener('click', () => {
            if (input.type === 'password') {
                input.type = 'text';
                toggleBtn.innerHTML = '👁‍🗨';
            } else {
                input.type = 'password';
                toggleBtn.innerHTML = '👁';
            }
        });
        
        wrapper.appendChild(toggleBtn);
    });
}

// Real-time validation feedback
function enhanceRealTimeValidation() {
    // Debounce function for performance
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Add debounced validation to all inputs
    document.querySelectorAll('input').forEach(input => {
        const debouncedValidation = debounce(() => {
            if (input.value.length > 0) {
                const validator = getValidatorForInput(input);
                if (validator) validator(input);
            }
        }, 300);
        
        input.addEventListener('input', debouncedValidation);
    });
}

function getValidatorForInput(input) {
    if (input.id.includes('email')) return validateEmail;
    if (input.id === 'signup-password') return validatePasswordWithStrength;
    if (input.id === 'login-password') return validatePassword;
    if (input.id === 'signup-confirm') return validateConfirmPassword;
    if (input.id === 'signup-name') return validateName;
    return null;
}

// Auto-fill detection
function detectAutoFill() {
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('animationstart', (e) => {
            if (e.animationName === 'onAutoFillStart') {
                const validator = getValidatorForInput(input);
                if (validator) {
                    setTimeout(() => validator(input), 100);
                }
            }
        });
    });
}

// Initialize enhanced features
setTimeout(() => {
    addPasswordToggle();
    enhanceRealTimeValidation();
    detectAutoFill();
    setupFocusTrap();
}, 100);

// Performance optimization - lazy load animations
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    });
    
    document.querySelectorAll('.input-group').forEach(el => observer.observe(el));
}

// Console message for developers
console.log('%c🎨 Winter Night Login UI', 'color: #4285f4; font-size: 20px; font-weight: bold;');
console.log('%cDeveloped with ❄️ and ☕', 'color: #34a853; font-size: 14px;');