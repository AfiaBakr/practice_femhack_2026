# Data Model: Smart CV Builder

**Feature**: 001-smart-cv-builder
**Date**: 2026-01-30

## localStorage Schema

### Root Structure

```javascript
{
  "smart_cv_builder": {
    "version": "1.0.0",
    "users": { /* User entities keyed by ID */ },
    "cvs": { /* CV entities keyed by ID */ },
    "drafts": { /* Draft CVs keyed by user ID */ },
    "trash": { /* Soft-deleted CVs */ },
    "session": { /* Current session state */ },
    "preferences": { /* Global preferences */ }
  }
}
```

---

## Entity Definitions

### User

Represents a registered account holder.

```typescript
interface User {
  id: string;              // UUID
  name: string;            // Display name (used for login)
  email: string;           // Email address (unique)
  passwordHash: string;    // SHA-256 hash of password
  createdAt: string;       // ISO-8601 timestamp
}
```

**Validation Rules**:
- `name`: Required, 2-50 characters
- `email`: Required, valid email format, unique across users
- `passwordHash`: Required, 64-character hex string (SHA-256 output)

**Example**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "email": "john@example.com",
  "passwordHash": "5e884898da28047d9171c8a6e1c8dcd7a4e9c0f8b9f5a3e2d1c0b9a8f7e6d5c4",
  "createdAt": "2026-01-30T10:00:00.000Z"
}
```

---

### CV

Represents a single curriculum vitae document.

```typescript
interface CV {
  id: string;              // UUID
  userId: string;          // Owner user ID
  name: string;            // User-assigned CV name
  templateId: string;      // Selected template identifier
  status: 'draft' | 'complete';
  currentStep: number;     // 1-8
  completedSteps: number[]; // Array of completed step numbers
  data: CVData;            // Actual CV content
  createdAt: string;       // ISO-8601 timestamp
  updatedAt: string;       // ISO-8601 timestamp
}
```

**Validation Rules**:
- `name`: Required, 1-100 characters
- `templateId`: Must match valid template ID
- `currentStep`: 1-8 integer
- `completedSteps`: Array of integers 1-8

**Example**:
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Software Developer CV",
  "templateId": "modern-1",
  "status": "complete",
  "currentStep": 8,
  "completedSteps": [1, 2, 3, 4, 5, 6, 7, 8],
  "data": { /* CVData object */ },
  "createdAt": "2026-01-30T10:30:00.000Z",
  "updatedAt": "2026-01-30T11:45:00.000Z"
}
```

---

### CVData

The content of a CV, containing all sections.

```typescript
interface CVData {
  picture: string | null;      // Base64 image or null
  personalInfo: PersonalInfo;
  education: EducationEntry[];  // Max 4 entries
  skills: SkillEntry[];         // Max 4 entries
  experience: ExperienceEntry[]; // Max 4 entries
  awards: AwardEntry[];         // Max 4 entries
  profile: string;              // Profile summary text
  socialLinks: SocialLinks;
}
```

---

### PersonalInfo

User's personal details for the CV.

```typescript
interface PersonalInfo {
  fullName: string;        // Required
  fatherName: string;      // Optional
  dateOfBirth: string;     // ISO date (YYYY-MM-DD)
  nationality: string;     // Free text
  cnicNumber: string;      // Pakistan ID format
  address: string;         // Full address
  contactNumber: string;   // Phone number
  maritalStatus: 'single' | 'married' | 'divorced' | 'widowed';
  email: string;           // Contact email
}
```

**Validation Rules**:
- `fullName`: Required, 2-100 characters
- `email`: Required, valid email format
- `cnicNumber`: Optional, if provided must match `^\d{5}-?\d{7}-?\d{1}$`
- `dateOfBirth`: Optional, if provided must be valid ISO date
- `contactNumber`: Optional, if provided must be 7-15 digits

**Example**:
```json
{
  "fullName": "Muhammad Ahmed Khan",
  "fatherName": "Muhammad Tariq Khan",
  "dateOfBirth": "1995-03-15",
  "nationality": "Pakistani",
  "cnicNumber": "42201-1234567-1",
  "address": "123 Main Street, Karachi, Pakistan",
  "contactNumber": "+92-300-1234567",
  "maritalStatus": "single",
  "email": "ahmed.khan@email.com"
}
```

---

### EducationEntry

Single education record.

```typescript
interface EducationEntry {
  id: string;          // UUID for list management
  degree: string;      // e.g., "Bachelor of Science"
  institute: string;   // e.g., "University of Karachi"
  startDate: string;   // ISO date (YYYY-MM-DD)
  endDate: string;     // ISO date or "Present"
}
```

**Validation Rules**:
- `degree`: Required, 2-100 characters
- `institute`: Required, 2-200 characters
- `startDate`: Required, valid ISO date
- `endDate`: Required, valid ISO date or "Present", must be >= startDate

**Example**:
```json
{
  "id": "edu-001",
  "degree": "Bachelor of Computer Science",
  "institute": "FAST National University",
  "startDate": "2015-09-01",
  "endDate": "2019-06-30"
}
```

---

### SkillEntry

Single skill record.

```typescript
interface SkillEntry {
  id: string;          // UUID for list management
  name: string;        // e.g., "JavaScript"
  level: string;       // e.g., "Expert", "Intermediate", "Beginner" (optional)
  duration: string;    // e.g., "5 years" (optional)
}
```

**Validation Rules**:
- `name`: Required, 1-50 characters
- `level`: Optional, if provided max 30 characters
- `duration`: Optional, if provided max 30 characters

**Example**:
```json
{
  "id": "skill-001",
  "name": "JavaScript",
  "level": "Expert",
  "duration": "5 years"
}
```

