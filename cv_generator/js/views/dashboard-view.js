'use strict';

/**
 * Smart CV Builder - Dashboard View
 * Main dashboard with CV list and management
 */

import * as Auth from '../modules/auth.js';
import * as Storage from '../modules/storage.js';
import * as Router from '../modules/router.js';
import { ROUTES, TEMPLATES } from '../config.js';
import { showToast, showConfirm, formatDisplayDate, generateUUID } from '../modules/utils.js';
import { setCVData, setSelectedTemplate } from '../app.js';

/**
 * Render the dashboard view
 */
export function renderDashboardView() {
    const container = document.getElementById('app-container');
    const user = Auth.getCurrentUser();

    if (!user) {
        Router.navigate(ROUTES.AUTH);
        return;
    }

    const cvs = Storage.getCVs(user.id);
    const draft = Storage.getDraft(user.id);
    const usage = Storage.getStorageUsage();

    container.innerHTML = `
        <div class="container dashboard-container">
            <div class="dashboard-header">
                <h1><i class="fas fa-tachometer-alt me-2 text-primary"></i>Dashboard</h1>
                <p>Welcome back, <strong>${escapeHtml(user.name)}</strong>! Manage your CVs here.</p>
            </div>

            ${draft ? renderDraftBanner(draft) : ''}

            <div class="dashboard-actions">
                <div class="action-card" id="create-cv-btn">
                    <div class="action-card-icon">
                        <i class="fas fa-plus"></i>
                    </div>
                    <h5>Create New CV</h5>
                    <p>Start building your professional CV</p>
                </div>
                <div class="action-card" id="templates-btn">
                    <div class="action-card-icon">
                        <i class="fas fa-palette"></i>
                    </div>
                    <h5>Browse Templates</h5>
                    <p>Explore ${TEMPLATES.length} professional templates</p>
                </div>
            </div>

            ${renderStorageIndicator(usage)}

            <div class="section-header">
                <h2><i class="fas fa-file-alt me-2 text-primary"></i>Your CVs</h2>
                ${cvs.length > 0 ? `<span class="badge bg-primary">${cvs.length} CV${cvs.length > 1 ? 's' : ''}</span>` : ''}
            </div>

            ${cvs.length > 0 ? renderCVGrid(cvs) : renderEmptyState()}
        </div>
    `;

    setupDashboardEventListeners(user.id);
}

/**
 * Render draft recovery banner
 */
function renderDraftBanner(draft) {
    const savedDate = formatDisplayDate(draft.savedAt);
    return `
        <div class="draft-banner">
            <div class="draft-banner-content">
                <i class="fas fa-file-signature"></i>
                <div>
                    <h5>You have an unsaved draft</h5>
                    <p>Last saved: ${savedDate} | Step ${draft.currentStep || 1} of 8</p>
                </div>
            </div>
            <div class="draft-banner-actions">
                <button class="btn btn-sm" id="continue-draft-btn">
                    <i class="fas fa-play me-1"></i>Continue
                </button>
                <button class="btn btn-sm" id="discard-draft-btn">
                    <i class="fas fa-trash me-1"></i>Discard
                </button>
            </div>
        </div>
    `;
}

/**
 * Render storage usage indicator
 */
function renderStorageIndicator(usage) {
    const warningClass = usage.percentage > 80 ? 'bg-warning' : 'bg-primary';
    return `
        <div class="mb-4">
            <div class="d-flex justify-content-between align-items-center mb-1">
                <small class="text-muted">Storage Usage</small>
                <small class="text-muted">${usage.usedFormatted} / ${usage.quotaFormatted}</small>
            </div>
            <div class="progress" style="height: 6px;">
                <div class="progress-bar ${warningClass}" style="width: ${Math.min(usage.percentage, 100)}%"></div>
            </div>
            ${usage.percentage > 80 ? `
                <small class="text-warning mt-1 d-block">
                    <i class="fas fa-exclamation-triangle me-1"></i>
                    Storage is almost full. Consider deleting old CVs.
                </small>
            ` : ''}
        </div>
    `;
}

/**
 * Render CV grid
 */
function renderCVGrid(cvs) {
    return `
        <div class="cv-grid">
            ${cvs.map(cv => renderCVCard(cv)).join('')}
        </div>
    `;
}

/**
 * Render single CV card
 */
