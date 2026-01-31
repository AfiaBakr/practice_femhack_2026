'use strict';

/**
 * Smart CV Builder - Preview View
 * Final CV preview with save, edit, and download actions
 */

import * as Auth from '../modules/auth.js';
import * as Storage from '../modules/storage.js';
import * as Router from '../modules/router.js';
import * as Exporter from '../modules/exporter.js';
import { CONFIG, ROUTES, TEMPLATES } from '../config.js';
import { showToast, showConfirm, generateUUID, escapeHtml } from '../modules/utils.js';
import { getCVData, setCVData, getSelectedTemplate, setSelectedTemplate } from '../app.js';

let currentCV = null;
let currentTemplateId = null;

/**
 * Render the preview view
 */
export function renderPreviewView() {
    const container = document.getElementById('app-container');
    const user = Auth.getCurrentUser();

    if (!user) {
        Router.navigate(ROUTES.AUTH);
        return;
    }

    // Get CV data and template
    const cvData = getCVData();
    currentTemplateId = getSelectedTemplate() || 'modern-1';

    if (!cvData) {
        container.innerHTML = `
            <div class="container py-5">
                <div class="text-center">
                    <i class="fas fa-file-alt fa-4x text-muted mb-4"></i>
                    <h3>No CV Data Found</h3>
                    <p class="text-muted">Please create or select a CV first.</p>
                    <a href="#/form/1" class="btn btn-primary">
                        <i class="fas fa-plus me-2"></i>Create New CV
                    </a>
                </div>
            </div>
        `;
        return;
    }

    const template = TEMPLATES.find(t => t.id === currentTemplateId) || TEMPLATES[0];

    container.innerHTML = `
        <div class="container-fluid py-4">
            <div class="row">
                <div class="col-lg-3">
                    <div class="preview-actions-panel">
                        <h5 class="mb-4"><i class="fas fa-cog me-2"></i>Actions</h5>

                        <div class="d-grid gap-3">
                            <button class="btn btn-success btn-lg" id="save-cv-btn">
                                <i class="fas fa-save me-2"></i>Save CV
                            </button>

                            <button class="btn btn-primary btn-lg" id="download-pdf-btn">
                                <i class="fas fa-download me-2"></i>Download PDF
                            </button>

                            <hr>

                            <button class="btn btn-outline-primary" id="edit-cv-btn">
                                <i class="fas fa-edit me-2"></i>Edit CV
                            </button>

                            <button class="btn btn-outline-secondary" id="change-template-btn">
                                <i class="fas fa-palette me-2"></i>Change Template
                            </button>

                            <button class="btn btn-outline-info" id="print-cv-btn">
                                <i class="fas fa-print me-2"></i>Print
                            </button>
                        </div>

                        <hr>

                        <div class="template-info">
                            <h6>Current Template</h6>
                            <div class="d-flex align-items-center gap-2">
                                <div class="template-color-swatch" style="background: ${template.primaryColor}"></div>
                                <span>${template.name}</span>
                            </div>
                        </div>

                        <hr>

                        <div class="page-size-selector">
                            <h6>Page Size</h6>
                            <select class="form-select" id="page-size-select">
                                ${CONFIG.PAGE_SIZES.map(size => `
                                    <option value="${size.id}">${size.name}</option>
                                `).join('')}
                            </select>
                        </div>
                    </div>
                </div>

                <div class="col-lg-9">
                    <div class="preview-container">
                        <div class="preview-header">
                            <h5><i class="fas fa-eye me-2"></i>Preview</h5>
                            <div class="preview-zoom">
                                <button class="btn btn-sm btn-outline-secondary" id="zoom-out-btn">
                                    <i class="fas fa-minus"></i>
                                </button>
                                <span id="zoom-level">100%</span>
                                <button class="btn btn-sm btn-outline-secondary" id="zoom-in-btn">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </div>
                        </div>
                        <div class="preview-wrapper" id="preview-wrapper">
                            <div class="cv-preview-content" id="cv-preview-content">
                                ${renderCVPreview(template, cvData)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        ${renderDownloadModal()}
    `;

    setupPreviewEventListeners();
}

