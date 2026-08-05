/**
 * Core Engine Module
 * 
 * Main entry point for the VisionForge engine.
 * Initializes Three.js, manages the render loop, and coordinates core systems.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { EventBus } from './event-bus.js';
import { StateManager } from './state.js';
import { XRManager } from './xr-manager.js';
import { HandTracker } from '../inputs/hands.js';
import { GestureRecognizer } from '../inputs/gestures.js';
import { RaycastManager } from './raycast-manager.js';
import { InteractionManager } from './interaction-manager.js';
import { WindowManager } from './window-manager.js';
// TODO: CSS3DManager will be initialized when needed by apps

/**
 * Engine class - Main coordinator for the VisionForge platform.
 */
export class Engine {
    /**
     * @private
     * @type {EventBus}
     */
    #eventBus;

    /**
     * @private
     * @type {StateManager}
     */
    #stateManager;

    /**
     * @private
     * @type {THREE.Scene}
     */
    #scene;

    /**
     * @private
     * @type {THREE.PerspectiveCamera}
     */
    #camera;

    /**
     * @private
     * @type {THREE.WebGLRenderer}
     */
    #renderer;

    /**
     * @private
     * @type {any|null}
     */
    #css3dManager;

    /**
     * @private
     * @type {OrbitControls|null}
     */
    #controls;

    /**
     * @private
     * @type {XRManager|null}
     */
    #xrManager;

    /**
     * @private
     * @type {InteractionManager|null}
     */
    #interactionManager;

    /**
     * @private
     * @type {WindowManager|null}
     */
    #windowManager;

    /**
     * @private
     * @type {THREE.Mesh|null}
     */
    #cube;

    /**
     * @private
     * @type {boolean}
     */
    #isRunning;

    /**
     * @private
     * @type {number}
     */
    #animationFrameId;

    /**
     * Creates an instance of Engine.
     */
    constructor() {
        this.#eventBus = new EventBus();
        this.#stateManager = new StateManager(this.#eventBus);
        this.#isRunning = false;
        this.#animationFrameId = null;
        this.#css3dManager = null; // TODO: Initialize when CSS3D is needed
        this.#controls = null;
        this.#xrManager = null;
        this.#handTracker = null;
        this.#gestureRecognizer = null;
        this.#raycastManager = null;
        this.#interactionManager = null;
        this.#windowManager = null;
        this.#cube = null;
    }

