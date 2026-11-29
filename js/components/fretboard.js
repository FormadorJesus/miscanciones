/**
 * ============================================================================
 * MÁSTIL INTERACTIVO DE GUITARRA (TRASTES 0 A 12)
 * Muestra todas las notas en notación Clásica (Do–Si) y Anglosajona (C–B).
 * ============================================================================
 */

import { GUITAR_STRINGS } from '../data/notes.js';
import { getMidiFromStringFret, getNoteInfoFromMidi } from '../core/music-theory.js';
import { playMidiNote } from '../core/audio-engine.js';

const MARKER_FRETS = new Set([3, 5, 7, 9, 12]);

export function renderInteractiveFretboard(container, {
    maxFret = 12,
    highlightedNoteIndex = null,
    onlyNaturals = false,
    onNoteClick = null
} = {}) {
    if (!container) return;

    let headCells = '<th>Cuerda</th>';
    for (let f = 0; f <= maxFret; f++) {
        const isMarker = MARKER_FRETS.has(f);
        const label = f === 0 ? '0 (Aire)' : (f === 12 ? '12 ●●' : (isMarker ? `${f} ●` : `${f}`));
        headCells += `<th class="${isMarker ? 'fret-marker' : ''}">${label}</th>`;
    }

    let rowsHtml = '';
    GUITAR_STRINGS.forEach(str => {
        let cells = `
            <td class="string-label-cell">
                <div>${str.number}ª · <strong>${str.classic}</strong></div>
                <div class="mono" style="font-size:0.68rem; color:var(--accent-amber-bright);">${str.anglo}</div>
            </td>
        `;

        for (let f = 0; f <= maxFret; f++) {
            const midi = getMidiFromStringFret(str.number, f);
            const info = getNoteInfoFromMidi(midi);

            const isMatch = highlightedNoteIndex !== null && info.noteIndex === highlightedNoteIndex;
            const isDimmed = (highlightedNoteIndex !== null && !isMatch) || (onlyNaturals && info.isAccidental);

            const btnClasses = [
                'fret-note-btn',
                !info.isAccidental ? 'is-natural' : '',
                isMatch ? 'is-highlighted' : '',
                isDimmed ? 'is-dimmed' : ''
            ].filter(Boolean).join(' ');

            cells += `
                <td class="fret-cell">
                    <button
                        type="button"
                        class="${btnClasses}"
                        data-string="${str.number}"
                        data-fret="${f}"
                        data-midi="${midi}"
                        title="${str.number}ª cuerda · Traste ${f}: ${info.fullClassic} / ${info.fullAnglo} (${info.freq.toFixed(1)} Hz)">
                        <span class="fret-classic">${info.classic}</span>
                        <span class="fret-anglo">${info.anglo}</span>
                    </button>
                </td>
            `;
        }

        rowsHtml += `<tr data-string="${str.number}">${cells}</tr>`;
    });

    container.innerHTML = `
        <div class="fretboard-scroll">
            <table class="fretboard-table" aria-label="Mapa completo de notas en el mástil de guitarra">
                <thead><tr>${headCells}</tr></thead>
                <tbody>${rowsHtml}</tbody>
            </table>
        </div>
    `;

    container.querySelectorAll('.fret-note-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const stringNum = Number(btn.dataset.string);
            const fretNum = Number(btn.dataset.fret);
            const midi = Number(btn.dataset.midi);
            const info = getNoteInfoFromMidi(midi);

            playMidiNote(midi, { duration: 1.1, volume: 0.25 });
            onNoteClick?.({ stringNum, fretNum, midi, info });
        });
    });
}
