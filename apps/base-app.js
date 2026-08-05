/**
 * Base Application Module
 * 
 * Abstract base class for all applications in the VisionForge platform.
 * Provides common functionality and lifecycle management.
 */

import { EventBus } from '../core/event-bus.js';

/**
 * Application states.
 * @enum {string}
 */
export const AppState = {
    UNINITIALIZED: 'uninitialized',
    LOADING: 'loading',
    ACTIVE: 'active',
    PAUSED: 'paused',
    HIDDEN: 'hidden',
    CLOSED: 'closed'
};

/**
 * Base Application class - All apps must extend this class.
 */
export class BaseApp {
    /**
     * @protected
     * @type {string}
     */
    id;

    /**
     * @protected
     * @type {string}
     */
    name;

    /**
     * @protected
     * @type {AppState}
     */
    state;

    /**
     * @protected
     * @type {EventBus}
     */
    eventBus;

    /**
     * @protected
     * @type {Object|null}
     */
    container;

    /**
     * @protected
     * @type {boolean}
     */
    isVisible;

    /**
     * Creates an instance of BaseApp.
     * 
     * @param {string} id - Unique identifier for the app.
     * @param {string} name - Display name for the app.
     * @param {EventBus} eventBus - The event bus for communication.
     */
    constructor(id, name, eventBus) {
        this.id = id;
        this.name = name;
        this.state = AppState.UNINITIALIZED;
        this.eventBus = eventBus;
        this.container = null;
        this.isVisible = false;
    }

    /**
     * Initialize the application.
     * 
     * @virtual
     * @returns {Promise<void>}
     */
    async initialize() {
        // TODO: Implement app-specific initialization
        this.state = AppState.LOADING;
        console.log(`[BaseApp] ${this.name} initializing...`);
    }

    /**
     * Create the app's UI/container.
     * 
     * @virtual
     * @returns {HTMLElement} The root element of the app.
     */
    createContainer() {
        // TODO: Implement app container creation
        const container = document.createElement('div');
        container.id = `app-${this.id}`;
        container.className = 'app-container';
        this.container = container;
        return container;
    }

    /**
     * Show the application.
     * 
     * @virtual
     * @returns {void}
     */
    show() {
        if (this.container) {
            this.container.style.display = 'block';
            this.isVisible = true;
            this.state = AppState.ACTIVE;
            this.eventBus.emit('app:show', { appId: this.id });
        }
    }

    /**
     * Hide the application.
     * 
     * @virtual
     * @returns {void}
     */
    hide() {
        if (this.container) {
            this.container.style.display = 'none';
            this.isVisible = false;
            this.state = AppState.HIDDEN;
            this.eventBus.emit('app:hide', { appId: this.id });
        }
    }

    /**
     * Pause the application.
     * 
     * @virtual
     * @returns {void}
     */
    pause() {
        this.state = AppState.PAUSED;
        this.eventBus.emit('app:pause', { appId: this.id });
    }

    /**
     * Resume the application.
     * 
     * @virtual
     * @returns {void}
     */
    resume() {
        this.state = AppState.ACTIVE;
        this.eventBus.emit('app:resume', { appId: this.id });
    }

    /**
     * Update the application (called per frame).
     * 
     * @virtual
     * @param {number} deltaTime - Time since last update in seconds.
     * @returns {void}
     */
    update(deltaTime) {
        // TODO: Implement app-specific update logic
    }

    /**
     * Handle application-specific events.
     * 
     * @virtual
     * @param {string} eventType - The type of event.
     * @param {*} data - Event data.
     * @returns {void}
     */
    handleEvent(eventType, data) {
        // TODO: Implement event handling logic
    }

    /**
     * Save application state.
     * 
     * @virtual
     * @returns {Object} The serialized state.
     */
    saveState() {
        // TODO: Implement state serialization
        return {};
    }

    /**
     * Restore application state.
     * 
     * @virtual
     * @param {Object} state - The state to restore.
     * @returns {void}
     */
    restoreState(state) {
        // TODO: Implement state deserialization
    }

    /**
     * Get the current state of the application.
     * 
     * @returns {AppState} The current state.
     */
    getState() {
        return this.state;
    }

    /**
     * Check if the app is currently visible.
     * 
     * @returns {boolean} True if visible.
     */
    getIsVisible() {
        return this.isVisible;
    }

    /**
     * Dispose of the application and cleanup resources.
     * 
     * @virtual
     * @returns {void}
     */
    dispose() {
        console.log(`[BaseApp] ${this.name} disposing...`);
        
        this.hide();
        this.state = AppState.CLOSED;
        
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
        
        this.container = null;
        this.eventBus.emit('app:dispose', { appId: this.id });
    }
}

// TODO: Add app metadata (version, author, description)
// TODO: Add app permissions system
// TODO: Add inter-app communication protocol
// TODO: Add app settings/preferences storage
