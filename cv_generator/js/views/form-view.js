'use strict';

/**
 * Smart CV Builder - Form View
 * Multi-step CV form with all 8 sections
 */

import * as Auth from '../modules/auth.js';
import * as Storage from '../modules/storage.js';
import * as Router from '../modules/router.js';
import { CONFIG, ROUTES, TEMPLATES } from '../config.js';
import { showToast, debounce, generateUUID, fileToBase64, escapeHtml } from '../modules/utils.js';
import { validateRequired, validateEmail, validateCNIC, validateURL, validateDateRange, validateFileType, validateFileSize } from '../modules/validator.js';
import { getCVData, setCVData, getSelectedTemplate, setSelectedTemplate } from '../app.js';

let currentStep = 1;
let formData = null;
let quillEditors = {};

/**
 * Initialize or get form data
 */
function initFormData() {
    const existingData = getCVData();
    if (existingData) {
        formData = { ...existingData };
    } else {
        formData = {
            picture: null,
            personalInfo: {
                fullName: '',
                fatherName: '',
                dateOfBirth: '',
                nationality: '',
                cnicNumber: '',
                address: '',
                contactNumber: '',
                maritalStatus: 'single',
                email: ''
            },
            education: [],
            skills: [],
            experience: [],
            awards: [],
            profile: '',
            socialLinks: {
                linkedin: '',
                twitter: '',
                facebook: '',
                github: ''
            }
        };
    }
    return formData;
}

/**
 * Render the form view
 */
export function renderFormView(step = 1) {
    const container = document.getElementById('app-container');
    const user = Auth.getCurrentUser();

    if (!user) {
        Router.navigate(ROUTES.AUTH);
        return;
    }

    currentStep = Math.max(1, Math.min(8, step));
    initFormData();

    container.innerHTML = `
        <div class="container py-4">
            ${renderStepNavigator()}
            <div class="form-container">
                <div class="form-header">
                    <h3><i class="fas ${CONFIG.FORM_STEPS[currentStep - 1].icon} me-2"></i>${CONFIG.FORM_STEPS[currentStep - 1].name}</h3>
                    <p>Step ${currentStep} of 8</p>
                </div>
                <div class="form-body">
                    <div id="form-step-content">
                        ${renderStepContent(currentStep)}
                    </div>
                </div>
                <div class="form-navigation">
                    <button class="btn btn-outline-secondary" id="prev-btn" ${currentStep === 1 ? 'disabled' : ''}>
                        <i class="fas fa-arrow-left me-2"></i>Previous
                    </button>
                    <div>
                        <button class="btn btn-outline-primary me-2" id="save-progress-btn">
                            <i class="fas fa-save me-2"></i>Save Progress
                        </button>
                        ${currentStep === 8 ? `
                            <button class="btn btn-success" id="complete-btn">
                                <i class="fas fa-check me-2"></i>Complete CV
                            </button>
                        ` : `
                            <button class="btn btn-primary" id="next-btn">
                                Next<i class="fas fa-arrow-right ms-2"></i>
                            </button>
                        `}
                    </div>
                </div>
            </div>
        </div>
    `;

    setupFormEventListeners();
    initializeStepComponents();
}

/**
 * Render step navigator
 */
function renderStepNavigator() {
    return `
        <div class="step-navigator">
            <ul class="step-list">
                ${CONFIG.FORM_STEPS.map((step, index) => `
                    <li class="step-item ${index + 1 === currentStep ? 'active' : ''} ${index + 1 < currentStep ? 'completed' : ''}" data-step="${index + 1}">
                        <div class="step-circle">
                            ${index + 1 < currentStep ? '<i class="fas fa-check"></i>' : `<i class="fas ${step.icon}"></i>`}
                        </div>
                        <span class="step-label">${step.name}</span>
                    </li>
                `).join('')}
            </ul>
            <div class="step-progress">
                <div class="step-progress-bar" style="width: ${(currentStep / 8) * 100}%"></div>
            </div>
        </div>
    `;
}

