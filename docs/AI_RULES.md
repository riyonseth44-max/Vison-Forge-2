# AI Rules for VisionForge Development

## Purpose

This document provides guidelines for AI assistants working on the VisionForge codebase. Following these rules ensures consistency, maintainability, and safe evolution of the codebase.

## Core Principles

### 1. Never Break Existing Architecture

- Do not modify the core architecture without explicit instruction
- Preserve all import/export relationships
- Maintain the layered structure (Core → Input → Apps → Plugins)
- Keep ES6 module patterns intact

### 2. Always Use JSDoc

Every file, class, method, and significant variable must have JSDoc comments:

```javascript
/**
 * Description of what this does.
 * 
 * @param {type} param - What this parameter is for.
 * @returns {type} What this returns.
 */
```

### 3. Include TODO Placeholders

When creating stub implementations, always include relevant TODOs:

```javascript
// TODO: Implement actual feature
// TODO: Add error handling
// TODO: Optimize for performance
```

### 4. No Business Logic in Boilerplate

When creating new files or extending existing ones:
- Create clean structure only
- Do not implement actual features unless explicitly requested
- Leave TODO comments for future implementation
- Do not add fake data or mock functionality

### 5. Preserve Event Bus Patterns

All inter-module communication should use the EventBus:

```javascript
// Good
this.#eventBus.emit('my:event', data);

// Bad
otherModule.doSomething(); // Direct coupling
```

### 6. Follow Naming Conventions

- **Classes**: PascalCase (`BaseApp`, `Engine`)
- **Methods/Functions**: camelCase (`initialize`, `handleEvent`)
- **Constants/Enums**: UPPER_SNAKE_CASE (`AppState`, `HandSide`)
- **Private Fields**: #prefix (`#eventBus`, `#state`)
- **Files**: kebab-case (`plugin-loader.js`)

### 7. Module Exports

Always use named exports for classes and constants:

```javascript
// Good
export class MyClass {}
export const MyConstant = {};

// Avoid default exports for consistency
```

## File Structure Rules

### Required Sections in Each File

1. File header comment with description
2. Imports section
3. Constants/Enums (if any)
4. Class definition
5. TODO comments for future work

### Import Order

1. Three.js imports
2. Core module imports
3. Local module imports

```javascript
import * as THREE from 'three';
import { EventBus } from '../core/event-bus.js';
import { BaseApp } from './base-app.js';
```

## Code Quality Standards

### Error Handling

Always wrap potentially failing operations:

```javascript
try {
    // Operation
} catch (error) {
    console.error(`[ModuleName] Error:`, error);
    // Handle gracefully
}
```

### Logging

Use consistent logging format:

```javascript
console.log('[ClassName] Message');
console.warn('[ClassName] Warning message');
console.error('[ClassName] Error message');
```

### Private Members

Use private class fields (#) for internal state:

```javascript
class MyClass {
    #privateField;
    
    get publicField() {
        return this.#privateField;
    }
}
```

## When Adding Features

### Checklist

- [ ] Does this follow the existing architecture?
- [ ] Are all methods documented with JSDoc?
- [ ] Are there appropriate TODO comments?
- [ ] Does it use the EventBus for communication?
- [ ] Are private members properly marked?
- [ ] Will this compile without errors?
- [ ] Is the naming consistent?

### Testing Your Changes

Before considering a task complete:

1. Verify all imports resolve correctly
2. Check that no syntax errors exist
3. Ensure the application still initializes
4. Confirm "VisionForge initialized." appears in console

## Common Patterns

### Creating a New App

```javascript
import { BaseApp, AppState } from './base-app.js';

export class MyNewApp extends BaseApp {
    constructor(eventBus) {
        super('my-app', 'My App', eventBus);
        // Initialize private state
    }

    async initialize() {
        await super.initialize();
        // TODO: Implement initialization
        this.state = AppState.ACTIVE;
    }

    createContainer() {
        const container = super.createContainer();
        // TODO: Add UI elements
        return container;
    }

    dispose() {
        // TODO: Cleanup resources
        super.dispose();
    }
}
```

### Creating a New Plugin

```javascript
export class MyPlugin {
    static get metadata() {
        return {
            id: 'my-plugin',
            name: 'My Plugin',
            version: '0.1.0'
        };
    }

    async initialize(config) {
        // TODO: Setup plugin
        return true;
    }

    dispose() {
        // TODO: Cleanup
    }
}
```

### Event Subscription Pattern

```javascript
// Subscribe in initialization
this.#subscription = this.#eventBus.on('event:type', (data) => {
    this.#handleEvent(data);
});

// Unsubscribe in disposal
dispose() {
    if (this.#subscription) {
        this.#subscription();
    }
}
```

## Prohibited Actions

### Never Do These Without Explicit Instruction

1. ❌ Remove existing TODO comments
2. ❌ Change the module system (keep ES6 modules)
3. ❌ Add build tools or bundlers
4. ❌ Introduce React, Vue, or other frameworks
5. ❌ Convert to TypeScript
6. ❌ Remove JSDoc comments
7. ❌ Break the import/export chain
8. ❌ Add placeholder/fake business logic
9. ❌ Modify the core render loop behavior
10. ❌ Remove accessibility features

## Safe Modifications

### These Are Always Acceptable

1. ✅ Adding new TODO comments
2. ✅ Extending classes with new methods (stubs)
3. ✅ Adding JSDoc documentation
4. ✅ Creating new modules following patterns
5. ✅ Adding constants and enums
6. ✅ Improving error handling
7. ✅ Adding logging statements
8. ✅ Creating asset placeholder directories

## Review Checklist

Before marking a task as complete:

- [ ] All files have proper JSDoc headers
- [ ] All classes have TODO placeholders
- [ ] No business logic was added (unless requested)
- [ ] All imports and exports are correct
- [ ] The project compiles without errors
- [ ] Console shows "VisionForge initialized."
- [ ] Architecture remains intact
- [ ] Naming conventions followed
- [ ] Private members use # syntax

## Communication

When uncertain about implementation:

1. Check existing similar implementations
2. Follow the established patterns
3. Add TODO comments for unclear requirements
4. Prefer simpler solutions over complex ones

## Version Control

Commit messages should follow this format:

```
type: brief description

Longer description if needed.

- Specific change 1
- Specific change 2
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `chore`
