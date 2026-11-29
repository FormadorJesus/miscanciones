/**
 * ============================================================================
 * CONTROLADOR DE PÁGINA: ENTRENADOR DE CAMBIOS DE ACORDES (pages/cambios.html)
 * - Permite seleccionar libremente cualquier conjunto de acordes
 * - Cambia aleatoriamente sin repetir el mismo acorde dos veces seguidas
 * - Muestra SIEMPRE el acorde que se toca ahora + el siguiente acorde con sus
 *   respectivos esquemas de dedos y notación Clásica + Anglosajona.
 * ============================================================================
 */

import { renderSharedChrome } from '../components/navbar.js';
import { renderChordDiagramSVG } from '../components/chord-diagram.js';
import { CHORDS_DATABASE, CHORD_CATEGORIES, CHORD_TRAINER_PRESETS, getChordById } from '../data/chords.js';
import { getChordTypeBadgeClass } from '../core/music-theory.js';
import { playChord, playMetronomeTick } from '../core/audio-engine.js';
import { loadTrainerSelection, saveTrainerSelection } from '../core/storage.js';

const state = {
    selectedIds: new Set(loadTrainerSelection(['Em', 'G', 'D', 'A'])),
    pickerFilter: 'all',

    currentChord: null,
    nextChord: null,

    isRunning: false,
    bpm: 72,
    beatsPerChord: 4, // 2, 4, 8, o 0 (manual)
    currentBeat: 0,
    timerId: null,

    playMetronome: true,
    playChordOnSwitch: true,

    // Estadísticas de la sesión
    changesCount: 0,
    sessionSeconds: 0,
    clockTimerId: null
};

function getSelectedChords() {
    return Array.from(state.selectedIds)
        .map(id => getChordById(id))
        .filter(Boolean);
}

function pickRandomChord(excludeId = null) {
    const pool = getSelectedChords();
    if (pool.length === 0) return null;
    if (pool.length === 1) return pool[0];

    const candidates = excludeId ? pool.filter(c => c.id !== excludeId) : pool;
    const list = candidates.length > 0 ? candidates : pool;
    return list[Math.floor(Math.random() * list.length)];
}

function ensureQueueValid() {
    const pool = getSelectedChords();
    if (pool.length < 2) {
        state.currentChord = pool[0] || null;
        state.nextChord = null;
        return;
    }

    if (!state.currentChord || !state.selectedIds.has(state.currentChord.id)) {
        state.currentChord = pickRandomChord(null);
    }

    if (!state.nextChord || !state.selectedIds.has(state.nextChord.id) || state.nextChord.id === state.currentChord.id) {
        state.nextChord = pickRandomChord(state.currentChord.id);
    }
}

function renderStage() {
    ensureQueueValid();
    const pool = getSelectedChords();
    const warning = document.getElementById('minChordsWarning');
    const startBtn = document.getElementById('toggleTrainerBtn');

    if (pool.length < 2) {
        warning?.classList.remove('hidden');
        if (startBtn) startBtn.disabled = true;
        if (state.isRunning) stopTrainer();
    } else {
        warning?.classList.add('hidden');
        if (startBtn) startBtn.disabled = false;
    }

    // 1. Acorde ACTUAL
    const curr = state.currentChord;
    if (curr) {
        document.getElementById('stageCurrentClassic').textContent = curr.classic;
        document.getElementById('stageCurrentAnglo').textContent = curr.anglo;
        document.getElementById('stageCurrentFullName').textContent = `${curr.fullNameClassic} · ${curr.fullNameAnglo}`;
        const currBadge = document.getElementById('stageCurrentType');
        currBadge.textContent = curr.shapeType;
        currBadge.className = `badge ${getChordTypeBadgeClass(curr)}`;
        document.getElementById('stageCurrentDiagram').innerHTML = renderChordDiagramSVG(curr, { size: 'lg', showBottomNotes: true });
        document.getElementById('stageCurrentTip').textContent = curr.tip;
    } else {
        document.getElementById('stageCurrentClassic').textContent = '—';
        document.getElementById('stageCurrentAnglo').textContent = '—';
        document.getElementById('stageCurrentFullName').textContent = 'Selecciona al menos 2 acordes abajo';
        document.getElementById('stageCurrentDiagram').innerHTML = '';
        document.getElementById('stageCurrentTip').textContent = 'Elige los acordes que quieras entrenar en el panel inferior.';
    }

    // 2. Acorde SIGUIENTE
    const next = state.nextChord;
    if (next) {
        document.getElementById('stageNextClassic').textContent = next.classic;
        document.getElementById('stageNextAnglo').textContent = next.anglo;
        document.getElementById('stageNextFullName').textContent = `${next.fullNameClassic} · ${next.fullNameAnglo}`;
        const nextBadge = document.getElementById('stageNextType');
        nextBadge.textContent = next.shapeType;
        nextBadge.className = `badge ${getChordTypeBadgeClass(next)}`;
        document.getElementById('stageNextDiagram').innerHTML = renderChordDiagramSVG(next, { size: 'md', showBottomNotes: true });
        document.getElementById('stageNextTip').textContent = next.tip;
    } else {
        document.getElementById('stageNextClassic').textContent = '—';
        document.getElementById('stageNextAnglo').textContent = '—';
        document.getElementById('stageNextFullName').textContent = 'Añade otro acorde para ver el siguiente';
        document.getElementById('stageNextDiagram').innerHTML = '';
        document.getElementById('stageNextTip').textContent = '';
    }

    renderBeatDots();
    renderStats();
}