/**
 * Render CV preview
 */
function renderCVPreview(template, cvData) {
    const info = cvData.personalInfo || {};
    const showPicture = template.includesPicture && cvData.picture;

    return `
        <div class="cv-preview cv-template-${template.id}" style="--primary-color: ${template.primaryColor}; --accent-color: ${template.accentColor};">
            <style>
                ${getTemplateStyles(template.id)}
            </style>
            <div class="cv-page">
                ${template.category === 'simple' ? renderSimplePreview(cvData, info) : ''}
                ${template.category === 'modern' ? renderModernPreview(cvData, info, showPicture) : ''}
                ${template.category === 'creative' ? renderCreativePreview(cvData, info, showPicture) : ''}
            </div>
        </div>
    `;
}

function getTemplateStyles(templateId) {
    // Base styles for all templates
    return `
        .cv-page {
            width: 210mm;
            min-height: 297mm;
            padding: 20mm;
            background: white;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            font-family: 'Inter', sans-serif;
        }

        .cv-simple { }
        .cv-simple .cv-header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid var(--primary-color); }
        .cv-simple .cv-name { font-size: 28px; color: var(--primary-color); margin-bottom: 10px; }
        .cv-simple .cv-contact { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; font-size: 14px; color: #666; }
        .cv-simple .cv-section { margin-bottom: 25px; }
        .cv-simple .cv-section-title { color: var(--primary-color); font-size: 16px; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-bottom: 15px; }
        .cv-simple .cv-entry { margin-bottom: 15px; }
        .cv-simple .cv-entry-header { display: flex; justify-content: space-between; margin-bottom: 5px; }
        .cv-simple .cv-entry-date { color: #888; font-size: 14px; }
        .cv-simple .cv-entry-subtitle { color: #666; font-size: 14px; }
        .cv-simple .cv-skills { display: flex; flex-wrap: wrap; gap: 10px; }
        .cv-simple .cv-skill { background: var(--primary-color); color: white; padding: 5px 12px; border-radius: 20px; font-size: 13px; }

        .cv-modern { display: flex; min-height: 257mm; }
        .cv-modern .cv-sidebar { width: 35%; background: var(--primary-color); color: white; padding: 30px 20px; }
        .cv-modern .cv-main { flex: 1; padding: 30px; }
        .cv-modern .cv-photo { width: 120px; height: 120px; border-radius: 50%; overflow: hidden; margin: 0 auto 20px; border: 4px solid white; }
        .cv-modern .cv-photo img { width: 100%; height: 100%; object-fit: cover; }
        .cv-modern .cv-sidebar-section { margin-bottom: 25px; }
        .cv-modern .cv-sidebar-section h3 { font-size: 14px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 15px; border-bottom: 1px solid rgba(255,255,255,0.3); padding-bottom: 5px; }
        .cv-modern .cv-sidebar-section p { font-size: 13px; margin-bottom: 8px; opacity: 0.9; }
        .cv-modern .cv-skill-item { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; }
        .cv-modern .cv-skill-level { opacity: 0.7; }
        .cv-modern .cv-header h1 { color: var(--primary-color); font-size: 28px; margin-bottom: 10px; }
        .cv-modern .cv-tagline { color: #666; font-size: 14px; line-height: 1.6; }
        .cv-modern .cv-section { margin-top: 25px; }
        .cv-modern .cv-section h2 { color: var(--primary-color); font-size: 16px; margin-bottom: 15px; display: flex; align-items: center; gap: 10px; }
        .cv-modern .cv-entry { margin-bottom: 20px; padding-left: 15px; border-left: 2px solid var(--accent-color); }
        .cv-modern .cv-entry-header { display: flex; justify-content: space-between; margin-bottom: 5px; }
        .cv-modern .cv-entry-company { color: #666; font-size: 14px; }

        .cv-creative { }
        .cv-creative .cv-header-creative { background: linear-gradient(135deg, var(--primary-color), var(--accent-color)); color: white; padding: 40px; display: flex; align-items: center; gap: 30px; border-radius: 10px; margin-bottom: 30px; }
        .cv-creative .cv-photo-creative { width: 100px; height: 100px; border-radius: 50%; overflow: hidden; border: 4px solid white; flex-shrink: 0; }
        .cv-creative .cv-photo-creative img { width: 100%; height: 100%; object-fit: cover; }
        .cv-creative .cv-header-text h1 { font-size: 26px; margin-bottom: 10px; }
        .cv-creative .cv-header-text p { opacity: 0.9; font-size: 14px; }
        .cv-creative .cv-contact-creative { margin-top: 15px; display: flex; gap: 20px; font-size: 13px; }
        .cv-creative .cv-body-creative { display: flex; gap: 30px; }
        .cv-creative .cv-column { flex: 1; }
        .cv-creative .cv-section-creative { margin-bottom: 25px; }
        .cv-creative .cv-section-creative h2 { color: var(--primary-color); font-size: 16px; margin-bottom: 15px; position: relative; padding-left: 15px; }
        .cv-creative .cv-section-creative h2::before { content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 5px; height: 5px; background: var(--primary-color); border-radius: 50%; }
        .cv-creative .cv-entry-creative { display: flex; gap: 15px; margin-bottom: 15px; }
        .cv-creative .cv-entry-dot { width: 8px; height: 8px; background: var(--accent-color); border-radius: 50%; margin-top: 6px; flex-shrink: 0; }
        .cv-creative .cv-entry-meta { color: #888; font-size: 13px; display: block; }
        .cv-creative .cv-skill-creative { margin-bottom: 10px; }
        .cv-creative .cv-skill-bar { height: 6px; background: #eee; border-radius: 3px; margin-top: 5px; }
        .cv-creative .cv-skill-fill { height: 100%; background: linear-gradient(to right, var(--primary-color), var(--accent-color)); border-radius: 3px; }
        .cv-creative .cv-award-creative { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
        .cv-creative .cv-award-creative i { color: var(--accent-color); }
        .cv-creative .cv-social-creative { display: flex; gap: 15px; }
        .cv-creative .cv-social-creative a { width: 35px; height: 35px; border-radius: 50%; background: var(--primary-color); color: white; display: flex; align-items: center; justify-content: center; }
    `;
}

