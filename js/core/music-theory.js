/**
 * ============================================================================
 * TEORÍA MUSICAL Y CONVERSIONES DE GUITARRA
 * ============================================================================
 */

import { CHROMATIC_NOTES, STRING_OPEN_MIDI, STRING_LABELS, FINGER_NAMES } from '../data/notes.js';

export function getMidiFromStringFret(stringNum, fretNum) {
    const baseMidi = STRING_OPEN_MIDI[stringNum] ?? 40;
    return baseMidi + fretNum;
}

export function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
}

export function freqToMidiFloat(freq) {
    return 69 + 12 * Math.log2(freq / 440);
}

/**
 * Devuelve la información completa de una nota MIDI en notación Clásica y Anglosajona.
 */
export function getNoteInfoFromMidi(midi) {
    const noteIndex = ((midi % 12) + 12) % 12;
    const octave = Math.floor(midi / 12) - 1;
    const base = CHROMATIC_NOTES[noteIndex];

    return {
        midi,
        noteIndex,
        octave,
        classic: base.classic,
        anglo: base.anglo,
        enharmonicClassic: base.enharmonicClassic,
        enharmonicAnglo: base.enharmonicAnglo,
        isAccidental: base.isAccidental,
        fullClassic: `${base.classic}${octave}`,
        fullAnglo: `${base.anglo}${octave}`,
        dualShort: `${base.classic} / ${base.anglo}`,
        dualFull: `${base.classic}${octave} (${base.anglo}${octave})`,
        freq: midiToFreq(midi)
    };
}

/**
 * Obtiene el desglose cuerda por cuerda de un acorde y las notas únicas que lo forman.
 */
export function getChordNotesBreakdown(chord) {
    const perString = [];
    const seenIndices = new Set();
    const uniqueNotes = [];

    // chord.frets está ordenado [6ª, 5ª, 4ª, 3ª, 2ª, 1ª]
    chord.frets.forEach((fret, idx) => {
        const stringNum = 6 - idx;
        const finger = chord.fingers[idx] ?? 0;

        if (fret < 0) {
            perString.push({
                stringNum,
                fret: -1,
                finger: 0,
                muted: true,
                open: false,
                isRoot: false,
                note: null
            });
            return;
        }

        const midi = getMidiFromStringFret(stringNum, fret);
        const note = getNoteInfoFromMidi(midi);
        const isRoot = Array.isArray(chord.rootStrings) && chord.rootStrings.includes(stringNum);

        perString.push({
            stringNum,
            fret,
            finger,
            muted: false,
            open: fret === 0,
            isRoot,
            note
        });

        if (!seenIndices.has(note.noteIndex)) {
            seenIndices.add(note.noteIndex);
            uniqueNotes.push(note);
        }
    });

    return { perString, uniqueNotes };
}

export function getStringLabel(stringNum) {
    return STRING_LABELS[stringNum] || `${stringNum}ª Cuerda`;
}

export function getFingerLabel(fingerNum) {
    return FINGER_NAMES[fingerNum] || `Dedo ${fingerNum}`;
}

export function getChordTypeBadgeClass(chord) {
    if (chord.isPowerChord || chord.shapeType === 'Power Chord') return 'badge-coral';
    if (chord.shapeType === 'Cejilla') return 'badge-sky';
    return 'badge-emerald';
}