function renderBeatDots() {
    const row = document.getElementById('beatDotsRow');
    const bar = document.getElementById('chordCountdownBar');
    if (!row) return;

    if (state.beatsPerChord === 0) {
        row.innerHTML = `<span class="badge badge-teal">Modo Manual · Pulsa ESPACIO o "Siguiente Acorde" cuando estés listo</span>`;
        if (bar) bar.style.width = '100%';
        return;
    }

    row.innerHTML = '';
    for (let i = 1; i <= state.beatsPerChord; i++) {
        const dot = document.createElement('div');
        const isCurrent = state.isRunning && state.currentBeat === i;
        const isLastBeat = isCurrent && i === state.beatsPerChord;
        dot.className = `beat-dot ${isLastBeat ? 'is-warning' : (isCurrent ? 'is-active' : '')}`;
        dot.textContent = i;
        row.appendChild(dot);
    }

    if (bar) {
        const pct = state.isRunning ? Math.round((state.currentBeat / state.beatsPerChord) * 100) : 0;
        bar.style.width = `${pct}%`;
    }
}

function renderStats() {
    const changesEl = document.getElementById('statChangesCount');
    const timeEl = document.getElementById('statSessionTime');
    const cpmEl = document.getElementById('statChangesPerMin');

    if (changesEl) changesEl.textContent = String(state.changesCount);
    if (timeEl) {
        const m = String(Math.floor(state.sessionSeconds / 60)).padStart(2, '0');
        const s = String(state.sessionSeconds % 60).padStart(2, '0');
        timeEl.textContent = `${m}:${s}`;
    }
    if (cpmEl) {
        const mins = state.sessionSeconds / 60;
        const cpm = mins > 0.08 ? Math.round(state.changesCount / mins) : 0;
        cpmEl.textContent = `${cpm} / min`;
    }
}

function advanceToNextChord(triggerAudio = true) {
    const pool = getSelectedChords();
    if (pool.length < 2) return;

    state.currentChord = state.nextChord || pickRandomChord(null);
    state.nextChord = pickRandomChord(state.currentChord.id);
    state.changesCount++;

    renderStage();

    const card = document.getElementById('stageCurrentCard');
    card?.classList.remove('beat-active');
    void card?.offsetWidth;
    card?.classList.add('beat-active');

    if (triggerAudio && state.playChordOnSwitch && state.currentChord) {
        playChord(state.currentChord, { direction: 'down', duration: 1.25 });
    }
}

