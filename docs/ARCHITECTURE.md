# VisionForge Architecture Document

## System Overview

VisionForge is built on a layered, event-driven architecture that separates concerns between rendering, input handling, application logic, and plugins.

## Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                      Application Layer                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │  Notes   │  │ Browser  │  │   File   │  │   ...    │    │
│  │   App    │  │   App    │  │ Explorer │  │          │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
├─────────────────────────────────────────────────────────────┤
│                        Plugin Layer                          │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │  AI Assistant    │  │  Plugin Loader   │                │
│  └──────────────────┘  └──────────────────┘                │
├─────────────────────────────────────────────────────────────┤
│                        Input Layer                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Hand Tracker │  │   Voice      │  │    Gaze      │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
├─────────────────────────────────────────────────────────────┤
│                        Core Layer                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │  Engine  │  │Event Bus │  │  State   │  │  CSS3D   │    │
│  │          │  │          │  │ Manager  │  │ Manager  │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
├─────────────────────────────────────────────────────────────┤
│                     Rendering Layer                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                    Three.js                          │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │   │
│  │  │WebGLRenderer│  │CSS3DRenderer│  │   WebXR     │  │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Core Components

### Engine (`core/engine.js`)

The central coordinator responsible for:
- Initializing Three.js scene, camera, and renderer
- Managing the render loop (requestAnimationFrame)
- Coordinating all subsystems
- Handling window resize events
- Emitting lifecycle events

**Key Responsibilities:**
1. Create and configure WebGL renderer
2. Setup perspective camera
3. Initialize scene with lighting
4. Start/stop render loop
5. Handle cleanup on disposal

### Event Bus (`core/event-bus.js`)

Central pub/sub system for decoupled communication:

**Features:**
- Subscribe/unsubscribe to events
- One-time event listeners
- Event data payload support
- Error handling in callbacks

**Common Events:**
- `engine:initialized` - Engine ready
- `engine:resize` - Window resized
- `app:show`, `app:hide` - App visibility changes
- `state:change:*` - State updates

### State Manager (`core/state.js`)

Reactive state management:

**State Keys:**
- `apps` - Active applications
- `plugins` - Loaded plugins
- `input` - Input device states
- `settings` - User preferences
- `session` - Session data

**Features:**
- Get/set state values
- Subscribe to state changes
- State persistence hooks

### CSS3D Manager (`core/css3d.js`)

Integration of HTML elements in 3D space:

**Responsibilities:**
- Create CSS3DObject instances
- Manage CSS3D renderer
- Handle element positioning in 3D

## Input System

### Hand Tracker (`inputs/hands.js`)

WebXR hand tracking integration:

**Capabilities:**
- Hand pose detection
- Gesture recognition (point, grab, pinch, etc.)
- Joint position tracking
- Multi-hand support

### Voice Commander (`inputs/voice.js`)

Speech recognition and voice commands:

**Capabilities:**
- Speech-to-text transcription
- Command pattern matching
- Text-to-speech output
- Conversation history

### Gaze Tracker (`inputs/gaze.js`)

Eye/head tracking for selection:

**Capabilities:**
- Raycasting from eye position
- Dwell-based selection
- Intersection detection
- Gaze visualization

## Application Framework

### Base App (`apps/base-app.js`)

Abstract base class for all applications:

**Lifecycle Methods:**
- `initialize()` - Setup resources
- `show()` / `hide()` - Visibility control
- `pause()` / `resume()` - Activity state
- `update(deltaTime)` - Per-frame updates
- `dispose()` - Cleanup

**State Management:**
- Save/load application state
- Serialize/deserialize data

## Plugin System

### Plugin Loader (`plugins/plugin-loader.js`)

Dynamic plugin management:

**Plugin States:**
- `UNLOADED` - Registered but not loaded
- `LOADING` - Initialization in progress
- `LOADED` - Ready to activate
- `ACTIVE` - Currently running
- `ERROR` - Failed to load
- `DISABLED` - Manually disabled

**Operations:**
- Register plugin classes
- Load/unload plugins
- Activate/deactivate
- Query plugin status

## Data Flow

### Initialization Flow

```
1. index.html loads
2. Engine constructor called
3. Engine.initialize()
   ├─ Create EventBus
   ├─ Create StateManager
   ├─ Create Scene
   ├─ Create Camera
   ├─ Create Renderer
   ├─ Setup Lighting
   ├─ Start Render Loop
   └─ Emit 'engine:initialized'
```

### Render Loop Flow

```
1. requestAnimationFrame callback
2. Update input systems (hands, voice, gaze)
3. Update active applications
4. Update plugins
5. Render scene with WebGL
6. Render CSS3D elements
7. Repeat
```

### Event Flow Example (User selects object)

```
1. GazeTracker detects intersection
2. Emits 'gaze:select' event
3. EventBus routes to subscribers
4. Target app receives event
5. App handles selection logic
6. State updated if needed
7. UI reflects change
```

## Extension Points

### Adding New Applications

1. Extend `BaseApp` class
2. Implement required methods
3. Register with app manager
4. Handle lifecycle events

### Adding New Plugins

1. Create plugin class with:
   - Static `metadata` property
   - `initialize(config)` method
   - `dispose()` method
2. Register with `PluginLoader`
3. Load and activate

### Adding New Input Methods

1. Create input handler class
2. Implement `initialize()`, `update()`, `dispose()`
3. Integrate with engine update loop
4. Emit events via EventBus

## Performance Considerations

- Use object pooling for frequently created objects
- Implement frustum culling for off-screen elements
- Batch similar operations
- Lazy load heavy resources
- Monitor frame rate and adjust quality

## Security Considerations

- Sanitize user input
- Validate plugin sources
- Sandbox iframe content
- Handle CORS properly
- Secure local storage access
