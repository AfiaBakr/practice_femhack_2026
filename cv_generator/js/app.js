'use strict';

/**
 * Smart CV Builder - Application Bootstrap
 * Main entry point that initializes all modules and starts the application
 */

import { CONFIG, ROUTES } from './config.js';
import * as Storage from './modules/storage.js';
import * as Router from './modules/router.js';
import * as Auth from './modules/auth.js';
import { showToast, generateDemoData } from './modules/utils.js';

// Import views
import { renderAuthView } from './views/auth-view.js';
import { renderDashboardView } from './views/dashboard-view.js';
import { renderFormView } from './views/form-view.js';
import { renderTemplateView } from './views/template-view.js';
import { renderPreviewView } from './views/preview-view.js';
import { renderAboutView } from './views/about-view.js';

/**
 * Application state
 */
const AppState = {
    initialized: false,
    currentView: null,
    cvData: null,
    selectedTemplate: null
};

/**
 * Initialize the application
 */
async function init() {
    console.log('Smart CV Builder v' + CONFIG.VERSION + ' initializing...');

    // Verify dependencies
    if (!verifyDependencies()) {
        showError('Failed to load required libraries. Please refresh the page.');
        return;
    }

    // Initialize storage
    if (!Storage.init()) {
        showError('LocalStorage is not available. Your data will not be saved.');
        return;
    }

    // Register routes
    registerRoutes();

    // Initialize router
    Router.init();

    // Setup navigation handlers
    setupNavigation();

    // Setup keyboard shortcuts
    setupKeyboardShortcuts();

    // Mark as initialized
    AppState.initialized = true;
    console.log('Application initialized successfully');
}

/**
 * Verify all required dependencies are loaded
 */
function verifyDependencies() {
    const dependencies = [
        { name: 'Bootstrap', check: () => typeof bootstrap !== 'undefined' },
        { name: 'Quill', check: () => typeof Quill !== 'undefined' },
        { name: 'html2pdf', check: () => typeof html2pdf !== 'undefined' }
    ];

    let allLoaded = true;

    dependencies.forEach(dep => {
        if (!dep.check()) {
            console.warn(`${dep.name} not loaded, attempting fallback...`);
            allLoaded = false;
        }
    });

    return allLoaded;
}

/**
 * Register application routes
 */
function registerRoutes() {
    // Auth routes
    Router.on('#/auth', () => renderAuthView());

    // Dashboard route
    Router.on('#/dashboard', () => renderDashboardView());

    // Form routes with step parameter
    Router.on('#/form/:step', (params) => {
        const step = parseInt(params.step) || 1;
        renderFormView(step);
    });

    // Default form route
    Router.on('#/form', () => {
        Router.navigate('#/form/1');
    });

    // Template selection route
    Router.on('#/templates', () => renderTemplateView());

    // Preview route
    Router.on('#/preview', () => renderPreviewView());

    // About route
    Router.on('#/about', () => renderAboutView());
}

/**
 * Setup navigation event handlers
 */
function setupNavigation() {
    // Logout button
    const logoutBtn = document.getElementById('nav-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Download button in nav
    const downloadBtn = document.getElementById('nav-download');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', handleQuickDownload);
    }

    // Update navbar state based on auth
    updateNavbarState();
}

/**
 * Update navbar visibility based on authentication state
 */
function updateNavbarState() {
    const isAuth = Auth.isAuthenticated();
    const authButtons = document.getElementById('nav-auth-buttons');
    const userButtons = document.getElementById('nav-user-buttons');

    if (authButtons) {
        authButtons.classList.toggle('d-none', isAuth);
    }

    if (userButtons) {
        userButtons.classList.toggle('d-none', !isAuth);
    }
}

/**
 * Handle logout
 */
function handleLogout() {
    Auth.logout();
    updateNavbarState();
    Router.navigate(ROUTES.AUTH);
    showToast('Logged out successfully', 'success');
}

/**
 * Handle quick download from navigation
 */
function handleQuickDownload() {
    const session = Storage.getSession();
    if (session && session.activeCvId) {
        Router.navigate(ROUTES.PREVIEW);
    } else {
        showToast('No CV selected for download', 'warning');
    }
}

/**
 * Setup keyboard shortcuts
 */
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl+Shift+D - Load demo data
        if (e.ctrlKey && e.shiftKey && e.key === 'D') {
            e.preventDefault();
            loadDemoData();
        }
    });
}

/**
 * Load demo data for presentation
 */
function loadDemoData() {
    if (!Auth.isAuthenticated()) {
        showToast('Please login first to load demo data', 'warning');
        return;
    }

    const user = Auth.getCurrentUser();
    const demoData = generateDemoData();

    // Create a demo CV
    const cv = {
        id: Storage.generateUUID ? Storage.generateUUID() : crypto.randomUUID(),
        userId: user.id,
        name: 'Demo CV - ' + demoData.personalInfo.fullName,
        templateId: 'modern-1',
        status: 'complete',
        currentStep: 8,
        completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
        data: demoData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    Storage.saveCV(cv);
    showToast('Demo data loaded successfully!', 'success');
    Router.reload();
}

/**
 * Show error message
 */
function showError(message) {
    const container = document.getElementById('app-container');
    if (container) {
        container.innerHTML = `
            <div class="container">
                <div class="alert alert-danger mt-5" role="alert">
                    <h4 class="alert-heading">
                        <i class="fas fa-exclamation-triangle me-2"></i>Error
                    </h4>
                    <p class="mb-0">${message}</p>
                </div>
            </div>
        `;
    }
}

/**
 * Get application state
 */
export function getState() {
    return { ...AppState };
}

/**
 * Update application state
 */
export function setState(updates) {
    Object.assign(AppState, updates);
}

/**
 * Get current CV data
 */
export function getCVData() {
    return AppState.cvData;
}

/**
 * Set current CV data
 */
export function setCVData(data) {
    AppState.cvData = data;
}

/**
 * Get selected template
 */
export function getSelectedTemplate() {
    return AppState.selectedTemplate;
}

/**
 * Set selected template
 */
export function setSelectedTemplate(templateId) {
    AppState.selectedTemplate = templateId;
}

/**
 * Export for navbar state updates from other modules
 */
export { updateNavbarState };

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', init);