function startTrainer() {
    if (getSelectedChords().length < 2) return;

    if (state.beatsPerChord === 0) {
        advanceToNextChord(true);
        return;
    }

    state.isRunning = true;
    state.currentBeat = 1;

    const btn = document.getElementById('toggleTrainerBtn');
    if (btn) {
        btn.textContent = '⏸ Pausar Entrenamiento';
        btn.className = 'btn btn-teal btn-lg';
    }

    if (state.playMetronome) playMetronomeTick('accent');
    if (state.playChordOnSwitch && state.currentChord) {
        playChord(state.currentChord, { direction: 'down', duration: 1.2 });
    }
    renderBeatDots();

    const beatMs = (60 / state.bpm) * 1000;
    state.timerId = setInterval(() => {
        if (!state.isRunning) return;
        state.currentBeat++;

        if (state.currentBeat > state.beatsPerChord) {
            state.currentBeat = 1;
            advanceToNextChord(true);
            if (state.playMetronome) playMetronomeTick('accent');
        } else {
            if (state.playMetronome) playMetronomeTick('beat');
            renderBeatDots();
        }
    }, beatMs);

    clearInterval(state.clockTimerId);
    state.clockTimerId = setInterval(() => {
        if (!state.isRunning) return;
        state.sessionSeconds++;
        renderStats();
    }, 1000);
}

function stopTrainer() {
    state.isRunning = false;
    state.currentBeat = 0;
    clearInterval(state.timerId);
    clearInterval(state.clockTimerId);

    const btn = document.getElementById('toggleTrainerBtn');
    if (btn) {
        btn.textContent = '▶ Iniciar Cambios Aleatorios';
        btn.className = 'btn btn-primary btn-lg';
    }
    renderBeatDots();
}

function updateBpm(val) {
    state.bpm = Math.max(30, Math.min(180, parseInt(val, 10) || 72));
    document.getElementById('trainerBpmSlider').value = state.bpm;
    document.getElementById('trainerBpmValue').textContent = state.bpm;
    if (state.isRunning) {
        stopTrainer();
        startTrainer();
    }
}

function getVisiblePickerChords() {
    return CHORDS_DATABASE.filter(c => {
        if (state.pickerFilter === 'all') return true;
        if (state.pickerFilter === 'open') return c.shapeType === 'Abierto';
        if (state.pickerFilter === 'barre') return c.shapeType === 'Cejilla';
        return c.category === state.pickerFilter;
    });
}

function renderPickerFilters() {
    const host = document.getElementById('pickerCategoryFilters');
    if (!host) return;
    host.innerHTML = CHORD_CATEGORIES.map(cat => `
        <button type="button" class="chip ${state.pickerFilter === cat.id ? 'active' : ''}" data-pcat="${cat.id}">
            ${cat.label}
        </button>
    `).join('');

    host.querySelectorAll('[data-pcat]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.pickerFilter = btn.dataset.pcat;
            renderPickerFilters();
            renderChordPicker();
        });
    });
}

function renderPresets() {
    const host = document.getElementById('trainerPresetsHost');
    if (!host) return;

    host.innerHTML = CHORD_TRAINER_PRESETS.map(p => `
        <button type="button" class="btn btn-secondary btn-sm" data-preset="${p.id}">
            ${p.name}
        </button>
    `).join('');

    host.querySelectorAll('[data-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
            const preset = CHORD_TRAINER_PRESETS.find(p => p.id === btn.dataset.preset);
            if (!preset) return;
            state.selectedIds = new Set(preset.chordIds);
            saveTrainerSelection(Array.from(state.selectedIds));
            state.currentChord = null;
            state.nextChord = null;
            renderChordPicker();
            renderStage();
        });
    });
}

