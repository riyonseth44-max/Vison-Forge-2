/**
 * @fileoverview Represents a single spatial window in the 3D scene.
 * Handles rendering, state management, and basic geometry for windows.
 */

import * as THREE from 'three';

/**
 * Window states enumeration.
 * @enum {string}
 */
export const WindowState = {
  HIDDEN: 'hidden',
  VISIBLE: 'visible',
  FOCUSED: 'focused',
  DRAGGING: 'dragging',
  RESIZING: 'resizing',
  LOCKED: 'locked'
};

/**
 * Window class representing a spatial window in the 3D environment.
 * @class
 */
export class Window {
  /**
   * Creates a new Window instance.
   * @param {string} id - Unique identifier for the window.
   * @param {string} title - Title displayed on the window.
   * @param {THREE.Vector3} position - Initial 3D position.
   * @param {number} width - Initial width.
   * @param {number} height - Initial height.
   */
  constructor(id, title, position, width = 2, height = 1.5) {
    /** @type {string} */
    this.id = id;

    /** @type {string} */
    this.title = title;

    /** @type {WindowState} */
    this.state = WindowState.HIDDEN;

    /** @type {boolean} */
    this.isLocked = false;

    /** @type {THREE.Group} */
    this.group = new THREE.Group();
    this.group.position.copy(position);

    /** @type {THREE.Mesh|null} */
    this.mesh = null;

    /** @type {THREE.Line|null} */
    this.borderMesh = null;

    /** @type {Object<string, any>|null} */
    this.userData = null;

    this._createGeometry(width, height);
  }

  /**
   * Creates the 3D geometry for the window.
   * @param {number} width - Window width.
   * @param {number} height - Window height.
   * @private
   */
  _createGeometry(width, height) {
    const geometry = new THREE.PlaneGeometry(width, height);
    const material = new THREE.MeshBasicMaterial({ 
      color: 0x333333, 
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = `Window-${this.id}-Surface`;
    this.group.add(this.mesh);

    // Create border
    const borderGeo = new THREE.EdgesGeometry(geometry);
    const borderMat = new THREE.LineBasicMaterial({ color: 0x00ff00 });
    this.borderMesh = new THREE.LineSegments(borderGeo, borderMat);
    this.borderMesh.position.z = 0.01;
    this.group.add(this.borderMesh);

    // Add simple text placeholder (using canvas texture would be better, but keeping simple)
    this._updateVisuals();
  }

  /**
   * Updates the visual representation of the window.
   * @private
   */
  _updateVisuals() {
    if (!this.mesh) return;
    // Visual update logic would go here for dynamic content
    this.mesh.material.color.setHex(
      this.state === WindowState.FOCUSED ? 0x4444aa : 0x333333
    );
  }

  /**
   * Sets the window state.
   * @param {WindowState} newState - The new state.
   */
  setState(newState) {
    if (this.state === newState) return;
    this.state = newState;
    this._updateVisuals();
  }

  /**
   * Sets the locked state.
   * @param {boolean} locked - Whether the window is locked.
   */
  setLocked(locked) {
    this.isLocked = locked;
    this.borderMesh?.material.color.setHex(locked ? 0xff0000 : 0x00ff00);
  }

  /**
   * Updates the window title.
   * @param {string} newTitle - The new title.
   */
  setTitle(newTitle) {
    this.title = newTitle;
    // In a full implementation, this would update a texture
  }

  /**
   * Gets the bounding box for interaction.
   * @returns {THREE.Box3} The bounding box.
   */
  getBoundingBox() {
    const box = new THREE.Box3();
    if (this.mesh) {
      box.setFromObject(this.mesh);
    }
    return box;
  }

  /**
   * Cleans up resources.
   */
  dispose() {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
      this.group.remove(this.mesh);
      this.mesh = null;
    }
    if (this.borderMesh) {
      this.borderMesh.geometry.dispose();
      this.borderMesh.material.dispose();
      this.group.remove(this.borderMesh);
      this.borderMesh = null;
    }
  }
}
