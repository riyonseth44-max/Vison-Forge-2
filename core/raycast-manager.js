/**
 * RaycastManager - Handles raycasting for desktop and VR input sources.
 * @module core/raycast-manager
 */
import * as THREE from 'three';
import { EventBus } from './event-bus.js';
import { StateManager } from './state.js';

/**
 * Manages raycasting operations for interaction detection.
 * Supports mouse, hand rays, and controller rays.
 */
export default class RaycastManager {
    /**
     * Create a RaycastManager instance.
     * @param {THREE.Scene} scene - The scene to raycast against.
     * @param {THREE.Camera} camera - The camera for raycasting.
     * @param {EventBus} eventBus - The global event bus.
     */
    constructor(scene, camera, eventBus) {
        /** @private @type {THREE.Scene} */
        this.scene = scene;

        /** @private @type {THREE.Camera} */
        this.camera = camera;

        /** @private @type {THREE.Raycaster} */
        this.raycaster = new THREE.Raycaster();

        /** @private @type {THREE.Vector2} */
        this.mouse = new THREE.Vector2();

        /** @private @type {THREE.Object3D|null} */
        this.hoveredObject = null;

        /** @private @type {THREE.Object3D|null} */
        this.selectedObject = null;

        /** @private @type {number} */
        this.rayLength = 10;

        /** @private @type {number} */
        this.interactionLayer = 0;

        /** @private @type {THREE.Line|null} */
        this.rayLine = null;

        /** @private @type {THREE.Mesh|null} */
        this.hitSphere = null;

        /** @private @type {boolean} */
        this.isVR = false;

        /** @private @type {XRInputSource|null} */
        this.activeHand = null;

        /** @private @type {EventBus} */
        this.eventBus = eventBus;

        this.initDebugVisuals();
        this.bindEvents();
    }

