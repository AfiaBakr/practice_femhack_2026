# Tasks: Smart CV Builder

**Input**: Design documents from `/specs/001-smart-cv-builder/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/storage-api.md, research.md, quickstart.md

**Tests**: Manual testing checklists only (no automated tests required per spec)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

Frontend-only SPA structure:
- **HTML**: `index.html` at repository root
- **CSS**: `css/` directory
- **JavaScript**: `js/` directory with modules/, components/, views/, templates/
- **Assets**: `assets/` directory
- **Vendor**: `vendor/` directory for CDN fallbacks

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure with all dependencies

- [x] T001 Create folder structure: `css/`, `css/components/`, `css/templates/`, `js/`, `js/modules/`, `js/components/`, `js/views/`, `js/templates/`, `assets/`, `assets/images/`, `vendor/`
- [x] T002 Create index.html with Bootstrap 5, Font Awesome 6, Quill.js, html2pdf.js CDN links in index.html
- [x] T003 [P] Download Bootstrap 5.3.x CSS/JS to vendor/bootstrap.min.css and vendor/bootstrap.bundle.min.js
- [x] T004 [P] Download Quill.js to vendor/quill.min.js and vendor/quill.snow.css
- [x] T005 [P] Download html2pdf.js to vendor/html2pdf.bundle.min.js
- [x] T006 Create js/config.js with app constants (STORAGE_KEY, VERSION, TEMPLATES array, AUTO_SAVE_DELAY)
- [x] T007 Create css/main.css with CSS variables for theming and global styles
- [x] T008 Create assets/images/placeholder.svg for default profile picture
- [x] T009 Create js/app.js with dependency verification and app bootstrap skeleton
- [ ] T010 Verify: Open index.html in browser, confirm no console errors and libraries loaded

**Checkpoint**: Working HTML shell with all libraries loaded

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core modules that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T011 Create js/modules/utils.js with generateUUID(), formatDate(), debounce() functions
- [x] T012 Create js/modules/storage.js with init(), get(), set(), remove() base functions
- [x] T013 Implement storage schema initialization in js/modules/storage.js per data-model.md
- [x] T014 Add storage user operations: getUsers(), getUserById(), getUserByEmail(), getUserByName(), createUser() in js/modules/storage.js
- [x] T015 Add storage session operations: getSession(), setSessionUser(), setActiveCv(), updateActivity() in js/modules/storage.js
- [x] T016 Add storage CV operations: getCVs(), getCVById(), saveCV(), deleteCV(), duplicateCV() in js/modules/storage.js
- [x] T017 Add storage draft operations: getDraft(), saveDraft(), clearDraft(), hasDraft() in js/modules/storage.js
- [x] T018 Add storage utility operations: getStorageUsage(), isNearCapacity(), exportData(), clearAll() in js/modules/storage.js
- [x] T019 Create js/modules/validator.js with validateEmail(), validatePassword(), validateRequired() functions
- [x] T020 Add validateCNIC(), validateDateRange(), validateURL() to js/modules/validator.js
- [x] T021 Create js/modules/router.js with init(), navigate(), getCurrentRoute(), addGuard() for hash-based routing
- [x] T022 Register routes in js/modules/router.js: #/auth, #/dashboard, #/form/:step, #/templates, #/preview
- [x] T023 Update js/app.js to initialize storage, then router on DOMContentLoaded
- [ ] T024 Verify: Test storage module in browser console, confirm CRUD operations work

**Checkpoint**: Foundation ready - storage, validation, routing operational

---

## Phase 3: User Story 1 - New User Registration and Login (Priority: P1) 🎯 MVP

**Goal**: Users can signup, login, and access the dashboard with session persistence

**Independent Test**: Complete signup → logout → login → verify dashboard access

### Implementation for User Story 1

- [x] T025 [P] [US1] Create js/modules/auth.js with hashPassword() using Web Crypto API SHA-256
- [x] T026 [US1] Implement signup(name, email, password) in js/modules/auth.js (validates, hashes, stores user)
- [x] T027 [US1] Implement login(name, password) in js/modules/auth.js (validates against stored users)
- [x] T028 [US1] Implement logout(), getCurrentUser(), isAuthenticated() in js/modules/auth.js
- [x] T029 [P] [US1] Create css/components/auth.css with login/signup form styling
- [x] T030 [US1] Create js/components/auth-forms.js with SignupForm component (name, email, password, confirm password fields)
- [x] T031 [US1] Add LoginForm component to js/components/auth-forms.js (name, password fields)
- [x] T032 [US1] Add inline validation and error message display to auth-forms.js
- [x] T033 [US1] Create js/views/auth-view.js with toggle between login/signup, form rendering, submission handling
- [x] T034 [US1] Add redirect to dashboard on successful login in js/views/auth-view.js
- [x] T035 [US1] Add auth guard to router in js/app.js (redirect to #/auth if not authenticated for protected routes)
- [x] T036 [US1] Add "Please signup first" error message display for invalid login in js/views/auth-view.js
- [x] T037 [US1] Add "Email already registered" check in signup flow in js/views/auth-view.js
- [x] T038 [US1] Add success message display after signup before redirect to login in js/views/auth-view.js

**Checkpoint**: User Story 1 complete - Users can signup, login, logout with full validation

---

## Phase 4: User Story 2 - Complete CV Creation with Multi-Step Form (Priority: P1) 🎯 MVP

**Goal**: Logged-in users can create a CV by completing an 8-step form with all sections

**Independent Test**: Login → complete all 8 form steps → click "Complete CV" → verify navigation to templates

### Implementation for User Story 2

- [x] T039 [P] [US2] Create css/components/form-steps.css with multi-step form styling, step indicators
- [x] T040 [US2] Create js/components/step-navigator.js with 8-step progress bar component
- [x] T041 [US2] Add step click handling (jump to completed steps only) in js/components/step-navigator.js
- [x] T042 [US2] Create js/views/form-view.js with form state management and step navigation
- [x] T043 [US2] Implement Step 1 (Picture) template in js/views/form-view.js
- [x] T044 [P] [US2] Create js/components/image-uploader.js with file input, preview, base64 conversion
- [x] T045 [US2] Add file type validation (JPG, PNG, GIF) and size validation (<2MB) to js/components/image-uploader.js
- [x] T046 [US2] Implement Step 2 (Personal Information) template in js/views/form-view.js with all fields per spec
- [x] T047 [US2] Add CNIC field validation using validateCNIC() in Step 2
- [x] T048 [P] [US2] Create js/components/dynamic-list.js with add/remove entry functionality (max 4 entries)
- [x] T049 [US2] Implement Step 3 (Education) template in js/views/form-view.js using dynamic-list component
- [x] T050 [US2] Implement Step 4 (Skills) template in js/views/form-view.js using dynamic-list component
- [x] T051 [P] [US2] Create js/components/quill-editor.js with Quill initialization (bold, font, size, color toolbar)
- [x] T052 [US2] Implement Step 5 (Experience) template in js/views/form-view.js with Quill editor integration
- [x] T053 [US2] Implement Step 6 (Awards) template in js/views/form-view.js using dynamic-list component
- [x] T054 [US2] Implement Step 7 (Profile/Social Links) template in js/views/form-view.js
- [x] T055 [US2] Add social link URL validation in Step 7 using validateURL()
- [x] T056 [US2] Implement Step 8 (Review & Complete) template showing summary of all entered data
- [x] T057 [US2] Add "Next" and "Previous" navigation buttons to form-view.js
- [x] T058 [US2] Add "Complete CV" button in Step 8 that navigates to #/templates
- [x] T059 [US2] Wire image-uploader component into Step 1 in js/views/form-view.js
- [x] T060 [US2] Wire step-navigator component into form-view.js header

**Checkpoint**: User Story 2 complete - Full CV form with all 8 sections functional

---

## Phase 5: User Story 3 - Template Selection and Preview (Priority: P2)

**Goal**: Users select from 6 templates with live preview of their CV data

**Independent Test**: Complete CV → view template gallery → select template → verify live preview renders data

### Implementation for User Story 3

- [x] T061 [P] [US3] Create css/components/template-gallery.css with template card grid styling
- [x] T062 [P] [US3] Create js/templates/template-base.js with base class (render(), getStyles(), category property)
- [x] T063 [P] [US3] Create css/templates/simple-1.css for Simple Clean template (no picture)
- [x] T064 [P] [US3] Create css/templates/simple-2.css for Simple Classic template (no picture)
- [x] T065 [P] [US3] Create css/templates/modern-1.css for Modern Bold template (with picture)
- [x] T066 [P] [US3] Create css/templates/modern-2.css for Modern Minimal template (with picture)
- [x] T067 [P] [US3] Create css/templates/creative-1.css for Creative Color template (with picture)
- [x] T068 [P] [US3] Create css/templates/creative-2.css for Creative Elegant template (with picture)
- [x] T069 [US3] Create js/templates/simple-1.js extending template-base.js with Simple Clean render logic
- [x] T070 [US3] Create js/templates/simple-2.js extending template-base.js with Simple Classic render logic
- [x] T071 [US3] Create js/templates/modern-1.js extending template-base.js with Modern Bold render logic
- [x] T072 [US3] Create js/templates/modern-2.js extending template-base.js with Modern Minimal render logic
- [x] T073 [US3] Create js/templates/creative-1.js extending template-base.js with Creative Color render logic
- [x] T074 [US3] Create js/templates/creative-2.js extending template-base.js with Creative Elegant render logic
- [x] T075 [US3] Create js/components/template-card.js with thumbnail preview, name, category badge, selection state
- [x] T076 [US3] Create js/views/template-view.js with template gallery grid and filter buttons (All, Simple, Modern, Creative)
- [x] T077 [US3] Implement category filtering in js/views/template-view.js
- [x] T078 [US3] Add template selection with live preview rendering in js/views/template-view.js
- [x] T079 [P] [US3] Create css/components/cv-preview.css with preview container scaling styles
- [x] T080 [US3] Create js/components/cv-preview.js with template output container and viewport scaling
- [x] T081 [US3] Wire cv-preview component into template-view.js for live preview display
- [x] T082 [US3] Add "Select Template" button that enables Save/Download actions in js/views/template-view.js

**Checkpoint**: User Story 3 complete - 6 templates with filtering and live preview

---

## Phase 6: User Story 4 - Save, Edit, Change Template, and Download (Priority: P2)

**Goal**: Users can save CV, edit data, change template, and download PDF

**Independent Test**: Select template → Save → Edit (verify prefilled) → Change Template → Download PDF

### Implementation for User Story 4

- [x] T083 [US4] Create js/views/preview-view.js with template preview and action buttons container
- [x] T084 [US4] Add Save button handler in js/views/preview-view.js that calls storage.saveCV() and marks complete
- [x] T085 [US4] Add Edit button handler in js/views/preview-view.js that navigates to #/form/1 with CV data loaded
- [x] T086 [US4] Add Change Template button handler in js/views/preview-view.js that navigates to #/templates preserving data
- [x] T087 [US4] Create js/modules/exporter.js with exportToPDF(element, pageSize) using html2pdf.js
- [x] T088 [US4] Add page size configurations (A4, Letter, Legal) to js/modules/exporter.js
- [x] T089 [US4] Add window.print() fallback if html2pdf fails in js/modules/exporter.js
- [x] T090 [US4] Create page size selector modal component in js/views/preview-view.js
- [x] T091 [US4] Add Download button handler in js/views/preview-view.js that shows page size modal then exports
- [x] T092 [US4] Implement CV loading into form-view.js from storage when editing existing CV
- [x] T093 [US4] Add success toast notification after Save action in js/views/preview-view.js

**Checkpoint**: User Story 4 complete - Full save/edit/change/download cycle works

---

## Phase 7: User Story 5 - Draft Recovery and Progress Persistence (Priority: P3)

**Goal**: User progress auto-saves and recovers on next login

**Independent Test**: Partially complete form → close browser → login → verify "Continue Draft" option

### Implementation for User Story 5

- [x] T094 [US5] Add auto-save logic in js/views/form-view.js using debounced saveDraft() on field blur
- [x] T095 [US5] Add "Save Progress" button to form-view.js that explicitly saves current state
- [x] T096 [US5] Update js/views/dashboard-view.js to check for existing draft on load
- [x] T097 [US5] Create draft recovery modal in js/views/dashboard-view.js with "Continue Draft" and "Create New CV" options
- [x] T098 [US5] Implement "Continue Draft" handler that loads draft data into form and navigates to saved step
- [x] T099 [US5] Implement "Create New CV" handler that clears draft and starts fresh form
- [x] T100 [US5] Add step tracking in saveDraft() calls to preserve currentStep in js/views/form-view.js
- [x] T101 [US5] Add template selection preservation in saveDraft() if user has selected a template

**Checkpoint**: User Story 5 complete - Drafts auto-save and recover across sessions

---

## Phase 8: User Story 6 - CV History and Management (Priority: P3)

**Goal**: Users can manage multiple CVs from dashboard with view/edit/duplicate/delete

**Independent Test**: Create 2+ CVs → view list → edit one → duplicate another → delete one

### Implementation for User Story 6

- [x] T102 [US6] Create js/views/dashboard-view.js with welcome message and user name display
- [x] T103 [US6] Add "Create New CV" button to dashboard-view.js that navigates to #/form/1
- [x] T104 [US6] Implement CV list rendering in dashboard-view.js showing name, template, last modified date
- [x] T105 [US6] Add CV thumbnail preview generation in dashboard-view.js
- [x] T106 [US6] Add View action button per CV that navigates to #/preview with CV loaded
- [x] T107 [US6] Add Edit action button per CV that navigates to #/form/1 with CV data loaded
- [x] T108 [US6] Add Duplicate action button per CV using storage.duplicateCV() and refreshing list
- [x] T109 [US6] Add Delete action button per CV with confirmation dialog and storage.deleteCV() call
- [x] T110 [US6] Implement CV list sorting by last-modified date (newest first) in dashboard-view.js
- [x] T111 [US6] Add empty state message when user has no CVs in dashboard-view.js

**Checkpoint**: User Story 6 complete - Full CV history management from dashboard

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: UI/UX refinements, accessibility, and hackathon demo preparation

- [x] T112 Add animated transitions between form steps in css/components/form-steps.css
- [x] T113 Create toast notification component in js/components/toast.js for success/error messages
- [x] T114 Add loading spinner component in js/components/spinner.js for async operations
- [x] T115 Add confirmation dialog component in js/components/confirm-dialog.js for destructive actions
- [x] T116 Add storage usage indicator in dashboard showing localStorage capacity
- [x] T117 Add storage warning when usage exceeds 80% capacity
- [ ] T118 Add ARIA labels to all interactive elements across all views
- [x] T119 Add keyboard navigation support (Tab, Enter, Escape) to forms and modals
- [ ] T120 Verify color contrast meets WCAG 2.1 AA in css/main.css
- [ ] T121 Test responsive design at 320px, 768px, 1024px, 1920px breakpoints
- [ ] T122 Fix any horizontal overflow issues on mobile viewports
- [x] T123 Create demo data seed function in js/modules/utils.js with sample CVs
- [x] T124 Add hidden "Load Demo Data" keyboard shortcut (Ctrl+Shift+D) in js/app.js
- [ ] T125 Test complete end-to-end flow: signup → form → templates → save → download → history

**Checkpoint**: Application polished, accessible, and demo-ready

---

## Dependencies & Execution Order

### Phase Dependencies

```text
Phase 1 (Setup) ──────────────────────────────────┐
                                                  ▼
