/**
 * ============================================================================
 * CONTROLADOR DE PÁGINA: CONSULTA DE TODOS LOS ACORDES Y NOTAS (pages/acordes.html)
 * ============================================================================
 */

import { renderSharedChrome } from '../components/navbar.js';
import { renderChordDiagramSVG } from '../components/chord-diagram.js';
import { renderInteractiveFretboard } from '../components/fretboard.js';
import { CHORDS_DATABASE, CHORD_CATEGORIES } from '../data/chords.js';
import { CHROMATIC_NOTES } from '../data/notes.js';
import {
    getChordNotesBreakdown,
    getChordTypeBadgeClass,
    getFingerLabel,
    getStringLabel,
    midiToFreq
} from '../core/music-theory.js';
import { playChord, playMidiNote } from '../core/audio-engine.js';

const state = {
    activeTab: 'chords', // 'chords' | 'notes'
    category: 'all',
    rootFilter: 'all',
    search: '',
    highlightedNoteIndex: null,
    onlyNaturals: false
};

const ROOT_FILTERS = [
    { id: 'all', label: 'Todas las notas' },
    { id: 'C',   label: 'Do / C' },
    { id: 'C#',  label: 'Do# / C#' },
    { id: 'D',   label: 'Re / D' },
    { id: 'E',   label: 'Mi / E' },
    { id: 'F',   label: 'Fa / F' },
    { id: 'F#',  label: 'Fa# / F#' },
    { id: 'G',   label: 'Sol / G' },
    { id: 'A',   label: 'La / A' },
    { id: 'A#',  label: 'Sib / Bb' },
    { id: 'B',   label: 'Si / B' }
];

function renderCategoryChips() {
    const host = document.getElementById('chordCategoryFilters');
    if (!host) return;
    host.innerHTML = CHORD_CATEGORIES.map(cat => `
        <button type="button" class="chip ${state.category === cat.id ? 'active' : ''}" data-cat="${cat.id}">
            ${cat.label}
        </button>
    `).join('');

    host.querySelectorAll('[data-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.category = btn.dataset.cat;
            renderCategoryChips();
            renderChordsGrid();
        });
    });
}

function renderRootChips() {
    const host = document.getElementById('chordRootFilters');
    if (!host) return;
    host.innerHTML = ROOT_FILTERS.map(r => `
        <button type="button" class="chip ${state.rootFilter === r.id ? 'active' : ''}" data-root="${r.id}">
            ${r.label}
        </button>
    `).join('');

    host.querySelectorAll('[data-root]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.rootFilter = btn.dataset.root;
            renderRootChips();
            renderChordsGrid();
        });
    });
}

function getFilteredChords() {
    const q = state.search.toLowerCase().trim();
    return CHORDS_DATABASE.filter(chord => {
        if (state.category === 'open' && chord.shapeType !== 'Abierto') return false;
        if (state.category === 'barre' && chord.shapeType !== 'Cejilla') return false;
        if (['major', 'minor', 'power', 'seventh', 'suspended'].includes(state.category) && chord.category !== state.category) {
            return false;
        }
        if (state.rootFilter !== 'all' && chord.root !== state.rootFilter) return false;

        if (q) {
            const haystack = [
                chord.classic,
                chord.anglo,
                chord.fullNameClassic,
                chord.fullNameAnglo,
                chord.shapeType,
                chord.difficulty
            ].join(' ').toLowerCase();
            if (!haystack.includes(q)) return false;
        }
        return true;
    });
}

