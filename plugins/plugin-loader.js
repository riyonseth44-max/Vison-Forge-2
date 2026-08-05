/**
 * Plugin Loader Module
 * 
 * Manages plugin discovery, loading, and lifecycle.
 * Provides a registry for available plugins.
 */

import { EventBus } from '../core/event-bus.js';

/**
 * Plugin states.
 * @enum {string}
 */
export const PluginState = {
    UNLOADED: 'unloaded',
    LOADING: 'loading',
    LOADED: 'loaded',
    ACTIVE: 'active',
    ERROR: 'error',
    DISABLED: 'disabled'
};

/**
 * Plugin Loader class for managing plugins.
 */
export class PluginLoader {
    /**
     * @private
     * @type {EventBus}
     */
    #eventBus;

    /**
     * @private
     * @type {Map<string, Object>}
     */
    #pluginRegistry;

    /**
     * @private
     * @type {Map<string, any>}
     */
    #pluginInstances;

    /**
     * @private
     * @type {Object}
     */
    #config;

    /**
     * Creates an instance of PluginLoader.
     * 
     * @param {EventBus} eventBus - The event bus for communication.
     */
    constructor(eventBus) {
        this.#eventBus = eventBus;
        this.#pluginRegistry = new Map();
        this.#pluginInstances = new Map();
        this.#config = {
            autoLoad: false,
            pluginPath: './plugins/',
            allowedPlugins: []
        };
    }

    /**
     * Register a plugin class in the registry.
     * 
     * @param {string} id - Unique plugin identifier.
     * @param {Function} pluginClass - The plugin class constructor.
     * @returns {void}
     */
    register(id, pluginClass) {
        if (this.#pluginRegistry.has(id)) {
            console.warn(`[PluginLoader] Plugin "${id}" is already registered.`);
            return;
        }

        this.#pluginRegistry.set(id, {
            id,
            class: pluginClass,
            state: PluginState.UNLOADED,
            metadata: pluginClass.metadata || {}
        });

        console.log(`[PluginLoader] Registered plugin: ${id}`);
    }

    /**
     * Load a plugin by ID.
     * 
     * @param {string} id - The plugin ID.
     * @param {Object} [config] - Optional plugin configuration.
     * @returns {Promise<Object|null>} The plugin instance or null.
     */
    async load(id, config = {}) {
        const pluginInfo = this.#pluginRegistry.get(id);
        
        if (!pluginInfo) {
            console.error(`[PluginLoader] Plugin "${id}" not found in registry.`);
            return null;
        }

        if (pluginInfo.state === PluginState.LOADED || pluginInfo.state === PluginState.ACTIVE) {
            console.warn(`[PluginLoader] Plugin "${id}" is already loaded.`);
            return this.#pluginInstances.get(id);
        }

        try {
            pluginInfo.state = PluginState.LOADING;
            this.#eventBus.emit('plugin:loading', { id });

            // Create plugin instance
            const instance = new pluginInfo.class(this.#eventBus);
            
            // Initialize the plugin
            await instance.initialize(config);
            
            // Store instance
            this.#pluginInstances.set(id, instance);
            pluginInfo.state = PluginState.LOADED;

            this.#eventBus.emit('plugin:loaded', { id });
            console.log(`[PluginLoader] Loaded plugin: ${id}`);

            return instance;
        } catch (error) {
            pluginInfo.state = PluginState.ERROR;
            this.#eventBus.emit('plugin:error', { id, error });
            console.error(`[PluginLoader] Failed to load plugin "${id}":`, error);
            return null;
        }
    }

    /**
     * Activate a loaded plugin.
     * 
     * @param {string} id - The plugin ID.
     * @returns {boolean} True if activated successfully.
     */
    activate(id) {
        const pluginInfo = this.#pluginRegistry.get(id);
        const instance = this.#pluginInstances.get(id);

        if (!pluginInfo || !instance) {
            console.error(`[PluginLoader] Cannot activate plugin "${id}": not loaded.`);
            return false;
        }

        pluginInfo.state = PluginState.ACTIVE;
        this.#eventBus.emit('plugin:activated', { id });
        console.log(`[PluginLoader] Activated plugin: ${id}`);

        return true;
    }

    /**
     * Deactivate a plugin.
     * 
     * @param {string} id - The plugin ID.
     * @returns {boolean} True if deactivated successfully.
     */
    deactivate(id) {
        const pluginInfo = this.#pluginRegistry.get(id);

        if (!pluginInfo) {
            return false;
        }

        pluginInfo.state = PluginState.LOADED;
        this.#eventBus.emit('plugin:deactivated', { id });
        console.log(`[PluginLoader] Deactivated plugin: ${id}`);

        return true;
    }

    /**
     * Unload a plugin.
     * 
     * @param {string} id - The plugin ID.
     * @returns {boolean} True if unloaded successfully.
     */
    unload(id) {
        const pluginInfo = this.#pluginRegistry.get(id);
        const instance = this.#pluginInstances.get(id);

        if (!pluginInfo) {
            return false;
        }

        // Dispose of instance
        if (instance && typeof instance.dispose === 'function') {
            instance.dispose();
        }

        this.#pluginInstances.delete(id);
        pluginInfo.state = PluginState.UNLOADED;
        this.#eventBus.emit('plugin:unloaded', { id });
        console.log(`[PluginLoader] Unloaded plugin: ${id}`);

        return true;
    }

    /**
     * Get a plugin instance by ID.
     * 
     * @param {string} id - The plugin ID.
     * @returns {Object|null} The plugin instance or null.
     */
    getPlugin(id) {
        return this.#pluginInstances.get(id) || null;
    }

    /**
     * Get plugin info by ID.
     * 
     * @param {string} id - The plugin ID.
     * @returns {Object|null} The plugin info or null.
     */
    getPluginInfo(id) {
        return this.#pluginRegistry.get(id) || null;
    }

    /**
     * Get all registered plugins.
     * 
     * @returns {Array<Object>} Array of plugin info objects.
     */
    getAllPlugins() {
        return Array.from(this.#pluginRegistry.values());
    }

    /**
     * Get all active plugins.
     * 
     * @returns {Array<Object>} Array of active plugin info objects.
     */
    getActivePlugins() {
        return Array.from(this.#pluginRegistry.values()).filter(
            p => p.state === PluginState.ACTIVE
        );
    }

    /**
     * Check if a plugin is loaded.
     * 
     * @param {string} id - The plugin ID.
     * @returns {boolean} True if loaded.
     */
    isLoaded(id) {
        const pluginInfo = this.#pluginRegistry.get(id);
        return pluginInfo && 
            (pluginInfo.state === PluginState.LOADED || pluginInfo.state === PluginState.ACTIVE);
    }

    /**
     * Check if a plugin is active.
     * 
     * @param {string} id - The plugin ID.
     * @returns {boolean} True if active.
     */
    isActive(id) {
        const pluginInfo = this.#pluginRegistry.get(id);
        return pluginInfo && pluginInfo.state === PluginState.ACTIVE;
    }

    /**
     * Load all registered plugins.
     * 
     * @returns {Promise<Array<string>>} Array of successfully loaded plugin IDs.
     */
    async loadAll() {
        const loadedIds = [];
        
        for (const [id] of this.#pluginRegistry) {
            const result = await this.load(id);
            if (result) {
                loadedIds.push(id);
            }
        }

        return loadedIds;
    }

    /**
     * Unload all plugins.
     * 
     * @returns {void}
     */
    unloadAll() {
        for (const [id] of this.#pluginRegistry) {
            this.unload(id);
        }
    }

    /**
     * Dispose of the plugin loader.
     * 
     * @returns {void}
     */
    dispose() {
        this.unloadAll();
        this.#pluginRegistry.clear();
        this.#pluginInstances.clear();
    }
}

// TODO: Add dynamic plugin discovery from directory
// TODO: Add plugin dependency management
// TODO: Add plugin version compatibility checking
// TODO: Add hot-reload support for development