function renderSimplePreview(cvData, info) {
    return `
        <div class="cv-simple">
            <header class="cv-header">
                <h1 class="cv-name">${escapeHtml(info.fullName) || 'Your Name'}</h1>
                <div class="cv-contact">
                    ${info.email ? `<span><i class="fas fa-envelope"></i> ${escapeHtml(info.email)}</span>` : ''}
                    ${info.contactNumber ? `<span><i class="fas fa-phone"></i> ${escapeHtml(info.contactNumber)}</span>` : ''}
                    ${info.address ? `<span><i class="fas fa-map-marker-alt"></i> ${escapeHtml(info.address)}</span>` : ''}
                </div>
            </header>

            ${cvData.profile ? `<section class="cv-section"><h2 class="cv-section-title">Profile</h2><p>${escapeHtml(cvData.profile)}</p></section>` : ''}

            ${cvData.experience?.length ? `
                <section class="cv-section">
                    <h2 class="cv-section-title">Experience</h2>
                    ${cvData.experience.map(exp => `
                        <div class="cv-entry">
                            <div class="cv-entry-header"><strong>${escapeHtml(exp.jobTitle)}</strong><span class="cv-entry-date">${exp.startDate} - ${exp.endDate}</span></div>
                            <div class="cv-entry-subtitle">${escapeHtml(exp.company)}</div>
                            ${exp.description ? `<div>${exp.description}</div>` : ''}
                        </div>
                    `).join('')}
                </section>
            ` : ''}

            ${cvData.education?.length ? `
                <section class="cv-section">
                    <h2 class="cv-section-title">Education</h2>
                    ${cvData.education.map(edu => `
                        <div class="cv-entry">
                            <div class="cv-entry-header"><strong>${escapeHtml(edu.degree)}</strong><span class="cv-entry-date">${edu.startDate} - ${edu.endDate}</span></div>
                            <div class="cv-entry-subtitle">${escapeHtml(edu.institute)}</div>
                        </div>
                    `).join('')}
                </section>
            ` : ''}

            ${cvData.skills?.length ? `
                <section class="cv-section">
                    <h2 class="cv-section-title">Skills</h2>
                    <div class="cv-skills">${cvData.skills.map(skill => `<span class="cv-skill">${escapeHtml(skill.name)}</span>`).join('')}</div>
                </section>
            ` : ''}

            ${cvData.awards?.length ? `
                <section class="cv-section">
                    <h2 class="cv-section-title">Awards</h2>
                    ${cvData.awards.map(award => `<div class="cv-entry"><strong>${escapeHtml(award.title)}</strong> - ${award.year}</div>`).join('')}
                </section>
            ` : ''}
        </div>
    `;
}