/**
 * Render step content based on current step
 */
function renderStepContent(step) {
    switch (step) {
        case 1: return renderPictureStep();
        case 2: return renderPersonalInfoStep();
        case 3: return renderEducationStep();
        case 4: return renderSkillsStep();
        case 5: return renderExperienceStep();
        case 6: return renderAwardsStep();
        case 7: return renderSocialLinksStep();
        case 8: return renderReviewStep();
        default: return renderPictureStep();
    }
}

/**
 * Step 1: Picture Upload
 */
function renderPictureStep() {
    return `
        <div class="form-section active">
            <div class="image-uploader">
                <div class="image-preview" id="image-preview">
                    ${formData.picture
                        ? `<img src="${formData.picture}" alt="Profile Picture">`
                        : `<div class="image-preview-placeholder"><i class="fas fa-user"></i></div>`
                    }
                </div>
                <input type="file" id="picture-input" accept="image/jpeg,image/png,image/gif" class="d-none">
                <div class="image-actions">
                    <button type="button" class="btn btn-primary" id="upload-btn">
                        <i class="fas fa-upload me-2"></i>Upload Photo
                    </button>
                    ${formData.picture ? `
                        <button type="button" class="btn btn-outline-danger" id="remove-picture-btn">
                            <i class="fas fa-trash me-2"></i>Remove
                        </button>
                    ` : ''}
                </div>
                <p class="form-text mt-3">
                    <i class="fas fa-info-circle me-1"></i>
                    Accepted formats: JPG, PNG, GIF. Maximum size: 2MB.
                </p>
            </div>
        </div>
    `;
}

/**
 * Step 2: Personal Information
 */
