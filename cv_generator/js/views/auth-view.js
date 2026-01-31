'use strict';

/**
 * Smart CV Builder - Authentication View
 * Login and Signup screens
 */

import * as Auth from '../modules/auth.js';
import * as Router from '../modules/router.js';
import { ROUTES } from '../config.js';
import { showToast, escapeHtml } from '../modules/utils.js';
import { updateNavbarState } from '../app.js';

let currentMode = 'login';

/**
 * Render the authentication view
 */
export function renderAuthView() {
    const container = document.getElementById('app-container');

    // Get mode from URL query parameter
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
    currentMode = urlParams.get('mode') || 'login';

    container.innerHTML = `
        <div class="auth-container">
            <div class="auth-card card">
                <div class="auth-header">
                    <div class="auth-icon">
                        <i class="fas ${currentMode === 'signup' ? 'fa-user-plus' : 'fa-sign-in-alt'}"></i>
                    </div>
                    <h2>${currentMode === 'signup' ? 'Create Account' : 'Welcome Back'}</h2>
                    <p>${currentMode === 'signup' ? 'Sign up to create your professional CV' : 'Login to access your CVs'}</p>
                </div>

                <div class="auth-body">
                    <div class="auth-tabs">
                        <button class="auth-tab ${currentMode === 'login' ? 'active' : ''}" data-mode="login">
                            <i class="fas fa-sign-in-alt me-2"></i>Login
                        </button>
                        <button class="auth-tab ${currentMode === 'signup' ? 'active' : ''}" data-mode="signup">
                            <i class="fas fa-user-plus me-2"></i>Sign Up
                        </button>
                    </div>

                    <div id="auth-form-container">
                        ${currentMode === 'signup' ? renderSignupForm() : renderLoginForm()}
                    </div>
                </div>
            </div>
        </div>
    `;

    // Setup event listeners
    setupAuthEventListeners();
}

/**
 * Render login form
 */
function renderLoginForm() {
    return `
        <form id="login-form" novalidate>
            <div class="form-group mb-3">
                <label class="form-label" for="login-email">
                    <i class="fas fa-envelope"></i> Email Address
                </label>
                <input type="email" class="form-control" id="login-email"
                       placeholder="Enter your email" required>
                <div class="invalid-feedback"></div>
            </div>

            <div class="form-group mb-3">
                <label class="form-label" for="login-password">
                    <i class="fas fa-lock"></i> Password
                </label>
                <div class="password-wrapper">
                    <input type="password" class="form-control" id="login-password"
                           placeholder="Enter your password" required>
                    <button type="button" class="password-toggle" tabindex="-1">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
                <div class="invalid-feedback"></div>
            </div>

            <div id="login-error" class="alert alert-danger d-none"></div>

            <button type="submit" class="btn auth-btn auth-btn-primary">
                <span class="btn-text">Login</span>
                <span class="auth-loading d-none">
                    <span class="spinner-border spinner-border-sm" role="status"></span>
                    Logging in...
                </span>
            </button>
        </form>
    `;
}

/**
 * Render signup form
 */
function renderSignupForm() {
    return `
        <form id="signup-form" novalidate>
            <div class="form-group mb-3">
                <label class="form-label" for="signup-name">
                    <i class="fas fa-user"></i> Full Name
                </label>
                <input type="text" class="form-control" id="signup-name"
                       placeholder="Enter your full name" required>
                <div class="invalid-feedback"></div>
            </div>

            <div class="form-group mb-3">
                <label class="form-label" for="signup-email">
                    <i class="fas fa-envelope"></i> Email Address
                </label>
                <input type="email" class="form-control" id="signup-email"
                       placeholder="Enter your email" required>
                <div class="invalid-feedback"></div>
            </div>

            <div class="form-group mb-3">
                <label class="form-label" for="signup-password">
                    <i class="fas fa-lock"></i> Password
                </label>
                <div class="password-wrapper">
                    <input type="password" class="form-control" id="signup-password"
                           placeholder="Create a password (min 6 characters)" required>
                    <button type="button" class="password-toggle" tabindex="-1">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
                <div class="invalid-feedback"></div>
            </div>

            <div class="form-group mb-3">
                <label class="form-label" for="signup-confirm">
                    <i class="fas fa-lock"></i> Confirm Password
                </label>
                <div class="password-wrapper">
                    <input type="password" class="form-control" id="signup-confirm"
                           placeholder="Confirm your password" required>
                    <button type="button" class="password-toggle" tabindex="-1">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
                <div class="invalid-feedback"></div>
            </div>

            <div id="signup-error" class="alert alert-danger d-none"></div>
            <div id="signup-success" class="alert alert-success d-none"></div>

            <button type="submit" class="btn auth-btn auth-btn-primary">
                <span class="btn-text">Create Account</span>
                <span class="auth-loading d-none">
                    <span class="spinner-border spinner-border-sm" role="status"></span>
                    Creating account...
                </span>
            </button>
        </form>
    `;
}

/**
 * Setup event listeners for auth forms
 */
