/**
 * XRManager - Handles WebXR session lifecycle and controller integration.
 * 
 * Manages the transition between desktop mode (OrbitControls) and 
 * immersive VR mode. Handles controller visibility and event cleanup.
 * 
 * @module core/xr-manager
 */

import * as THREE from 'three';
import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';

export class XRManager {
    /**
     * Creates an instance of XRManager.
     * @param {THREE.WebGLRenderer} renderer - The Three.js renderer.
     * @param {THREE.Scene} scene - The main scene.
     * @param {THREE.Camera} camera - The main camera.
     * @param {Function} onSessionStart - Callback when VR session starts.
     * @param {Function} onSessionEnd - Callback when VR session ends.
     */
    constructor(renderer, scene, camera, onSessionStart, onSessionEnd) {
        /** @private @type {THREE.WebGLRenderer} */
        this.renderer = renderer;

        /** @private @type {THREE.Scene} */
        this.scene = scene;

        /** @private @type {THREE.Camera} */
        this.camera = camera;

        /** @private @type {Function} */
        this.onSessionStart = onSessionStart;

        /** @private @type {Function} */
        this.onSessionEnd = onSessionEnd;

        /** @private @type {boolean} */
        this.inVR = false;

        /** @private @type {THREE.Group|null} */
        this.controllerGroup = null;

        /** @private @type {Array<THREE.Object3D>} */
        this.controllers = [];

        /** @private @type {XRControllerModelFactory|null} */
        this.controllerModelFactory = null;

        // Bind methods for event listeners
        this._onSessionStart = this._onSessionStart.bind(this);
        this._onSessionEnd = this._onSessionEnd.bind(this);
    }

    /**
     * Initializes WebXR support on the renderer.
     * Sets up controller models and event listeners.
     * @returns {boolean} True if WebXR is supported, false otherwise.
     */
    init() {
        if (!('xr' in navigator)) {
            console.warn('[XRManager] WebXR not supported on this device.');
            return false;
        }

        // Enable WebXR on the renderer
        this.renderer.xr.enabled = true;

        // Setup controller models
        this.controllerModelFactory = new XRControllerModelFactory();
        this.controllerGroup = this.renderer.xr.getControllerGroup();
        this.scene.add(this.controllerGroup);

        // Create two controllers (left and right)
        for (let i = 0; i < 2; i++) {
            const controller = this.renderer.xr.getController(i);
            
            // Add visual model
            const model = this.controllerModelFactory.createControllerModel(controller);
            controller.add(model);

            // Event listeners for interaction (future expansion)
            controller.addEventListener('selectstart', this._onSelectStart.bind(this));
            controller.addEventListener('selectend', this._onSelectEnd.bind(this));

            this.controllerGroup.add(controller);
            this.controllers.push(controller);
        }

        // Listen for session changes
        this.renderer.xr.addEventListener('sessionstart', this._onSessionStart);
        this.renderer.xr.addEventListener('sessionend', this._onSessionEnd);

        console.log('[XRManager] WebXR initialized.');
        return true;
    }

    /**
     * Handles VR session start.
     * @private
     */
    _onSessionStart() {
        this.inVR = true;
        console.log('[XRManager] VR Session Started.');
        
        // Hide controllers initially (can be shown later if needed)
        this.controllerGroup.visible = false; 
        
        if (this.onSessionStart) {
            this.onSessionStart();
        }
    }

    /**
     * Handles VR session end.
     * @private
     */
    _onSessionEnd() {
        this.inVR = false;
        console.log('[XRManager] VR Session Ended.');
        
        if (this.onSessionEnd) {
            this.onSessionEnd();
        }
    }

    /**
     * Handles controller select start event.
     * @private
     * @param {MouseEvent} event 
     */
    _onSelectStart(event) {
        // TODO: Implement interaction logic in future phases
        const controller = event.target;
        controller.material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    }

    /**
     * Handles controller select end event.
     * @private
     * @param {MouseEvent} event 
     */
    _onSelectEnd(event) {
        // TODO: Implement interaction logic in future phases
        const controller = event.target;
        controller.material = null; // Reset material
    }

    /**
     * Checks if currently in an immersive VR session.
     * @returns {boolean}
     */
    isInVR() {
        return this.inVR;
    }

    /**
     * Cleans up resources and event listeners.
     */
    dispose() {
        if (this.renderer.xr.session) {
            this.renderer.xr.session.end();
        }

        this.renderer.xr.removeEventListener('sessionstart', this._onSessionStart);
        this.renderer.xr.removeEventListener('sessionend', this._onSessionEnd);

        if (this.controllerGroup) {
            this.scene.remove(this.controllerGroup);
            this.controllers.forEach(ctrl => {
                ctrl.removeEventListener('selectstart', this._onSelectStart.bind(this));
                ctrl.removeEventListener('selectend', this._onSelectEnd.bind(this));
            });
            this.controllers = [];
            this.controllerGroup = null;
        }

        this.controllerModelFactory = null;
        console.log('[XRManager] Disposed.');
    }
}
