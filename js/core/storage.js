/**
 * ============================================================================
 * PERSISTENCIA LOCAL (localStorage) PARA CANCIONES PERSONALIZADAS Y PREFERENCIAS
 * ============================================================================
 */

import { DEFAULT_SONGS } from '../data/songs.js';

const CUSTOM_SONGS_KEY = 'guitarstudio_custom_songs_v1';
const TRAINER_CHORDS_KEY = 'guitarstudio_trainer_selected_chords_v1';

export function getCustomSongs() {
    try {
        const raw = localStorage.getItem(CUSTOM_SONGS_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function getAllSongs() {
    const custom = getCustomSongs();
    const map = new Map();
    DEFAULT_SONGS.forEach(s => map.set(s.id, s));
    custom.forEach(s => map.set(s.id, { ...s, isCustom: true }));
    return Array.from(map.values());
}

export function getSongById(id) {
    const all = getAllSongs();
    return all.find(s => s.id === id) || all[0] || null;
}

export function saveCustomSong(songObj) {
    const custom = getCustomSongs().filter(s => s.id !== songObj.id);
    custom.push({ ...songObj, isCustom: true });
    localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(custom));
    return songObj;
}

export function deleteCustomSong(songId) {
    const custom = getCustomSongs().filter(s => s.id !== songId);
    localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(custom));
}

export function saveTrainerSelection(chordIds) {
    try {
        localStorage.setItem(TRAINER_CHORDS_KEY, JSON.stringify(chordIds));
    } catch {
        // Ignorar errores de cuota
    }
}

export function loadTrainerSelection(fallback = ['Em', 'G', 'D', 'A']) {
    try {
        const raw = localStorage.getItem(TRAINER_CHORDS_KEY);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length >= 2 ? parsed : fallback;
    } catch {
        return fallback;
    }
}
