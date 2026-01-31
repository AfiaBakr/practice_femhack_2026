'use strict';

/**
 * Smart CV Builder - Storage Module
 * LocalStorage abstraction with schema management
 */

import { CONFIG } from '../config.js';
import { generateUUID, formatDate } from './utils.js';

const STORAGE_KEY = CONFIG.STORAGE_KEY;

/**
 * Default storage schema
 */
const DEFAULT_SCHEMA = {
    version: CONFIG.VERSION,
    users: {},
    cvs: {},
    drafts: {},
    trash: {},
    session: {
        userId: null,
        activeCvId: null,
        lastActivity: null
    },
    preferences: {
        defaultTemplate: 'modern-1',
        autoSaveInterval: CONFIG.AUTO_SAVE_DELAY
    }
};

/**
 * Initialize storage with default schema
 * @returns {boolean} True if successful
 */
export function init() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SCHEMA));
            return true;
        }

        // Check version and migrate if needed
        const data = JSON.parse(stored);
        if (data.version !== CONFIG.VERSION) {
            migrateSchema(data.version, CONFIG.VERSION);
        }

        // Clean up expired trash
        cleanupTrash();

        return true;
    } catch (error) {
        console.error('Storage initialization failed:', error);
        return false;
    }
}

/**
 * Get value from storage
 * @param {string} key - Key to retrieve
 * @returns {*} Value or null
 */
export function get(key) {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        return key ? data[key] : data;
    } catch (error) {
        console.error('Storage get failed:', error);
        return null;
    }
}

/**
 * Set value in storage
 * @param {string} key - Key to set
 * @param {*} value - Value to store
 */
export function set(key, value) {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        data[key] = value;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        if (error.name === 'QuotaExceededError') {
            throw new Error('Storage quota exceeded. Please delete some CVs or clear old drafts.');
        }
        throw error;
    }
}

/**
 * Remove key from storage
 * @param {string} key - Key to remove
 */
export function remove(key) {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    delete data[key];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ==================== User Operations ====================

/**
 * Get all users
 * @returns {Object} Users object
 */
export function getUsers() {
    return get('users') || {};
}

/**
 * Get user by ID
 * @param {string} userId - User ID
 * @returns {Object|null} User object or null
 */
export function getUserById(userId) {
    const users = getUsers();
    return users[userId] || null;
}

/**
 * Get user by email
 * @param {string} email - Email address
 * @returns {Object|null} User object or null
 */
export function getUserByEmail(email) {
    const users = getUsers();
    return Object.values(users).find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

/**
 * Get user by name
 * @param {string} name - User name
 * @returns {Object|null} User object or null
 */
export function getUserByName(name) {
    const users = getUsers();
    return Object.values(users).find(u => u.name.toLowerCase() === name.toLowerCase()) || null;
}

/**
 * Create new user
 * @param {Object} user - User object
 * @throws {Error} If email already exists
 */
export function createUser(user) {
    if (getUserByEmail(user.email)) {
        throw new Error('Email already registered');
    }
    const users = getUsers();
    users[user.id] = user;
    set('users', users);
}

// ==================== Session Operations ====================

/**
 * Get current session
 * @returns {Object} Session object
 */
export function getSession() {
    return get('session') || DEFAULT_SCHEMA.session;
}

/**
 * Set session user ID
 * @param {string|null} userId - User ID or null to clear
 */
export function setSessionUser(userId) {
    const session = getSession();
    session.userId = userId;
    session.lastActivity = formatDate();
    set('session', session);
}

/**
 * Set active CV ID
 * @param {string|null} cvId - CV ID or null to clear
 */
export function setActiveCv(cvId) {
    const session = getSession();
    session.activeCvId = cvId;
    session.lastActivity = formatDate();
    set('session', session);
}

/**
 * Update last activity timestamp
 */
export function updateActivity() {
    const session = getSession();
    session.lastActivity = formatDate();
    set('session', session);
}

// ==================== CV Operations ====================

/**
 * Get all CVs for a user
 * @param {string} userId - User ID
 * @returns {Array} Array of CVs sorted by updatedAt
 */
export function getCVs(userId) {
    const cvs = get('cvs') || {};
    return Object.values(cvs)
        .filter(cv => cv.userId === userId)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

/**
 * Get CV by ID
 * @param {string} cvId - CV ID
 * @returns {Object|null} CV object or null
 */
export function getCVById(cvId) {
    const cvs = get('cvs') || {};
    return cvs[cvId] || null;
}

/**
 * Save CV (create or update)
 * @param {Object} cv - CV object
 */
export function saveCV(cv) {
    const cvs = get('cvs') || {};
    cv.updatedAt = formatDate();
    if (!cv.createdAt) {
        cv.createdAt = formatDate();
    }
    cvs[cv.id] = cv;
    set('cvs', cvs);
}

/**
 * Delete CV (soft delete to trash)
 * @param {string} cvId - CV ID
 */
export function deleteCV(cvId) {
    const cvs = get('cvs') || {};
    const cv = cvs[cvId];
    if (!cv) return;

    // Move to trash
    const trash = get('trash') || {};
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + CONFIG.TRASH_EXPIRY_DAYS);

    trash[cvId] = {
        cv: cv,
        deletedAt: formatDate(),
        expiresAt: expiresAt.toISOString()
    };
    set('trash', trash);

    // Remove from cvs
    delete cvs[cvId];
    set('cvs', cvs);
}

/**
 * Duplicate CV
 * @param {string} cvId - Source CV ID
 * @param {string} newName - Name for the duplicate
 * @returns {Object} New CV object
 */
export function duplicateCV(cvId, newName) {
    const cv = getCVById(cvId);
    if (!cv) throw new Error('CV not found');

    const newCv = {
        ...JSON.parse(JSON.stringify(cv)),
        id: generateUUID(),
        name: newName || `${cv.name} (Copy)`,
        createdAt: formatDate(),
        updatedAt: formatDate()
    };

    saveCV(newCv);
    return newCv;
}

// ==================== Draft Operations ====================

/**
 * Get draft for user
 * @param {string} userId - User ID
 * @returns {Object|null} Draft object or null
 */
export function getDraft(userId) {
    const drafts = get('drafts') || {};
    return drafts[userId] || null;
}

/**
 * Save draft
 * @param {Object} draft - Draft object
 */
export function saveDraft(draft) {
    const drafts = get('drafts') || {};
    draft.savedAt = formatDate();
    drafts[draft.userId] = draft;
    set('drafts', drafts);
}

/**
 * Clear draft for user
 * @param {string} userId - User ID
 */
export function clearDraft(userId) {
    const drafts = get('drafts') || {};
    delete drafts[userId];
    set('drafts', drafts);
}

/**
 * Check if user has a draft
 * @param {string} userId - User ID
 * @returns {boolean} True if draft exists
 */
export function hasDraft(userId) {
    return getDraft(userId) !== null;
}

// ==================== Trash Operations ====================

/**
 * Get all trash items for user
 * @param {string} userId - User ID
 * @returns {Array} Array of trash entries
 */
export function getTrash(userId) {
    const trash = get('trash') || {};
    return Object.values(trash)
        .filter(item => item.cv.userId === userId)
        .sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));
}

