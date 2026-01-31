# Implementation Plan: Smart CV Builder

**Branch**: `001-smart-cv-builder` | **Date**: 2026-01-30 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-smart-cv-builder/spec.md`

## Summary

Build a complete frontend-only CV Builder Web Application with localStorage persistence. The application supports user authentication (local), multi-step CV form with 8 sections, 6 customizable templates, PDF export, and resume history management. No backend required - all data persists in browser localStorage.

## Technical Context

**Language/Version**: JavaScript ES6+ (vanilla, no framework)
**Primary Dependencies**: Bootstrap 5.3.x, Font Awesome 6.x, Quill.js 1.3.x, html2pdf.js 0.10.x
**Storage**: Browser localStorage (5MB limit, graceful degradation)
**Testing**: Manual testing checklists, Browser DevTools inspection
**Target Platform**: Modern browsers (Chrome, Firefox, Safari, Edge - latest 2 versions)
**Project Type**: Single-page web application (frontend only)
**Performance Goals**: <3s initial load, <1s template preview, <5s PDF generation
**Constraints**: <500KB custom code, offline-capable after load, no backend
**Scale/Scope**: Single user per browser, 10+ CVs storage capacity

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Requirement | Status |
|-----------|-------------|--------|
| I. Frontend-Only | No backend, client-side only | ✅ PASS |
| II. LocalStorage | All data in localStorage with schema | ✅ PASS |
| III. Multi-Step Workflow | 8-step form with state recovery | ✅ PASS |
| IV. Template-Driven | 6 templates, data/presentation separated | ✅ PASS |
| V. Modular Architecture | ES6 modules, clear interfaces | ✅ PASS |
| VI. User Experience | Bootstrap 5, responsive, accessible | ✅ PASS |
| VII. Resume History | Multiple CVs, history management | ✅ PASS |
| VIII. Progressive Enhancement | Feature detection, graceful degradation | ✅ PASS |

**Gate Status**: ✅ ALL PASSED - Proceed to implementation

## Project Structure

### Documentation (this feature)

```text
specs/001-smart-cv-builder/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Technology decisions
├── data-model.md        # Data schemas
├── quickstart.md        # Development setup
├── contracts/           # Internal module contracts
│   └── storage-api.md   # Storage module interface
└── tasks.md             # Implementation tasks (via /sp.tasks)
```

### Source Code (repository root)

```text
cv-generator/
├── index.html                    # Single entry point (SPA shell)
├── css/
│   ├── main.css                  # Global styles, variables
│   ├── components/
│   │   ├── auth.css              # Login/signup forms
│   │   ├── form-steps.css        # Multi-step form styles
│   │   ├── template-gallery.css  # Template selector
│   │   └── cv-preview.css        # Preview container
│   └── templates/
│       ├── simple-1.css          # Template: Simple Clean
│       ├── simple-2.css          # Template: Simple Classic
│       ├── modern-1.css          # Template: Modern Bold
│       ├── modern-2.css          # Template: Modern Minimal
│       ├── creative-1.css        # Template: Creative Color
│       └── creative-2.css        # Template: Creative Elegant
├── js/
│   ├── app.js                    # Application bootstrap, router init
│   ├── config.js                 # Constants, configuration
│   ├── modules/
│   │   ├── storage.js            # localStorage abstraction
│   │   ├── auth.js               # Authentication logic
│   │   ├── router.js             # View/step navigation
│   │   ├── validator.js          # Form validation utilities
│   │   ├── exporter.js           # PDF generation
│   │   └── utils.js              # Shared helpers (UUID, dates)
│   ├── components/
│   │   ├── auth-forms.js         # Login/Signup UI components
│   │   ├── step-navigator.js     # Progress indicator component
│   │   ├── dynamic-list.js       # Add/remove entries (max 4)
│   │   ├── quill-editor.js       # Quill.js wrapper
│   │   ├── image-uploader.js     # Profile picture handler
│   │   └── template-card.js      # Template thumbnail component
│   ├── views/
│   │   ├── auth-view.js          # Login/Signup screens
│   │   ├── dashboard-view.js     # Main dashboard with CV list
│   │   ├── form-view.js          # Multi-step CV form
│   │   ├── template-view.js      # Template selection gallery
│   │   └── preview-view.js       # Final preview with actions
│   └── templates/
│       ├── template-base.js      # Base template class
│       ├── simple-1.js           # Template renderer: Simple Clean
│       ├── simple-2.js           # Template renderer: Simple Classic
│       ├── modern-1.js           # Template renderer: Modern Bold
│       ├── modern-2.js           # Template renderer: Modern Minimal
│       ├── creative-1.js         # Template renderer: Creative Color
│       └── creative-2.js         # Template renderer: Creative Elegant
├── assets/
│   ├── icons/                    # Custom SVG icons (if needed)
│   └── images/
│       └── placeholder.png       # Default profile picture
└── vendor/                       # Local copies of CDN fallbacks
    ├── bootstrap.min.css
    ├── bootstrap.bundle.min.js
    ├── quill.min.js
    ├── quill.snow.css
    └── html2pdf.bundle.min.js
