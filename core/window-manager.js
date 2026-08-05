/**
 * @fileoverview Manages the lifecycle and spatial arrangement of windows.
 * Handles creation, destruction, focus, dragging, and resizing of windows.
 */

import { EventBus } from './event-bus.js';
import { Window, WindowState } from './window.js';
import * as THREE from 'three';

/**
 * WindowManager class responsible for managing all spatial windows.
 * @class
 */
export class WindowManager {
  /**
   * Creates a new WindowManager instance.
   * @param {THREE.Scene} scene - The main Three.js scene.
   * @param {EventBus} eventBus - The global event bus.
   */
  constructor(scene, eventBus) {
    /** @type {THREE.Scene} */
    this.scene = scene;

    /** @type {EventBus} */
    this.eventBus = eventBus;

    /** @type {Map<string, Window>} */
    this.windows = new Map();

    /** @type {Window|null} */
    this.focusedWindow = null;

    /** @type {Window|null} */
    this.draggingWindow = null;

    /** @type {Window|null} */
    this.resizingWindow = null;

    /** @type {THREE.Vector3} */
    this.dragOffset = new THREE.Vector3();

    /** @type {number} */
    this.windowCounter = 0;

    this._setupEventListeners();
  }

  /**
   * Sets up event listeners for interaction.
   * @private
   */
  _setupEventListeners() {
    this.eventBus.subscribe('INPUT_SELECT_START', (data) => this._handleSelectStart(data));
    this.eventBus.subscribe('INPUT_SELECT_END', () => this._handleSelectEnd());
    this.eventBus.subscribe('INTERACTION_OBJECT_SELECTED', (data) => this._handleObjectSelected(data));
  }

  /**
   * Creates a new window.
   * @param {string} title - Window title.
   * @param {THREE.Vector3} [position] - Initial position.
   * @returns {Window} The created window.
   */
  createWindow(title, position = new THREE.Vector3(0, 1.5, -3)) {
    const id = `window-${++this.windowCounter}`;
    const window = new Window(id, title, position);
    
    this.windows.set(id, window);
    this.scene.add(window.group);
    window.setState(WindowState.VISIBLE);
    
    this.eventBus.publish('WINDOW_CREATED', { window });
    return window;
  }

  /**
   * Destroys a window.
   * @param {string} windowId - ID of the window to destroy.
   */
  destroyWindow(windowId) {
    const window = this.windows.get(windowId);
    if (!window) return;

    if (this.focusedWindow === window) {
      this.focusedWindow = null;
    }
    if (this.draggingWindow === window) {
      this.draggingWindow = null;
    }

    window.dispose();
    this.scene.remove(window.group);
    this.windows.delete(windowId);

    this.eventBus.publish('WINDOW_DESTROYED', { windowId });
  }

  /**
   * Focuses a window.
   * @param {string} windowId - ID of the window to focus.
   */
  focusWindow(windowId) {
    const window = this.windows.get(windowId);
    if (!window || window.isLocked) return;

    if (this.focusedWindow) {
      this.focusedWindow.setState(WindowState.VISIBLE);
    }

    this.focusedWindow = window;
    window.setState(WindowState.FOCUSED);
    this.bringToFront(window);

    this.eventBus.publish('WINDOW_FOCUSED', { window });
  }

  /**
   * Blurs the currently focused window.
   */
  blurFocusedWindow() {
    if (!this.focusedWindow) return;
    
    this.focusedWindow.setState(WindowState.VISIBLE);
    const prev = this.focusedWindow;
    this.focusedWindow = null;
    
    this.eventBus.publish('WINDOW_BLURRED', { window: prev });
  }

  /**
   * Minimizes a window.
   * @param {string} windowId - ID of the window.
   */
  minimizeWindow(windowId) {
    const window = this.windows.get(windowId);
    if (!window) return;
    window.setState(WindowState.HIDDEN);
  }

  /**
   * Maximizes a window.
   * @param {string} windowId - ID of the window.
   */
  maximizeWindow(windowId) {
    const window = this.windows.get(windowId);
    if (!window) return;
    // Placeholder: would expand to fill view
    window.setState(WindowState.FOCUSED);
  }

  /**
   * Brings a window to the front.
   * @param {Window} window - The window to bring forward.
   */
  bringToFront(window) {
    window.group.position.z = Math.max(...Array.from(this.windows.values()).map(w => w.group.position.z)) + 0.1;
  }

  /**
   * Locks a window.
   * @param {string} windowId - ID of the window.
   */
  lockWindow(windowId) {
    const window = this.windows.get(windowId);
    if (!window) return;
    window.setLocked(true);
    this.eventBus.publish('WINDOW_LOCKED', { window });
  }

  /**
   * Unlocks a window.
   * @param {string} windowId - ID of the window.
   */
  unlockWindow(windowId) {
    const window = this.windows.get(windowId);
    if (!window) return;
    window.setLocked(false);
    this.eventBus.publish('WINDOW_UNLOCKED', { window });
  }

  /**
   * Handles selection start for dragging.
   * @param {Object} data - Event data.
   * @private
   */
  _handleSelectStart(data) {
    if (!data.object) return;
    const window = this._findWindowByObject(data.object);
    if (window && !window.isLocked) {
      this.draggingWindow = window;
      this.dragOffset.copy(data.point).sub(window.group.position);
      window.setState(WindowState.DRAGGING);
      this.eventBus.publish('WINDOW_DRAG_START', { window });
    }
  }

  /**
   * Handles selection end.
   * @private
   */
  _handleSelectEnd() {
    if (this.draggingWindow) {
      this.draggingWindow.setState(WindowState.FOCUSED);
      this.eventBus.publish('WINDOW_DRAG_END', { window: this.draggingWindow });
      this.draggingWindow = null;
    }
    if (this.resizingWindow) {
      this.resizingWindow.setState(WindowState.FOCUSED);
      this.eventBus.publish('WINDOW_RESIZE_END', { window: this.resizingWindow });
      this.resizingWindow = null;
    }
  }

  /**
   * Handles object selection for focusing.
   * @param {Object} data - Event data.
   * @private
   */
  _handleObjectSelected(data) {
    const window = this._findWindowByObject(data.object);
    if (window) {
      this.focusWindow(window.id);
    }
  }

  /**
   * Updates window positions during drag.
   * @param {THREE.Vector3} pointerPos - Current pointer position.
   */
  updateDrag(pointerPos) {
    if (this.draggingWindow) {
      const newPos = pointerPos.clone().sub(this.dragOffset);
      newPos.y = Math.max(0.5, newPos.y); // Keep above ground
      this.draggingWindow.group.position.copy(newPos);
    }
  }

  /**
   * Finds a window by its child object.
   * @param {THREE.Object3D} object - The object to check.
   * @returns {Window|null} The parent window or null.
   * @private
   */
  _findWindowByObject(object) {
    for (const window of this.windows.values()) {
      if (window.group === object || window.mesh === object) {
        return window;
      }
    }
    return null;
  }

  /**
   * Gets debug info.
   * @returns {Object} Debug information.
   */
  getDebugInfo() {
    return {
      openWindows: this.windows.size,
      focusedWindow: this.focusedWindow?.id || 'None',
      draggingWindow: this.draggingWindow?.id || 'None'
    };
  }

  /**
   * Cleans up resources.
   */
  dispose() {
    for (const window of this.windows.values()) {
      this.destroyWindow(window.id);
    }
    this.windows.clear();
    this.focusedWindow = null;
    this.draggingWindow = null;
    this.resizingWindow = null;
  }
}
