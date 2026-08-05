/**
 * Event Bus Module
 * 
 * Centralized event system for decoupled communication between modules.
 * Implements a publish-subscribe pattern for loose coupling.
 */

/**
 * Event Bus class for managing application-wide events.
 */
export class EventBus {
    /**
     * @private
     * @type {Map<string, Set<Function>>}
     */
    #events;

    /**
     * Creates an instance of EventBus.
     */
    constructor() {
        this.#events = new Map();
    }

    /**
     * Subscribe to an event.
     * 
     * @param {string} event - The name of the event to subscribe to.
     * @param {Function} callback - The callback function to invoke when the event is published.
     * @returns {Function} Unsubscribe function.
     */
    on(event, callback) {
        if (!this.#events.has(event)) {
            this.#events.set(event, new Set());
        }
        this.#events.get(event).add(callback);

        // Return unsubscribe function
        return () => this.off(event, callback);
    }

    /**
     * Unsubscribe from an event.
     * 
     * @param {string} event - The name of the event to unsubscribe from.
     * @param {Function} callback - The callback function to remove.
     */
    off(event, callback) {
        if (this.#events.has(event)) {
            this.#events.get(event).delete(callback);
        }
    }

    /**
     * Publish an event to all subscribers.
     * 
     * @param {string} event - The name of the event to publish.
     * @param {*} [data] - Optional data to pass to subscribers.
     */
    emit(event, data) {
        if (this.#events.has(event)) {
            this.#events.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`[EventBus] Error in event handler for "${event}":`, error);
                }
            });
        }
    }

    /**
     * Subscribe to an event once.
     * 
     * @param {string} event - The name of the event to subscribe to.
     * @param {Function} callback - The callback function to invoke once.
     */
    once(event, callback) {
        const unsubscribe = this.on(event, (data) => {
            unsubscribe();
            callback(data);
        });
    }

    /**
     * Clear all subscribers for an event or all events.
     * 
     * @param {string} [event] - Optional event name to clear. If not provided, clears all events.
     */
    clear(event) {
        if (event) {
            this.#events.delete(event);
        } else {
            this.#events.clear();
        }
    }

    /**
     * Get the number of subscribers for an event.
     * 
     * @param {string} event - The name of the event.
     * @returns {number} The number of subscribers.
     */
    listenerCount(event) {
        if (!this.#events.has(event)) {
            return 0;
        }
        return this.#events.get(event).size;
    }
}

// TODO: Add support for event priorities
// TODO: Add support for async event handlers
// TODO: Add event logging/debugging mode
