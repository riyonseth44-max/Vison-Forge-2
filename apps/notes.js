/**
 * Notes Application Module
 * 
 * A floating notes app for the VisionForge XR workspace.
 * Allows users to create, edit, and organize spatial notes.
 */

import { BaseApp, AppState } from './base-app.js';

/**
 * Notes Application class.
 */
export class NotesApp extends BaseApp {
    /**
     * @private
     * @type {Array<Object>}
     */
    #notes;

    /**
     * @private
     * @type {Object|null}
     */
    #activeNote;

    /**
     * Creates an instance of NotesApp.
     * 
     * @param {EventBus} eventBus - The event bus for communication.
     */
    constructor(eventBus) {
        super('notes', 'Notes', eventBus);
        this.#notes = [];
        this.#activeNote = null;
    }

    /**
     * Initialize the Notes application.
     * 
     * @override
     * @returns {Promise<void>}
     */
    async initialize() {
        await super.initialize();
        this.#loadNotes();
        this.state = AppState.ACTIVE;
        console.log('[NotesApp] Initialized');
    }

    /**
     * Create the Notes app container.
     * 
     * @override
     * @returns {HTMLElement} The root element.
     */
    createContainer() {
        const container = super.createContainer();
        container.innerHTML = `
            <div style="display: flex; flex-direction: column; height: 100%;">
                <textarea id="notes-textarea" style="flex: 1; width: 100%; background: transparent; border: none; color: #fff; padding: 10px; font-family: monospace; font-size: 14px; resize: none;" placeholder="Type your notes here..."></textarea>
            </div>
        `;
        
        const textarea = container.querySelector('#notes-textarea');
        if (textarea) {
            textarea.value = this.#getStoredNotes();
            textarea.addEventListener('input', () => this.#saveNotes(textarea.value));
        }
        
        return container;
    }

    /**
     * Load notes from localStorage.
     * @private
     */
    #loadNotes() {
        const saved = localStorage.getItem('visionforge_notes');
        if (saved) {
            try {
                this.#notes = JSON.parse(saved);
            } catch (e) {
                console.error('[NotesApp] Failed to parse saved notes');
            }
        }
    }

    /**
     * Get stored notes text.
     * @private
     * @returns {string}
     */
    #getStoredNotes() {
        const saved = localStorage.getItem('visionforge_notes');
        if (saved) {
            try {
                const notes = JSON.parse(saved);
                return notes[0]?.content || '';
            } catch (e) {
                return '';
            }
        }
        return '';
    }

    /**
     * Save notes to localStorage.
     * @private
     * @param {string} content
     */
    #saveNotes(content) {
        const note = {
            id: 'note_' + Date.now(),
            title: 'Note',
            content: content,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        localStorage.setItem('visionforge_notes', JSON.stringify([note]));
    }

    /**
     * Create a new note.
     * 
     * @param {string} [title] - Optional title for the note.
     * @returns {Object} The created note object.
     */
    createNote(title = 'Untitled Note') {
        // TODO: Implement note creation
        const note = {
            id: this.#generateId(),
            title,
            content: '',
            createdAt: Date.now(),
            updatedAt: Date.now(),
            position: { x: 0, y: 0, z: 0 },
            rotation: { x: 0, y: 0, z: 0 }
        };
        
        this.#notes.push(note);
        return note;
    }

    /**
     * Get a note by ID.
     * 
     * @param {string} noteId - The note ID.
     * @returns {Object|null} The note or null if not found.
     */
    getNote(noteId) {
        return this.#notes.find(note => note.id === noteId) || null;
    }

    /**
     * Update a note's content.
     * 
     * @param {string} noteId - The note ID.
     * @param {string} content - The new content.
     * @returns {boolean} True if the note was updated.
     */
    updateNote(noteId, content) {
        // TODO: Implement note update
        const note = this.getNote(noteId);
        if (note) {
            note.content = content;
            note.updatedAt = Date.now();
            return true;
        }
        return false;
    }

    /**
     * Delete a note.
     * 
     * @param {string} noteId - The note ID.
     * @returns {boolean} True if the note was deleted.
     */
    deleteNote(noteId) {
        // TODO: Implement note deletion
        const index = this.#notes.findIndex(note => note.id === noteId);
        if (index !== -1) {
            this.#notes.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * Set the position of a note in 3D space.
     * 
     * @param {string} noteId - The note ID.
     * @param {number} x - X position.
     * @param {number} y - Y position.
     * @param {number} z - Z position.
     * @returns {boolean} True if the position was set.
     */
    setNotePosition(noteId, x, y, z) {
        // TODO: Implement spatial positioning
        const note = this.getNote(noteId);
        if (note) {
            note.position = { x, y, z };
            return true;
        }
        return false;
    }

    /**
     * Get all notes.
     * 
     * @returns {Array<Object>} Array of all notes.
     */
    getAllNotes() {
        return [...this.#notes];
    }

    /**
     * Search notes by content.
     * 
     * @param {string} query - The search query.
     * @returns {Array<Object>} Array of matching notes.
     */
    searchNotes(query) {
        // TODO: Implement full-text search
        const lowerQuery = query.toLowerCase();
        return this.#notes.filter(note => 
            note.title.toLowerCase().includes(lowerQuery) ||
            note.content.toLowerCase().includes(lowerQuery)
        );
    }

    /**
     * Generate a unique ID for a note.
     * 
     * @private
     * @returns {string} Unique ID.
     */
    #generateId() {
        return `note_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Save application state.
     * 
     * @override
     * @returns {Object} The serialized state.
     */
    saveState() {
        return {
            notes: this.#notes,
            activeNoteId: this.#activeNote?.id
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
        if (state.notes) {
            this.#notes = state.notes;
        }
        // TODO: Restore active note
    }

    /**
     * Dispose of the Notes app.
     * 
     * @override
     * @returns {void}
     */
    dispose() {
        // TODO: Save notes before disposal
        super.dispose();
        this.#notes = [];
        this.#activeNote = null;
    }
}

// TODO: Add rich text editing support
// TODO: Add note categorization/tags
// TODO: Add note sharing/collaboration
// TODO: Add voice-to-text for notes
// TODO: Add sketching/drawing support
