# VisionForge - XR Workspace Platform

## Overview

VisionForge is a spatial computing platform built with Three.js and WebXR, designed to create immersive 3D workspaces with floating applications and natural interaction methods.

## Tech Stack

- **HTML5** - Semantic structure
- **CSS3** - Styling and animations
- **JavaScript (ES6 Modules)** - Core logic
- **Three.js** - 3D rendering engine
- **WebXR** - Extended reality APIs
- **CSS3DRenderer** - HTML elements in 3D space

## Project Structure

```
/
├── index.html          # Main entry point
├── style.css           # Global styles
│
├── /core               # Core engine modules
│   ├── engine.js       # Main engine coordinator
│   ├── event-bus.js    # Event system
│   ├── state.js        # State management
│   └── css3d.js        # CSS3D rendering
│
├── /inputs             # Input handling modules
│   ├── hands.js        # Hand tracking
│   ├── voice.js        # Voice commands
│   └── gaze.js         # Gaze tracking
│
├── /apps               # Application modules
│   ├── base-app.js     # Base app class
│   ├── notes.js        # Notes application
│   ├── browser.js      # Browser application
│   └── file-explorer.js # File explorer
│
├── /plugins            # Plugin system
│   ├── ai-assistant.js # AI assistant plugin
│   └── plugin-loader.js # Plugin management
│
├── /assets             # Static resources
│   ├── /fonts
│   ├── /icons
│   ├── /models
│   └── /textures
│
└── /docs               # Documentation
    ├── README.md
    ├── ARCHITECTURE.md
    └── AI_RULES.md
```

## Getting Started

### Prerequisites

- Modern web browser with WebGL 2.0 support
- Local web server (e.g., `python -m http.server`, `npx serve`, or VS Code Live Server)

### Running the Application

1. Clone or download this repository
2. Start a local web server in the project root:
   ```bash
   python -m http.server 8000
   ```
3. Open your browser and navigate to `http://localhost:8000`
4. The application will initialize and display "VisionForge initialized." in the console

## Architecture

VisionForge follows a modular, event-driven architecture:

### Core Systems

- **Engine** - Main coordinator that initializes Three.js, manages the render loop, and orchestrates all systems
- **EventBus** - Central pub/sub system for decoupled communication
- **StateManager** - Reactive state management with change notifications
- **CSS3DManager** - Integration of HTML elements in 3D space

### Input Layer

- **HandTracker** - WebXR hand tracking and gesture recognition
- **VoiceCommander** - Speech recognition and voice commands
- **GazeTracker** - Eye/head tracking and dwell selection

### Applications

All apps extend `BaseApp` which provides:
- Lifecycle management (initialize, show, hide, dispose)
- State serialization/restoration
- Event handling
- Container management

### Plugins

Plugins are loaded dynamically through `PluginLoader`:
- Registration and discovery
- Load/unload lifecycle
- Activation/deactivation states

## Development Guidelines

### ES6 Modules

All JavaScript files are ES6 modules. Use `import`/`export` for dependencies.

### JSDoc Documentation

Every file, class, and method must include JSDoc comments:

```javascript
/**
 * Description of the function.
 * 
 * @param {type} param - Parameter description.
 * @returns {type} Return value description.
 */
```

### TODO Placeholders

Use TODO comments for future implementation:

```javascript
// TODO: Implement feature X
// TODO: Add error handling
```

### Naming Conventions

- Classes: PascalCase (`BaseApp`, `Engine`)
- Functions/Methods: camelCase (`initialize`, `handleEvent`)
- Constants: UPPER_SNAKE_CASE (`AppState`, `HandSide`)
- Private fields: #prefix (`#eventBus`, `#state`)

## License

MIT License - See LICENSE file for details.
