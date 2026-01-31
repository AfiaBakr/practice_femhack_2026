# Research: Smart CV Builder

**Feature**: 001-smart-cv-builder
**Date**: 2026-01-30

## Technology Decisions

### 1. JavaScript Architecture (No Framework)

**Decision**: Use vanilla JavaScript ES6+ with native ES6 modules

**Rationale**:
- No build tools required per constitution Principle I
- Direct browser execution without compilation
- ES6 modules provide sufficient modularity
- Smaller bundle size than any framework
- Team familiarity not dependent on framework knowledge

**Alternatives Considered**:
| Option | Pros | Cons | Rejected Because |
|--------|------|------|------------------|
| React | Component model, virtual DOM | Requires build tools, JSX compilation | Build tools prohibited |
| Vue.js | Easy learning curve | Requires build tools for SFC | Build tools prohibited |
| Svelte | Compiled, small runtime | Build step mandatory | Build tools prohibited |
| jQuery | No build needed | Outdated patterns, larger than needed | ES6 is sufficient |

---

### 2. CSS Framework: Bootstrap 5

**Decision**: Use Bootstrap 5 via CDN with local fallback

**Rationale**:
- Constitution specifies Bootstrap 5 in technology stack
- Responsive grid system out of the box
- Extensive component library (forms, buttons, modals)
- Well-documented, hackathon-friendly
- No jQuery dependency (pure JavaScript)

**Implementation**:
```html
<!-- CDN Primary -->
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>

<!-- Local Fallback -->
<script>
  if (!window.bootstrap) {
    document.write('<link href="/vendor/bootstrap.min.css" rel="stylesheet">');
    document.write('<script src="/vendor/bootstrap.bundle.min.js"><\/script>');
  }
</script>
```

---

### 3. Rich Text Editor: Quill.js

**Decision**: Use Quill.js 1.3.x with custom toolbar configuration

**Rationale**:
- Constitution specifies Quill.js for rich text
- Lightweight (~50KB minified)
- No dependencies
- Easy HTML content extraction
- Customizable toolbar

**Configuration for Experience Descriptions**:
```javascript
const toolbarOptions = [
  ['bold'],                          // Bold formatting
  [{ 'font': [] }],                  // Font family
  [{ 'size': ['small', false, 'large', 'huge'] }],  // Font size
  [{ 'color': [] }]                  // Text color
];

const quill = new Quill('#editor', {
  theme: 'snow',
  modules: { toolbar: toolbarOptions }
});
```

**Alternatives Considered**:
| Option | Pros | Cons | Rejected Because |
|--------|------|------|------------------|
| TinyMCE | Feature-rich | Heavy (500KB+), complex licensing | Too large |
| CKEditor | Powerful | Requires build for customization | Build tools |
| Draft.js | React-native | Requires React | No framework |
| Trix | Simple | Limited formatting options | Need color/font |

---

### 4. PDF Generation: html2pdf.js

**Decision**: Use html2pdf.js with window.print() fallback

**Rationale**:
- Client-side PDF generation (no backend)
- Uses html2canvas + jsPDF internally
- Supports page size configuration
- Good CSS rendering fidelity

**Page Size Configurations**:
```javascript
const pageSizes = {
  'A4': { format: 'a4', width: 210, height: 297, unit: 'mm' },
  'Letter': { format: 'letter', width: 8.5, height: 11, unit: 'in' },
  'Legal': { format: 'legal', width: 8.5, height: 14, unit: 'in' }
};
```

**Fallback Strategy**:
```javascript
async function exportPDF(element, size) {
  try {
    const opt = {
      margin: 10,
      filename: 'my-cv.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: size, orientation: 'portrait' }
    };
    await html2pdf().set(opt).from(element).save();
  } catch (error) {
    console.warn('html2pdf failed, using print dialog:', error);
    window.print();
  }
}
```

---

### 5. Client-Side Password Hashing

**Decision**: Use Web Crypto API for SHA-256 hashing

**Rationale**:
- Native browser API (no library needed)
- Sufficient for demo/hackathon purposes
- Prevents plaintext password storage

**Implementation**:
```javascript
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
```

**Security Note**: This is NOT cryptographically secure for production. Proper password security requires:
- Server-side hashing with bcrypt/argon2
- Salting
- HTTPS transmission

For hackathon demo purposes, client-side SHA-256 prevents plaintext exposure in DevTools.