    /**
     * Initialize the engine and all core systems.
     * 
     * @returns {void}
     */
    initialize() {
        console.log('[Engine] Initializing VisionForge...');

        // Initialize state manager
        this.#stateManager.initialize();

        // Create scene
        this.#createScene();

        // Create camera
        this.#createCamera();

        // Create renderer
        this.#createRenderer();

        // Setup lighting
        this.#setupLighting();

        // Add scene helpers (grid, axes)
        this.#addSceneHelpers();

        // Add demo cube
        this.#addDemoCube();

        // Setup OrbitControls for desktop navigation
        this.#setupOrbitControls();

        // Setup WebXR
        this.#setupWebXR();

        // Initialize input systems (hand tracking, gestures)
        this.#setupInputSystems();

        // Initialize window manager
        this.#setupWindowManager();

        // Handle window resize
        this.#setupResizeHandler();

        // Hide loading screen
        this.#hideLoadingScreen();

        // Start render loop
        this.#startRenderLoop();

        // Set running state
        this.#isRunning = true;

        console.log('VisionForge initialized.');

        // Emit initialization event
        this.#eventBus.emit('engine:initialized', {
            scene: this.#scene,
            camera: this.#camera,
            renderer: this.#renderer
        });
    }

    /**
     * Create the Three.js scene.
     * 
     * @private
     * @returns {void}
     */
    #createScene() {
        this.#scene = new THREE.Scene();
        // TODO: Configure scene background/fog if needed
    }

    /**
     * Create the perspective camera.
     * 
     * @private
     * @returns {void}
     */
    #createCamera() {
        const aspect = window.innerWidth / window.innerHeight;
        this.#camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
        this.#camera.position.z = 5;
    }

    /**
     * Create the WebGL renderer.
     * 
     * @private
     * @returns {void}
     */
    #createRenderer() {
        const container = document.getElementById('xr-container');
        
        this.#renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });

        this.#renderer.setSize(window.innerWidth, window.innerHeight);
        this.#renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.#renderer.setClearColor(0x0a0a0a, 1);

        container.appendChild(this.#renderer.domElement);
    }

    /**
     * Setup basic lighting for the scene.
     * 
     * @private
     * @returns {void}
     */
    #setupLighting() {
        // Ambient light for base illumination
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.#scene.add(ambientLight);

        // Directional light for depth
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 5, 5);
        this.#scene.add(directionalLight);
    }

    /**
     * Setup window resize handler.
     * 
     * @private
     * @returns {void}
     */
    #setupResizeHandler() {
        window.addEventListener('resize', () => this.#onWindowResize());
    }

    /**
     * Add scene helpers: GridHelper and AxesHelper.
     * 
     * @private
     * @returns {void}
     */
    #addSceneHelpers() {
        // Grid helper for spatial reference
        const gridHelper = new THREE.GridHelper(20, 20, 0x444444, 0x222222);
        this.#scene.add(gridHelper);

        // Axes helper showing XYZ axes (red=X, green=Y, blue=Z)
        const axesHelper = new THREE.AxesHelper(5);
        this.#scene.add(axesHelper);
    }

    /**
     * Add a demo cube in front of the camera with rotation animation.
     * 
     * @private
     * @returns {void}
     */
    #addDemoCube() {
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshStandardMaterial({
            color: 0x00ff88,
            roughness: 0.3,
            metalness: 0.7
        });
        this.#cube = new THREE.Mesh(geometry, material);
        this.#cube.position.z = 0;
        this.#scene.add(this.#cube);
    }

    /**
     * Setup OrbitControls for mouse navigation on desktop.
     * 
     * @private
     * @returns {void}
     */
    #setupOrbitControls() {
        this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
        this.#controls.enableDamping = true;
        this.#controls.dampingFactor = 0.05;
        this.#controls.screenSpacePanning = false;
        this.#controls.minDistance = 2;
        this.#controls.maxDistance = 20;
    }

    /**
     * Setup WebXR with VR button and session management.
     * Handles switching between OrbitControls and XR mode.
     * 
     * @private
     * @returns {void}
     */
    #setupWebXR() {
        // Add VR button to the document body
        document.body.appendChild(VRButton.createButton(this.#renderer));

        // Initialize XR Manager
        this.#xrManager = new XRManager(
            this.#renderer,
            this.#scene,
            this.#camera,
            this._onVRSessionStart.bind(this),
            this._onVRSessionEnd.bind(this)
        );

        this.#xrManager.init();
    }

    /**
     * Initialize input systems: hand tracking, gestures, raycasting, interaction.
     * 
     * @private
     * @returns {void}
     */
    #setupInputSystems() {
        // Initialize hand tracker with EventBus
        this.#handTracker = new HandTracker(this.#eventBus);

        // Initialize gesture recognizer with EventBus
        this.#gestureRecognizer = new GestureRecognizer(this.#eventBus);

        // Initialize raycast manager with scene and camera
        this.#raycastManager = new RaycastManager(this.#eventBus, this.#scene, this.#camera);

        // Initialize interaction manager with dependencies
        this.#interactionManager = new InteractionManager(this.#eventBus, this.#raycastManager, this.#gestureRecognizer);
    }

    /**
     * Initialize window manager and create a test window.
     * 
     * @private
     * @returns {void}
     */
    #setupWindowManager() {
        this.#windowManager = new WindowManager(this.#scene, this.#eventBus);
        
        // Create a test window for demonstration
        const testWindow = this.#windowManager.createWindow('Test Window', new THREE.Vector3(0, 1.5, -2));
        console.log('[Engine] Window Manager initialized with test window.');
    }

    /**
     * Callback when VR session starts.
     * Disables OrbitControls during VR session.
     * 
     * @private
     * @returns {void}
     */
    _onVRSessionStart() {
        if (this.#controls) {
            this.#controls.enabled = false;
        }
        console.log('[Engine] VR Session Started - OrbitControls disabled.');
    }

    /**
     * Callback when VR session ends.
     * Re-enables OrbitControls after exiting VR.
     * 
     * @private
     * @returns {void}
     */
    _onVRSessionEnd() {
        if (this.#controls) {
            this.#controls.enabled = true;
        }
        console.log('[Engine] VR Session Ended - OrbitControls enabled.');
    }

    /**
     * Handle window resize event.
     * 
     * @private
     * @returns {void}
     */
    #onWindowResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.#camera.aspect = width / height;
        this.#camera.updateProjectionMatrix();

        this.#renderer.setSize(width, height);

        this.#eventBus.emit('engine:resize', { width, height });
    }

    /**
     * Hide the loading screen.
     * 
     * @private
     * @returns {void}
     */
    #hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
            // Remove from DOM after transition
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }

    /**
     * Start the render loop.
     * 
     * @private
     * @returns {void}
     */
    #startRenderLoop() {
        const animate = () => {
            this.#animationFrameId = requestAnimationFrame(animate);
            this.#render();
        };
        animate();
    }

    /**
     * Render the scene.
     * 
     * @private
     * @returns {void}
     */
    #render() {
        // Update cube rotation animation
        if (this.#cube) {
            this.#cube.rotation.x += 0.01;
            this.#cube.rotation.y += 0.01;
        }

        // Update orbit controls (only when not in VR)
        if (this.#controls && this.#controls.enabled) {
            this.#controls.update();
        }

        // Use WebXR renderer which handles both desktop and VR
        this.#renderer.render(this.#scene, this.#camera);
    }

    /**
     * Get the event bus instance.
     * 
     * @returns {EventBus} The event bus.
     */
    get eventBus() {
        return this.#eventBus;
    }

    /**
     * Get the state manager instance.
     * 
     * @returns {StateManager} The state manager.
     */
    get stateManager() {
        return this.#stateManager;
    }

    /**
     * Get the Three.js scene.
     * 
     * @returns {THREE.Scene} The scene.
     */
    get scene() {
        return this.#scene;
    }

    /**
     * Get the camera.
     * 
     * @returns {THREE.PerspectiveCamera} The camera.
     */
    get camera() {
        return this.#camera;
    }

    /**
     * Get the WebGL renderer.
     * 
     * @returns {THREE.WebGLRenderer} The renderer.
     */
    get renderer() {
        return this.#renderer;
    }

    /**
     * Check if the engine is running.
     * 
     * @returns {boolean} True if running.
     */
    get isRunning() {
        return this.#isRunning;
    }

    /**
     * Stop the engine and cleanup resources.
     * 
     * @returns {void}
     */
    dispose() {
        console.log('[Engine] Disposing engine...');

        this.#isRunning = false;

        if (this.#animationFrameId) {
            cancelAnimationFrame(this.#animationFrameId);
        }

        // Cancel pending events
        this.#eventBus.clear();

        // Dispose controls
        if (this.#controls) {
            this.#controls.dispose();
            this.#controls = null;
        }

        // Dispose XR Manager
        if (this.#xrManager) {
            this.#xrManager.dispose();
            this.#xrManager = null;
        }

        // Dispose input systems
        if (this.#handTracker) {
            this.#handTracker.dispose();
            this.#handTracker = null;
        }

        if (this.#gestureRecognizer) {
            this.#gestureRecognizer.dispose();
            this.#gestureRecognizer = null;
        }

        if (this.#raycastManager) {
            this.#raycastManager.dispose();
            this.#raycastManager = null;
        }

        if (this.#interactionManager) {
            this.#interactionManager.dispose();
            this.#interactionManager = null;
        }

        // Dispose window manager
        if (this.#windowManager) {
            this.#windowManager.dispose();
            this.#windowManager = null;
        }

        // Remove renderer from DOM
        const container = document.getElementById('xr-container');
        if (container && this.#renderer.domElement) {
            container.removeChild(this.#renderer.domElement);
        }

        // Dispose renderer
        this.#renderer.dispose();

        // Dispose scene objects
        if (this.#cube) {
            this.#cube.geometry.dispose();
            if (Array.isArray(this.#cube.material)) {
                this.#cube.material.forEach(m => m.dispose());
            } else {
                this.#cube.material.dispose();
            }
            this.#scene.remove(this.#cube);
            this.#cube = null;
        }

        // TODO: Cleanup CSS3D manager
        // TODO: Save state before disposal

        console.log('[Engine] Engine disposed.');
    }
}

// TODO: Add WebXR session management
// TODO: Add performance monitoring
// TODO: Add error boundary handling
// TODO: Add AR session support alongside VR