function renderChordPicker() {
    const grid = document.getElementById('chordPickerGrid');
    const countLabel = document.getElementById('selectedChordsCount');
    if (!grid) return;

    if (countLabel) {
        countLabel.textContent = `${state.selectedIds.size} acordes seleccionados`;
    }

    const visible = getVisiblePickerChords();
    grid.innerHTML = '';

    visible.forEach(chord => {
        const isSel = state.selectedIds.has(chord.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `chord-pick-btn ${isSel ? 'selected' : ''}`;
        btn.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.35rem;">
                <span class="dual-notation" style="gap:0.35rem;">
                    <strong style="font-size:0.95rem;">${chord.classic}</strong>
                    <span class="mono" style="font-size:0.8rem; color:var(--accent-amber-bright);">${chord.anglo}</span>
                </span>
                <span class="mono" style="font-size:0.8rem; color:${isSel ? 'var(--accent-amber-bright)' : 'var(--text-muted)'};">${isSel ? '✓' : '+'}</span>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.25rem; margin-top:0.15rem;">
                <span style="font-size:0.7rem; color:var(--text-secondary); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${chord.fullNameClassic}</span>
                <span class="badge ${getChordTypeBadgeClass(chord)}" style="padding:0.1rem 0.42rem; font-size:0.62rem;">${chord.shapeType}</span>
            </div>
        `;

        btn.addEventListener('click', () => {
            if (state.selectedIds.has(chord.id)) {
                state.selectedIds.delete(chord.id);
            } else {
                state.selectedIds.add(chord.id);
            }
            saveTrainerSelection(Array.from(state.selectedIds));
            renderChordPicker();
            renderStage();
        });

        grid.appendChild(btn);
    });
}

function init() {
    renderSharedChrome({ activePage: 'cambios', basePath: '..' });

    renderPresets();
    renderPickerFilters();
    renderChordPicker();
    renderStage();

    // Controles principales
    document.getElementById('toggleTrainerBtn')?.addEventListener('click', () => {
        if (state.isRunning) {
            stopTrainer();
        } else {
            startTrainer();
        }
    });

    document.getElementById('nextChordNowBtn')?.addEventListener('click', () => {
        advanceToNextChord(true);
        if (state.isRunning) state.currentBeat = 1;
        renderBeatDots();
    });

    document.getElementById('playCurrentChordBtn')?.addEventListener('click', () => {
        if (state.currentChord) playChord(state.currentChord, { direction: 'down', duration: 1.35 });
    });

    document.getElementById('playNextChordBtn')?.addEventListener('click', () => {
        if (state.nextChord) playChord(state.nextChord, { direction: 'down', duration: 1.35 });
    });

    document.getElementById('trainerBpmSlider')?.addEventListener('input', (e) => updateBpm(e.target.value));
    document.getElementById('bpmMinusBtn')?.addEventListener('click', () => updateBpm(state.bpm - 5));
    document.getElementById('bpmPlusBtn')?.addEventListener('click', () => updateBpm(state.bpm + 5));

    document.querySelectorAll('[data-beats]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-beats]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.beatsPerChord = Number(btn.dataset.beats);
            if (state.isRunning) {
                stopTrainer();
                if (state.beatsPerChord > 0) startTrainer();
            } else {
                renderBeatDots();
            }
        });
    });

    document.getElementById('toggleMetronomeAudio')?.addEventListener('change', (e) => {
        state.playMetronome = e.target.checked;
    });

    document.getElementById('toggleChordAudio')?.addEventListener('change', (e) => {
        state.playChordOnSwitch = e.target.checked;
    });

    document.getElementById('selectVisibleChordsBtn')?.addEventListener('click', () => {
        getVisiblePickerChords().forEach(c => state.selectedIds.add(c.id));
        saveTrainerSelection(Array.from(state.selectedIds));
        renderChordPicker();
        renderStage();
    });

    document.getElementById('clearAllChordsBtn')?.addEventListener('click', () => {
        state.selectedIds.clear();
        saveTrainerSelection([]);
        stopTrainer();
        renderChordPicker();
        renderStage();
    });

    document.getElementById('resetStatsBtn')?.addEventListener('click', () => {
        state.changesCount = 0;
        state.sessionSeconds = 0;
        renderStats();
    });

    // Atajo de teclado: Espacio (iniciar/pausar o avanzar en modo manual), Flecha derecha (siguiente)
    window.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
        if (e.code === 'Space') {
            e.preventDefault();
            if (state.beatsPerChord === 0) {
                advanceToNextChord(true);
            } else if (state.isRunning) {
                stopTrainer();
            } else {
                startTrainer();
            }
        } else if (e.code === 'ArrowRight') {
            e.preventDefault();
            advanceToNextChord(true);
        }
    });
}

window.addEventListener('DOMContentLoaded', init);