function renderModernPreview(cvData, info, showPicture) {
    return `
        <div class="cv-modern">
            <aside class="cv-sidebar">
                ${showPicture ? `<div class="cv-photo"><img src="${cvData.picture}" alt="Photo"></div>` : ''}
                <div class="cv-sidebar-section">
                    <h3>Contact</h3>
                    ${info.email ? `<p><i class="fas fa-envelope"></i> ${escapeHtml(info.email)}</p>` : ''}
                    ${info.contactNumber ? `<p><i class="fas fa-phone"></i> ${escapeHtml(info.contactNumber)}</p>` : ''}
                    ${info.address ? `<p><i class="fas fa-map-marker-alt"></i> ${escapeHtml(info.address)}</p>` : ''}
                </div>
                ${cvData.skills?.length ? `
                    <div class="cv-sidebar-section">
                        <h3>Skills</h3>
                        ${cvData.skills.map(skill => `<div class="cv-skill-item"><span>${escapeHtml(skill.name)}</span>${skill.level ? `<span class="cv-skill-level">${skill.level}</span>` : ''}</div>`).join('')}
                    </div>
                ` : ''}
            </aside>
            <main class="cv-main">
                <header class="cv-header"><h1>${escapeHtml(info.fullName) || 'Your Name'}</h1>${cvData.profile ? `<p class="cv-tagline">${escapeHtml(cvData.profile)}</p>` : ''}</header>
                ${cvData.experience?.length ? `
                    <section class="cv-section">
                        <h2><i class="fas fa-briefcase"></i> Experience</h2>
                        ${cvData.experience.map(exp => `
                            <div class="cv-entry">
                                <div class="cv-entry-header"><strong>${escapeHtml(exp.jobTitle)}</strong><span>${exp.startDate} - ${exp.endDate}</span></div>
                                <div class="cv-entry-company">${escapeHtml(exp.company)}</div>
                                ${exp.description ? `<div>${exp.description}</div>` : ''}
                            </div>
                        `).join('')}
                    </section>
                ` : ''}
                ${cvData.education?.length ? `
                    <section class="cv-section">
                        <h2><i class="fas fa-graduation-cap"></i> Education</h2>
                        ${cvData.education.map(edu => `
                            <div class="cv-entry">
                                <div class="cv-entry-header"><strong>${escapeHtml(edu.degree)}</strong><span>${edu.startDate} - ${edu.endDate}</span></div>
                                <div class="cv-entry-company">${escapeHtml(edu.institute)}</div>
                            </div>
                        `).join('')}
                    </section>
                ` : ''}
                ${cvData.awards?.length ? `
                    <section class="cv-section">
                        <h2><i class="fas fa-trophy"></i> Awards</h2>
                        ${cvData.awards.map(award => `<div class="cv-entry"><strong>${escapeHtml(award.title)}</strong> - ${award.year}</div>`).join('')}
                    </section>
                ` : ''}
            </main>
        </div>
    `;
}