function openChordDetailModal(chord) {
    const modal = document.getElementById('chordDetailModal');
    const body = document.getElementById('chordDetailBody');
    if (!modal || !body) return;

    const { perString, uniqueNotes } = getChordNotesBreakdown(chord);

    const stringRows = perString.map(s => {
        if (s.muted) {
            return `
                <div style="display:flex; justify-content:space-between; padding:0.45rem 0.65rem; border-radius:0.5rem; background:var(--bg-inset); color:var(--text-muted); font-size:0.8rem;">
                    <span>${s.stringNum}ª Cuerda</span>
                    <span class="mono">× Silenciada (No tocar)</span>
                </div>
            `;
        }
        return `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; padding:0.45rem 0.65rem; border-radius:0.5rem; background:var(--bg-inset); font-size:0.8rem; border:1px solid ${s.isRoot ? 'var(--accent-amber-border)' : 'var(--border-subtle)'};">
                <span>
                    <strong>${s.stringNum}ª Cuerda</strong> · Traste ${s.fret}
                    <span style="color:var(--text-muted);">(${getFingerLabel(s.finger)})</span>
                </span>
                <span class="dual-notation">
                    <span class="notation-classic" style="font-size:0.82rem;">${s.note.fullClassic}</span>
                    <span class="notation-anglo" style="font-size:0.74rem;">${s.note.fullAnglo}</span>
                    ${s.isRoot ? '<span class="badge badge-amber">Tónica</span>' : ''}
                </span>
            </div>
        `;
    }).join('');

    body.innerHTML = `
        <div class="modal-header">
            <div>
                <div class="dual-notation">
                    <h2 style="font-size:1.55rem;">${chord.classic}</h2>
                    <span class="notation-anglo-solid" style="font-size:1.15rem;">${chord.anglo}</span>
                    <span class="badge ${getChordTypeBadgeClass(chord)}">${chord.shapeType}</span>
                </div>
                <p style="font-size:0.85rem; color:var(--text-secondary); margin-top:0.25rem;">
                    ${chord.fullNameClassic} · ${chord.fullNameAnglo} · Nivel ${chord.difficulty}
                </p>
            </div>
            <button type="button" id="closeChordModalBtn" class="btn btn-ghost btn-sm">✕</button>
        </div>

        <div class="grid-2" style="align-items:start;">
            <div style="display:flex; flex-direction:column; gap:0.85rem;">
                <div class="chord-diagram-wrap" style="padding:1rem;">
                    ${renderChordDiagramSVG(chord, { size: 'lg', showBottomNotes: true })}
                </div>
                <div style="display:flex; gap:0.5rem;">
                    <button type="button" id="modalPlayDownBtn" class="btn btn-primary" style="flex:1;">🔊 Rasgueo ↓</button>
                    <button type="button" id="modalPlayUpBtn" class="btn btn-teal" style="flex:1;">🔊 Rasgueo ↑</button>
                </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:0.85rem;">
                <div class="panel-inset">
                    <div style="font-size:0.72rem; font-weight:700; text-transform:uppercase; color:var(--text-muted); margin-bottom:0.45rem;">Notas del acorde (Clásica / Anglosajona)</div>
                    <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">
                        ${uniqueNotes.map(n => `<span class="badge badge-amber">${n.classic} / ${n.anglo}</span>`).join('')}
                    </div>
                </div>

                <div class="panel-inset">
                    <div style="font-size:0.72rem; font-weight:700; text-transform:uppercase; color:var(--accent-teal-bright); margin-bottom:0.35rem;">Consejo de colocación</div>
                    <p style="font-size:0.82rem; color:var(--text-secondary); line-height:1.5;">${chord.tip}</p>
                </div>

                <div style="display:flex; flex-direction:column; gap:0.35rem;">
                    <div style="font-size:0.72rem; font-weight:700; text-transform:uppercase; color:var(--text-muted);">Desglose cuerda por cuerda</div>
                    ${stringRows}
                </div>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');

    document.getElementById('closeChordModalBtn')?.addEventListener('click', () => modal.classList.add('hidden'));
    document.getElementById('modalPlayDownBtn')?.addEventListener('click', () => playChord(chord, { direction: 'down', duration: 1.45 }));
    document.getElementById('modalPlayUpBtn')?.addEventListener('click', () => playChord(chord, { direction: 'up', duration: 1.45 }));
}

function renderChordsGrid() {
    const grid = document.getElementById('chordsCatalogGrid');
    const countEl = document.getElementById('chordsCountLabel');
    if (!grid) return;

    const list = getFilteredChords();
    if (countEl) countEl.textContent = `${list.length} acordes encontrados`;

    if (list.length === 0) {
        grid.innerHTML = `
            <div class="panel" style="grid-column:1 / -1; text-align:center; padding:2.5rem;">
                <p style="color:var(--text-secondary);">No hay acordes que coincidan con tu búsqueda. Prueba a limpiar los filtros.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = '';

    list.forEach(chord => {
        const { uniqueNotes } = getChordNotesBreakdown(chord);
        const card = document.createElement('article');
        card.className = 'chord-card';
        card.innerHTML = `
            <div>
                <div class="chord-card-header">
                    <div>
                        <div class="dual-notation">
                            <span class="notation-classic" style="font-size:1.18rem;">${chord.classic}</span>
                            <span class="notation-anglo" style="font-size:0.88rem;">${chord.anglo}</span>
                        </div>
                        <div style="font-size:0.76rem; color:var(--text-secondary); margin-top:0.15rem;">${chord.fullNameClassic}</div>
                    </div>
                    <span class="badge ${getChordTypeBadgeClass(chord)}">${chord.shapeType}</span>
                </div>
            </div>

            <div class="chord-diagram-wrap">
                ${renderChordDiagramSVG(chord, { size: 'md', showBottomNotes: true })}
            </div>

            <div class="chord-notes-row">
                <span style="color:var(--text-muted); font-weight:700;">Notas:</span>
                ${uniqueNotes.map(n => `<span class="mono" style="background:var(--bg-inset); padding:0.12rem 0.42rem; border-radius:0.35rem; border:1px solid var(--border-subtle);">${n.classic}/${n.anglo}</span>`).join('')}
            </div>

            <div style="display:flex; gap:0.45rem; margin-top:auto;">
                <button type="button" class="btn btn-primary btn-sm play-btn" style="flex:1;">🔊 Escuchar</button>
                <button type="button" class="btn btn-secondary btn-sm detail-btn">Detalle</button>
            </div>
        `;

        card.querySelector('.play-btn')?.addEventListener('click', (e) => {
            e.stopPropagation();
            playChord(chord, { direction: 'down', duration: 1.35 });
        });

        card.querySelector('.detail-btn')?.addEventListener('click', (e) => {
            e.stopPropagation();
            openChordDetailModal(chord);
        });

        card.addEventListener('click', () => openChordDetailModal(chord));
        grid.appendChild(card);
    });
}

