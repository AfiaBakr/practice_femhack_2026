'use strict';

/**
 * Smart CV Builder - About View
 * About page with app information
 */

import { CONFIG, TEMPLATES } from '../config.js';

/**
 * Render the about view
 */
export function renderAboutView() {
    const container = document.getElementById('app-container');

    container.innerHTML = `
        <div class="container py-5">
            <div class="row justify-content-center">
                <div class="col-lg-8">
                    <div class="text-center mb-5">
                        <div class="about-icon mb-4">
                            <i class="fas fa-file-alt fa-4x text-primary"></i>
                        </div>
                        <h1 class="display-5 fw-bold text-gradient">Smart CV Builder</h1>
                        <p class="lead text-muted">Create professional resumes with ease</p>
                        <span class="badge bg-primary">Version ${CONFIG.VERSION}</span>
                    </div>

                    <div class="card mb-4">
                        <div class="card-body">
                            <h5 class="card-title"><i class="fas fa-info-circle me-2 text-primary"></i>About This Project</h5>
                            <p class="card-text">
                                Smart CV Builder is a modern, frontend-only web application that helps you create
                                professional CVs without any backend requirements. Your data stays private in your
                                browser's local storage.
                            </p>
                            <p class="card-text mb-0">
                                Built with vanilla JavaScript, Bootstrap 5, and modern web technologies, this
                                application provides a seamless experience for creating, editing, and downloading
                                your professional CV in PDF format.
                            </p>
                        </div>
                    </div>

                    <div class="row g-4 mb-4">
                        <div class="col-md-6">
                            <div class="card h-100">
                                <div class="card-body">
                                    <h5 class="card-title"><i class="fas fa-star me-2 text-warning"></i>Features</h5>
                                    <ul class="list-unstyled mb-0">
                                        <li class="mb-2"><i class="fas fa-check text-success me-2"></i>8-step form wizard</li>
                                        <li class="mb-2"><i class="fas fa-check text-success me-2"></i>${TEMPLATES.length} professional templates</li>
                                        <li class="mb-2"><i class="fas fa-check text-success me-2"></i>Live preview</li>
                                        <li class="mb-2"><i class="fas fa-check text-success me-2"></i>PDF export</li>
                                        <li class="mb-2"><i class="fas fa-check text-success me-2"></i>Auto-save drafts</li>
                                        <li class="mb-2"><i class="fas fa-check text-success me-2"></i>CV history management</li>
                                        <li class="mb-2"><i class="fas fa-check text-success me-2"></i>Fully responsive design</li>
                                        <li><i class="fas fa-check text-success me-2"></i>100% client-side</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card h-100">
                                <div class="card-body">
                                    <h5 class="card-title"><i class="fas fa-cog me-2 text-info"></i>Technologies</h5>
                                    <ul class="list-unstyled mb-0">
                                        <li class="mb-2"><i class="fab fa-js-square text-warning me-2"></i>JavaScript ES6+</li>
                                        <li class="mb-2"><i class="fab fa-bootstrap text-primary me-2"></i>Bootstrap 5.3</li>
                                        <li class="mb-2"><i class="fab fa-font-awesome text-info me-2"></i>Font Awesome 6</li>
                                        <li class="mb-2"><i class="fas fa-pen-fancy text-secondary me-2"></i>Quill.js</li>
                                        <li class="mb-2"><i class="fas fa-file-pdf text-danger me-2"></i>html2pdf.js</li>
                                        <li><i class="fas fa-database text-success me-2"></i>LocalStorage API</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="card mb-4">
                        <div class="card-body">
                            <h5 class="card-title"><i class="fas fa-palette me-2 text-primary"></i>Available Templates</h5>
                            <div class="row g-3">
                                ${TEMPLATES.map(template => `
                                    <div class="col-md-4 col-6">
                                        <div class="template-preview-mini p-3 rounded" style="background: linear-gradient(135deg, ${template.primaryColor}22, ${template.accentColor}22); border-left: 4px solid ${template.primaryColor}">
                                            <strong>${template.name}</strong>
                                            <br>
                                            <small class="text-muted">${template.category}</small>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="card mb-4">
                        <div class="card-body">
                            <h5 class="card-title"><i class="fas fa-shield-alt me-2 text-success"></i>Privacy & Security</h5>
                            <p class="card-text mb-0">
                                <i class="fas fa-lock me-2 text-muted"></i>
                                All your data is stored locally in your browser. We never send your personal
                                information to any server. Your CVs, drafts, and account information remain
                                completely private on your device.
                            </p>
                        </div>
                    </div>

                    <div class="card">
                        <div class="card-body text-center">
                            <h5 class="card-title"><i class="fas fa-heart me-2 text-danger"></i>Created By</h5>
                            <p class="display-6 fw-bold mb-2">Afia Bakr</p>
                            <p class="text-muted mb-3">For Femhack 2026</p>
                            <div class="d-flex justify-content-center gap-3">
                                <a href="#/dashboard" class="btn btn-primary">
                                    <i class="fas fa-home me-2"></i>Go to Dashboard
                                </a>
                                <a href="#/form/1" class="btn btn-outline-primary">
                                    <i class="fas fa-plus me-2"></i>Create CV
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}