Phase 2 (Foundational) ───────────────────────────┤
     │                                            │
     │                                            ▼
     ├──► Phase 3 (US1: Auth) ────────────────────┤
     │         │                                  │
     │         ▼                                  ▼
     └──► Phase 4 (US2: CV Form) ─────► Phase 5 (US3: Templates)
                                              │
                                              ▼
                                        Phase 6 (US4: Save/Download)
                                              │
                                              ▼
                                        Phase 7 (US5: Draft Recovery)
                                              │
                                              ▼
                                        Phase 8 (US6: History)
                                              │
                                              ▼
                                        Phase 9 (Polish)
```

### User Story Dependencies

- **US1 (Auth)**: Can start after Phase 2 - No dependencies on other stories
- **US2 (CV Form)**: Requires US1 (user must be logged in to access form)
- **US3 (Templates)**: Requires US2 (needs CV data to preview)
- **US4 (Save/Download)**: Requires US3 (needs template selection)
- **US5 (Draft Recovery)**: Requires US2 (needs form to have drafts)
- **US6 (History)**: Requires US4 (needs completed CVs to manage)

### Parallel Opportunities

**Phase 1 (Setup)**:
- T003, T004, T005 can run in parallel (downloading vendor files)

**Phase 2 (Foundational)**:
- Storage operations must be sequential (T011 → T012 → T013...)
- Validation functions T019, T020 can be done in parallel with storage

**Phase 3 (US1)**:
- T025, T029 can run in parallel (auth module and CSS)

**Phase 4 (US2)**:
- T039, T044, T048, T051 can run in parallel (CSS and components)

**Phase 5 (US3)**:
- T061-T068 can ALL run in parallel (CSS files)
- T069-T074 can ALL run in parallel (JS template files)
- T079 can run in parallel with T075

**Phase 9 (Polish)**:
- T112-T115 can run in parallel (independent components)
- T118-T120 can run in parallel (accessibility checks)

---

## Parallel Execution Examples

### Phase 1 Parallel Tasks
```bash
# Download vendor files in parallel:
Task: "Download Bootstrap 5.3.x to vendor/"
Task: "Download Quill.js to vendor/"
Task: "Download html2pdf.js to vendor/"
```

### Phase 5 Parallel Tasks (Templates)
```bash
# Create all template CSS files in parallel:
Task: "Create css/templates/simple-1.css"
Task: "Create css/templates/simple-2.css"
Task: "Create css/templates/modern-1.css"
Task: "Create css/templates/modern-2.css"
Task: "Create css/templates/creative-1.css"
Task: "Create css/templates/creative-2.css"

