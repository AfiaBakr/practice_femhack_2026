'use strict';

/**
 * Smart CV Builder - Validation Module
 * Form validation utilities
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {Object} Validation result
 */
export function validateEmail(email) {
    if (!email || !email.trim()) {
        return { valid: false, message: 'Email is required' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { valid: false, message: 'Please enter a valid email address' };
    }

    return { valid: true };
}

/**
 * Validate password
 * @param {string} password - Password to validate
 * @param {number} minLength - Minimum length (default 6)
 * @returns {Object} Validation result
 */
export function validatePassword(password, minLength = 6) {
    if (!password) {
        return { valid: false, message: 'Password is required' };
    }

    if (password.length < minLength) {
        return { valid: false, message: `Password must be at least ${minLength} characters` };
    }

    return { valid: true };
}

/**
 * Validate required field
 * @param {*} value - Value to validate
 * @param {string} fieldName - Field name for error message
 * @returns {Object} Validation result
 */
export function validateRequired(value, fieldName = 'This field') {
    if (value === null || value === undefined || value === '') {
        return { valid: false, message: `${fieldName} is required` };
    }

    if (typeof value === 'string' && !value.trim()) {
        return { valid: false, message: `${fieldName} is required` };
    }

    return { valid: true };
}

/**
 * Validate CNIC (Pakistan National ID)
 * Format: 12345-1234567-1 or 1234512345671
 * @param {string} cnic - CNIC to validate
 * @returns {Object} Validation result
 */
export function validateCNIC(cnic) {
    if (!cnic || !cnic.trim()) {
        return { valid: true }; // Optional field
    }

    // Remove dashes for validation
    const cleanCnic = cnic.replace(/-/g, '');

    if (!/^\d{13}$/.test(cleanCnic)) {
        return { valid: false, message: 'CNIC must be 13 digits (e.g., 12345-1234567-1)' };
    }

    return { valid: true };
}

/**
 * Validate date range (end date after start date)
 * @param {string} startDate - Start date
 * @param {string} endDate - End date (can be 'Present')
 * @returns {Object} Validation result
 */
export function validateDateRange(startDate, endDate) {
    if (!startDate) {
        return { valid: false, message: 'Start date is required' };
    }

    if (!endDate) {
        return { valid: false, message: 'End date is required' };
    }

    if (endDate.toLowerCase() === 'present') {
        return { valid: true };
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
        return { valid: false, message: 'End date must be after start date' };
    }

    return { valid: true };
}

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {Object} Validation result
 */
export function validateURL(url) {
    if (!url || !url.trim()) {
        return { valid: true }; // Optional field
    }

    try {
        const urlObj = new URL(url);
        if (!['http:', 'https:'].includes(urlObj.protocol)) {
            return { valid: false, message: 'URL must start with http:// or https://' };
        }
        return { valid: true };
    } catch {
        return { valid: false, message: 'Please enter a valid URL' };
    }
}

/**
 * Validate phone number
 * @param {string} phone - Phone number to validate
 * @returns {Object} Validation result
 */
export function validatePhone(phone) {
    if (!phone || !phone.trim()) {
        return { valid: true }; // Optional field
    }

    // Remove common formatting characters
    const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');

    if (!/^\d{7,15}$/.test(cleanPhone)) {
        return { valid: false, message: 'Please enter a valid phone number' };
    }

    return { valid: true };
}

/**
 * Validate year
 * @param {number|string} year - Year to validate
 * @returns {Object} Validation result
 */
export function validateYear(year) {
    if (!year) {
        return { valid: false, message: 'Year is required' };
    }

    const yearNum = parseInt(year);
    const currentYear = new Date().getFullYear();

    if (isNaN(yearNum) || yearNum < 1950 || yearNum > currentYear) {
        return { valid: false, message: `Year must be between 1950 and ${currentYear}` };
    }

    return { valid: true };
}

/**
 * Validate file type
 * @param {File} file - File to validate
 * @param {Array} allowedTypes - Allowed MIME types
 * @returns {Object} Validation result
 */
export function validateFileType(file, allowedTypes = ['image/jpeg', 'image/png', 'image/gif']) {
    if (!file) {
        return { valid: true }; // Optional
    }

    if (!allowedTypes.includes(file.type)) {
        const extensions = allowedTypes.map(t => t.split('/')[1].toUpperCase()).join(', ');
        return { valid: false, message: `Please upload a valid image (${extensions})` };
    }

    return { valid: true };
}

/**
 * Validate file size
 * @param {File} file - File to validate
 * @param {number} maxSize - Max size in bytes (default 2MB)
 * @returns {Object} Validation result
 */
export function validateFileSize(file, maxSize = 2 * 1024 * 1024) {
    if (!file) {
        return { valid: true }; // Optional
    }

    if (file.size > maxSize) {
        const maxMB = (maxSize / (1024 * 1024)).toFixed(1);
        return { valid: false, message: `File size must be less than ${maxMB}MB` };
    }

    return { valid: true };
}

/**
 * Validate passwords match
 * @param {string} password - Password
 * @param {string} confirmPassword - Confirm password
 * @returns {Object} Validation result
 */
export function validatePasswordsMatch(password, confirmPassword) {
    if (password !== confirmPassword) {
        return { valid: false, message: 'Passwords do not match' };
    }

    return { valid: true };
}

/**
 * Validate name
 * @param {string} name - Name to validate
 * @param {number} minLength - Minimum length
 * @param {number} maxLength - Maximum length
 * @returns {Object} Validation result
 */
export function validateName(name, minLength = 2, maxLength = 50) {
    if (!name || !name.trim()) {
        return { valid: false, message: 'Name is required' };
    }

    const trimmed = name.trim();

    if (trimmed.length < minLength) {
        return { valid: false, message: `Name must be at least ${minLength} characters` };
    }

    if (trimmed.length > maxLength) {
        return { valid: false, message: `Name must be less than ${maxLength} characters` };
    }

    return { valid: true };
}

/**
 * Validate form fields
 * @param {Object} fields - Object with field names and values
 * @param {Object} rules - Validation rules for each field
 * @returns {Object} Validation results
 */
export function validateForm(fields, rules) {
    const errors = {};
    let isValid = true;

    for (const [fieldName, value] of Object.entries(fields)) {
        const fieldRules = rules[fieldName];
        if (!fieldRules) continue;

        for (const rule of fieldRules) {
            let result;

            switch (rule.type) {
                case 'required':
                    result = validateRequired(value, rule.message || fieldName);
                    break;
                case 'email':
                    result = validateEmail(value);
                    break;
                case 'password':
                    result = validatePassword(value, rule.minLength);
                    break;
                case 'cnic':
                    result = validateCNIC(value);
                    break;
                case 'url':
                    result = validateURL(value);
                    break;
                case 'phone':
                    result = validatePhone(value);
                    break;
                case 'name':
                    result = validateName(value, rule.minLength, rule.maxLength);
                    break;
                default:
                    result = { valid: true };
            }

            if (!result.valid) {
                errors[fieldName] = rule.message || result.message;
                isValid = false;
                break; // Stop at first error for this field
            }
        }
    }

    return { valid: isValid, errors };
}
