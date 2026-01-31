'use strict';

/**
 * Smart CV Builder - Configuration
 * Application constants and settings
 */

export const CONFIG = {
    // Storage
    STORAGE_KEY: 'smart_cv_builder',
    VERSION: '1.0.0',

    // Auto-save settings
    AUTO_SAVE_DELAY: 2000, // milliseconds

    // Storage limits
    STORAGE_WARNING_THRESHOLD: 0.8, // 80%
    MAX_IMAGE_SIZE: 2 * 1024 * 1024, // 2MB

    // Trash settings
    TRASH_EXPIRY_DAYS: 7,

    // Form settings
    MAX_ENTRIES: 4, // Max entries for education, skills, experience, awards

    // Form steps
    FORM_STEPS: [
        { id: 1, name: 'Picture', icon: 'fa-camera' },
        { id: 2, name: 'Personal Info', icon: 'fa-user' },
        { id: 3, name: 'Education', icon: 'fa-graduation-cap' },
        { id: 4, name: 'Skills', icon: 'fa-tools' },
        { id: 5, name: 'Experience', icon: 'fa-briefcase' },
        { id: 6, name: 'Awards', icon: 'fa-trophy' },
        { id: 7, name: 'Social Links', icon: 'fa-share-alt' },
        { id: 8, name: 'Review', icon: 'fa-check-circle' }
    ],

    // Marital status options
    MARITAL_STATUS_OPTIONS: [
        { value: 'single', label: 'Single' },
        { value: 'married', label: 'Married' },
        { value: 'divorced', label: 'Divorced' },
        { value: 'widowed', label: 'Widowed' }
    ],

    // Social platforms
    SOCIAL_PLATFORMS: [
        { id: 'linkedin', name: 'LinkedIn', icon: 'fab fa-linkedin', placeholder: 'https://linkedin.com/in/username' },
        { id: 'twitter', name: 'Twitter/X', icon: 'fab fa-twitter', placeholder: 'https://twitter.com/username' },
        { id: 'facebook', name: 'Facebook', icon: 'fab fa-facebook', placeholder: 'https://facebook.com/username' },
        { id: 'github', name: 'GitHub', icon: 'fab fa-github', placeholder: 'https://github.com/username' }
    ],

    // PDF page sizes
    PAGE_SIZES: [
        { id: 'a4', name: 'A4', width: 210, height: 297, unit: 'mm' },
        { id: 'letter', name: 'Letter', width: 8.5, height: 11, unit: 'in' },
        { id: 'legal', name: 'Legal', width: 8.5, height: 14, unit: 'in' }
    ]
};

// Template definitions
export const TEMPLATES = [
    {
        id: 'simple-1',
        name: 'Simple Clean',
        category: 'simple',
        includesPicture: false,
        description: 'Professional academic style with blue accents',
        primaryColor: '#2b6cb0',
        accentColor: '#3182ce'
    },
    {
        id: 'simple-2',
        name: 'Simple Professional',
        category: 'simple',
        includesPicture: true,
        description: 'Clean layout with photo and gray section bars',
        primaryColor: '#2d3748',
        accentColor: '#4a5568'
    },
    {
        id: 'modern-1',
        name: 'Modern Sidebar',
        category: 'modern',
        includesPicture: true,
        description: 'Two-column design with sidebar',
        primaryColor: '#2d3748',
        accentColor: '#718096'
    },
    {
        id: 'modern-2',
        name: 'Modern Minimal',
        category: 'modern',
        includesPicture: true,
        description: 'Clean single column with minimal styling',
        primaryColor: '#1a202c',
        accentColor: '#4a5568'
    },
    {
        id: 'creative-1',
        name: 'Creative Elegant',
        category: 'creative',
        includesPicture: true,
        description: 'Elegant design with green accents and decorations',
        primaryColor: '#276749',
        accentColor: '#38a169'
    },
    {
        id: 'creative-2',
        name: 'Creative Modern',
        category: 'creative',
        includesPicture: true,
        description: 'Modern design with teal accent border',
        primaryColor: '#234e52',
        accentColor: '#319795'
    }
];

// Routes configuration
export const ROUTES = {
    AUTH: '#/auth',
    DASHBOARD: '#/dashboard',
    FORM: '#/form',
    TEMPLATES: '#/templates',
    PREVIEW: '#/preview',
    ABOUT: '#/about'
};

// Protected routes that require authentication
export const PROTECTED_ROUTES = [
    '#/dashboard',
    '#/form',
    '#/templates',
    '#/preview'
];