function renderPersonalInfoStep() {
    const info = formData.personalInfo;
    return `
        <div class="form-section active">
            <div class="row">
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label required">Full Name</label>
                        <input type="text" class="form-control" id="fullName" value="${escapeHtml(info.fullName)}" required>
                        <div class="invalid-feedback"></div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label">Father's Name</label>
                        <input type="text" class="form-control" id="fatherName" value="${escapeHtml(info.fatherName)}">
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label">Date of Birth</label>
                        <input type="date" class="form-control" id="dateOfBirth" value="${info.dateOfBirth}">
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label">Nationality</label>
                        <input type="text" class="form-control" id="nationality" value="${escapeHtml(info.nationality)}" placeholder="e.g., Pakistani">
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label">CNIC Number</label>
                        <input type="text" class="form-control" id="cnicNumber" value="${escapeHtml(info.cnicNumber)}" placeholder="12345-1234567-1">
                        <div class="invalid-feedback"></div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label">Marital Status</label>
                        <select class="form-select" id="maritalStatus">
                            ${CONFIG.MARITAL_STATUS_OPTIONS.map(opt =>
                                `<option value="${opt.value}" ${info.maritalStatus === opt.value ? 'selected' : ''}>${opt.label}</option>`
                            ).join('')}
                        </select>
                    </div>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Address</label>
                <textarea class="form-control" id="address" rows="2" placeholder="Enter your full address">${escapeHtml(info.address)}</textarea>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label">Contact Number</label>
                        <input type="tel" class="form-control" id="contactNumber" value="${escapeHtml(info.contactNumber)}" placeholder="+92-300-1234567">
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label required">Email Address</label>
                        <input type="email" class="form-control" id="email" value="${escapeHtml(info.email)}" required>
                        <div class="invalid-feedback"></div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Step 3: Education
 */
function renderEducationStep() {
    return `
        <div class="form-section active">
            <div class="dynamic-list" id="education-list">
                <div class="dynamic-list-header">
                    <h6><i class="fas fa-graduation-cap me-2"></i>Education History</h6>
                    <span class="text-muted">${formData.education.length}/${CONFIG.MAX_ENTRIES} entries</span>
                </div>
                ${formData.education.map((edu, index) => renderEducationItem(edu, index)).join('')}
                <button type="button" class="add-item-btn" id="add-education-btn" ${formData.education.length >= CONFIG.MAX_ENTRIES ? 'disabled' : ''}>
                    <i class="fas fa-plus me-2"></i>Add Education
                </button>
            </div>
        </div>
    `;
}

function renderEducationItem(edu, index) {
    return `
        <div class="dynamic-list-item" data-index="${index}">
            <div class="dynamic-list-item-header">
                <span class="dynamic-list-item-title">Education #${index + 1}</span>
                <div class="dynamic-list-item-actions">
                    <button type="button" class="btn btn-outline-danger btn-sm remove-education-btn" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label required">Degree/Qualification</label>
                        <input type="text" class="form-control edu-degree" value="${escapeHtml(edu.degree)}" data-index="${index}" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label required">Institute</label>
                        <input type="text" class="form-control edu-institute" value="${escapeHtml(edu.institute)}" data-index="${index}" required>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label required">Start Date</label>
                        <input type="date" class="form-control edu-start" value="${edu.startDate}" data-index="${index}" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label required">End Date</label>
                        <input type="date" class="form-control edu-end" value="${edu.endDate === 'Present' ? '' : edu.endDate}" data-index="${index}">
                        <div class="form-check mt-2">
                            <input type="checkbox" class="form-check-input edu-present" id="edu-present-${index}" ${edu.endDate === 'Present' ? 'checked' : ''} data-index="${index}">
                            <label class="form-check-label" for="edu-present-${index}">Currently studying here</label>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Step 4: Skills
 */
function renderSkillsStep() {
    return `
        <div class="form-section active">
            <div class="dynamic-list" id="skills-list">
                <div class="dynamic-list-header">
                    <h6><i class="fas fa-tools me-2"></i>Skills</h6>
                    <span class="text-muted">${formData.skills.length}/${CONFIG.MAX_ENTRIES} entries</span>
                </div>
                ${formData.skills.map((skill, index) => renderSkillItem(skill, index)).join('')}
                <button type="button" class="add-item-btn" id="add-skill-btn" ${formData.skills.length >= CONFIG.MAX_ENTRIES ? 'disabled' : ''}>
                    <i class="fas fa-plus me-2"></i>Add Skill
                </button>
            </div>
        </div>
    `;
}

function renderSkillItem(skill, index) {
    return `
        <div class="dynamic-list-item" data-index="${index}">
            <div class="dynamic-list-item-header">
                <span class="dynamic-list-item-title">Skill #${index + 1}</span>
                <div class="dynamic-list-item-actions">
                    <button type="button" class="btn btn-outline-danger btn-sm remove-skill-btn" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="row">
                <div class="col-md-4">
                    <div class="form-group">
                        <label class="form-label required">Skill Name</label>
                        <input type="text" class="form-control skill-name" value="${escapeHtml(skill.name)}" data-index="${index}" required placeholder="e.g., JavaScript">
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="form-group">
                        <label class="form-label">Proficiency Level</label>
                        <select class="form-select skill-level" data-index="${index}">
                            <option value="">Select level</option>
                            <option value="Beginner" ${skill.level === 'Beginner' ? 'selected' : ''}>Beginner</option>
                            <option value="Intermediate" ${skill.level === 'Intermediate' ? 'selected' : ''}>Intermediate</option>
                            <option value="Advanced" ${skill.level === 'Advanced' ? 'selected' : ''}>Advanced</option>
                            <option value="Expert" ${skill.level === 'Expert' ? 'selected' : ''}>Expert</option>
                        </select>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="form-group">
                        <label class="form-label">Duration</label>
                        <input type="text" class="form-control skill-duration" value="${escapeHtml(skill.duration)}" data-index="${index}" placeholder="e.g., 3 years">
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Step 5: Experience
 */
function renderExperienceStep() {
    return `
        <div class="form-section active">
            <div class="dynamic-list" id="experience-list">
                <div class="dynamic-list-header">
                    <h6><i class="fas fa-briefcase me-2"></i>Work Experience</h6>
                    <span class="text-muted">${formData.experience.length}/${CONFIG.MAX_ENTRIES} entries</span>
                </div>
                ${formData.experience.map((exp, index) => renderExperienceItem(exp, index)).join('')}
                <button type="button" class="add-item-btn" id="add-experience-btn" ${formData.experience.length >= CONFIG.MAX_ENTRIES ? 'disabled' : ''}>
                    <i class="fas fa-plus me-2"></i>Add Experience
                </button>
            </div>
        </div>
    `;
}

function renderExperienceItem(exp, index) {
    return `
        <div class="dynamic-list-item" data-index="${index}">
            <div class="dynamic-list-item-header">
                <span class="dynamic-list-item-title">Experience #${index + 1}</span>
                <div class="dynamic-list-item-actions">
                    <button type="button" class="btn btn-outline-danger btn-sm remove-experience-btn" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label required">Job Title</label>
                        <input type="text" class="form-control exp-title" value="${escapeHtml(exp.jobTitle)}" data-index="${index}" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label required">Company</label>
                        <input type="text" class="form-control exp-company" value="${escapeHtml(exp.company)}" data-index="${index}" required>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label required">Start Date</label>
                        <input type="date" class="form-control exp-start" value="${exp.startDate}" data-index="${index}" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="form-label required">End Date</label>
                        <input type="date" class="form-control exp-end" value="${exp.endDate === 'Present' ? '' : exp.endDate}" data-index="${index}">
                        <div class="form-check mt-2">
                            <input type="checkbox" class="form-check-input exp-present" id="exp-present-${index}" ${exp.endDate === 'Present' ? 'checked' : ''} data-index="${index}">
                            <label class="form-check-label" for="exp-present-${index}">Currently working here</label>
                        </div>
                    </div>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Description</label>
                <div class="rich-text-editor">
                    <div id="exp-description-${index}" class="quill-editor" data-index="${index}">${exp.description || ''}</div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Step 6: Awards
 */
function renderAwardsStep() {
    return `
        <div class="form-section active">
            <div class="dynamic-list" id="awards-list">
                <div class="dynamic-list-header">
                    <h6><i class="fas fa-trophy me-2"></i>Awards & Achievements</h6>
                    <span class="text-muted">${formData.awards.length}/${CONFIG.MAX_ENTRIES} entries</span>
                </div>
                ${formData.awards.map((award, index) => renderAwardItem(award, index)).join('')}
                <button type="button" class="add-item-btn" id="add-award-btn" ${formData.awards.length >= CONFIG.MAX_ENTRIES ? 'disabled' : ''}>
                    <i class="fas fa-plus me-2"></i>Add Award
                </button>
            </div>
        </div>
    `;
}

function renderAwardItem(award, index) {
    return `
        <div class="dynamic-list-item" data-index="${index}">
            <div class="dynamic-list-item-header">
                <span class="dynamic-list-item-title">Award #${index + 1}</span>
                <div class="dynamic-list-item-actions">
                    <button type="button" class="btn btn-outline-danger btn-sm remove-award-btn" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="row">
                <div class="col-md-8">
                    <div class="form-group">
                        <label class="form-label required">Award Title</label>
                        <input type="text" class="form-control award-title" value="${escapeHtml(award.title)}" data-index="${index}" required>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="form-group">
                        <label class="form-label required">Year</label>
                        <input type="number" class="form-control award-year" value="${award.year}" data-index="${index}" min="1950" max="${new Date().getFullYear()}" required>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Step 7: Social Links
 */
function renderSocialLinksStep() {
    const links = formData.socialLinks;
    return `
        <div class="form-section active">
            <div class="form-group">
                <label class="form-label">Profile Summary</label>
                <textarea class="form-control" id="profile" rows="4" placeholder="Write a brief professional summary about yourself...">${escapeHtml(formData.profile)}</textarea>
                <small class="form-text">This will appear at the top of your CV</small>
            </div>

            <h6 class="mt-4 mb-3"><i class="fas fa-share-alt me-2"></i>Social Media Links</h6>

            ${CONFIG.SOCIAL_PLATFORMS.map(platform => `
                <div class="form-group">
                    <label class="form-label">
                        <i class="${platform.icon} me-2"></i>${platform.name}
                    </label>
                    <input type="url" class="form-control social-link" id="${platform.id}"
                           value="${escapeHtml(links[platform.id] || '')}"
                           placeholder="${platform.placeholder}">
                    <div class="invalid-feedback"></div>
                </div>
            `).join('')}
        </div>
    `;
}

/**
 * Step 8: Review
 */
function renderReviewStep() {
    const info = formData.personalInfo;
    return `
        <div class="form-section active">
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                Review your information before completing. Click on any section to edit.
            </div>

            <div class="review-section" onclick="navigateToStep(1)">
                <div class="review-section-header">
                    <span class="review-section-title"><i class="fas fa-camera me-2"></i>Picture</span>
                    <button class="btn btn-sm btn-outline-primary">Edit</button>
                </div>
                <p>${formData.picture ? 'Photo uploaded' : 'No photo uploaded'}</p>
            </div>

            <div class="review-section" onclick="navigateToStep(2)">
                <div class="review-section-header">
                    <span class="review-section-title"><i class="fas fa-user me-2"></i>Personal Information</span>
                    <button class="btn btn-sm btn-outline-primary">Edit</button>
                </div>
                <div class="review-item"><span class="review-item-label">Name:</span><span class="review-item-value">${escapeHtml(info.fullName) || '-'}</span></div>
                <div class="review-item"><span class="review-item-label">Email:</span><span class="review-item-value">${escapeHtml(info.email) || '-'}</span></div>
                <div class="review-item"><span class="review-item-label">Contact:</span><span class="review-item-value">${escapeHtml(info.contactNumber) || '-'}</span></div>
            </div>

            <div class="review-section" onclick="navigateToStep(3)">
                <div class="review-section-header">
                    <span class="review-section-title"><i class="fas fa-graduation-cap me-2"></i>Education</span>
                    <button class="btn btn-sm btn-outline-primary">Edit</button>
                </div>
                <p>${formData.education.length} education entries</p>
            </div>

            <div class="review-section" onclick="navigateToStep(4)">
                <div class="review-section-header">
                    <span class="review-section-title"><i class="fas fa-tools me-2"></i>Skills</span>
                    <button class="btn btn-sm btn-outline-primary">Edit</button>
                </div>
                <p>${formData.skills.length} skills added</p>
            </div>

            <div class="review-section" onclick="navigateToStep(5)">
                <div class="review-section-header">
                    <span class="review-section-title"><i class="fas fa-briefcase me-2"></i>Experience</span>
                    <button class="btn btn-sm btn-outline-primary">Edit</button>
                </div>
                <p>${formData.experience.length} experience entries</p>
            </div>

            <div class="review-section" onclick="navigateToStep(6)">
                <div class="review-section-header">
                    <span class="review-section-title"><i class="fas fa-trophy me-2"></i>Awards</span>
                    <button class="btn btn-sm btn-outline-primary">Edit</button>
                </div>
                <p>${formData.awards.length} awards added</p>
            </div>

            <div class="review-section" onclick="navigateToStep(7)">
                <div class="review-section-header">
                    <span class="review-section-title"><i class="fas fa-share-alt me-2"></i>Social Links</span>
                    <button class="btn btn-sm btn-outline-primary">Edit</button>
                </div>
                <p>${Object.values(formData.socialLinks).filter(Boolean).length} links added</p>
            </div>
        </div>
    `;
}

/**
 * Setup form event listeners
 */
function setupFormEventListeners() {
    // Navigation buttons
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const completeBtn = document.getElementById('complete-btn');
    const saveBtn = document.getElementById('save-progress-btn');

    if (prevBtn) prevBtn.addEventListener('click', () => navigateStep(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => navigateStep(1));
    if (completeBtn) completeBtn.addEventListener('click', completeCV);
    if (saveBtn) saveBtn.addEventListener('click', saveProgress);

    // Step navigator clicks
    document.querySelectorAll('.step-item').forEach(item => {
        item.addEventListener('click', () => {
            const step = parseInt(item.dataset.step);
            if (step <= currentStep) {
                collectCurrentStepData();
                renderFormView(step);
            }
        });
    });

    // Step-specific listeners
    setupStepSpecificListeners();
}

/**
 * Setup step-specific event listeners
 */
function setupStepSpecificListeners() {
    switch (currentStep) {
        case 1:
            setupPictureListeners();
            break;
        case 2:
            setupPersonalInfoListeners();
            break;
        case 3:
            setupEducationListeners();
            break;
        case 4:
            setupSkillsListeners();
            break;
        case 5:
            setupExperienceListeners();
            break;
        case 6:
            setupAwardsListeners();
            break;
        case 7:
            setupSocialLinksListeners();
            break;
    }
}

function setupPictureListeners() {
    const uploadBtn = document.getElementById('upload-btn');
    const pictureInput = document.getElementById('picture-input');
    const removeBtn = document.getElementById('remove-picture-btn');

    if (uploadBtn) uploadBtn.addEventListener('click', () => pictureInput.click());

    if (pictureInput) {
        pictureInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const typeResult = validateFileType(file);
            const sizeResult = validateFileSize(file);

            if (!typeResult.valid) {
                showToast(typeResult.message, 'error');
                return;
            }
            if (!sizeResult.valid) {
                showToast(sizeResult.message, 'error');
                return;
            }

            try {
                formData.picture = await fileToBase64(file);
                setCVData(formData);
                renderFormView(currentStep);
                showToast('Photo uploaded successfully', 'success');
            } catch (error) {
                showToast('Failed to upload photo', 'error');
            }
        });
    }

    if (removeBtn) {
        removeBtn.addEventListener('click', () => {
            formData.picture = null;
            setCVData(formData);
            renderFormView(currentStep);
            showToast('Photo removed', 'info');
        });
    }
}

function setupPersonalInfoListeners() {
    const fields = ['fullName', 'fatherName', 'dateOfBirth', 'nationality', 'cnicNumber', 'address', 'contactNumber', 'maritalStatus', 'email'];
    fields.forEach(field => {
        const el = document.getElementById(field);
        if (el) {
            el.addEventListener('blur', () => collectPersonalInfo());
        }
    });
}

function collectPersonalInfo() {
    formData.personalInfo = {
        fullName: document.getElementById('fullName')?.value || '',
        fatherName: document.getElementById('fatherName')?.value || '',
        dateOfBirth: document.getElementById('dateOfBirth')?.value || '',
        nationality: document.getElementById('nationality')?.value || '',
        cnicNumber: document.getElementById('cnicNumber')?.value || '',
        address: document.getElementById('address')?.value || '',
        contactNumber: document.getElementById('contactNumber')?.value || '',
        maritalStatus: document.getElementById('maritalStatus')?.value || 'single',
        email: document.getElementById('email')?.value || ''
    };
    setCVData(formData);
}

function setupEducationListeners() {
    document.getElementById('add-education-btn')?.addEventListener('click', () => {
        if (formData.education.length < CONFIG.MAX_ENTRIES) {
            formData.education.push({ id: generateUUID(), degree: '', institute: '', startDate: '', endDate: '' });
            setCVData(formData);
            renderFormView(currentStep);
        }
    });

    document.querySelectorAll('.remove-education-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            formData.education.splice(index, 1);
            setCVData(formData);
            renderFormView(currentStep);
        });
    });

    document.querySelectorAll('.edu-degree, .edu-institute, .edu-start, .edu-end').forEach(el => {
        el.addEventListener('blur', collectEducation);
    });

    document.querySelectorAll('.edu-present').forEach(el => {
        el.addEventListener('change', collectEducation);
    });
}

function collectEducation() {
    formData.education = Array.from(document.querySelectorAll('#education-list .dynamic-list-item')).map((item, index) => ({
        id: formData.education[index]?.id || generateUUID(),
        degree: item.querySelector('.edu-degree')?.value || '',
        institute: item.querySelector('.edu-institute')?.value || '',
        startDate: item.querySelector('.edu-start')?.value || '',
        endDate: item.querySelector('.edu-present')?.checked ? 'Present' : (item.querySelector('.edu-end')?.value || '')
    }));
    setCVData(formData);
}

function setupSkillsListeners() {
    document.getElementById('add-skill-btn')?.addEventListener('click', () => {
        if (formData.skills.length < CONFIG.MAX_ENTRIES) {
            formData.skills.push({ id: generateUUID(), name: '', level: '', duration: '' });
            setCVData(formData);
            renderFormView(currentStep);
        }
    });

    document.querySelectorAll('.remove-skill-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            formData.skills.splice(index, 1);
            setCVData(formData);
            renderFormView(currentStep);
        });
    });

    document.querySelectorAll('.skill-name, .skill-level, .skill-duration').forEach(el => {
        el.addEventListener('blur', collectSkills);
        el.addEventListener('change', collectSkills);
    });
}

function collectSkills() {
    formData.skills = Array.from(document.querySelectorAll('#skills-list .dynamic-list-item')).map((item, index) => ({
        id: formData.skills[index]?.id || generateUUID(),
        name: item.querySelector('.skill-name')?.value || '',
        level: item.querySelector('.skill-level')?.value || '',
        duration: item.querySelector('.skill-duration')?.value || ''
    }));
    setCVData(formData);
}

function setupExperienceListeners() {
    document.getElementById('add-experience-btn')?.addEventListener('click', () => {
        if (formData.experience.length < CONFIG.MAX_ENTRIES) {
            formData.experience.push({ id: generateUUID(), jobTitle: '', company: '', startDate: '', endDate: '', description: '' });
            setCVData(formData);
            renderFormView(currentStep);
        }
    });

    document.querySelectorAll('.remove-experience-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            formData.experience.splice(index, 1);
            setCVData(formData);
            renderFormView(currentStep);
        });
    });

    document.querySelectorAll('.exp-title, .exp-company, .exp-start, .exp-end').forEach(el => {
        el.addEventListener('blur', collectExperience);
    });

    document.querySelectorAll('.exp-present').forEach(el => {
        el.addEventListener('change', collectExperience);
    });
}

function collectExperience() {
    formData.experience = Array.from(document.querySelectorAll('#experience-list .dynamic-list-item')).map((item, index) => ({
        id: formData.experience[index]?.id || generateUUID(),
        jobTitle: item.querySelector('.exp-title')?.value || '',
        company: item.querySelector('.exp-company')?.value || '',
        startDate: item.querySelector('.exp-start')?.value || '',
        endDate: item.querySelector('.exp-present')?.checked ? 'Present' : (item.querySelector('.exp-end')?.value || ''),
        description: quillEditors[`exp-description-${index}`]?.root.innerHTML || formData.experience[index]?.description || ''
    }));
    setCVData(formData);
}

function setupAwardsListeners() {
    document.getElementById('add-award-btn')?.addEventListener('click', () => {
        if (formData.awards.length < CONFIG.MAX_ENTRIES) {
            formData.awards.push({ id: generateUUID(), title: '', year: new Date().getFullYear() });
            setCVData(formData);
            renderFormView(currentStep);
        }
    });

    document.querySelectorAll('.remove-award-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            formData.awards.splice(index, 1);
            setCVData(formData);
            renderFormView(currentStep);
        });
    });

    document.querySelectorAll('.award-title, .award-year').forEach(el => {
        el.addEventListener('blur', collectAwards);
    });
}

function collectAwards() {
    formData.awards = Array.from(document.querySelectorAll('#awards-list .dynamic-list-item')).map((item, index) => ({
        id: formData.awards[index]?.id || generateUUID(),
        title: item.querySelector('.award-title')?.value || '',
        year: parseInt(item.querySelector('.award-year')?.value) || new Date().getFullYear()
    }));
    setCVData(formData);
}

function setupSocialLinksListeners() {
    document.getElementById('profile')?.addEventListener('blur', () => {
        formData.profile = document.getElementById('profile')?.value || '';
        setCVData(formData);
    });

    CONFIG.SOCIAL_PLATFORMS.forEach(platform => {
        document.getElementById(platform.id)?.addEventListener('blur', collectSocialLinks);
    });
}

function collectSocialLinks() {
    formData.profile = document.getElementById('profile')?.value || '';
    formData.socialLinks = {
        linkedin: document.getElementById('linkedin')?.value || '',
        twitter: document.getElementById('twitter')?.value || '',
        facebook: document.getElementById('facebook')?.value || '',
        github: document.getElementById('github')?.value || ''
    };
    setCVData(formData);
}

/**
 * Initialize step-specific components (like Quill editors)
 */
function initializeStepComponents() {
    if (currentStep === 5 && typeof Quill !== 'undefined') {
        formData.experience.forEach((exp, index) => {
            const container = document.getElementById(`exp-description-${index}`);
            if (container) {
                quillEditors[`exp-description-${index}`] = new Quill(container, {
                    theme: 'snow',
                    modules: {
                        toolbar: [['bold'], [{ 'font': [] }], [{ 'size': ['small', false, 'large', 'huge'] }], [{ 'color': [] }], [{ 'list': 'bullet' }]]
                    }
                });
            }
        });
    }
}

/**
 * Collect current step data
 */
function collectCurrentStepData() {
    switch (currentStep) {
        case 2: collectPersonalInfo(); break;
        case 3: collectEducation(); break;
        case 4: collectSkills(); break;
        case 5: collectExperience(); break;
        case 6: collectAwards(); break;
        case 7: collectSocialLinks(); break;
    }
}

/**
 * Navigate to next/previous step
 */
function navigateStep(direction) {
    collectCurrentStepData();

    const newStep = currentStep + direction;
    if (newStep >= 1 && newStep <= 8) {
        autoSave();
        renderFormView(newStep);
    }
}

/**
 * Navigate to specific step
 */
window.navigateToStep = function(step) {
    collectCurrentStepData();
    autoSave();
    renderFormView(step);
};

/**
 * Save progress manually
 */
function saveProgress() {
    collectCurrentStepData();
    autoSave();
    showToast('Progress saved successfully', 'success');
}

/**
 * Auto-save draft
 */
const autoSave = debounce(() => {
    const user = Auth.getCurrentUser();
    if (user && formData) {
        Storage.saveDraft({
            userId: user.id,
            cvData: formData,
            currentStep: currentStep,
            templateId: getSelectedTemplate()
        });
    }
}, CONFIG.AUTO_SAVE_DELAY);

/**
 * Complete CV and proceed to templates
 */
function completeCV() {
    collectCurrentStepData();

    // Validate required fields
    if (!formData.personalInfo.fullName) {
        showToast('Please enter your full name', 'error');
        renderFormView(2);
        return;
    }

    if (!formData.personalInfo.email) {
        showToast('Please enter your email address', 'error');
        renderFormView(2);
        return;
    }

    // Save to app state
    setCVData(formData);

    // Clear draft since we're completing
    const user = Auth.getCurrentUser();
    if (user) {
        Storage.clearDraft(user.id);
    }

    showToast('CV data saved! Now select a template.', 'success');
    Router.navigate(ROUTES.TEMPLATES);
}
