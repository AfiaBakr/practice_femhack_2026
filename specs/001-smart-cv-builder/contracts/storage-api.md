# Storage Module API Contract

**Module**: `js/modules/storage.js`
**Feature**: 001-smart-cv-builder
**Date**: 2026-01-30

## Overview

The storage module provides a facade over browser localStorage with type-safe operations, schema validation, and error handling.

---

## Module Interface

### Initialization

```typescript
/**
 * Initialize storage with default schema if empty.
 * Should be called once at app startup.
 * @returns {boolean} True if storage is ready
 */
function init(): boolean;
```

**Behavior**:
- Creates default schema structure if localStorage is empty
- Runs schema migrations if version mismatch
- Returns false if localStorage is unavailable

---

### Generic Operations

```typescript
/**
 * Get value from storage by key.
 * @param key - Top-level key in schema
 * @returns Parsed JSON value or null
 */
function get<T>(key: string): T | null;

/**
 * Set value in storage.
 * @param key - Top-level key in schema
 * @param value - Value to store (will be JSON stringified)
 * @throws {StorageQuotaError} If localStorage quota exceeded
 */
function set<T>(key: string, value: T): void;

/**
 * Remove key from storage.
 * @param key - Key to remove
 */
function remove(key: string): void;
```

---

### User Operations

```typescript
/**
 * Get all registered users.
 * @returns Object keyed by user ID
 */
function getUsers(): Record<string, User>;

/**
 * Get user by ID.
 * @param userId - User UUID
 * @returns User object or null if not found
 */
function getUserById(userId: string): User | null;

/**
 * Get user by email (for duplicate checking).
 * @param email - Email address
 * @returns User object or null if not found
 */
function getUserByEmail(email: string): User | null;

/**
 * Get user by name (for login).
 * @param name - User name
 * @returns User object or null if not found
 */
function getUserByName(name: string): User | null;

/**
 * Create new user.
 * @param user - User object (id should be pre-generated)
 * @throws {DuplicateEmailError} If email already exists
 */
function createUser(user: User): void;
```

---

### Session Operations

```typescript
/**
 * Get current session.
 * @returns Session object
 */
function getSession(): Session;

/**
 * Set current logged-in user.
 * @param userId - User ID or null to clear
 */
function setSessionUser(userId: string | null): void;

/**
 * Set active CV being edited.
 * @param cvId - CV ID or null to clear
 */
function setActiveCv(cvId: string | null): void;

/**
 * Update last activity timestamp.
 */
function updateActivity(): void;
```

---

### CV Operations

```typescript
/**
 * Get all CVs for a user.
 * @param userId - Owner user ID
 * @returns Array of CV objects, sorted by updatedAt descending
 */
function getCVs(userId: string): CV[];

/**
 * Get single CV by ID.
 * @param cvId - CV UUID
 * @returns CV object or null if not found
 */
function getCVById(cvId: string): CV | null;

/**
 * Save CV (create or update).
 * Updates updatedAt timestamp automatically.
 * @param cv - CV object
 * @throws {StorageQuotaError} If localStorage quota exceeded
 */
function saveCV(cv: CV): void;

/**
 * Soft delete CV (move to trash).
 * @param cvId - CV UUID
 */
function deleteCV(cvId: string): void;

/**
 * Duplicate CV with new ID.
 * @param cvId - Source CV UUID
 * @param newName - Name for the duplicate
 * @returns New CV object
 */
function duplicateCV(cvId: string, newName: string): CV;
```

---

### Draft Operations

```typescript
/**
 * Get draft for user.
 * @param userId - User ID
 * @returns Draft object or null if no draft
 */
function getDraft(userId: string): Draft | null;

/**
 * Save draft (auto-save).
 * @param draft - Draft object
 */
function saveDraft(draft: Draft): void;

/**
 * Clear draft for user.
 * @param userId - User ID
 */
function clearDraft(userId: string): void;

/**
 * Check if user has a draft.
 * @param userId - User ID
 * @returns True if draft exists
 */
function hasDraft(userId: string): boolean;
```

---

### Trash Operations

