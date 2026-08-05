/**
 * GestureRecognizer - Detects hand gestures from tracked joints.
 * @module inputs/gestures
 */
import { EventBus } from '../core/event-bus.js';

/**
 * Recognizes pinch and grab gestures from hand tracking data.
 * Uses configurable thresholds with hysteresis and temporal smoothing.
 */
export default class GestureRecognizer {
    /**
     * Create a GestureRecognizer instance.
     * @param {EventBus} eventBus - The global event bus.
     */
    constructor(eventBus) {
        /** @private @type {number} */
        this.pinchThreshold = 0.05;

        /** @private @type {number} */
        this.grabThreshold = 0.1;

        /** @private @type {number} */
        this.hysteresis = 0.02;

        /** @private @type {number} */
        this.smoothingFrames = 3;

        /** @private @type {Object} */
        this.leftHandState = {
            isPinching: false,
            isGrabbing: false,
            pinchDistance: 0,
            grabDistance: 0,
            smoothedPinch: [],
            smoothedGrab: []
        };

        /** @private @type {Object} */
        this.rightHandState = {
            isPinching: false,
            isGrabbing: false,
            pinchDistance: 0,
            grabDistance: 0,
            smoothedPinch: [],
            smoothedGrab: []
        };

        /** @private @type {EventBus} */
        this.eventBus = eventBus;

        this.bindEvents();
    }

    /**
     * Bind event listeners for hand tracking updates.
     * @private
     */
    bindEvents() {
        this.eventBus.on('INPUT_HAND_LEFT_UPDATED', (data) => {
            this.processHandData(data.joints, 'left');
        });

        this.eventBus.on('INPUT_HAND_RIGHT_UPDATED', (data) => {
            this.processHandData(data.joints, 'right');
        });
    }

    /**
     * Process hand joint data to detect gestures.
     * @param {Object} joints - Hand joint positions.
     * @param {string} hand - 'left' or 'right'.
     * @private
     */
    processHandData(joints, hand) {
        if (!joints.indexFingerTip || !joints.thumbTip) return;

        const state = hand === 'left' ? this.leftHandState : this.rightHandState;

        // Calculate distances
        const pinchDist = this.calculateDistance(
            joints.indexFingerTip.position,
            joints.thumbTip.position
        );

        const grabDist = this.calculateDistance(
            joints.middleFingerTip.position,
            joints.thumbTip.position
        );

        // Apply smoothing
        state.smoothedPinch.push(pinchDist);
        state.smoothedGrab.push(grabDist);

        if (state.smoothedPinch.length > this.smoothingFrames) {
            state.smoothedPinch.shift();
        }
        if (state.smoothedGrab.length > this.smoothingFrames) {
            state.smoothedGrab.shift();
        }

        const avgPinch = this.average(state.smoothedPinch);
        const avgGrab = this.average(state.smoothedGrab);

        state.pinchDistance = avgPinch;
        state.grabDistance = avgGrab;

        // Detect gestures with hysteresis
        const wasPinching = state.isPinching;
        const wasGrabbing = state.isGrabbing;

        state.isPinching = avgPinch < (this.pinchThreshold - (wasPinching ? this.hysteresis : 0));
        state.isGrabbing = avgGrab < (this.grabThreshold - (wasGrabbing ? this.hysteresis : 0));

        // Emit events
        this.emitGestureEvents(hand, state, wasPinching, wasGrabbing);

        // Publish gesture update
        this.eventBus.emit('GESTURE_UPDATE', {
            [hand]: {
                pinch: state.isPinching,
                grab: state.isGrabbing,
                pinchDistance: state.pinchDistance,
                grabDistance: state.grabDistance
            }
        });
    }

    /**
     * Emit gesture state change events.
     * @param {string} hand - 'left' or 'right'.
     * @param {Object} state - Current hand state.
     * @param {boolean} wasPinching - Previous pinch state.
     * @param {boolean} wasGrabbing - Previous grab state.
     * @private
     */
    emitGestureEvents(hand, state, wasPinching, wasGrabbing) {
        const prefix = hand.toUpperCase();

        // Pinch events
        if (!wasPinching && state.isPinching) {
            this.eventBus.emit(`INPUT_${prefix}_PINCH_START`);
        } else if (wasPinching && state.isPinching) {
            this.eventBus.emit(`INPUT_${prefix}_PINCH_HOLD`);
        } else if (wasPinching && !state.isPinching) {
            this.eventBus.emit(`INPUT_${prefix}_PINCH_END`);
        }

        // Grab events
        if (!wasGrabbing && state.isGrabbing) {
            this.eventBus.emit(`INPUT_${prefix}_GRAB_START`);
        } else if (wasGrabbing && state.isGrabbing) {
            this.eventBus.emit(`INPUT_${prefix}_GRAB_HOLD`);
        } else if (wasGrabbing && !state.isGrabbing) {
            this.eventBus.emit(`INPUT_${prefix}_GRAB_END`);
        }
    }

    /**
     * Calculate distance between two 3D points.
     * @param {THREE.Vector3} a - First point.
     * @param {THREE.Vector3} b - Second point.
     * @returns {number} Distance.
     * @private
     */
    calculateDistance(a, b) {
        return Math.sqrt(
            Math.pow(a.x - b.x, 2) +
            Math.pow(a.y - b.y, 2) +
            Math.pow(a.z - b.z, 2)
        );
    }

    /**
     * Calculate average of an array.
     * @param {number[]} arr - Array of numbers.
     * @returns {number} Average value.
     * @private
     */
    average(arr) {
        if (arr.length === 0) return 0;
        return arr.reduce((sum, val) => sum + val, 0) / arr.length;
    }

    /**
     * Get debug data for overlay.
     * @returns {Object} Debug information.
     */
    getDebugData() {
        return {
            leftPinch: this.leftHandState.isPinching ? 'TRUE' : 'FALSE',
            rightPinch: this.rightHandState.isPinching ? 'TRUE' : 'FALSE',
            leftGrab: this.leftHandState.isGrabbing ? 'TRUE' : 'FALSE',
            rightGrab: this.rightHandState.isGrabbing ? 'TRUE' : 'FALSE'
        };
    }

    /**
     * Set pinch detection threshold.
     * @param {number} threshold - New threshold value.
     */
    setPinchThreshold(threshold) {
        this.pinchThreshold = threshold;
    }

    /**
     * Set grab detection threshold.
     * @param {number} threshold - New threshold value.
     */
    setGrabThreshold(threshold) {
        this.grabThreshold = threshold;
    }

    /**
     * Cleanup resources and listeners.
     */
    dispose() {
        this.eventBus.off('INPUT_HAND_LEFT_UPDATED');
        this.eventBus.off('INPUT_HAND_RIGHT_UPDATED');
        this.leftHandState.smoothedPinch = [];
        this.leftHandState.smoothedGrab = [];
        this.rightHandState.smoothedPinch = [];
        this.rightHandState.smoothedGrab = [];
    }
}
