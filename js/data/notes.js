/**
 * ============================================================================
 * NOTAS MUSICALES Y CUERDAS DE GUITARRA (AFINACIÓN ESTÁNDAR E A D G B E)
 * Todas las notas incluyen notación Clásica (Latina) y Anglosajona (Americana).
 * ============================================================================
 */

export const CHROMATIC_NOTES = [
    { index: 0,  anglo: 'C',  classic: 'Do',  enharmonicAnglo: null,  enharmonicClassic: null,   isAccidental: false },
    { index: 1,  anglo: 'C#', classic: 'Do#', enharmonicAnglo: 'Db',  enharmonicClassic: 'Reb',  isAccidental: true  },
    { index: 2,  anglo: 'D',  classic: 'Re',  enharmonicAnglo: null,  enharmonicClassic: null,   isAccidental: false },
    { index: 3,  anglo: 'D#', classic: 'Re#', enharmonicAnglo: 'Eb',  enharmonicClassic: 'Mib',  isAccidental: true  },
    { index: 4,  anglo: 'E',  classic: 'Mi',  enharmonicAnglo: null,  enharmonicClassic: null,   isAccidental: false },
    { index: 5,  anglo: 'F',  classic: 'Fa',  enharmonicAnglo: null,  enharmonicClassic: null,   isAccidental: false },
    { index: 6,  anglo: 'F#', classic: 'Fa#', enharmonicAnglo: 'Gb',  enharmonicClassic: 'Solb', isAccidental: true  },
    { index: 7,  anglo: 'G',  classic: 'Sol', enharmonicAnglo: null,  enharmonicClassic: null,   isAccidental: false },
    { index: 8,  anglo: 'G#', classic: 'Sol#',enharmonicAnglo: 'Ab',  enharmonicClassic: 'Lab',  isAccidental: true  },
    { index: 9,  anglo: 'A',  classic: 'La',  enharmonicAnglo: null,  enharmonicClassic: null,   isAccidental: false },
    { index: 10, anglo: 'A#', classic: 'La#', enharmonicAnglo: 'Bb',  enharmonicClassic: 'Sib',  isAccidental: true  },
    { index: 11, anglo: 'B',  classic: 'Si',  enharmonicAnglo: null,  enharmonicClassic: null,   isAccidental: false }
];

export const NOTE_NAMES_ANGLO = CHROMATIC_NOTES.map(n => n.anglo);
export const NOTE_NAMES_CLASSIC = CHROMATIC_NOTES.map(n => n.classic);

/**
 * Cuerda 1 (más aguda) = E4 (MIDI 64) ... Cuerda 6 (más grave) = E2 (MIDI 40)
 */
export const GUITAR_STRINGS = [
    { number: 1, openMidi: 64, anglo: 'E4', classic: 'Mi4', shortAnglo: 'e', label: '1ª Cuerda · Mi agudo (E4)' },
    { number: 2, openMidi: 59, anglo: 'B3', classic: 'Si3', shortAnglo: 'B', label: '2ª Cuerda · Si (B3)' },
    { number: 3, openMidi: 55, anglo: 'G3', classic: 'Sol3', shortAnglo: 'G', label: '3ª Cuerda · Sol (G3)' },
    { number: 4, openMidi: 50, anglo: 'D3', classic: 'Re3', shortAnglo: 'D', label: '4ª Cuerda · Re (D3)' },
    { number: 5, openMidi: 45, anglo: 'A2', classic: 'La2', shortAnglo: 'A', label: '5ª Cuerda · La (A2)' },
    { number: 6, openMidi: 40, anglo: 'E2', classic: 'Mi2', shortAnglo: 'E', label: '6ª Cuerda · Mi grave (E2)' }
];

export const STRING_OPEN_MIDI = {
    1: 64,
    2: 59,
    3: 55,
    4: 50,
    5: 45,
    6: 40
};

export const STRING_LABELS = {
    1: '1ª Cuerda (Mi agudo / E4)',
    2: '2ª Cuerda (Si / B3)',
    3: '3ª Cuerda (Sol / G3)',
    4: '4ª Cuerda (Re / D3)',
    5: '5ª Cuerda (La / A2)',
    6: '6ª Cuerda (Mi grave / E2)'
};

export const FINGER_NAMES = {
    0: 'Al aire',
    1: 'Dedo 1 (Índice)',
    2: 'Dedo 2 (Medio)',
    3: 'Dedo 3 (Anular)',
    4: 'Dedo 4 (Meñique)'
};
