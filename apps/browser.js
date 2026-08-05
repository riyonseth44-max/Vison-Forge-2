/**
 * Browser Application Module
 * 
 * A spatial browser app for the VisionForge XR workspace.
 * Allows users to view web content in floating windows.
 */

import { BaseApp, AppState } from './base-app.js';

/**
 * Browser Application class.
 */
export class BrowserApp extends BaseApp {
    /**
     * @private
     * @type {Array<Object>}
     */
    #tabs;

    /**
     * @private
     * @type {string|null}
     */
    #activeTabId;

    /**
     * @private
     * @type {Object}
     */
    #browserConfig;

    /**
     * Creates an instance of BrowserApp.
     * 
     * @param {EventBus} eventBus - The event bus for communication.
     */
    constructor(eventBus) {
        super('browser', 'Browser', eventBus);
        this.#tabs = [];
        this.#activeTabId = null;
        this.#browserConfig = {
            defaultUrl: 'about:blank',
            maxTabs: 10,
            homePage: 'about:blank'
        };
    }

    /**
     * Initialize the Browser application.
     * 
     * @override
     * @returns {Promise<void>}
     */
    async initialize() {
        await super.initialize();
        this.state = AppState.ACTIVE;
        console.log('[BrowserApp] Initialized');
    }

    /**
     * Create the Browser app container.
     * 
     * @override
     * @returns {HTMLElement} The root element.
     */
    createContainer() {
        const container = super.createContainer();
        container.innerHTML = `
            <div style="display: flex; flex-direction: column; height: 100%;">
                <div style="display: flex; gap: 5px; padding: 8px; background: rgba(0,0,0,0.3);">
                    <button id="btn-back" style="padding: 4px 8px; background: #333; color: #fff; border: none; border-radius: 3px; cursor: pointer;">←</button>
                    <button id="btn-refresh" style="padding: 4px 8px; background: #333; color: #fff; border: none; border-radius: 3px; cursor: pointer;">↻</button>
                    <input type="text" id="address-bar" value="about:blank" style="flex: 1; padding: 4px 8px; background: #222; color: #fff; border: 1px solid #444; border-radius: 3px;" />
                    <button id="btn-go" style="padding: 4px 12px; background: #00ff88; color: #000; border: none; border-radius: 3px; cursor: pointer; font-weight: bold;">Go</button>
                </div>
                <div style="flex: 1; position: relative; background: #fff;">
                    <iframe id="browser-frame" src="" style="width: 100%; height: 100%; border: none;"></iframe>
                    <div id="security-message" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; color: #666; font-size: 14px; display: none; padding: 20px;">
                        <p style="font-size: 16px; font-weight: bold; margin-bottom: 10px;">Website embedding blocked by browser security.</p>
                        <p>A proxy server will be added in a future version.</p>
                    </div>
                </div>
            </div>
        `;
        
        const addressBar = container.querySelector('#address-bar');
        const goBtn = container.querySelector('#btn-go');
        const backBtn = container.querySelector('#btn-back');
        const refreshBtn = container.querySelector('#btn-refresh');
        const iframe = container.querySelector('#browser-frame');
        const securityMsg = container.querySelector('#security-message');
        
        const navigateTo = (url) => {
            if (!url.startsWith('http://') && !url.startsWith('https://') && url !== 'about:blank') {
                url = 'https://' + url;
            }
            addressBar.value = url;
            
            // Most websites block iframe embedding via X-Frame-Options
            // Show security message for non-blank URLs
            if (url !== 'about:blank') {
                iframe.src = '';
                securityMsg.style.display = 'block';
            } else {
                securityMsg.style.display = 'none';
            }
        };
        
        goBtn.addEventListener('click', () => navigateTo(addressBar.value));
        addressBar.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') navigateTo(addressBar.value);
        });
        
        backBtn.addEventListener('click', () => {
            addressBar.value = 'about:blank';
            securityMsg.style.display = 'none';
        });
        
        refreshBtn.addEventListener('click', () => {
            if (addressBar.value !== 'about:blank') {
                securityMsg.style.display = 'block';
            }
        });
        
        return container;
    }

    /**
     * Open a new tab with a URL.
     * 
     * @param {string} [url] - The URL to open.
     * @returns {Object} The created tab object.
     */
    openTab(url = this.#browserConfig.defaultUrl) {
        // TODO: Implement tab creation
        if (this.#tabs.length >= this.#browserConfig.maxTabs) {
            console.warn('[BrowserApp] Maximum tabs reached');
            return null;
        }

        const tab = {
            id: this.#generateId(),
            url: url,
            title: 'New Tab',
            isLoading: false,
            canGoBack: false,
            canGoForward: false,
            history: [],
            historyIndex: -1
        };

        this.#tabs.push(tab);
        this.#activeTabId = tab.id;
        return tab;
    }

    /**
     * Close a tab.
     * 
     * @param {string} tabId - The tab ID.
     * @returns {boolean} True if the tab was closed.
     */
    closeTab(tabId) {
        // TODO: Implement tab closing
        const index = this.#tabs.findIndex(tab => tab.id === tabId);
        if (index !== -1) {
            this.#tabs.splice(index, 1);
            
            // If closing active tab, switch to another
            if (this.#activeTabId === tabId) {
                const newActive = this.#tabs[index - 1] || this.#tabs[index];
                this.#activeTabId = newActive ? newActive.id : null;
            }
            
            return true;
        }
        return false;
    }

    /**
     * Navigate to a URL in the active tab.
     * 
     * @param {string} url - The URL to navigate to.
     * @returns {boolean} True if navigation started.
     */
    navigate(url) {
        // TODO: Implement navigation
        const tab = this.getActiveTab();
        if (tab) {
            tab.url = url;
            tab.isLoading = true;
            // TODO: Update iframe src
            return true;
        }
        return false;
    }

    /**
     * Go back in history.
     * 
     * @returns {boolean} True if navigation occurred.
     */
    goBack() {
        // TODO: Implement back navigation
        return false;
    }

    /**
     * Go forward in history.
     * 
     * @returns {boolean} True if navigation occurred.
     */
    goForward() {
        // TODO: Implement forward navigation
        return false;
    }

    /**
     * Reload the current page.
     * 
     * @returns {boolean} True if reload started.
     */
    reload() {
        // TODO: Implement reload
        return false;
    }

    /**
     * Get the active tab.
     * 
     * @returns {Object|null} The active tab or null.
     */
    getActiveTab() {
        return this.#tabs.find(tab => tab.id === this.#activeTabId) || null;
    }

    /**
     * Get all tabs.
     * 
     * @returns {Array<Object>} Array of all tabs.
     */
    getAllTabs() {
        return [...this.#tabs];
    }

    /**
     * Add a bookmark.
     * 
     * @param {string} url - The URL to bookmark.
     * @param {string} title - The bookmark title.
     * @returns {Object} The created bookmark.
     */
    addBookmark(url, title) {
        // TODO: Implement bookmark system
        return { url, title, createdAt: Date.now() };
    }

    /**
     * Get all bookmarks.
     * 
     * @returns {Array<Object>} Array of bookmarks.
     */
    getBookmarks() {
        // TODO: Return stored bookmarks
        return [];
    }

    /**
     * Set the active tab.
     * 
     * @param {string} tabId - The tab ID to activate.
     * @returns {boolean} True if tab was activated.
     */
    setActiveTab(tabId) {
        const tab = this.#tabs.find(t => t.id === tabId);
        if (tab) {
            this.#activeTabId = tabId;
            this.eventBus.emit('browser:tabchange', { tabId });
            return true;
        }
        return false;
    }

    /**
     * Generate a unique ID for a tab.
     * 
     * @private
     * @returns {string} Unique ID.
     */
    #generateId() {
        return `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Save application state.
     * 
     * @override
     * @returns {Object} The serialized state.
     */
    saveState() {
        return {
            tabs: this.#tabs,
            activeTabId: this.#activeTabId
        };
    }

    /**
     * Restore application state.
     * 
     * @override
     * @param {Object} state - The state to restore.
     * @returns {void}
     */
    restoreState(state) {
        if (state.tabs) {
            this.#tabs = state.tabs;
            this.#activeTabId = state.activeTabId;
        }
    }

    /**
     * Dispose of the Browser app.
     * 
     * @override
     * @returns {void}
     */
    dispose() {
        // TODO: Close all tabs and cleanup iframes
        super.dispose();
        this.#tabs = [];
        this.#activeTabId = null;
    }
}

// TODO: Add download manager
// TODO: Add browsing history
// TODO: Add reader mode
// TODO: Add screenshot capture
// TODO: Add content filtering options