```

**Structure Decision**: Single-page application architecture with ES6 modules. No build tools required - works directly in browser via module script tags. Vendor folder provides CDN fallbacks for offline capability.

## Implementation Phases

### Phase 1: Project Setup

**Goal**: Establish project foundation with all dependencies working

1. Create folder structure as documented above
2. Create `index.html` with CDN links (Bootstrap, Font Awesome, Quill.js, html2pdf.js)
3. Add local fallbacks in `/vendor/` directory
4. Create `js/config.js` with application constants
5. Create `js/app.js` bootstrap that verifies all dependencies load
6. Create `css/main.css` with CSS variables for theming
7. Verify: Open index.html directly in browser, no errors in console

**Deliverables**: Working HTML shell with all libraries loaded

---

### Phase 2: Storage & State Management

**Goal**: Implement localStorage abstraction with schema validation

1. Create `js/modules/storage.js` with:
   - `init()`: Initialize storage with default schema
   - `get(key)`: Retrieve and parse JSON
   - `set(key, value)`: Stringify and store
   - `getUser()` / `setUser()`: Current session user
   - `getCVs(userId)`: Get all CVs for user
   - `saveCV(cv)`: Create/update CV
   - `deleteCV(cvId)`: Soft delete to trash
   - `getDraft(userId)`: Get in-progress draft
   - `saveDraft(draft)`: Auto-save current work
   - `getStorageUsage()`: Return bytes used / quota
   - `migrateSchema(oldVersion)`: Handle version upgrades

2. Create `js/modules/utils.js` with:
   - `generateUUID()`: Create unique identifiers
   - `formatDate(date)`: ISO-8601 formatting
   - `debounce(fn, delay)`: For auto-save

3. Implement schema from constitution's Data Structure Requirements

**Deliverables**: Storage module with full CRUD operations

---

### Phase 3: Authentication System

**Goal**: Implement signup/login flow with session management

1. Create `js/modules/auth.js` with:
   - `signup(name, email, password)`: Create new user
   - `login(name, password)`: Validate and create session
   - `logout()`: Clear session state
   - `getCurrentUser()`: Return logged-in user or null
   - `isAuthenticated()`: Boolean check
   - `hashPassword(password)`: SHA-256 client-side hash

2. Create `js/modules/validator.js` with:
   - `validateEmail(email)`: RFC-compliant email regex
   - `validatePassword(password)`: Min length check
   - `validateCNIC(cnic)`: Pakistan ID format
   - `validateDateRange(start, end)`: End > Start
   - `validateRequired(fields)`: Non-empty check

3. Create `js/components/auth-forms.js`:
   - Signup form component with validation
   - Login form component with validation
   - Error message display

4. Create `js/views/auth-view.js`:
   - Toggle between login/signup
   - Handle form submissions
   - Redirect on success

**Deliverables**: Complete auth flow with localStorage persistence

---

### Phase 4: Router & Navigation

**Goal**: Implement SPA navigation without page reloads

1. Create `js/modules/router.js` with:
   - `init()`: Set up hash-based routing
   - `navigate(route, params)`: Change view
   - `getCurrentRoute()`: Return current route
   - `addGuard(route, checkFn)`: Auth protection
   - Routes: `/auth`, `/dashboard`, `/form/:step`, `/templates`, `/preview`

2. Create `js/components/step-navigator.js`:
   - Render progress bar with 8 steps
   - Highlight current step
   - Enable/disable step clicks based on completion
   - Visual indicators: completed, current, pending

3. Update `js/app.js`:
   - Initialize router
   - Set up auth guards (dashboard requires login)
   - Handle initial route based on auth state

**Deliverables**: Working navigation between all views

---

### Phase 5: CV Form - Basic Structure

**Goal**: Create multi-step form skeleton with navigation

1. Create `js/views/form-view.js`:
   - Manage 8-step form state
   - Handle step navigation (next/prev/jump)
   - Integrate step-navigator component
   - Auto-save draft on step change

2. Create form step templates (HTML in JS):
   - Step 1: Picture upload
   - Step 2: Personal Information
   - Step 3: Education (dynamic list)
   - Step 4: Skills (dynamic list)
   - Step 5: Experience (dynamic list with Quill)
   - Step 6: Awards (dynamic list)
   - Step 7: Profile/Social Links
   - Step 8: Review & Complete

3. Implement "Save Progress" and "Complete CV" buttons

**Deliverables**: Navigable 8-step form structure

---

### Phase 6: CV Form - Dynamic Components

**Goal**: Implement reusable form components

1. Create `js/components/dynamic-list.js`:
   - Add entry button (max 4)
   - Remove entry button
   - Render entry fields based on config
   - Handle state updates
   - Used by: Education, Skills, Experience, Awards

2. Create `js/components/image-uploader.js`:
   - File input with preview
   - Validate file type (JPG, PNG, GIF)
   - Validate file size (<2MB)
   - Convert to base64 for storage
   - Show placeholder if no image

3. Create `js/components/quill-editor.js`:
   - Initialize Quill with toolbar options
   - Bold, font family, font size, text color
   - Get/set HTML content
   - Integrate with form state

4. Wire all components into form-view steps

**Deliverables**: Fully functional form with all input types

---

### Phase 7: Template System

**Goal**: Create 6 templates with dynamic rendering

1. Create `js/templates/template-base.js`:
   - Base class with common render methods
   - `render(cvData)`: Return HTML string
   - `getStyles()`: Return CSS for template
   - Category property (simple/modern/creative)

2. Create 6 template implementations:
   - `simple-1.js`: Clean, minimal, no picture
   - `simple-2.js`: Classic, no picture
   - `modern-1.js`: Bold colors, sidebar layout
   - `modern-2.js`: Minimal, elegant spacing
   - `creative-1.js`: Colorful, unique layout
   - `creative-2.js`: Elegant, artistic touches

3. Create corresponding CSS files in `css/templates/`

4. Create `js/views/template-view.js`:
   - Display template gallery with thumbnails
   - Filter by category (All, Simple, Modern, Creative)
   - Click to select and preview
   - Highlight selected template

5. Create `js/components/template-card.js`:
   - Thumbnail preview
   - Template name and category badge
   - Selection state styling

**Deliverables**: 6 working templates with gallery selection

---

### Phase 8: Preview & Actions

**Goal**: Implement final preview with Save/Edit/Change/Download

1. Create `js/views/preview-view.js`:
   - Render selected template with CV data
   - Action buttons: Save, Edit, Change Template, Download
   - Page size selector for download

2. Create `js/components/cv-preview.js`:
   - Container that renders template output
   - Scale preview to fit viewport
   - Print-ready dimensions

3. Implement action handlers:
   - **Save**: Mark CV as complete, store in history
   - **Edit**: Navigate back to form with data
   - **Change Template**: Navigate to template gallery
   - **Download**: Trigger PDF export

**Deliverables**: Complete preview screen with all actions

---

### Phase 9: PDF Export System

**Goal**: Generate downloadable PDF from CV preview

1. Create `js/modules/exporter.js`:
   - `exportToPDF(element, options)`: Main export function
   - Page size configurations (A4, Letter, Legal)
   - Use html2pdf.js for rendering
   - Fallback to `window.print()` if html2pdf fails

2. Create page size selector modal:
   - A4 (210mm × 297mm)
   - Letter (8.5in × 11in)
   - Legal (8.5in × 14in)

3. Handle export errors gracefully:
   - Show error message if generation fails
   - Offer print dialog as fallback

**Deliverables**: Working PDF download with size options

---

### Phase 10: Dashboard & History

**Goal**: Implement CV history management

1. Create `js/views/dashboard-view.js`:
   - Welcome message with user name
   - "Create New CV" button
   - Draft recovery prompt (if exists)
   - List of completed CVs

2. Display CV list:
   - CV name, template used, last modified date
   - Thumbnail preview
   - Actions: View, Edit, Duplicate, Delete

3. Implement CV management:
   - View: Open in preview mode
   - Edit: Load into form
   - Duplicate: Create copy with new ID
   - Delete: Move to trash (soft delete)

**Deliverables**: Complete dashboard with CV management

---

### Phase 11: UI/UX Polish

**Goal**: Refine user experience and visual consistency

1. Step indicators:
   - Clear numbering and labels
   - Animated transitions
   - Mobile-friendly collapsible

2. Progress feedback:
   - Loading spinners for async operations
   - Success toasts for save actions
   - Confirmation dialogs for destructive actions

3. Form validation UX:
   - Inline error messages
   - Field highlighting on error
   - Prevent navigation with invalid data

4. Responsive refinements:
   - Test all breakpoints (320px to 1920px)
   - Ensure touch targets are adequate
   - Fix any overflow issues

5. Accessibility audit:
   - Add missing ARIA labels
   - Ensure keyboard navigation
   - Verify color contrast

**Deliverables**: Polished, accessible UI

---

### Phase 12: Hackathon Demo Preparation

**Goal**: Prepare for presentation and demo

1. Demo flow script:
   - Start: Show empty state / first visit
   - Signup: Create demo account
   - Form: Fill 2-3 sections with sample data
   - Quick complete: Skip to end with pre-filled demo data
   - Templates: Show all 6, select Modern
   - Download: Generate PDF
   - History: Show multiple CVs

2. Demo data seeding:
   - Pre-populate localStorage with sample CVs
   - Add "Load Demo Data" button (hidden, keyboard shortcut)

3. Presentation materials:
   - Feature list summary
   - Technical architecture diagram
   - Key differentiators list

4. Bug fixes:
   - Address any remaining issues
   - Test complete flow end-to-end

**Deliverables**: Demo-ready application with presentation materials

## Dependencies & Execution Order

```text
Phase 1 (Setup) ─────────────┐
                             ▼
