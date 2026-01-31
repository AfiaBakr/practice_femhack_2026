# Quickstart: Smart CV Builder

**Feature**: 001-smart-cv-builder
**Date**: 2026-01-30

## Prerequisites

- Modern web browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- Text editor / IDE (VS Code recommended)
- Local web server OR direct file:// access (for ES6 modules)

**Note**: This project requires NO build tools, no npm, no Node.js.

---

## Quick Start (2 minutes)

### Option A: Direct Browser (Simplest)

1. Clone/download the repository
2. Open `index.html` in your browser
3. Start using the app

```bash
# If you have the files locally
# Just double-click index.html or:
open index.html  # macOS
start index.html # Windows
xdg-open index.html # Linux
```

### Option B: Local Server (Recommended for Development)

Using Python:
```bash
cd cv-generator
python -m http.server 8000
# Open http://localhost:8000
```

Using VS Code Live Server:
1. Install "Live Server" extension
2. Right-click `index.html` → "Open with Live Server"

Using any static server:
```bash
npx serve .
# or
npx http-server .
```

---

## Project Structure Overview

```
cv-generator/
├── index.html          # Entry point - open this file
├── css/
│   ├── main.css        # Global styles
│   ├── components/     # Component-specific styles
│   └── templates/      # CV template styles
├── js/
│   ├── app.js          # Bootstrap - starts here
│   ├── config.js       # Constants and configuration
│   ├── modules/        # Core logic (storage, auth, router)
│   ├── components/     # UI components
│   ├── views/          # Page views
│   └── templates/      # CV template renderers
├── assets/             # Images and icons
└── vendor/             # Local library fallbacks
```

---

## Key Files to Know

| File | Purpose | Edit When |
|------|---------|-----------|
| `js/config.js` | App constants | Changing app settings |
| `js/modules/storage.js` | Data persistence | Modifying data schema |
| `js/modules/auth.js` | Login/signup | Changing auth logic |
| `js/views/form-view.js` | CV form | Modifying form steps |
| `js/templates/*.js` | CV templates | Adding/editing templates |
| `css/main.css` | Global styles | Changing theme/colors |

---

## Development Workflow

### 1. Making Changes

1. Edit any file
2. Refresh browser (F5 or Ctrl+R)
3. See changes immediately

No compilation, no bundling, no waiting.

### 2. Debugging

Open browser DevTools (F12):
- **Console**: See errors and logs
- **Application → Local Storage**: Inspect stored data
- **Network**: Verify CDN resources load
- **Elements**: Inspect DOM

### 3. Testing Storage

```javascript
// In browser console:

// View all stored data
JSON.parse(localStorage.getItem('smart_cv_builder'))

// Clear all data (reset app)
localStorage.clear()

// Check storage usage
navigator.storage.estimate().then(e =>
  console.log(`Using ${e.usage} of ${e.quota} bytes`)
)
```

---

## Adding a New Template

1. Create template renderer:
```javascript
// js/templates/my-template.js
import { TemplateBase } from './template-base.js';

export class MyTemplate extends TemplateBase {
  static id = 'my-template';
  static name = 'My Custom Template';
  static category = 'modern';
  static includesPicture = true;

  render(cvData) {
    return `
      <div class="my-template">
        <h1>${cvData.personalInfo.fullName}</h1>
        <!-- ... rest of template -->
      </div>
    `;
  }
}
```

2. Create template styles:
```css
/* css/templates/my-template.css */
.my-template {
  font-family: 'Georgia', serif;
  padding: 2rem;
}
.my-template h1 {
  color: #333;
  border-bottom: 2px solid #007bff;
}
```

3. Register template in `js/config.js`:
```javascript
export const TEMPLATES = [
  // ... existing templates
  { id: 'my-template', name: 'My Custom', category: 'modern', includesPicture: true }
];
```

---

## Common Tasks

### Add a New Form Field

1. Update data model in `data-model.md`
2. Add field to form step in `js/views/form-view.js`
3. Add validation in `js/modules/validator.js`
4. Update template renderers to display new field

### Modify Validation Rules

Edit `js/modules/validator.js`:
```javascript
export function validateMyField(value) {
  if (!value || value.length < 3) {
    return { valid: false, message: 'Must be at least 3 characters' };
  }
  return { valid: true };
}
```

### Change Auto-Save Interval

Edit `js/config.js`:
```javascript
export const AUTO_SAVE_DELAY = 2000; // milliseconds
```

### Add a New View/Route

1. Create view file in `js/views/`
2. Register route in `js/modules/router.js`
3. Add navigation link in relevant UI

---

## Troubleshooting

### "Module not found" Error

- Ensure all import paths start with `./` or `../`
- Check file exists at specified path
- Verify file extension is `.js`

### localStorage Not Working

- Check browser allows localStorage (Settings → Privacy)
- Ensure not in private/incognito mode (some browsers restrict)
- Try clearing localStorage and refreshing

### CDN Resources Not Loading

- Check internet connection
- Verify CDN URLs in `index.html`
- Fallback to `/vendor/` local copies

### Form Data Not Saving

- Check browser console for errors
- Verify localStorage quota not exceeded
- Inspect `smart_cv_builder` key in DevTools

---

## Demo Mode

For presentations, use keyboard shortcut to load demo data:

```
Ctrl + Shift + D (Windows/Linux)
Cmd + Shift + D (macOS)
```

This populates localStorage with:
- Demo user account
- 3 sample CVs with different templates
- Sample draft in progress

---

## Deployment

Since there's no backend, deploy to any static host:

### GitHub Pages
```bash
git add .
git commit -m "Deploy"
git push origin main
# Enable GitHub Pages in repository settings
```

### Netlify / Vercel
```bash
# Just connect your repository - auto-deploys on push
```

### Manual Upload
- Upload all files to any web server
- Ensure `index.html` is at root
- No server configuration needed

---

## Performance Tips

1. **Optimize Images**: Keep profile pictures under 500KB
2. **Limit CV Count**: Storage fills up with many CVs
3. **Clear Old Drafts**: Delete unused drafts periodically
4. **Use Modern Browser**: Older browsers may be slower

---

## Getting Help

1. Check browser console for error messages
2. Review `data-model.md` for data structure
3. Review `research.md` for technology decisions
4. Check `spec.md` for feature requirements
