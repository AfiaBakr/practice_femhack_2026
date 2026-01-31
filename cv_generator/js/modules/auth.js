'use strict';

/**
 * Smart CV Builder - Authentication Module
 * User authentication logic
 */

import * as Storage from './storage.js';
import { generateUUID, formatDate } from './utils.js';
import { validateEmail, validatePassword, validateName, validatePasswordsMatch } from './validator.js';

/**
 * Hash password using SHA-256
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @returns {Promise<Object>} Result object
 */
export async function register(userData) {
    const { name, email, password, confirmPassword } = userData;

    // Validate inputs
    const nameResult = validateName(name);
    if (!nameResult.valid) {
        return { success: false, error: nameResult.message };
    }

    const emailResult = validateEmail(email);
    if (!emailResult.valid) {
        return { success: false, error: emailResult.message };
    }

    const passwordResult = validatePassword(password);
    if (!passwordResult.valid) {
        return { success: false, error: passwordResult.message };
    }

    const matchResult = validatePasswordsMatch(password, confirmPassword);
    if (!matchResult.valid) {
        return { success: false, error: matchResult.message };
    }

    // Check if email already exists
    if (Storage.getUserByEmail(email)) {
        return { success: false, error: 'Email already registered' };
    }

    // Create user
    const hashedPassword = await hashPassword(password);
    const user = {
        id: generateUUID(),
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        createdAt: formatDate(),
        lastLogin: null
    };

    try {
        Storage.createUser(user);
        return { success: true, user: { id: user.id, name: user.name, email: user.email } };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

/**
 * Login user
 * @param {Object} credentials - Login credentials
 * @returns {Promise<Object>} Result object
 */
export async function login(credentials) {
    const { email, password } = credentials;

    // Validate inputs
    const emailResult = validateEmail(email);
    if (!emailResult.valid) {
        return { success: false, error: emailResult.message };
    }

    const passwordResult = validatePassword(password);
    if (!passwordResult.valid) {
        return { success: false, error: passwordResult.message };
    }

    // Find user
    const user = Storage.getUserByEmail(email);
    if (!user) {
        return { success: false, error: 'Invalid email or password' };
    }

    // Verify password
    const hashedPassword = await hashPassword(password);
    if (user.password !== hashedPassword) {
        return { success: false, error: 'Invalid email or password' };
    }

    // Update last login
    const users = Storage.getUsers();
    users[user.id].lastLogin = formatDate();
    Storage.set('users', users);

    // Set session
    Storage.setSessionUser(user.id);

    return {
        success: true,
        user: { id: user.id, name: user.name, email: user.email }
    };
}

/**
 * Logout current user
 */
export function logout() {
    Storage.setSessionUser(null);
    Storage.setActiveCv(null);
}

/**
 * Get current authenticated user
 * @returns {Object|null} Current user or null
 */
export function getCurrentUser() {
    const session = Storage.getSession();
    if (!session || !session.userId) {
        return null;
    }

    const user = Storage.getUserById(session.userId);
    if (!user) {
        // Invalid session, clear it
        Storage.setSessionUser(null);
        return null;
    }

    return {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
    };
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if authenticated
 */
export function isAuthenticated() {
    return getCurrentUser() !== null;
}

/**
 * Update user profile
 * @param {Object} updates - Profile updates
 * @returns {Object} Result object
 */
export function updateProfile(updates) {
    const user = getCurrentUser();
    if (!user) {
        return { success: false, error: 'Not authenticated' };
    }

    const users = Storage.getUsers();
    const currentUser = users[user.id];

    if (updates.name) {
        const nameResult = validateName(updates.name);
        if (!nameResult.valid) {
            return { success: false, error: nameResult.message };
        }
        currentUser.name = updates.name.trim();
    }

    if (updates.email && updates.email !== currentUser.email) {
        const emailResult = validateEmail(updates.email);
        if (!emailResult.valid) {
            return { success: false, error: emailResult.message };
        }

        // Check if new email is already taken
        const existingUser = Storage.getUserByEmail(updates.email);
        if (existingUser && existingUser.id !== user.id) {
            return { success: false, error: 'Email already in use' };
        }

        currentUser.email = updates.email.toLowerCase().trim();
    }

    currentUser.updatedAt = formatDate();
    Storage.set('users', users);

    return { success: true };
}

/**
 * Change user password
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @param {string} confirmPassword - Confirm new password
 * @returns {Promise<Object>} Result object
 */
export async function changePassword(currentPassword, newPassword, confirmPassword) {
    const user = getCurrentUser();
    if (!user) {
        return { success: false, error: 'Not authenticated' };
    }

    const users = Storage.getUsers();
    const currentUser = users[user.id];

    // Verify current password
    const hashedCurrent = await hashPassword(currentPassword);
    if (currentUser.password !== hashedCurrent) {
        return { success: false, error: 'Current password is incorrect' };
    }

    // Validate new password
    const passwordResult = validatePassword(newPassword);
    if (!passwordResult.valid) {
        return { success: false, error: passwordResult.message };
    }

    const matchResult = validatePasswordsMatch(newPassword, confirmPassword);
    if (!matchResult.valid) {
        return { success: false, error: matchResult.message };
    }

    // Update password
    currentUser.password = await hashPassword(newPassword);
    currentUser.updatedAt = formatDate();
    Storage.set('users', users);

    return { success: true };
}