    /**
     * Initialize debug visualization elements.
     * @private
     */
    initDebugVisuals() {
        const lineMat = new THREE.LineBasicMaterial({ color: 0x00ff00 });
        const geometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, 0, -this.rayLength)
        ]);
        this.rayLine = new THREE.Line(geometry, lineMat);
        this.rayLine.visible = false;
        this.scene.add(this.rayLine);

        const sphereGeo = new THREE.SphereGeometry(0.05, 8, 8);
        const sphereMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        this.hitSphere = new THREE.Mesh(sphereGeo, sphereMat);
        this.hitSphere.visible = false;
        this.scene.add(this.hitSphere);
    }

    /**
     * Bind event listeners for state changes.
     * @private
     */
    bindEvents() {
        this.eventBus.on('XR_SESSION_STARTED', () => {
            this.isVR = true;
        });

        this.eventBus.on('XR_SESSION_ENDED', () => {
            this.isVR = false;
            this.activeHand = null;
        });

        this.eventBus.on('INPUT_HAND_LEFT_UPDATED', (data) => {
            if (data.joints && data.joints.indexFingerTip) {
                this.activeHand = data.joints;
                this.updateHandRay(data.joints);
            }
        });

        this.eventBus.on('INPUT_HAND_RIGHT_UPDATED', (data) => {
            if (data.joints && data.joints.indexFingerTip) {
                this.activeHand = data.joints;
                this.updateHandRay(data.joints);
            }
        });

        window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        window.addEventListener('mousedown', () => this.handleMouseDown());
        window.addEventListener('mouseup', () => this.handleMouseUp());
    }

    /**
     * Handle mouse move events for desktop raycasting.
     * @param {MouseEvent} event - The mouse event.
     * @private
     */
    handleMouseMove(event) {
        if (this.isVR) return;

        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        this.performRaycast();
    }

    /**
     * Handle mouse down events.
     * @private
     */
    handleMouseDown() {
        if (this.isVR || !this.hoveredObject) return;
        this.eventBus.emit('INPUT_SELECT_START', { object: this.hoveredObject });
    }

    /**
     * Handle mouse up events.
     * @private
     */
    handleMouseUp() {
        if (this.isVR || !this.selectedObject) return;
        this.eventBus.emit('INPUT_SELECT_END', { object: this.selectedObject });
    }

    /**
     * Update ray based on hand joint positions.
     * @param {Object} joints - Hand joint positions.
     * @private
     */
    updateHandRay(joints) {
        const wrist = joints.wrist;
        const indexTip = joints.indexFingerTip;

        if (!wrist || !indexTip) return;

        const origin = new THREE.Vector3().copy(wrist.position);
        const direction = new THREE.Vector3().subVectors(indexTip.position, wrist).normalize();

        this.raycaster.set(origin, direction);
        this.updateRayVisuals(origin, direction);
        this.performRaycast();
    }

    /**
     * Perform raycast and detect intersections.
     * @private
     */
    performRaycast() {
        this.raycaster.layers.set(this.interactionLayer);
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);

        let hitObject = null;
        let hitPoint = null;

        for (const intersect of intersects) {
            if (intersect.object.userData.interactable !== false) {
                hitObject = intersect.object;
                hitPoint = intersect.point;
                break;
            }
        }

        this.updateHoverState(hitObject, hitPoint);
    }

    /**
     * Update hover state and emit events.
     * @param {THREE.Object3D|null} object - The hovered object.
     * @param {THREE.Vector3|null} point - The hit point.
     * @private
     */
    updateHoverState(object, point) {
        if (object !== this.hoveredObject) {
            if (this.hoveredObject) {
                this.eventBus.emit('INPUT_HOVER_END', { object: this.hoveredObject });
            }
            if (object) {
                this.eventBus.emit('INPUT_HOVER_START', { object });
            }
            this.hoveredObject = object;
        }

        if (point && this.hitSphere) {
            this.hitSphere.position.copy(point);
            this.hitSphere.visible = true;
        } else if (this.hitSphere) {
            this.hitSphere.visible = false;
        }

        this.eventBus.emit('RAYCAST_UPDATE', {
            hoveredObject: this.hoveredObject,
            selectedObject: this.selectedObject,
            hitPoint: point
        });
    }

    /**
     * Update visual debugging elements.
     * @param {THREE.Vector3} origin - Ray origin.
     * @param {THREE.Vector3} direction - Ray direction.
     * @private
     */
    updateRayVisuals(origin, direction) {
        if (!this.rayLine) return;

        const end = new THREE.Vector3().copy(origin).add(
            direction.clone().multiplyScalar(this.rayLength)
        );

        const positions = this.rayLine.geometry.attributes.position.array;
        positions[0] = origin.x;
        positions[1] = origin.y;
        positions[2] = origin.z;
        positions[3] = end.x;
        positions[4] = end.y;
        positions[5] = end.z;
        this.rayLine.geometry.attributes.position.needsUpdate = true;
        this.rayLine.visible = true;
    }

    /**
     * Set the selected object.
     * @param {THREE.Object3D} object - The object to select.
     */
    setSelectedObject(object) {
        this.selectedObject = object;
        this.eventBus.emit('INTERACTION_OBJECT_SELECTED', { object });
    }

    /**
     * Clear selection.
     */
    clearSelection() {
        if (this.selectedObject) {
            this.eventBus.emit('INTERACTION_OBJECT_RELEASED', { object: this.selectedObject });
            this.selectedObject = null;
        }
    }

    /**
     * Get current raycast data for debug overlay.
     * @returns {Object} Debug data.
     */
    getDebugData() {
        return {
            hoveredObject: this.hoveredObject ? this.hoveredObject.name || 'Object' : 'None',
            selectedObject: this.selectedObject ? this.selectedObject.name || 'Object' : 'None',
            rayDistance: this.rayLength,
            isVR: this.isVR
        };
    }

    /**
     * Cleanup resources and listeners.
     */
    dispose() {
        window.removeEventListener('mousemove', this.handleMouseMove);
        window.removeEventListener('mousedown', this.handleMouseDown);
        window.removeEventListener('mouseup', this.handleMouseUp);

        if (this.rayLine) {
            this.scene.remove(this.rayLine);
            this.rayLine.geometry.dispose();
            this.rayLine.material.dispose();
        }

        if (this.hitSphere) {
            this.scene.remove(this.hitSphere);
            this.hitSphere.geometry.dispose();
            this.hitSphere.material.dispose();
        }

        this.hoveredObject = null;
        this.selectedObject = null;
    }
}
