'use strict';

/**
 * Smart CV Builder - Router Module
 * Hash-based SPA routing
 */

import { ROUTES, PROTECTED_ROUTES } from '../config.js';
import * as Storage from './storage.js';

let currentRoute = null;
let routeHandlers = {};

/**
 * Initialize router
 */
export function init() {
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('load', handleRouteChange);
}

/**
 * Register route handler
 * @param {string} route - Route pattern
 * @param {Function} handler - Handler function
 */
export function on(route, handler) {
    routeHandlers[route] = handler;
}

/**
 * Navigate to route
 * @param {string} route - Route to navigate to
 * @param {Object} params - Optional route parameters
 */
export function navigate(route, params = {}) {
    let url = route;

    // Replace route parameters
    Object.entries(params).forEach(([key, value]) => {
        url = url.replace(`:${key}`, value);
    });

    window.location.hash = url.replace('#', '');
}

/**
 * Get current route
 * @returns {string} Current route
 */
export function getCurrentRoute() {
    return currentRoute;
}

/**
 * Parse route and extract parameters
 * @param {string} hash - URL hash
 * @returns {Object} Parsed route info
 */
function parseRoute(hash) {
    const cleanHash = hash.startsWith('#') ? hash : `#${hash}`;
    const parts = cleanHash.split('/').filter(Boolean);

    // Find matching route pattern
    for (const [pattern, handler] of Object.entries(routeHandlers)) {
        const patternParts = pattern.split('/').filter(Boolean);

        if (patternParts.length !== parts.length) continue;

        const params = {};
        let matches = true;

        for (let i = 0; i < patternParts.length; i++) {
            if (patternParts[i].startsWith(':')) {
                params[patternParts[i].slice(1)] = parts[i];
            } else if (patternParts[i] !== parts[i]) {
                matches = false;
                break;
            }
        }

        if (matches) {
            return { pattern, handler, params };
        }
    }

    return null;
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if authenticated
 */
function isAuthenticated() {
    const session = Storage.getSession();
    return session && session.userId !== null;
}

/**
 * Check if route requires authentication
 * @param {string} route - Route to check
 * @returns {boolean} True if protected
 */
function isProtectedRoute(route) {
    return PROTECTED_ROUTES.some(pr => route.startsWith(pr));
}

/**
 * Handle route change
 */
function handleRouteChange() {
    const hash = window.location.hash || ROUTES.AUTH;
    currentRoute = hash;

    // Check authentication for protected routes
    if (isProtectedRoute(hash) && !isAuthenticated()) {
        navigate(ROUTES.AUTH);
        return;
    }

    // Redirect authenticated users away from auth page
    if (hash === ROUTES.AUTH && isAuthenticated()) {
        navigate(ROUTES.DASHBOARD);
        return;
    }

    // Parse and execute route
    const routeInfo = parseRoute(hash);

    if (routeInfo && routeInfo.handler) {
        routeInfo.handler(routeInfo.params);
    } else {
        // Default route or 404
        if (isAuthenticated()) {
            navigate(ROUTES.DASHBOARD);
        } else {
            navigate(ROUTES.AUTH);
        }
    }

    // Update navbar active state
    updateNavbarState(hash);
}

/**
 * Update navbar active state
 * @param {string} route - Current route
 */
function updateNavbarState(route) {
    // Update nav links
    document.querySelectorAll('.nav-link[data-route]').forEach(link => {
        const linkRoute = link.dataset.route;
        if (route.startsWith(linkRoute)) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Update navbar visibility based on auth state
    const isAuth = isAuthenticated();

    document.querySelectorAll('.nav-auth').forEach(el => {
        el.style.display = isAuth ? 'none' : 'flex';
    });

    document.querySelectorAll('.nav-user').forEach(el => {
        el.style.display = isAuth ? 'flex' : 'none';
    });
}

/**
 * Get route parameter
 * @param {string} name - Parameter name
 * @returns {string|null} Parameter value
 */
export function getParam(name) {
    const routeInfo = parseRoute(currentRoute);
    return routeInfo?.params?.[name] || null;
}

/**
 * Reload current route
 */
export function reload() {
    handleRouteChange();
}