---

### 6. Image Handling (Base64 Storage)

**Decision**: Convert uploaded images to base64 and store in localStorage

**Rationale**:
- No backend file storage needed
- Images persist with CV data
- Works offline

**Implementation**:
```javascript
function imageToBase64(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 2 * 1024 * 1024) {
      reject(new Error('Image must be under 2MB'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
```

**Size Considerations**:
- 2MB image ≈ 2.67MB base64 (33% overhead)
- localStorage limit: ~5MB
- Recommendation: Compress/resize images client-side if needed

---

### 7. SPA Routing (Hash-Based)

**Decision**: Use hash-based routing (#/route) with custom router

**Rationale**:
- No server configuration needed
- Works with file:// protocol
- Simple implementation
- Bookmarkable URLs

**Routes**:
| Route | View | Auth Required |
|-------|------|---------------|
| `#/auth` | Login/Signup | No |
| `#/dashboard` | CV List | Yes |
| `#/form/1` - `#/form/8` | CV Form Steps | Yes |
| `#/templates` | Template Gallery | Yes |
| `#/preview` | CV Preview | Yes |

**Implementation Pattern**:
```javascript
class Router {
  constructor() {
    this.routes = {};
    this.guards = {};
    window.addEventListener('hashchange', () => this.handleRoute());
  }

  register(path, handler) {
    this.routes[path] = handler;
  }

  addGuard(path, checkFn) {
    this.guards[path] = checkFn;
  }

  navigate(path) {
    window.location.hash = path;
  }

  handleRoute() {
    const path = window.location.hash.slice(1) || '/auth';
    const guard = this.guards[path];

    if (guard && !guard()) {
      this.navigate('/auth');
      return;
    }

    const handler = this.routes[path];
    if (handler) handler();
  }
}
```

---

### 8. UUID Generation

**Decision**: Use crypto.randomUUID() with fallback

**Rationale**:
- Native browser API in modern browsers
- RFC 4122 compliant
- No library needed

**Implementation**:
```javascript
function generateUUID() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
```

---

### 9. Auto-Save Strategy

**Decision**: Debounced auto-save on meaningful interactions

**Rationale**:
- Constitution Principle II: "Auto-save MUST trigger on meaningful user interactions (not every keystroke)"
- Prevents excessive localStorage writes
- Good balance between data safety and performance

**Trigger Events**:
- Leaving an input field (blur event)
- Adding/removing a list entry
- Navigating between form steps
- 30-second idle timer after last change

**Implementation**:
```javascript
const autoSave = debounce((cvData) => {
  storage.saveDraft(cvData);
  showToast('Progress saved', 'success');
}, 1000);

// Trigger on meaningful events
formInputs.forEach(input => {
  input.addEventListener('blur', () => autoSave(getCurrentCVData()));
});
```

---

## Browser Compatibility Matrix

| Feature | Chrome 90+ | Firefox 88+ | Safari 14+ | Edge 90+ |
|---------|------------|-------------|------------|----------|
| ES6 Modules | ✅ | ✅ | ✅ | ✅ |
| localStorage | ✅ | ✅ | ✅ | ✅ |
| crypto.subtle | ✅ | ✅ | ✅ | ✅ |
| crypto.randomUUID | ✅ | ✅ | ✅ | ✅ |
| FileReader | ✅ | ✅ | ✅ | ✅ |
| CSS Grid | ✅ | ✅ | ✅ | ✅ |
| CSS Variables | ✅ | ✅ | ✅ | ✅ |

---

## Performance Benchmarks (Targets)

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| Initial Load (cached) | <1s | Lighthouse |
| Initial Load (uncached) | <3s | Lighthouse |
| Template Switch | <200ms | Performance.now() |
| Form Step Navigation | <100ms | Performance.now() |
| PDF Generation | <5s | Performance.now() |
| Auto-save | <50ms | Performance.now() |

---

## Open Questions Resolved

| Question | Resolution |
|----------|------------|
| How to handle large images? | 2MB limit with validation error message |
| Login by Name or Email? | Login uses Name (per spec FR-006) |
| How many templates per category? | 2 per category = 6 total |
| CNIC format validation? | 13 digits, dashes optional: `^\d{5}-?\d{7}-?\d{1}$` |
| Marital status options? | Single, Married, Divorced, Widowed |
| Nationality field type? | Free text (not dropdown) |
