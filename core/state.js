/**
 * State Management Module
 * 
 * Centralized state management for the application.
 * Provides reactive state updates through the event bus.
 */

import { EventBus } from './event-bus.js';

/**
 * Application state keys.
 * @enum {string}
 */
export const StateKeys = {
    APPS: 'apps',
    PLUGINS: 'plugins',
    INPUT: 'input',
    SETTINGS: 'settings',
    SESSION: 'session'
};

/**
 * State Manager class for managing application state.
 */
export class StateManager {
    /**
     * @private
     * @type {Map<string, any>}
     */
    #state;

    /**
     * @private
     * @type {EventBus}
     */
    #eventBus;

    /**
     * Creates an instance of StateManager.
     * 
     * @param {EventBus} eventBus - The event bus for state change notifications.
     */
    constructor(eventBus) {
        this.#state = new Map();
        this.#eventBus = eventBus;
    }

    /**
     * Initialize the state with default values.
     * 
     * @returns {void}
     */
    initialize() {
        // TODO: Define default state structure
        // TODO: Load persisted state from storage if available
        console.log('[StateManager] Initialized');
    }

    /**
     * Get a value from the state.
     * 
     * @param {string} key - The state key.
     * @returns {*} The state value.
     */
    get(key) {
        return this.#state.get(key);
    }

    /**
     * Set a value in the state and emit a change event.
     * 
     * @param {string} key - The state key.
     * @param {*} value - The value to set.
     * @returns {void}
     */
    set(key, value) {
        const oldValue = this.#state.get(key);
        this.#state.set(key, value);
        this.#eventBus.emit(`state:change:${key}`, { key, oldValue, newValue: value });
    }

    /**
     * Check if a key exists in the state.
     * 
     * @param {string} key - The state key.
     * @returns {boolean} True if the key exists.
     */
    has(key) {
        return this.#state.has(key);
    }

    /**
     * Delete a key from the state.
     * 
     * @param {string} key - The state key.
     * @returns {boolean} True if the key was deleted.
     */
    delete(key) {
        const hadKey = this.#state.has(key);
        if (hadKey) {
            const oldValue = this.#state.get(key);
            this.#state.delete(key);
            this.#eventBus.emit(`state:change:${key}`, { key, oldValue, newValue: undefined });
        }
        return hadKey;
    }

    /**
     * Subscribe to state changes for a specific key.
     * 
     * @param {string} key - The state key to watch.
     * @param {Function} callback - The callback to invoke on change.
     * @returns {Function} Unsubscribe function.
     */
    subscribe(key, callback) {
        return this.#eventBus.on(`state:change:${key}`, callback);
    }

    /**
     * Get all state keys.
     * 
     * @returns {IterableIterator<string>} Iterator of state keys.
     */
    keys() {
        return this.#state.keys();
    }

    /**
     * Get the entire state object.
     * 
     * @returns {Object} A plain object representation of the state.
     */
    getAll() {
        const stateObj = {};
        for (const [key, value] of this.#state.entries()) {
            stateObj[key] = value;
        }
        return stateObj;
    }

    /**
     * Clear all state.
     * 
     * @returns {void}
     */
    clear() {
        this.#state.clear();
        // TODO: Emit state reset event
    }
}

// TODO: Add state persistence layer
// TODO: Add state validation/schema
// TODO: Add state history/undo support