function setupAuthEventListeners() {
    // Tab switching
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const mode = tab.dataset.mode;
            switchAuthMode(mode);
        });
    });

    // Password toggle
    document.querySelectorAll('.password-toggle').forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            const input = e.target.closest('.password-wrapper').querySelector('input');
            const icon = toggle.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.replace('fa-eye', 'fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.replace('fa-eye-slash', 'fa-eye');
            }
        });
    });

    // Form submissions
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
}

/**
 * Switch between login and signup modes
 */
function switchAuthMode(mode) {
    currentMode = mode;

    // Update tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.mode === mode);
    });

    // Update header
    const header = document.querySelector('.auth-header');
    header.querySelector('.auth-icon i').className = `fas ${mode === 'signup' ? 'fa-user-plus' : 'fa-sign-in-alt'}`;
    header.querySelector('h2').textContent = mode === 'signup' ? 'Create Account' : 'Welcome Back';
    header.querySelector('p').textContent = mode === 'signup'
        ? 'Sign up to create your professional CV'
        : 'Login to access your CVs';

    // Update form
    const formContainer = document.getElementById('auth-form-container');
    formContainer.innerHTML = mode === 'signup' ? renderSignupForm() : renderLoginForm();

    // Re-setup event listeners
    setupAuthEventListeners();

    // Update URL without triggering route change
    history.replaceState(null, '', `#/auth?mode=${mode}`);
}

/**
 * Handle login form submission
 */
async function handleLogin(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const errorDiv = document.getElementById('login-error');

    // Get form values
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    // Clear previous errors
    clearFormErrors(form);
    errorDiv.classList.add('d-none');

    // Basic validation
    let hasErrors = false;

    if (!email) {
        showFieldError('login-email', 'Email is required');
        hasErrors = true;
    }

    if (!password) {
        showFieldError('login-password', 'Password is required');
        hasErrors = true;
    }

    if (hasErrors) return;

    // Show loading state
    setButtonLoading(submitBtn, true);

    try {
        const result = await Auth.login({ email, password });

        if (result.success) {
            showToast(`Welcome back, ${result.user.name}!`, 'success');
            updateNavbarState();
            Router.navigate(ROUTES.DASHBOARD);
        } else {
            errorDiv.textContent = result.error;
            errorDiv.classList.remove('d-none');
        }
    } catch (error) {
        errorDiv.textContent = 'An unexpected error occurred. Please try again.';
        errorDiv.classList.remove('d-none');
        console.error('Login error:', error);
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

/**
 * Handle signup form submission
 */
async function handleSignup(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const errorDiv = document.getElementById('signup-error');
    const successDiv = document.getElementById('signup-success');

    // Get form values
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm').value;

    // Clear previous errors
    clearFormErrors(form);
    errorDiv.classList.add('d-none');
    successDiv.classList.add('d-none');

    // Basic validation
    let hasErrors = false;

    if (!name || name.length < 2) {
        showFieldError('signup-name', 'Name must be at least 2 characters');
        hasErrors = true;
    }

    if (!email) {
        showFieldError('signup-email', 'Email is required');
        hasErrors = true;
    }

    if (!password || password.length < 6) {
        showFieldError('signup-password', 'Password must be at least 6 characters');
        hasErrors = true;
    }

    if (password !== confirmPassword) {
        showFieldError('signup-confirm', 'Passwords do not match');
        hasErrors = true;
    }

    if (hasErrors) return;

    // Show loading state
    setButtonLoading(submitBtn, true);

    try {
        const result = await Auth.register({ name, email, password, confirmPassword });

        if (result.success) {
            successDiv.innerHTML = `
                <i class="fas fa-check-circle me-2"></i>
                Account created successfully! Redirecting to login...
            `;
            successDiv.classList.remove('d-none');

            // Switch to login after delay
            setTimeout(() => {
                switchAuthMode('login');
                showToast('Please login with your new account', 'info');
            }, 1500);
        } else {
            errorDiv.textContent = result.error;
            errorDiv.classList.remove('d-none');
        }
    } catch (error) {
        errorDiv.textContent = 'An unexpected error occurred. Please try again.';
        errorDiv.classList.remove('d-none');
        console.error('Signup error:', error);
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

/**
 * Show field error
 */
function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (field) {
        field.classList.add('is-invalid');
        const feedback = field.closest('.form-group').querySelector('.invalid-feedback');
        if (feedback) {
            feedback.textContent = message;
        }
    }
}

/**
 * Clear all form errors
 */
function clearFormErrors(form) {
    form.querySelectorAll('.is-invalid').forEach(field => {
        field.classList.remove('is-invalid');
    });
    form.querySelectorAll('.invalid-feedback').forEach(feedback => {
        feedback.textContent = '';
    });
}

/**
 * Set button loading state
 */
function setButtonLoading(button, isLoading) {
    const btnText = button.querySelector('.btn-text');
    const btnLoading = button.querySelector('.auth-loading');

    if (isLoading) {
        button.disabled = true;
        btnText.classList.add('d-none');
        btnLoading.classList.remove('d-none');
    } else {
        button.disabled = false;
        btnText.classList.remove('d-none');
        btnLoading.classList.add('d-none');
    }
}