---

### ExperienceEntry

Single work experience record.

```typescript
interface ExperienceEntry {
  id: string;          // UUID for list management
  jobTitle: string;    // e.g., "Senior Developer"
  company: string;     // e.g., "Tech Corp"
  startDate: string;   // ISO date (YYYY-MM-DD)
  endDate: string;     // ISO date or "Present"
  description: string; // Rich text HTML content
}
```

**Validation Rules**:
- `jobTitle`: Required, 2-100 characters
- `company`: Required, 2-100 characters
- `startDate`: Required, valid ISO date
- `endDate`: Required, valid ISO date or "Present", must be >= startDate
- `description`: Optional, max 5000 characters (HTML)

**Example**:
```json
{
  "id": "exp-001",
  "jobTitle": "Senior Software Engineer",
  "company": "Systems Limited",
  "startDate": "2020-01-15",
  "endDate": "Present",
  "description": "<p>Led a team of <strong>5 developers</strong> in building enterprise applications.</p><ul><li>Implemented CI/CD pipelines</li><li>Reduced deployment time by 60%</li></ul>"
}
```

---

### AwardEntry

Single award record.

```typescript
interface AwardEntry {
  id: string;          // UUID for list management
  title: string;       // e.g., "Best Innovation Award"
  year: number;        // e.g., 2024
}
```

**Validation Rules**:
- `title`: Required, 2-200 characters
- `year`: Required, 4-digit year, 1950-current year

**Example**:
```json
{
  "id": "award-001",
  "title": "Dean's List - Academic Excellence",
  "year": 2019
}
```

---

### SocialLinks

Social media profile URLs.

```typescript
interface SocialLinks {
  linkedin: string | null;   // LinkedIn profile URL
  twitter: string | null;    // Twitter/X profile URL
  facebook: string | null;   // Facebook profile URL
  github: string | null;     // GitHub profile URL
}
```

**Validation Rules**:
- All fields optional
- If provided, must be valid URL format (https://...)

**Example**:
```json
{
  "linkedin": "https://linkedin.com/in/ahmed-khan",
  "twitter": "https://twitter.com/ahmedkhan",
  "facebook": null,
  "github": "https://github.com/ahmedkhan"
}
```

---

### Session

Current session state.

```typescript
interface Session {
  userId: string | null;     // Currently logged-in user ID
  activeCvId: string | null; // CV currently being edited
  lastActivity: string;      // ISO-8601 timestamp
}
```

---

### Draft

In-progress CV work.

```typescript
interface Draft {
  userId: string;        // Owner user ID
  cvData: Partial<CVData>; // Partial CV data
  currentStep: number;   // Last active step
  templateId: string | null;
  savedAt: string;       // ISO-8601 timestamp
}
```

---

### Trash

Soft-deleted CVs pending permanent removal.

```typescript
interface TrashEntry {
  cv: CV;                // Full CV object
  deletedAt: string;     // ISO-8601 timestamp
  expiresAt: string;     // ISO-8601 timestamp (deletedAt + 7 days)
}
```

---

### Template

Template metadata (not stored in localStorage, defined in code).

```typescript
interface Template {
  id: string;                           // e.g., "modern-1"
  name: string;                         // e.g., "Modern Bold"
  category: 'simple' | 'modern' | 'creative';
  includesPicture: boolean;             // false for simple templates
  thumbnailUrl: string;                 // Preview image path
}
```

**Available Templates**:

| ID | Name | Category | Includes Picture |
|----|------|----------|------------------|
| `simple-1` | Simple Clean | simple | No |
| `simple-2` | Simple Classic | simple | No |
| `modern-1` | Modern Bold | modern | Yes |
| `modern-2` | Modern Minimal | modern | Yes |
| `creative-1` | Creative Color | creative | Yes |
| `creative-2` | Creative Elegant | creative | Yes |

---

## State Transitions

### CV Status Flow

```
[New] ──► draft ──► complete
             │         │
             │         ▼
             │      [Edit]
             │         │
             └─────────┘
```

### Form Step Progression

```
Step 1 (Picture) ──► Step 2 (Personal) ──► Step 3 (Education) ──►
Step 4 (Skills) ──► Step 5 (Experience) ──► Step 6 (Awards) ──►
Step 7 (Social) ──► Step 8 (Review) ──► [Complete]
```

Users can navigate backward to any completed step.

---

## Storage Calculations

| Data Type | Estimated Size | Notes |
|-----------|---------------|-------|
| User | ~200 bytes | Without profile picture |
| CV (no picture) | ~5 KB | Full CV with all sections |
| CV (with picture) | ~50-500 KB | Depends on image size |
| 10 CVs | ~500 KB - 5 MB | Approaching localStorage limit |

**Recommendations**:
- Display storage usage indicator
- Warn user at 80% capacity
- Suggest exporting/deleting old CVs
- Compress images if possible

---

## Migration Strategy

When schema version changes:

```javascript
function migrateSchema(storedVersion, currentVersion) {
  const migrations = {
    '1.0.0': () => { /* Initial schema, no migration needed */ },
    '1.1.0': () => {
      // Example: Add new field to all CVs
      const cvs = storage.get('cvs');
      Object.values(cvs).forEach(cv => {
        cv.data.newField = cv.data.newField || 'default';
      });
      storage.set('cvs', cvs);
    }
  };

  // Run all migrations between stored and current version
  const versions = Object.keys(migrations);
  const startIdx = versions.indexOf(storedVersion);
  const endIdx = versions.indexOf(currentVersion);

  for (let i = startIdx + 1; i <= endIdx; i++) {
    migrations[versions[i]]();
  }
}
```