function renderCreativePreview(cvData, info, showPicture) {
    return `
        <div class="cv-creative">
            <header class="cv-header-creative">
                ${showPicture ? `<div class="cv-photo-creative"><img src="${cvData.picture}" alt="Photo"></div>` : ''}
                <div class="cv-header-text">
                    <h1>${escapeHtml(info.fullName) || 'Your Name'}</h1>
                    ${cvData.profile ? `<p>${escapeHtml(cvData.profile)}</p>` : ''}
                    <div class="cv-contact-creative">
                        ${info.email ? `<span><i class="fas fa-envelope"></i> ${escapeHtml(info.email)}</span>` : ''}
                        ${info.contactNumber ? `<span><i class="fas fa-phone"></i> ${escapeHtml(info.contactNumber)}</span>` : ''}
                    </div>
                </div>
            </header>
            <div class="cv-body-creative">
                <div class="cv-column">
                    ${cvData.experience?.length ? `
                        <section class="cv-section-creative"><h2>Experience</h2>
                        ${cvData.experience.map(exp => `
                            <div class="cv-entry-creative">
                                <div class="cv-entry-dot"></div>
                                <div class="cv-entry-content"><strong>${escapeHtml(exp.jobTitle)}</strong><span class="cv-entry-meta">${escapeHtml(exp.company)} | ${exp.startDate} - ${exp.endDate}</span>${exp.description ? `<div>${exp.description}</div>` : ''}</div>
                            </div>
                        `).join('')}</section>
                    ` : ''}
                    ${cvData.education?.length ? `
                        <section class="cv-section-creative"><h2>Education</h2>
                        ${cvData.education.map(edu => `
                            <div class="cv-entry-creative">
                                <div class="cv-entry-dot"></div>
                                <div class="cv-entry-content"><strong>${escapeHtml(edu.degree)}</strong><span class="cv-entry-meta">${escapeHtml(edu.institute)} | ${edu.startDate} - ${edu.endDate}</span></div>
                            </div>
                        `).join('')}</section>
                    ` : ''}
                </div>
                <div class="cv-column">
                    ${cvData.skills?.length ? `
                        <section class="cv-section-creative"><h2>Skills</h2><div class="cv-skills-creative">
                        ${cvData.skills.map(skill => `
                            <div class="cv-skill-creative"><span>${escapeHtml(skill.name)}</span>${skill.level ? `<div class="cv-skill-bar"><div class="cv-skill-fill" style="width: ${getSkillWidth(skill.level)}%"></div></div>` : ''}</div>
                        `).join('')}</div></section>
                    ` : ''}
                    ${cvData.awards?.length ? `
                        <section class="cv-section-creative"><h2>Awards</h2>
                        ${cvData.awards.map(award => `<div class="cv-award-creative"><i class="fas fa-trophy"></i><span>${escapeHtml(award.title)} (${award.year})</span></div>`).join('')}</section>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

function getSkillWidth(level) {
    switch (level) {
        case 'Beginner': return 25;
        case 'Intermediate': return 50;
        case 'Advanced': return 75;
        case 'Expert': return 100;
        default: return 50;
    }
}

/**
 * Render download modal
 */
function renderDownloadModal() {
    return `
        <div class="modal fade" id="downloadModal" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="fas fa-download me-2"></i>Download PDF</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label">File Name</label>
                            <input type="text" class="form-control" id="pdf-filename" value="my-cv" placeholder="Enter filename">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Page Size</label>
                            <select class="form-select" id="pdf-pagesize">
                                ${CONFIG.PAGE_SIZES.map(size => `<option value="${size.id}">${size.name}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" id="confirm-download-btn">
                            <i class="fas fa-download me-2"></i>Download
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Setup event listeners
 */
function setupPreviewEventListeners() {
    // Save CV
    document.getElementById('save-cv-btn')?.addEventListener('click', saveCV);

    // Download PDF
    document.getElementById('download-pdf-btn')?.addEventListener('click', () => {
        const modal = new bootstrap.Modal(document.getElementById('downloadModal'));
        modal.show();
    });

    // Confirm download
    document.getElementById('confirm-download-btn')?.addEventListener('click', downloadPDF);

    // Edit CV
    document.getElementById('edit-cv-btn')?.addEventListener('click', () => {
        Router.navigate('#/form/1');
    });

    // Change Template
    document.getElementById('change-template-btn')?.addEventListener('click', () => {
        Router.navigate(ROUTES.TEMPLATES);
    });

    // Print
    document.getElementById('print-cv-btn')?.addEventListener('click', printCV);

    // Zoom controls
    let zoomLevel = 100;
    document.getElementById('zoom-in-btn')?.addEventListener('click', () => {
        zoomLevel = Math.min(150, zoomLevel + 10);
        applyZoom(zoomLevel);
    });
    document.getElementById('zoom-out-btn')?.addEventListener('click', () => {
        zoomLevel = Math.max(50, zoomLevel - 10);
        applyZoom(zoomLevel);
    });
}

function applyZoom(level) {
    const content = document.getElementById('cv-preview-content');
    if (content) {
        content.style.transform = `scale(${level / 100})`;
        content.style.transformOrigin = 'top center';
    }
    document.getElementById('zoom-level').textContent = `${level}%`;
}

/**
 * Save CV to storage
 */
async function saveCV() {
    const user = Auth.getCurrentUser();
    const cvData = getCVData();

    if (!user || !cvData) return;

    const session = Storage.getSession();
    const existingCvId = session?.activeCvId;

    const cv = {
        id: existingCvId || generateUUID(),
        userId: user.id,
        name: cvData.personalInfo?.fullName || 'Untitled CV',
        templateId: currentTemplateId,
        status: 'complete',
        currentStep: 8,
        completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
        data: cvData,
        createdAt: existingCvId ? (Storage.getCVById(existingCvId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    try {
        Storage.saveCV(cv);
        Storage.setActiveCv(cv.id);
        Storage.clearDraft(user.id);
        showToast('CV saved successfully!', 'success');
    } catch (error) {
        showToast('Failed to save CV: ' + error.message, 'error');
    }
}

/**
 * Download PDF
 */
async function downloadPDF() {
    const filename = document.getElementById('pdf-filename')?.value || 'my-cv';
    const pageSize = document.getElementById('pdf-pagesize')?.value || 'a4';
    const previewContent = document.getElementById('cv-preview-content');

    if (!previewContent) {
        showToast('No preview content found', 'error');
        return;
    }

    showToast('Generating PDF...', 'info');

    try {
        const result = await Exporter.exportToPDF(previewContent, {
            filename: `${filename}.pdf`,
            pageSize: pageSize
        });

        if (result.success) {
            showToast('PDF downloaded successfully!', 'success');
            bootstrap.Modal.getInstance(document.getElementById('downloadModal'))?.hide();
        } else {
            showToast('PDF generation failed. Try printing instead.', 'warning');
        }
    } catch (error) {
        console.error('PDF export error:', error);
        showToast('PDF generation failed', 'error');
    }
}

/**
 * Print CV
 */
function printCV() {
    const previewContent = document.getElementById('cv-preview-content');
    if (previewContent) {
        Exporter.printCV(previewContent);
    }
}
