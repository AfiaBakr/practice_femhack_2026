<!--
  SYNC IMPACT REPORT
  ====================
  Version change: N/A (initial) → 1.0.0
  Modified principles: None (initial constitution)
  Added sections:
    - Core Principles (8 principles)
    - Technology Stack & Constraints
    - Development Workflow
    - Governance
  Removed sections: None
  Templates requiring updates:
    - .specify/templates/plan-template.md: ✅ Compatible (no changes needed)
    - .specify/templates/spec-template.md: ✅ Compatible (no changes needed)
    - .specify/templates/tasks-template.md: ✅ Compatible (no changes needed)
  Follow-up TODOs: None
-->

# CV Generator Constitution

## Core Principles

### I. Frontend-Only Architecture

The CV Generator operates exclusively in the browser with zero backend dependencies.

- All business logic, data persistence, and rendering MUST occur client-side
- No server calls, APIs, or external data services are permitted
- The application MUST function fully offline after initial load
- All assets (templates, icons, fonts) MUST be bundled or loaded from CDNs with fallbacks

**Rationale**: Hackathon constraints mandate no backend infrastructure. This simplifies deployment (static hosting) and eliminates server costs while ensuring maximum portability.

### II. LocalStorage as Single Source of Truth

Browser localStorage serves as the exclusive persistence layer for all user data.

- All CV data, user preferences, and application state MUST persist to localStorage
- Data MUST be structured as JSON with a documented schema
- Storage operations MUST handle quota limits gracefully (5-10MB typical)
- The application MUST implement data versioning for schema migrations
- Auto-save MUST trigger on meaningful user interactions (not every keystroke)

**Rationale**: localStorage provides persistent, synchronous storage without backend complexity. Explicit schema versioning prevents data corruption across application updates.

### III. Multi-Step Workflow with State Recovery

The CV creation process follows a guided multi-step flow with full state recovery.

- Navigation MUST support: Personal Info → Education → Experience → Skills → Preview → Export
- Each step MUST be independently savable and recoverable
- Users MUST be able to navigate freely between completed steps
- Incomplete work MUST auto-recover on browser restart or crash
- Progress indicators MUST clearly show current position and completion status

**Rationale**: Multi-step flows reduce cognitive load and improve completion rates. State recovery prevents data loss and builds user trust.

### IV. Template-Driven Rendering

CV output is decoupled from data through a template system.

- CV data schema MUST be template-agnostic (single data model, multiple templates)
- Users MUST be able to switch templates without data loss
- Templates MUST be pure rendering functions: `(cvData) => HTML`
- New templates MUST be addable without modifying core application logic
- Template previews MUST render in real-time as data changes

**Rationale**: Separation of data and presentation enables template marketplace expansion and prevents vendor lock-in of user data.

### V. Modular Component Architecture

Code organization follows a strict modular pattern for maintainability and hackathon-readiness.

- Each feature MUST be encapsulated in its own JavaScript module
- Modules MUST expose clear public interfaces and hide implementation details
- Shared utilities (storage, validation, DOM helpers) MUST be centralized
- Bootstrap 5 components MUST be used consistently for UI elements
- Quill.js integration MUST be abstracted behind a facade for rich text editing

**Rationale**: Modularity enables parallel development by team members, simplifies debugging, and makes the codebase navigable under hackathon time pressure.

### VI. User Experience First

Design decisions prioritize smooth user journeys over technical convenience.

- Form validation MUST provide immediate, inline feedback
- Error messages MUST be human-readable and actionable
- Loading states MUST be indicated for any operation >100ms
- The application MUST be fully responsive (mobile-first with Bootstrap 5 grid)
- Accessibility MUST meet WCAG 2.1 AA standards (semantic HTML, ARIA labels, keyboard navigation)

**Rationale**: A CV builder handles high-stakes personal data. Poor UX erodes trust and abandonment. Accessibility ensures the widest possible user base.

### VII. Resume History & Management

Users MUST be able to manage multiple CVs and access their history.

- The application MUST support creating, editing, duplicating, and deleting multiple CVs
- Each CV MUST have a unique identifier, name, and last-modified timestamp
- Resume list view MUST show previews and allow sorting/filtering
- Deleted CVs SHOULD be recoverable from a "trash" area for 7 days (localStorage permitting)
- Export MUST support PDF download via browser print or html2pdf.js library

**Rationale**: Professional users maintain multiple CV versions for different opportunities. History management prevents accidental data loss.

### VIII. Progressive Enhancement & Graceful Degradation

The application MUST work across browser capabilities while leveraging modern features.