function renderCVCard(cv) {
    const template = TEMPLATES.find(t => t.id === cv.templateId) || TEMPLATES[0];
    const lastModified = formatDisplayDate(cv.updatedAt);
    const name = cv.data?.personalInfo?.fullName || 'Untitled CV';

    return `
        <div class="cv-card" data-cv-id="${cv.id}">
            <div class="cv-card-preview" style="background: linear-gradient(135deg, ${template.primaryColor}22, ${template.accentColor}22);">
                <div class="cv-card-preview-placeholder">
                    <i class="fas fa-file-alt" style="color: ${template.primaryColor}"></i>
                </div>
                <div class="cv-card-template-badge">${template.name}</div>
            </div>
            <div class="cv-card-body">
                <h5 class="cv-card-title">${escapeHtml(cv.name || name)}</h5>
                <div class="cv-card-meta">
                    <span><i class="fas fa-calendar-alt me-1"></i>${lastModified}</span>
                </div>
                <div class="cv-card-actions">
                    <button class="btn btn-outline-primary btn-sm cv-view-btn" data-cv-id="${cv.id}">
                        <i class="fas fa-eye me-1"></i>View
                    </button>
                    <button class="btn btn-outline-secondary btn-sm cv-edit-btn" data-cv-id="${cv.id}">
                        <i class="fas fa-edit me-1"></i>Edit
                    </button>
                    <div class="dropdown">
                        <button class="btn btn-outline-secondary btn-sm dropdown-toggle" type="button" data-bs-toggle="dropdown">
                            <i class="fas fa-ellipsis-v"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            <li>
                                <button class="dropdown-item cv-duplicate-btn" data-cv-id="${cv.id}">
                                    <i class="fas fa-copy me-2"></i>Duplicate
                                </button>
                            </li>
                            <li><hr class="dropdown-divider"></li>
                            <li>
                                <button class="dropdown-item text-danger cv-delete-btn" data-cv-id="${cv.id}">
                                    <i class="fas fa-trash me-2"></i>Delete
                                </button>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Render empty state
 */
function renderEmptyState() {
    return `
        <div class="empty-state">
            <div class="empty-state-icon">
                <i class="fas fa-file-alt"></i>
            </div>
            <h3>No CVs Yet</h3>
            <p>Create your first professional CV and take the next step in your career!</p>
            <button class="btn btn-primary" id="empty-create-btn">
                <i class="fas fa-plus me-2"></i>Create Your First CV
            </button>
        </div>
    `;
}

/**
 * Setup event listeners
 */
function setupDashboardEventListeners(userId) {
    // Create CV button
    const createBtn = document.getElementById('create-cv-btn');
    if (createBtn) {
        createBtn.addEventListener('click', () => startNewCV());
    }

    // Empty state create button
    const emptyCreateBtn = document.getElementById('empty-create-btn');
    if (emptyCreateBtn) {
        emptyCreateBtn.addEventListener('click', () => startNewCV());
    }

    // Templates button
    const templatesBtn = document.getElementById('templates-btn');
    if (templatesBtn) {
        templatesBtn.addEventListener('click', () => Router.navigate(ROUTES.TEMPLATES));
    }

    // Continue draft button
    const continueDraftBtn = document.getElementById('continue-draft-btn');
    if (continueDraftBtn) {
        continueDraftBtn.addEventListener('click', () => continueDraft(userId));
    }

    // Discard draft button
    const discardDraftBtn = document.getElementById('discard-draft-btn');
    if (discardDraftBtn) {
        discardDraftBtn.addEventListener('click', () => discardDraft(userId));
    }

    // View CV buttons
    document.querySelectorAll('.cv-view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cvId = e.currentTarget.dataset.cvId;
            viewCV(cvId);
        });
    });

    // Edit CV buttons
    document.querySelectorAll('.cv-edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cvId = e.currentTarget.dataset.cvId;
            editCV(cvId);
        });
    });

    // Duplicate CV buttons
    document.querySelectorAll('.cv-duplicate-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cvId = e.currentTarget.dataset.cvId;
            duplicateCV(cvId);
        });
    });

    // Delete CV buttons
    document.querySelectorAll('.cv-delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cvId = e.currentTarget.dataset.cvId;
            deleteCV(cvId);
        });
    });
}

/**
 * Start creating a new CV
 */
function startNewCV() {
    setCVData(null);
    setSelectedTemplate(null);
    Storage.setActiveCv(null);
    Router.navigate('#/form/1');
}

/**
 * Continue draft
 */
function continueDraft(userId) {
    const draft = Storage.getDraft(userId);
    if (draft) {
        setCVData(draft.cvData);
        setSelectedTemplate(draft.templateId);
        Router.navigate(`#/form/${draft.currentStep || 1}`);
    }
}

/**
 * Discard draft
 */
async function discardDraft(userId) {
    const confirmed = await showConfirm(
        'Discard Draft',
        'Are you sure you want to discard your draft? This cannot be undone.',
        'Discard',
        'Keep Draft'
    );

    if (confirmed) {
        Storage.clearDraft(userId);
        showToast('Draft discarded', 'info');
        renderDashboardView();
    }
}

/**
 * View CV in preview
 */
function viewCV(cvId) {
    const cv = Storage.getCVById(cvId);
    if (cv) {
        Storage.setActiveCv(cvId);
        setCVData(cv.data);
        setSelectedTemplate(cv.templateId);
        Router.navigate(ROUTES.PREVIEW);
    }
}

/**
 * Edit CV
 */
function editCV(cvId) {
    const cv = Storage.getCVById(cvId);
    if (cv) {
        Storage.setActiveCv(cvId);
        setCVData(cv.data);
        setSelectedTemplate(cv.templateId);
        Router.navigate('#/form/1');
    }
}

/**
 * Duplicate CV
 */
async function duplicateCV(cvId) {
    const cv = Storage.getCVById(cvId);
    if (cv) {
        const newName = `${cv.name} (Copy)`;
        Storage.duplicateCV(cvId, newName);
        showToast('CV duplicated successfully', 'success');
        renderDashboardView();
    }
}

/**
 * Delete CV
 */
async function deleteCV(cvId) {
    const cv = Storage.getCVById(cvId);
    if (!cv) return;

    const confirmed = await showConfirm(
        'Delete CV',
        `Are you sure you want to delete "${cv.name || 'this CV'}"? It will be moved to trash.`,
        'Delete',
        'Cancel'
    );

    if (confirmed) {
        Storage.deleteCV(cvId);
        showToast('CV moved to trash', 'success');
        renderDashboardView();
    }
}

/**
 * Escape HTML
 */
function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
