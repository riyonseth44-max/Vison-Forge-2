/**
 * InteractionManager - High-level interaction coordinator.
 * @module core/interaction-manager
 */
import { EventBus } from './event-bus.js';

/**
 * Manages high-level interaction events from gestures and raycasting.
 * Converts low-level input into semantic interaction events.
 */
export default class InteractionManager {
    /**
     * Create an InteractionManager instance.
     * @param {EventBus} eventBus - The global event bus.
     */
    constructor(eventBus) {
        /** @private @type {string|null} */
        this.currentState = null;

        /** @private @type {Object|null} */
        this.currentGesture = null;

        /** @private @type {THREE.Object3D|null} */
        this.hoveredObject = null;

        /** @private @type {THREE.Object3D|null} */
        this.selectedObject = null;

        /** @private @type {EventBus} */
        this.eventBus = eventBus;

        this.bindEvents();
    }

    /**
     * Bind event listeners for gestures and raycast events.
     * @private
     */
    bindEvents() {
        // Gesture events
        this.eventBus.on('INPUT_LEFT_PINCH_START', () => this.handlePinchStart('left'));
        this.eventBus.on('INPUT_RIGHT_PINCH_START', () => this.handlePinchStart('right'));
        this.eventBus.on('INPUT_LEFT_PINCH_END', () => this.handlePinchEnd('left'));
        this.eventBus.on('INPUT_RIGHT_PINCH_END', () => this.handlePinchEnd('right'));

        this.eventBus.on('INPUT_LEFT_GRAB_START', () => this.handleGrabStart('left'));
        this.eventBus.on('INPUT_RIGHT_GRAB_START', () => this.handleGrabStart('right'));
        this.eventBus.on('INPUT_LEFT_GRAB_END', () => this.handleGrabEnd('left'));
        this.eventBus.on('INPUT_RIGHT_GRAB_END', () => this.handleGrabEnd('right'));

        // Raycast events
        this.eventBus.on('INPUT_HOVER_START', (data) => this.handleHoverStart(data));
        this.eventBus.on('INPUT_HOVER_END', (data) => this.handleHoverEnd(data));
        this.eventBus.on('INPUT_SELECT_START', (data) => this.handleSelectStart(data));
        this.eventBus.on('INPUT_SELECT_END', (data) => this.handleSelectEnd(data));

        // Update current gesture state
        this.eventBus.on('GESTURE_UPDATE', (data) => {
            this.currentGesture = data;
        });
    }

    /**
     * Handle pinch start gesture.
     * @param {string} hand - The hand performing the gesture.
     * @private
     */
    handlePinchStart(hand) {
        if (this.hoveredObject && !this.selectedObject) {
            this.selectedObject = this.hoveredObject;
            this.currentState = 'pinching';
            this.eventBus.emit('INTERACTION_OBJECT_SELECTED', {
                object: this.selectedObject,
                hand: hand,
                type: 'pinch'
            });
        }
    }

    /**
     * Handle pinch end gesture.
     * @param {string} hand - The hand that ended the gesture.
     * @private
     */
    handlePinchEnd(hand) {
        if (this.selectedObject && this.currentState === 'pinching') {
            const object = this.selectedObject;
            this.selectedObject = null;
            this.currentState = null;
            this.eventBus.emit('INTERACTION_OBJECT_RELEASED', {
                object: object,
                hand: hand,
                type: 'pinch'
            });
        }
    }

    /**
     * Handle grab start gesture.
     * @param {string} hand - The hand performing the gesture.
     * @private
     */
    handleGrabStart(hand) {
        if (this.hoveredObject && !this.selectedObject) {
            this.selectedObject = this.hoveredObject;
            this.currentState = 'grabbing';
            this.eventBus.emit('INTERACTION_OBJECT_SELECTED', {
                object: this.selectedObject,
                hand: hand,
                type: 'grab'
            });
        }
    }

    /**
     * Handle grab end gesture.
     * @param {string} hand - The hand that ended the gesture.
     * @private
     */
    handleGrabEnd(hand) {
        if (this.selectedObject && this.currentState === 'grabbing') {
            const object = this.selectedObject;
            this.selectedObject = null;
            this.currentState = null;
            this.eventBus.emit('INTERACTION_OBJECT_RELEASED', {
                object: object,
                hand: hand,
                type: 'grab'
            });
        }
    }

    /**
     * Handle hover start event.
     * @param {Object} data - Event data containing the object.
     * @private
     */
    handleHoverStart(data) {
        this.hoveredObject = data.object;
        this.eventBus.emit('INPUT_TARGET_CHANGED', {
            object: this.hoveredObject,
            action: 'hover_start'
        });
    }

    /**
     * Handle hover end event.
     * @param {Object} data - Event data containing the object.
     * @private
     */
    handleHoverEnd(data) {
        if (this.hoveredObject === data.object) {
            this.eventBus.emit('INPUT_TARGET_CHANGED', {
                object: this.hoveredObject,
                action: 'hover_end'
            });
            this.hoveredObject = null;
        }
    }

    /**
     * Handle select start event.
     * @param {Object} data - Event data containing the object.
     * @private
     */
    handleSelectStart(data) {
        if (!this.selectedObject) {
            this.selectedObject = data.object;
            this.currentState = 'selected';
            this.eventBus.emit('INTERACTION_OBJECT_SELECTED', {
                object: this.selectedObject,
                hand: 'mouse',
                type: 'click'
            });
        }
    }

    /**
     * Handle select end event.
     * @param {Object} data - Event data containing the object.
     * @private
     */
    handleSelectEnd(data) {
        if (this.selectedObject === data.object) {
            const object = this.selectedObject;
            this.selectedObject = null;
            this.currentState = null;
            this.eventBus.emit('INTERACTION_OBJECT_RELEASED', {
                object: object,
                hand: 'mouse',
                type: 'click'
            });
        }
    }

    /**
     * Get current interaction state for debug overlay.
     * @returns {Object} Debug data.
     */
    getDebugData() {
        return {
            state: this.currentState || 'idle',
            gesture: this.currentGesture ? JSON.stringify(this.currentGesture) : 'none',
            hoveredObject: this.hoveredObject ? this.hoveredObject.name || 'Object' : 'None',
            selectedObject: this.selectedObject ? this.selectedObject.name || 'Object' : 'None'
        };
    }

    /**
     * Cleanup resources and listeners.
     */
    dispose() {
        this.eventBus.off('INPUT_LEFT_PINCH_START');
        this.eventBus.off('INPUT_RIGHT_PINCH_START');
        this.eventBus.off('INPUT_LEFT_PINCH_END');
        this.eventBus.off('INPUT_RIGHT_PINCH_END');
        this.eventBus.off('INPUT_LEFT_GRAB_START');
        this.eventBus.off('INPUT_RIGHT_GRAB_START');
        this.eventBus.off('INPUT_LEFT_GRAB_END');
        this.eventBus.off('INPUT_RIGHT_GRAB_END');
        this.eventBus.off('INPUT_HOVER_START');
        this.eventBus.off('INPUT_HOVER_END');
        this.eventBus.off('INPUT_SELECT_START');
        this.eventBus.off('INPUT_SELECT_END');
        this.eventBus.off('GESTURE_UPDATE');

        this.hoveredObject = null;
        this.selectedObject = null;
        this.currentState = null;
    }
}