- Core functionality MUST work in all browsers supporting ES6 and localStorage
- Enhanced features (e.g., drag-drop reordering) MAY require modern browsers
- Feature detection MUST be used instead of browser sniffing
- Third-party dependencies MUST have documented fallback behaviors
- Critical user data MUST never be lost due to feature unavailability

**Rationale**: Hackathon demos happen on varied devices. Graceful degradation ensures the core experience works everywhere while power users get enhanced functionality.

## Technology Stack & Constraints

### Approved Technologies

| Layer | Technology | Purpose |
|-------|------------|---------|
| Structure | HTML5 | Semantic markup, accessibility |
| Styling | CSS3 + Bootstrap 5 | Responsive design, component library |
| Logic | JavaScript (ES6+) | Application behavior, state management |
| Storage | localStorage | Data persistence |
| Icons | Font Awesome + alternatives | Visual indicators |
| Rich Text | Quill.js | Description fields, formatting |
| PDF Export | html2pdf.js or window.print() | Resume download |

### Hard Constraints

- **No backend**: No Node.js, no databases, no server-side rendering
- **No build tools required**: Application MUST work when opened directly in browser (optional build for optimization)
- **No external authentication**: No OAuth, no user accounts (local-only data)
- **Size budget**: Initial load MUST be <500KB (excluding CDN-cached libraries)
- **localStorage limit**: Application MUST function correctly up to 4MB of stored data

### Data Structure Requirements

All localStorage data MUST follow this top-level schema:

```javascript
{
  "cv_generator_version": "1.0.0",
  "cvs": {
    "<uuid>": {
      "id": "<uuid>",
      "name": "My CV",
      "templateId": "modern-clean",
      "createdAt": "<ISO-8601>",
      "updatedAt": "<ISO-8601>",
      "data": { /* CV content */ },
      "currentStep": 3,
      "completedSteps": [1, 2, 3]
    }
  },
  "preferences": {
    "defaultTemplate": "modern-clean",
    "autoSaveInterval": 30000
  },
  "trash": { /* deleted CVs with expiry timestamps */ }
}
```

## Development Workflow

### Code Quality Gates

- All JavaScript MUST use strict mode (`'use strict';`)
- No `var` declarations; use `const` by default, `let` when reassignment needed
- All user-facing strings MUST be extracted for future i18n readiness
- Console errors and warnings MUST be zero in production builds
- All functions with side effects MUST be documented with JSDoc comments

### Testing Strategy

- Manual testing checklists for each user story
- Browser DevTools localStorage inspection for state verification
- Cross-browser testing: Chrome, Firefox, Safari, Edge (latest versions)
- Mobile responsiveness testing via browser DevTools device emulation
- Automated tests are OPTIONAL for hackathon scope but encouraged for core utilities

### File Organization

```
cv-generator/
├── index.html                 # Entry point
├── css/
│   ├── main.css              # Custom styles
│   └── templates/            # Template-specific styles
├── js/
│   ├── app.js                # Application bootstrap
│   ├── modules/
│   │   ├── storage.js        # localStorage abstraction
│   │   ├── router.js         # Step navigation
│   │   ├── validator.js      # Form validation
│   │   └── exporter.js       # PDF generation
│   ├── components/
│   │   ├── form-step.js      # Multi-step form logic
│   │   └── cv-preview.js     # Live preview renderer
│   └── templates/
│       ├── modern.js         # Template: Modern
│       ├── classic.js        # Template: Classic
│       └── minimal.js        # Template: Minimal
├── assets/
│   └── icons/
└── specs/                     # Feature specifications
```

### Commit & Review Standards

- Commit messages follow conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`
- Each commit SHOULD represent a single logical change
- PR descriptions MUST include testing steps for reviewers
- No commits directly to `main`; all changes via feature branches

## Governance

### Constitution Authority

This constitution is the authoritative source for all development decisions on the CV Generator project. When conflicts arise between this document and implementation preferences, the constitution prevails.

### Amendment Process

1. Propose changes via PR with rationale in description
2. Changes require review and approval before merge
3. Version number MUST be incremented according to semantic versioning:
   - **MAJOR**: Removing principles or fundamentally changing architecture constraints
   - **MINOR**: Adding new principles or expanding existing ones
   - **PATCH**: Clarifications, typo fixes, or non-breaking refinements
4. All amendments MUST include migration guidance if existing code is affected

### Compliance Verification

- All PRs MUST reference this constitution in review checklist
- The "Constitution Check" section in plan.md MUST be completed before implementation
- Non-compliant code MUST be refactored or justified with documented complexity tracking

**Version**: 1.0.0 | **Ratified**: 2026-01-30 | **Last Amended**: 2026-01-30