```typescript
/**
 * Get all items in trash for user.
 * @param userId - User ID
 * @returns Array of trash entries
 */
function getTrash(userId: string): TrashEntry[];

/**
 * Restore CV from trash.
 * @param cvId - CV UUID
 * @returns Restored CV object
 * @throws {NotFoundError} If CV not in trash
 */
function restoreFromTrash(cvId: string): CV;

/**
 * Permanently delete from trash.
 * @param cvId - CV UUID
 */
function permanentDelete(cvId: string): void;

/**
 * Clean up expired trash items.
 * Called automatically on init.
 */
function cleanupTrash(): void;
```

---

### Utility Operations

```typescript
/**
 * Get storage usage statistics.
 * @returns Object with used bytes, quota, and percentage
 */
function getStorageUsage(): {
  used: number;
  quota: number;
  percentage: number;
};

/**
 * Check if storage is near capacity.
 * @param threshold - Percentage threshold (default 80)
 * @returns True if usage exceeds threshold
 */
function isNearCapacity(threshold?: number): boolean;

/**
 * Export all data as JSON string.
 * For backup purposes.
 * @returns JSON string of all storage data
 */
function exportData(): string;

/**
 * Import data from JSON string.
 * Merges with existing data.
 * @param jsonString - JSON string to import
 */
function importData(jsonString: string): void;

/**
 * Clear all storage data.
 * Use with caution!
 */
function clearAll(): void;
```

---

### Migration Operations

```typescript
/**
 * Get current schema version.
 * @returns Version string (e.g., "1.0.0")
 */
function getVersion(): string;

/**
 * Run schema migrations.
 * Called automatically on init if version mismatch.
 * @param fromVersion - Current stored version
 * @param toVersion - Target version
 */
function migrateSchema(fromVersion: string, toVersion: string): void;
```

---

## Error Types

```typescript
class StorageQuotaError extends Error {
  name = 'StorageQuotaError';
}

class DuplicateEmailError extends Error {
  name = 'DuplicateEmailError';
}

class NotFoundError extends Error {
  name = 'NotFoundError';
}

class ValidationError extends Error {
  name = 'ValidationError';
  field: string;
}
```

---

## Usage Examples

### Initialize Storage

```javascript
import * as storage from './modules/storage.js';

// At app startup
if (!storage.init()) {
  alert('LocalStorage is not available. The app cannot save your data.');
}
```

### User Registration

```javascript
import * as storage from './modules/storage.js';
import { generateUUID } from './modules/utils.js';
import { hashPassword } from './modules/auth.js';

async function registerUser(name, email, password) {
  // Check for duplicate email
  if (storage.getUserByEmail(email)) {
    throw new Error('Email already registered');
  }

  const user = {
    id: generateUUID(),
    name,
    email,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString()
  };

  storage.createUser(user);
  return user;
}
```

### Save CV with Auto-Save

```javascript
import * as storage from './modules/storage.js';
import { debounce } from './modules/utils.js';

const autoSave = debounce((cvData, userId) => {
  const draft = {
    userId,
    cvData,
    currentStep: getCurrentStep(),
    templateId: getSelectedTemplate(),
    savedAt: new Date().toISOString()
  };
  storage.saveDraft(draft);
  showToast('Progress saved');
}, 1000);

// Call on form changes
formInput.addEventListener('blur', () => {
  autoSave(collectFormData(), currentUserId);
});
```

### Handle Storage Quota

```javascript
import * as storage from './modules/storage.js';

function saveWithQuotaCheck(cv) {
  if (storage.isNearCapacity(90)) {
    if (!confirm('Storage is almost full. Continue saving?')) {
      return false;
    }
  }

  try {
    storage.saveCV(cv);
    return true;
  } catch (error) {
    if (error.name === 'StorageQuotaError') {
      alert('Storage is full. Please delete some CVs or clear old drafts.');
      return false;
    }
    throw error;
  }
}
```

---

## Constants

```javascript
// In js/config.js

export const STORAGE_KEY = 'smart_cv_builder';
export const CURRENT_VERSION = '1.0.0';
export const TRASH_EXPIRY_DAYS = 7;
export const STORAGE_WARNING_THRESHOLD = 0.8; // 80%
```
