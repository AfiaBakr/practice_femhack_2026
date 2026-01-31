'use strict';

/**
 * Smart CV Builder - Template View
 * Template gallery with live preview
 */

import * as Auth from '../modules/auth.js';
import * as Router from '../modules/router.js';
import { ROUTES, TEMPLATES } from '../config.js';
import { showToast } from '../modules/utils.js';
import { getCVData, getSelectedTemplate, setSelectedTemplate } from '../app.js';

let currentFilter = 'all';
let selectedTemplateId = null;

/**
 * Render the template view
 */
export function renderTemplateView() {
    const container = document.getElementById('app-container');
    const user = Auth.getCurrentUser();

    if (!user) {
        Router.navigate(ROUTES.AUTH);
        return;
    }

    const cvData = getCVData();
    selectedTemplateId = getSelectedTemplate() || 'modern-1';

    container.innerHTML = `
        <div class="container py-4">
            <div class="row">
                <div class="col-lg-5">
                    <div class="template-gallery-header">
                        <h2><i class="fas fa-palette me-2 text-primary"></i>Choose a Template</h2>
                        <p class="text-muted">Select a professional template for your CV</p>
                    </div>

                    <div class="template-filters mb-4">
                        <button class="btn btn-filter ${currentFilter === 'all' ? 'active' : ''}" data-filter="all">All</button>
                        <button class="btn btn-filter ${currentFilter === 'simple' ? 'active' : ''}" data-filter="simple">Simple</button>
                        <button class="btn btn-filter ${currentFilter === 'modern' ? 'active' : ''}" data-filter="modern">Modern</button>
                        <button class="btn btn-filter ${currentFilter === 'creative' ? 'active' : ''}" data-filter="creative">Creative</button>
                    </div>

                    <div class="template-grid" id="template-grid">
                        ${renderTemplateCards()}
                    </div>

                    <div class="mt-4">
                        <button class="btn btn-primary btn-lg w-100" id="select-template-btn" ${!selectedTemplateId ? 'disabled' : ''}>
                            <i class="fas fa-check me-2"></i>Use This Template
                        </button>
                    </div>
                </div>

                <div class="col-lg-7">
                    <div class="template-preview-container">
                        <div class="template-preview-header">
                            <h5><i class="fas fa-eye me-2"></i>Live Preview</h5>
                            <span class="badge bg-primary" id="selected-template-name">${getTemplateName(selectedTemplateId)}</span>
                        </div>
                        <div class="template-preview-wrapper" id="template-preview">
                            ${renderTemplatePreview(selectedTemplateId, cvData)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    setupTemplateEventListeners();
}

/**
 * Render template cards
 */
function renderTemplateCards() {
    const filteredTemplates = currentFilter === 'all'
        ? TEMPLATES
        : TEMPLATES.filter(t => t.category === currentFilter);

    return filteredTemplates.map(template => `
        <div class="template-card ${selectedTemplateId === template.id ? 'selected' : ''}" data-template-id="${template.id}">
            <div class="template-card-preview" style="background: linear-gradient(135deg, ${template.primaryColor}33, ${template.accentColor}33);">
                <div class="template-card-icon" style="color: ${template.primaryColor}">
                    <i class="fas fa-file-alt fa-3x"></i>
                </div>
                ${selectedTemplateId === template.id ? '<div class="template-selected-badge"><i class="fas fa-check"></i></div>' : ''}
            </div>
            <div class="template-card-body">
                <h6 class="template-card-title">${template.name}</h6>
                <span class="template-card-category badge bg-${getCategoryColor(template.category)}">${template.category}</span>
                <p class="template-card-desc">${template.description}</p>
            </div>
        </div>
    `).join('');
}

/**
 * Get category color class
 */
function getCategoryColor(category) {
    switch (category) {
        case 'simple': return 'secondary';
        case 'modern': return 'primary';
        case 'creative': return 'warning';
        default: return 'secondary';
    }
}

/**
 * Get template name by ID
 */
function getTemplateName(templateId) {
    const template = TEMPLATES.find(t => t.id === templateId);
    return template ? template.name : 'Select a template';
}

/**
 * Render template preview
 */
function renderTemplatePreview(templateId, cvData) {
    if (!cvData) {
        return `
            <div class="template-preview-placeholder">
                <i class="fas fa-file-alt fa-4x text-muted mb-3"></i>
                <p class="text-muted">No CV data available. Complete the form first.</p>
                <a href="#/form/1" class="btn btn-outline-primary">
                    <i class="fas fa-edit me-2"></i>Create CV
                </a>
            </div>
        `;
    }

    const template = TEMPLATES.find(t => t.id === templateId);
    if (!template) {
        return '<p class="text-muted">Template not found</p>';
    }

    // Render CV using selected template
    return renderCVTemplate(template, cvData);
}

/**
 * Render CV with specific template
 */
function renderCVTemplate(template, cvData) {
    const info = cvData.personalInfo || {};
    const showPicture = template.includesPicture && cvData.picture;

    return `
        <div class="cv-template cv-template-${template.id}" style="--primary-color: ${template.primaryColor}; --accent-color: ${template.accentColor};">
            <link rel="stylesheet" href="css/cv-templates/${template.id}.css">

            <div class="cv-page">
                ${template.category === 'simple' ? renderSimpleTemplate(template, cvData, info) : ''}
                ${template.category === 'modern' ? renderModernTemplate(template, cvData, info, showPicture) : ''}
                ${template.category === 'creative' ? renderCreativeTemplate(template, cvData, info, showPicture) : ''}
            </div>
        </div>
    `;
}

function renderSimpleTemplate(template, cvData, info) {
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

            ${cvData.profile ? `
                <section class="cv-section">
                    <h2 class="cv-section-title">Profile</h2>
                    <p>${escapeHtml(cvData.profile)}</p>
                </section>
            ` : ''}

            ${cvData.experience?.length ? `
                <section class="cv-section">
                    <h2 class="cv-section-title">Experience</h2>
                    ${cvData.experience.map(exp => `
                        <div class="cv-entry">
                            <div class="cv-entry-header">
                                <strong>${escapeHtml(exp.jobTitle)}</strong>
                                <span class="cv-entry-date">${exp.startDate} - ${exp.endDate}</span>
                            </div>
                            <div class="cv-entry-subtitle">${escapeHtml(exp.company)}</div>
                            ${exp.description ? `<div class="cv-entry-desc">${exp.description}</div>` : ''}
                        </div>
                    `).join('')}
                </section>
            ` : ''}

            ${cvData.education?.length ? `
                <section class="cv-section">
                    <h2 class="cv-section-title">Education</h2>
                    ${cvData.education.map(edu => `
                        <div class="cv-entry">
                            <div class="cv-entry-header">
                                <strong>${escapeHtml(edu.degree)}</strong>
                                <span class="cv-entry-date">${edu.startDate} - ${edu.endDate}</span>
                            </div>
                            <div class="cv-entry-subtitle">${escapeHtml(edu.institute)}</div>
                        </div>
                    `).join('')}
                </section>
            ` : ''}

            ${cvData.skills?.length ? `
                <section class="cv-section">
                    <h2 class="cv-section-title">Skills</h2>
                    <div class="cv-skills">
                        ${cvData.skills.map(skill => `
                            <span class="cv-skill">${escapeHtml(skill.name)}${skill.level ? ` (${skill.level})` : ''}</span>
                        `).join('')}
                    </div>
                </section>
            ` : ''}

            ${cvData.awards?.length ? `
                <section class="cv-section">
                    <h2 class="cv-section-title">Awards</h2>
                    ${cvData.awards.map(award => `
                        <div class="cv-entry">
                            <strong>${escapeHtml(award.title)}</strong> - ${award.year}
                        </div>
                    `).join('')}
                </section>
            ` : ''}
        </div>
    `;
}

