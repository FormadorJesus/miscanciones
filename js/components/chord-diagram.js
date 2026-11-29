/**
 * ============================================================================
 * GENERADOR SVG DE ESQUEMAS DE ACORDES Y POSICIÓN DE DEDOS
 * ============================================================================
 * Dibuja con precisión:
 * - Las 6 cuerdas (6ª grave a la izquierda -> 1ª aguda a la derecha)
 * - Cejuela (traste 1) o número de traste inicial (ej. 3fr, 5fr)
 * - Indicadores de cuerda al aire (○) y cuerda silenciada (×)
 * - Cejillas (barre) continuas con el número del dedo
 * - Posición de cada dedo (1 Índice, 2 Medio, 3 Anular, 4 Meñique)
 * - Tónica resaltada en ámbar y resto de notas del acorde en verde azulado
 * - Notas resultantes en la base (notación clásica y anglosajona)
 */

import { getMidiFromStringFret, getNoteInfoFromMidi } from '../core/music-theory.js';

const STRING_TOP_LABELS = ['E', 'A', 'D', 'G', 'B', 'e'];

/**
 * Genera el SVG de un acorde completo.
 */
export function renderChordDiagramSVG(chord, { size = 'md', showBottomNotes = true } = {}) {
    if (!chord) return '';

    const numStrings = 6;
    const numFrets = 5;

    const padLeft = 34;
    const padRight = 18;
    const padTop = 30;
    const padBottom = showBottomNotes ? 34 : 14;

    const gridW = 120;
    const gridH = 125;
    const width = padLeft + gridW + padRight;
    const height = padTop + gridH + padBottom;

    const stringGap = gridW / (numStrings - 1);
    const fretGap = gridH / numFrets;

    const baseFret = chord.baseFret || 1;
    const rootSet = new Set(chord.rootStrings || []);

    const stringX = (idx) => padLeft + idx * stringGap; // idx 0 = 6ª cuerda, idx 5 = 1ª cuerda
    const fretY = (f) => padTop + f * fretGap;          // f = 0..numFrets

    let svg = `<svg class="chord-diagram-svg ${size}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Esquema del acorde ${chord.fullNameClassic} (${chord.anglo})">`;

    // Fondo sutil del diapasón
    svg += `<rect x="${padLeft - 3}" y="${padTop}" width="${gridW + 6}" height="${gridH}" rx="4" fill="#171310" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>`;

    // Cejuela (traste 1) o etiqueta de traste base
    if (baseFret === 1) {
        svg += `<rect x="${padLeft - 3}" y="${padTop - 3}" width="${gridW + 6}" height="5.5" rx="2" fill="#e2e8f0"/>`;
    } else {
        svg += `<text x="${padLeft - 10}" y="${padTop + fretGap * 0.62}" text-anchor="end" fill="#fbbf24" font-family="JetBrains Mono, monospace" font-size="11" font-weight="800">${baseFret}fr</text>`;
    }

    // Varillas de trastes horizontales
    for (let f = 1; f <= numFrets; f++) {
        const y = fretY(f);
        svg += `<line x1="${padLeft}" y1="${y}" x2="${padLeft + gridW}" y2="${y}" stroke="rgba(226,232,240,0.22)" stroke-width="1.2"/>`;
    }

    // 6 Cuerdas verticales (grosor progresivo 6ª -> 1ª)
    const thicknesses = [2.4, 2.0, 1.7, 1.4, 1.15, 0.95];
    for (let i = 0; i < numStrings; i++) {
        const x = stringX(i);
        const isMuted = chord.frets[i] < 0;
        svg += `<line x1="${x}" y1="${padTop}" x2="${x}" y2="${padTop + gridH}" stroke="${isMuted ? 'rgba(148,163,184,0.22)' : 'rgba(226,214,195,0.58)'}" stroke-width="${thicknesses[i]}"/>`;
    }

    // Cejilla (Barre) si existe
    if (chord.barre) {
        const relFret = chord.barre.fret - baseFret + 1;
        if (relFret >= 1 && relFret <= numFrets) {
            const fromIdx = 6 - chord.barre.fromString; // ej. cuerda 6 -> idx 0
            const toIdx = 6 - chord.barre.toString;     // ej. cuerda 1 -> idx 5
            const x1 = stringX(Math.min(fromIdx, toIdx));
            const x2 = stringX(Math.max(fromIdx, toIdx));
            const y = padTop + (relFret - 0.5) * fretGap;

            svg += `<rect x="${x1 - 9}" y="${y - 8.5}" width="${(x2 - x1) + 18}" height="17" rx="8.5" fill="#14b8a6" stroke="#0b0e14" stroke-width="1.4"/>`;
            svg += `<text x="${(x1 + x2) / 2}" y="${y + 3.8}" text-anchor="middle" fill="#0b0e14" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="800">${chord.barre.finger || 1}</text>`;
        }
    }

    // Indicadores superiores (× / ○) y dedos sobre el mástil
    for (let i = 0; i < numStrings; i++) {
        const x = stringX(i);
        const fret = chord.frets[i];
        const finger = chord.fingers[i] || 0;
        const stringNum = 6 - i;
        const isRoot = rootSet.has(stringNum);

        if (fret < 0) {
            // Cuerda silenciada (×)
            svg += `<text x="${x}" y="${padTop - 10}" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="13" font-weight="800">×</text>`;
        } else if (fret === 0) {
            // Cuerda al aire (○)
            const strokeColor = isRoot ? '#fbbf24' : '#10b981';
            svg += `<circle cx="${x}" cy="${padTop - 14}" r="5.2" fill="none" stroke="${strokeColor}" stroke-width="2.1"/>`;
        } else {
            const relFret = fret - baseFret + 1;
            const coveredByBarre = chord.barre
                && chord.barre.fret === fret
                && stringNum <= chord.barre.fromString
                && stringNum >= chord.barre.toString;

            if (relFret >= 1 && relFret <= numFrets) {
                const y = padTop + (relFret - 0.5) * fretGap;

                if (coveredByBarre) {
                    // Resaltar la tónica encima de la barra si coincide
                    if (isRoot) {
                        svg += `<circle cx="${x}" cy="${y}" r="8.2" fill="#f59e0b" stroke="#0b0e14" stroke-width="1.4"/>`;
                        svg += `<text x="${x}" y="${y + 3.6}" text-anchor="middle" fill="#0b0e14" font-family="JetBrains Mono, monospace" font-size="10" font-weight="900">${finger || chord.barre.finger || 1}</text>`;
                    }
                } else {
                    const fill = isRoot ? '#f59e0b' : '#14b8a6';
                    svg += `<circle cx="${x}" cy="${y}" r="9" fill="${fill}" stroke="#0b0e14" stroke-width="1.5"/>`;
                    if (finger > 0) {
                        svg += `<text x="${x}" y="${y + 3.8}" text-anchor="middle" fill="#0b0e14" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="900">${finger}</text>`;
                    }
                }
            }
        }

        // Notas resultantes en la base (Clásica + Anglosajona)
        if (showBottomNotes) {
            if (fret >= 0) {
                const info = getNoteInfoFromMidi(getMidiFromStringFret(stringNum, fret));
                svg += `<text x="${x}" y="${padTop + gridH + 14}" text-anchor="middle" fill="${isRoot ? '#fbbf24' : '#cbd5e1'}" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="800">${info.classic}</text>`;
                svg += `<text x="${x}" y="${padTop + gridH + 25}" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700">${info.anglo}</text>`;
            } else {
                svg += `<text x="${x}" y="${padTop + gridH + 18}" text-anchor="middle" fill="#334155" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">${STRING_TOP_LABELS[i]}</text>`;
            }
        }
    }

    svg += `</svg>`;
    return svg;
}

/**
 * Genera un diagrama SVG limpio para una nota individual (riff / melodía).
 */
export function renderSingleNoteDiagramSVG({ string, fret, finger = 0 }) {
    const frets = [-1, -1, -1, -1, -1, -1];
    const fingers = [0, 0, 0, 0, 0, 0];
    const idx = 6 - string;

    if (idx >= 0 && idx < 6) {
        frets[idx] = fret;
        fingers[idx] = finger;
    }

    const baseFret = fret > 4 ? Math.max(1, fret - 1) : 1;
    const info = getNoteInfoFromMidi(getMidiFromStringFret(string, fret));

    const pseudoChord = {
        fullNameClassic: info.fullClassic,
        anglo: info.fullAnglo,
        baseFret,
        frets,
        fingers,
        rootStrings: [string]
    };

    return renderChordDiagramSVG(pseudoChord, { size: 'sm', showBottomNotes: true });
}
