/**
 * Core Engine Module
 * 
 * Main entry point for the VisionForge engine.
 * Initializes Three.js, manages the render loop, and coordinates core systems.
 */

import * as THREE from 'three';
import { EventBus } from './event-bus.js';
import { StateManager } from './state.js';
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
        // TODO: Update any animated objects
        // TODO: Update input systems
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

        // Remove renderer from DOM
        const container = document.getElementById('xr-container');
        if (container && this.#renderer.domElement) {
            container.removeChild(this.#renderer.domElement);
        }

        // Dispose renderer
        this.#renderer.dispose();

        // TODO: Dispose of all scene objects
        // TODO: Cleanup CSS3D manager
        // TODO: Save state before disposal

        console.log('[Engine] Engine disposed.');
    }
}

// TODO: Add WebXR session management
// TODO: Add performance monitoring
// TODO: Add error boundary handling