Phase 2 (Storage) ──────────┬─► Phase 3 (Auth)
                            │         │
                            │         ▼
                            └──► Phase 4 (Router)
                                      │
                                      ▼
Phase 5 (Form Structure) ◄────────────┘
         │
         ▼
Phase 6 (Form Components) ───► Phase 7 (Templates)
                                      │
                                      ▼
                              Phase 8 (Preview)
                                      │
                                      ▼
                              Phase 9 (PDF Export)
                                      │
                                      ▼
                              Phase 10 (Dashboard)
                                      │
                                      ▼
                              Phase 11 (UI Polish)
                                      │
                                      ▼
                              Phase 12 (Demo Prep)
```

## Complexity Tracking

> No constitution violations identified. All design decisions align with principles.

| Decision | Constitution Alignment | Notes |
|----------|----------------------|-------|
| No build tools | Principle I, VIII | Works directly in browser |
| localStorage only | Principle I, II | Single source of truth |
| ES6 modules | Principle V | Modern, modular code |
| Hash-based routing | Principle I | No server required |
| Client-side hashing | Assumption | Demo-grade security acceptable |

## Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| localStorage quota exceeded | High | Storage usage indicator, warn at 80% |
| html2pdf.js fails | Medium | Fallback to window.print() |
| Quill.js CDN unavailable | Medium | Local vendor fallback |
| Large images cause issues | Medium | 2MB limit, compression warning |
| Cross-browser rendering | Low | Use Bootstrap, test all browsers |
