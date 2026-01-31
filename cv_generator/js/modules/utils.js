'use strict';

/**
 * Smart CV Builder - Utility Functions
 * Common helper functions used throughout the application
 */

/**
 * Generate a UUID v4
 * @returns {string} UUID string
 */
export function generateUUID() {
    if (crypto.randomUUID) {
        return crypto.randomUUID();
    }
    // Fallback for older browsers
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * Format date to ISO-8601 string
 * @param {Date|string} date - Date to format
 * @returns {string} ISO-8601 formatted date
 */
export function formatDate(date) {
    if (!date) return new Date().toISOString();
    if (typeof date === 'string') return new Date(date).toISOString();
    return date.toISOString();
}

/**
 * Format date for display (e.g., "Jan 30, 2026")
 * @param {string} isoDate - ISO date string
 * @returns {string} Formatted date string
 */
export function formatDisplayDate(isoDate) {
    if (!isoDate) return '';
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Debounce function execution
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(fn, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(this, args), delay);
    };
}

/**
 * Throttle function execution
 * @param {Function} fn - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
export function throttle(fn, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            fn.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Escape HTML to prevent XSS
 * @param {string} str - String to escape
 * @returns {string} Escaped string
 */
export function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/**
 * Convert file to Base64 string
 * @param {File} file - File to convert
 * @returns {Promise<string>} Base64 string
 */
export function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
}

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {string} type - Type: 'success', 'error', 'warning', 'info'
 * @param {number} duration - Duration in milliseconds
 */
export function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toastId = `toast-${Date.now()}`;
    const bgClass = {
        success: 'bg-success',
        error: 'bg-danger',
        warning: 'bg-warning',
        info: 'bg-info'
    }[type] || 'bg-info';

    const iconClass = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    }[type] || 'fa-info-circle';

    const toastHtml = `
        <div id="${toastId}" class="toast ${bgClass} text-white" role="alert">
            <div class="toast-body d-flex align-items-center">
                <i class="fas ${iconClass} me-2"></i>
                <span>${escapeHtml(message)}</span>
                <button type="button" class="btn-close btn-close-white ms-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;

    container.insertAdjacentHTML('beforeend', toastHtml);
    const toastEl = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastEl, { delay: duration });
    toast.show();

    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

/**
 * Show confirmation dialog
 * @param {string} title - Dialog title
 * @param {string} message - Dialog message
 * @param {string} confirmText - Confirm button text
 * @param {string} cancelText - Cancel button text
 * @returns {Promise<boolean>} User's choice
 */
export function showConfirm(title, message, confirmText = 'Confirm', cancelText = 'Cancel') {
    return new Promise((resolve) => {
        const modalId = `confirm-${Date.now()}`;
        const modalHtml = `
            <div class="modal fade" id="${modalId}" tabindex="-1">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${escapeHtml(title)}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p>${escapeHtml(message)}</p>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">${escapeHtml(cancelText)}</button>
                            <button type="button" class="btn btn-primary" id="${modalId}-confirm">${escapeHtml(confirmText)}</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const container = document.getElementById('modal-container');
        container.insertAdjacentHTML('beforeend', modalHtml);

        const modalEl = document.getElementById(modalId);
        const modal = new bootstrap.Modal(modalEl);

        document.getElementById(`${modalId}-confirm`).addEventListener('click', () => {
            modal.hide();
            resolve(true);
        });

        modalEl.addEventListener('hidden.bs.modal', () => {
            modalEl.remove();
            resolve(false);
        });

        modal.show();
    });
}

/**
 * Generate demo data for testing
 * @returns {Object} Demo CV data
 */
export function generateDemoData() {
    return {
        picture: null,
        personalInfo: {
            fullName: 'Afia Bakr',
            fatherName: 'Muhammad Bakr',
            dateOfBirth: '1998-05-15',
            nationality: 'Pakistani',
            cnicNumber: '42201-1234567-8',
            address: '123 Main Street, Karachi, Pakistan',
            contactNumber: '+92-300-1234567',
            maritalStatus: 'single',
            email: 'afia.bakr@email.com'
        },
        education: [
            {
                id: generateUUID(),
                degree: 'Bachelor of Computer Science',
                institute: 'FAST National University',
                startDate: '2016-09-01',
                endDate: '2020-06-30'
            },
            {
                id: generateUUID(),
                degree: 'Intermediate in Pre-Engineering',
                institute: 'DJ Science College',
                startDate: '2014-09-01',
                endDate: '2016-06-30'
            }
        ],
        skills: [
            { id: generateUUID(), name: 'JavaScript', level: 'Expert', duration: '4 years' },
            { id: generateUUID(), name: 'React.js', level: 'Advanced', duration: '3 years' },
            { id: generateUUID(), name: 'Node.js', level: 'Intermediate', duration: '2 years' },
            { id: generateUUID(), name: 'Python', level: 'Intermediate', duration: '2 years' }
        ],
        experience: [
            {
                id: generateUUID(),
                jobTitle: 'Senior Frontend Developer',
                company: 'Tech Solutions Ltd',
                startDate: '2022-01-15',
                endDate: 'Present',
                description: '<p>Leading frontend development team of 5 developers.</p><ul><li>Implemented modern React architecture</li><li>Improved application performance by 40%</li></ul>'
            },
            {
                id: generateUUID(),
                jobTitle: 'Junior Developer',
                company: 'StartUp Inc',
                startDate: '2020-07-01',
                endDate: '2021-12-31',
                description: '<p>Full-stack development using MERN stack.</p>'
            }
        ],
        awards: [
            { id: generateUUID(), title: 'Best Innovation Award - Hackathon 2024', year: 2024 },
            { id: generateUUID(), title: 'Employee of the Year', year: 2023 }
        ],
        profile: 'Passionate software developer with 4+ years of experience in building scalable web applications. Strong expertise in JavaScript ecosystem with a focus on creating intuitive user experiences.',
        socialLinks: {
            linkedin: 'https://linkedin.com/in/afiabakr',
            twitter: 'https://twitter.com/afiabakr',
            facebook: null,
            github: 'https://github.com/afiabakr'
        }
    };
}

/**
 * Deep clone an object
 * @param {Object} obj - Object to clone
 * @returns {Object} Cloned object
 */
export function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if object is empty
 * @param {Object} obj - Object to check
 * @returns {boolean} True if empty
 */
export function isEmpty(obj) {
    if (!obj) return true;
    if (Array.isArray(obj)) return obj.length === 0;
    if (typeof obj === 'object') return Object.keys(obj).length === 0;
    return false;
}