function renderChromaticNotesTable() {
    const grid = document.getElementById('chromaticNotesGrid');
    if (!grid) return;

    grid.innerHTML = '';

    CHROMATIC_NOTES.forEach(note => {
        const midi4 = 60 + note.index; // Octava 4 (C4 = 60)
        const freq = midiToFreq(midi4);
        const isSelected = state.highlightedNoteIndex === note.index;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = [
            'chromatic-card',
            note.isAccidental ? 'is-accidental' : '',
            isSelected ? 'is-selected' : ''
        ].filter(Boolean).join(' ');

        btn.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:1.3rem; font-weight:900; color:var(--text-primary);">${note.classic}</span>
                <span class="notation-anglo" style="font-size:0.95rem;">${note.anglo}</span>
            </div>
            <div style="font-size:0.74rem; color:var(--text-secondary);">
                ${note.enharmonicClassic ? `Equivale a <strong>${note.enharmonicClassic}</strong> / <span class="mono">${note.enharmonicAnglo}</span>` : 'Nota natural'}
            </div>
            <div class="mono" style="font-size:0.7rem; color:var(--text-muted); margin-top:0.15rem;">
                ${note.classic}4 (${note.anglo}4) · ${freq.toFixed(1)} Hz
            </div>
        `;

        btn.addEventListener('click', () => {
            playMidiNote(midi4, { duration: 1.0, volume: 0.24 });
            state.highlightedNoteIndex = isSelected ? null : note.index;
            renderChromaticNotesTable();
            renderFretboardSection();
            updateSelectedNoteInspector({
                stringNum: null,
                fretNum: null,
                info: {
                    fullClassic: `${note.classic}4`,
                    fullAnglo: `${note.anglo}4`,
                    enharmonicClassic: note.enharmonicClassic,
                    enharmonicAnglo: note.enharmonicAnglo,
                    freq
                }
            });
        });

        grid.appendChild(btn);
    });
}

function updateSelectedNoteInspector({ stringNum, fretNum, info }) {
    const host = document.getElementById('fretboardNoteInspector');
    if (!host || !info) return;

    const enh = info.enharmonicClassic ? ` · Enarmónico: ${info.enharmonicClassic} / ${info.enharmonicAnglo}` : '';
    const pos = stringNum !== null
        ? `${getStringLabel(stringNum)} · Traste ${fretNum}${fretNum === 0 ? ' (Al aire)' : ''}`
        : 'Resaltada en todo el mástil (haz clic en la misma nota para quitar el filtro)';

    host.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.75rem;">
            <div class="dual-notation">
                <span class="notation-classic" style="font-size:1.3rem;">${info.fullClassic}</span>
                <span class="notation-anglo-solid" style="font-size:1rem;">${info.fullAnglo}</span>
                <span class="mono" style="font-size:0.8rem; color:var(--text-secondary);">${info.freq.toFixed(1)} Hz${enh}</span>
            </div>
            <span style="font-size:0.82rem; color:var(--accent-teal-bright); font-weight:700;">${pos}</span>
        </div>
    `;
}

function renderFretboardSection() {
    const container = document.getElementById('interactiveFretboardHost');
    renderInteractiveFretboard(container, {
        maxFret: 12,
        highlightedNoteIndex: state.highlightedNoteIndex,
        onlyNaturals: state.onlyNaturals,
        onNoteClick: ({ stringNum, fretNum, info }) => {
            updateSelectedNoteInspector({ stringNum, fretNum, info });
        }
    });
}

function switchTab(tab) {
    state.activeTab = tab;
    const chordsPanel = document.getElementById('tabChordsSection');
    const notesPanel = document.getElementById('tabNotesSection');
    const chordsBtn = document.getElementById('tabBtnChords');
    const notesBtn = document.getElementById('tabBtnNotes');

    if (tab === 'chords') {
        chordsPanel.classList.remove('hidden');
        notesPanel.classList.add('hidden');
        chordsBtn.classList.add('active');
        notesBtn.classList.remove('active');
    } else {
        chordsPanel.classList.add('hidden');
        notesPanel.classList.remove('hidden');
        chordsBtn.classList.remove('active');
        notesBtn.classList.add('active');
        renderChromaticNotesTable();
        renderFretboardSection();
    }
}

function init() {
    renderSharedChrome({ activePage: 'acordes', basePath: '..' });

    renderCategoryChips();
    renderRootChips();
    renderChordsGrid();
    renderChromaticNotesTable();
    renderFretboardSection();

    document.getElementById('tabBtnChords')?.addEventListener('click', () => switchTab('chords'));
    document.getElementById('tabBtnNotes')?.addEventListener('click', () => switchTab('notes'));

    document.getElementById('chordSearchInput')?.addEventListener('input', (e) => {
        state.search = e.target.value;
        renderChordsGrid();
    });

    document.getElementById('clearNoteHighlightBtn')?.addEventListener('click', () => {
        state.highlightedNoteIndex = null;
        renderChromaticNotesTable();
        renderFretboardSection();
    });

    document.getElementById('onlyNaturalsToggle')?.addEventListener('change', (e) => {
        state.onlyNaturals = e.target.checked;
        renderFretboardSection();
    });

    const modal = document.getElementById('chordDetailModal');
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });

    // Permitir abrir directamente la pestaña de notas con #notas
    if (window.location.hash === '#notas') {
        switchTab('notes');
    }
}

window.addEventListener('DOMContentLoaded', init);
