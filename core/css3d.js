/**
 * CSS3D Renderer Module
 * 
 * Provides CSS3DRenderer integration for HTML elements in 3D space.
 * Wraps Three.js CSS3DRenderer functionality.
 */

import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';

/**
 * CSS3D Manager class for handling CSS3D rendering.
 */
export class CSS3DManager {
    /**
     * @private
     * @type {CSS3DRenderer}
     */
    #renderer;

    /**
     * @private
     * @type {HTMLElement}
     */
    #container;

    /**
     * @private
     * @type {Map<string, CSS3DObject>}
     */
    #objects;

    /**
     * Creates an instance of CSS3DManager.
     * 
     * @param {HTMLElement} container - The container element for the renderer.
     */
    constructor(container) {
        this.#container = container;
        this.#objects = new Map();
        this.#initializeRenderer();
    }

    /**
     * Initialize the CSS3D renderer.
     * 
     * @private
     * @returns {void}
     */
    #initializeRenderer() {
        this.#renderer = new CSS3DRenderer();
        this.#renderer.setSize(window.innerWidth, window.innerHeight);
        this.#container.appendChild(this.#renderer.domElement);
    }

    /**
     * Create a CSS3D object from an HTML element.
     * 
     * @param {string} id - Unique identifier for the object.
     * @param {HTMLElement} element - The HTML element to render in 3D.
     * @returns {CSS3DObject} The created CSS3D object.
     */
    createObject(id, element) {
        if (this.#objects.has(id)) {
            console.warn(`[CSS3DManager] Object with id "${id}" already exists.`);
            return this.#objects.get(id);
        }

        const cssObject = new CSS3DObject(element);
        this.#objects.set(id, cssObject);
        return cssObject;
    }

    /**
     * Get a CSS3D object by ID.
     * 
     * @param {string} id - The object ID.
     * @returns {CSS3DObject|undefined} The CSS3D object or undefined.
     */
    getObject(id) {
        return this.#objects.get(id);
    }

    /**
     * Remove a CSS3D object by ID.
     * 
     * @param {string} id - The object ID.
     * @returns {boolean} True if the object was removed.
     */
    removeObject(id) {
        if (this.#objects.has(id)) {
            this.#objects.delete(id);
            return true;
        }
        return false;
    }

    /**
     * Render the CSS3D scene.
     * 
     * @param {THREE.Scene} scene - The scene to render.
     * @param {THREE.Camera} camera - The camera to use for rendering.
     * @returns {void}
     */
    render(scene, camera) {
        // TODO: Add viewport culling optimization
        this.#renderer.render(scene, camera);
    }

    /**
     * Resize the renderer.
     * 
     * @param {number} width - New width.
     * @param {number} height - New height.
     * @returns {void}
     */
    resize(width, height) {
        this.#renderer.setSize(width, height);
    }

    /**
     * Get the underlying renderer DOM element.
     * 
     * @returns {HTMLElement} The renderer's DOM element.
     */
    get domElement() {
        return this.#renderer.domElement;
    }

    /**
     * Clear all objects and dispose of resources.
     * 
     * @returns {void}
     */
    dispose() {
        this.#objects.clear();
        // TODO: Properly dispose of renderer resources
    }
}

// TODO: Add support for CSS3D scaling based on distance
// TODO: Add visibility culling for off-screen elements
// TODO: Add z-index management for overlapping elements