# Then create all template JS files in parallel:
Task: "Create js/templates/simple-1.js"
Task: "Create js/templates/simple-2.js"
Task: "Create js/templates/modern-1.js"
Task: "Create js/templates/modern-2.js"
Task: "Create js/templates/creative-1.js"
Task: "Create js/templates/creative-2.js"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (Auth)
4. Complete Phase 4: User Story 2 (CV Form)
5. **STOP and VALIDATE**: Users can signup, login, and fill out the entire CV form
6. Deploy/demo as MVP

### Full Feature Set

1. MVP + Phase 5: User Story 3 (Templates)
2. MVP + Phase 6: User Story 4 (Save/Download)
3. **DEMO-READY**: Core flow complete (signup → form → template → PDF)
4. Add Phase 7: User Story 5 (Draft Recovery)
5. Add Phase 8: User Story 6 (History Management)
6. Add Phase 9: Polish & Demo Prep

### Hackathon Strategy

**Day 1**: Phases 1-4 (Setup + Foundational + Auth + Form) = MVP
**Day 2**: Phases 5-6 (Templates + Save/Download) = Demo-ready core
**Day 3**: Phases 7-9 (Draft + History + Polish) = Full feature set

---

## Task Summary

| Phase | Tasks | Parallel Tasks | Total |
|-------|-------|----------------|-------|
| Phase 1: Setup | T001-T010 | 3 | 10 |
| Phase 2: Foundational | T011-T024 | 0 | 14 |
| Phase 3: US1 Auth | T025-T038 | 2 | 14 |
| Phase 4: US2 CV Form | T039-T060 | 4 | 22 |
| Phase 5: US3 Templates | T061-T082 | 14 | 22 |
| Phase 6: US4 Save/Download | T083-T093 | 0 | 11 |
| Phase 7: US5 Draft Recovery | T094-T101 | 0 | 8 |
| Phase 8: US6 History | T102-T111 | 0 | 10 |
| Phase 9: Polish | T112-T125 | 6 | 14 |
| **TOTAL** | | **29** | **125** |

### Tasks Per User Story

- **US1 (Auth)**: 14 tasks
- **US2 (CV Form)**: 22 tasks
- **US3 (Templates)**: 22 tasks
- **US4 (Save/Download)**: 11 tasks
- **US5 (Draft Recovery)**: 8 tasks
- **US6 (History)**: 10 tasks

### MVP Scope

Minimum demo: Complete Phases 1-6 (T001-T093 = 93 tasks)
- Users can signup/login
- Users can create full CV
- Users can select templates
- Users can save and download PDF

---

## Notes

- [P] tasks = different files, no dependencies
- [US#] label maps task to specific user story
- Each user story should be independently testable at checkpoint
- Manual testing via browser DevTools and localStorage inspection
- Commit after each phase or logical task group
- Test frequently in multiple browsers (Chrome, Firefox, Safari, Edge)
- Keep custom code under 500KB total