function renderModernTemplate(template, cvData, info, showPicture) {
    return `
        <div class="cv-modern">
            <aside class="cv-sidebar">
                ${showPicture ? `
                    <div class="cv-photo">
                        <img src="${cvData.picture}" alt="Profile Photo">
                    </div>
                ` : ''}
                <div class="cv-sidebar-section">
                    <h3>Contact</h3>
                    ${info.email ? `<p><i class="fas fa-envelope"></i> ${escapeHtml(info.email)}</p>` : ''}
                    ${info.contactNumber ? `<p><i class="fas fa-phone"></i> ${escapeHtml(info.contactNumber)}</p>` : ''}
                    ${info.address ? `<p><i class="fas fa-map-marker-alt"></i> ${escapeHtml(info.address)}</p>` : ''}
                </div>

                ${cvData.skills?.length ? `
                    <div class="cv-sidebar-section">
                        <h3>Skills</h3>
                        ${cvData.skills.map(skill => `
                            <div class="cv-skill-item">
                                <span>${escapeHtml(skill.name)}</span>
                                ${skill.level ? `<span class="cv-skill-level">${skill.level}</span>` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                ${Object.values(cvData.socialLinks || {}).some(Boolean) ? `
                    <div class="cv-sidebar-section">
                        <h3>Links</h3>
                        ${cvData.socialLinks.linkedin ? `<p><i class="fab fa-linkedin"></i> LinkedIn</p>` : ''}
                        ${cvData.socialLinks.github ? `<p><i class="fab fa-github"></i> GitHub</p>` : ''}
                        ${cvData.socialLinks.twitter ? `<p><i class="fab fa-twitter"></i> Twitter</p>` : ''}
                    </div>
                ` : ''}
            </aside>

            <main class="cv-main">
                <header class="cv-header">
                    <h1>${escapeHtml(info.fullName) || 'Your Name'}</h1>
                    ${cvData.profile ? `<p class="cv-tagline">${escapeHtml(cvData.profile)}</p>` : ''}
                </header>

                ${cvData.experience?.length ? `
                    <section class="cv-section">
                        <h2><i class="fas fa-briefcase"></i> Experience</h2>
                        ${cvData.experience.map(exp => `
                            <div class="cv-entry">
                                <div class="cv-entry-header">
                                    <strong>${escapeHtml(exp.jobTitle)}</strong>
                                    <span>${exp.startDate} - ${exp.endDate}</span>
                                </div>
                                <div class="cv-entry-company">${escapeHtml(exp.company)}</div>
                                ${exp.description ? `<div class="cv-entry-desc">${exp.description}</div>` : ''}
                            </div>
                        `).join('')}
                    </section>
                ` : ''}

                ${cvData.education?.length ? `
                    <section class="cv-section">
                        <h2><i class="fas fa-graduation-cap"></i> Education</h2>
                        ${cvData.education.map(edu => `
                            <div class="cv-entry">
                                <div class="cv-entry-header">
                                    <strong>${escapeHtml(edu.degree)}</strong>
                                    <span>${edu.startDate} - ${edu.endDate}</span>
                                </div>
                                <div class="cv-entry-company">${escapeHtml(edu.institute)}</div>
                            </div>
                        `).join('')}
                    </section>
                ` : ''}

                ${cvData.awards?.length ? `
                    <section class="cv-section">
                        <h2><i class="fas fa-trophy"></i> Awards</h2>
                        ${cvData.awards.map(award => `
                            <div class="cv-entry">
                                <strong>${escapeHtml(award.title)}</strong> - ${award.year}
                            </div>
                        `).join('')}
                    </section>
                ` : ''}
            </main>
        </div>
    `;
}

function renderCreativeTemplate(template, cvData, info, showPicture) {
    return `
        <div class="cv-creative">
            <header class="cv-header-creative">
                ${showPicture ? `
                    <div class="cv-photo-creative">
                        <img src="${cvData.picture}" alt="Profile Photo">
                    </div>
                ` : ''}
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
                        <section class="cv-section-creative">
                            <h2>Experience</h2>
                            ${cvData.experience.map(exp => `
                                <div class="cv-entry-creative">
                                    <div class="cv-entry-dot"></div>
                                    <div class="cv-entry-content">
                                        <strong>${escapeHtml(exp.jobTitle)}</strong>
                                        <span class="cv-entry-meta">${escapeHtml(exp.company)} | ${exp.startDate} - ${exp.endDate}</span>
                                        ${exp.description ? `<div>${exp.description}</div>` : ''}
                                    </div>
                                </div>
                            `).join('')}
                        </section>
                    ` : ''}

                    ${cvData.education?.length ? `
                        <section class="cv-section-creative">
                            <h2>Education</h2>
                            ${cvData.education.map(edu => `
                                <div class="cv-entry-creative">
                                    <div class="cv-entry-dot"></div>
                                    <div class="cv-entry-content">
                                        <strong>${escapeHtml(edu.degree)}</strong>
                                        <span class="cv-entry-meta">${escapeHtml(edu.institute)} | ${edu.startDate} - ${edu.endDate}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </section>
                    ` : ''}
                </div>

                <div class="cv-column">
                    ${cvData.skills?.length ? `
                        <section class="cv-section-creative">
                            <h2>Skills</h2>
                            <div class="cv-skills-creative">
                                ${cvData.skills.map(skill => `
                                    <div class="cv-skill-creative">
                                        <span>${escapeHtml(skill.name)}</span>
                                        ${skill.level ? `<div class="cv-skill-bar"><div class="cv-skill-fill" style="width: ${getSkillWidth(skill.level)}%"></div></div>` : ''}
                                    </div>
                                `).join('')}
                            </div>
                        </section>
                    ` : ''}

                    ${cvData.awards?.length ? `
                        <section class="cv-section-creative">
                            <h2>Awards</h2>
                            ${cvData.awards.map(award => `
                                <div class="cv-award-creative">
                                    <i class="fas fa-trophy"></i>
                                    <span>${escapeHtml(award.title)} (${award.year})</span>
                                </div>
                            `).join('')}
                        </section>
                    ` : ''}

                    ${Object.values(cvData.socialLinks || {}).some(Boolean) ? `
                        <section class="cv-section-creative">
                            <h2>Connect</h2>
                            <div class="cv-social-creative">
                                ${cvData.socialLinks.linkedin ? `<a><i class="fab fa-linkedin"></i></a>` : ''}
                                ${cvData.socialLinks.github ? `<a><i class="fab fa-github"></i></a>` : ''}
                                ${cvData.socialLinks.twitter ? `<a><i class="fab fa-twitter"></i></a>` : ''}
                                ${cvData.socialLinks.facebook ? `<a><i class="fab fa-facebook"></i></a>` : ''}
                            </div>
                        </section>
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
 * Setup event listeners
 */
function setupTemplateEventListeners() {
    // Filter buttons
    document.querySelectorAll('.btn-filter').forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('template-grid').innerHTML = renderTemplateCards();
            setupTemplateCardListeners();
        });
    });

    setupTemplateCardListeners();

    // Select template button
    document.getElementById('select-template-btn')?.addEventListener('click', () => {
        if (selectedTemplateId) {
            setSelectedTemplate(selectedTemplateId);
            showToast('Template selected!', 'success');
            Router.navigate(ROUTES.PREVIEW);
        }
    });
}

function setupTemplateCardListeners() {
    document.querySelectorAll('.template-card').forEach(card => {
        card.addEventListener('click', () => {
            selectedTemplateId = card.dataset.templateId;

            // Update selection UI
            document.querySelectorAll('.template-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');

            // Update preview
            const cvData = getCVData();
            document.getElementById('template-preview').innerHTML = renderTemplatePreview(selectedTemplateId, cvData);
            document.getElementById('selected-template-name').textContent = getTemplateName(selectedTemplateId);
            document.getElementById('select-template-btn').disabled = false;
        });
    });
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