/**
 * Restore CV from trash
 * @param {string} cvId - CV ID
 * @returns {Object} Restored CV
 */
export function restoreFromTrash(cvId) {
    const trash = get('trash') || {};
    const trashItem = trash[cvId];
    if (!trashItem) throw new Error('CV not found in trash');

    // Restore to cvs
    saveCV(trashItem.cv);

    // Remove from trash
    delete trash[cvId];
    set('trash', trash);

    return trashItem.cv;
}

/**
 * Permanently delete from trash
 * @param {string} cvId - CV ID
 */
export function permanentDelete(cvId) {
    const trash = get('trash') || {};
    delete trash[cvId];
    set('trash', trash);
}

/**
 * Clean up expired trash items
 */
export function cleanupTrash() {
    const trash = get('trash') || {};
    const now = new Date();

    Object.entries(trash).forEach(([cvId, item]) => {
        if (new Date(item.expiresAt) < now) {
            delete trash[cvId];
        }
    });

    set('trash', trash);
}

// ==================== Utility Operations ====================

/**
 * Get storage usage
 * @returns {Object} Usage stats
 */
export function getStorageUsage() {
    const data = localStorage.getItem(STORAGE_KEY) || '';
    const used = new Blob([data]).size;
    const quota = 5 * 1024 * 1024; // 5MB estimate

    return {
        used,
        quota,
        percentage: (used / quota) * 100,
        usedFormatted: formatBytes(used),
        quotaFormatted: formatBytes(quota)
    };
}

/**
 * Check if storage is near capacity
 * @param {number} threshold - Percentage threshold (default 80)
 * @returns {boolean} True if near capacity
 */
export function isNearCapacity(threshold = 80) {
    const usage = getStorageUsage();
    return usage.percentage >= threshold;
}

/**
 * Export all data as JSON string
 * @returns {string} JSON string
 */
export function exportData() {
    return localStorage.getItem(STORAGE_KEY);
}

/**
 * Import data from JSON string
 * @param {string} jsonString - JSON string to import
 */
export function importData(jsonString) {
    const data = JSON.parse(jsonString);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Clear all storage data
 */
export function clearAll() {
    localStorage.removeItem(STORAGE_KEY);
    init();
}

/**
 * Migrate schema between versions
 * @param {string} fromVersion - Current version
 * @param {string} toVersion - Target version
 */
function migrateSchema(fromVersion, toVersion) {
    console.log(`Migrating storage from ${fromVersion} to ${toVersion}`);
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    data.version = toVersion;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Format bytes to human readable
 * @param {number} bytes - Bytes
 * @returns {string} Formatted string
 */
function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
