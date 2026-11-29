/**
 * ============================================================================
 * CONTROLADOR DE PÁGINA: ENTRENADOR DE RASGUEO Y RITMO (pages/rasgueo.html)
 * - Múltiples compases / tempos: 4/4, 3/4, 6/8, 2/4
 * - Velocidad variable (40–200 BPM) + Tap Tempo + Modo Acelerador Progresivo
 * - Patrones predefinidos por compás + editor interactivo clicando cada pulso
 * - Audio sincronizado (rasgueo direccional ↓/↑/× + acorde o progresión + metrónomo)
 * ============================================================================
 */

import { renderSharedChrome } from '../components/navbar.js';
import { renderChordDiagramSVG } from '../components/chord-diagram.js';
import {
    TIME_SIGNATURES,
    STRUM_PATTERNS,
    STRUM_ACTIONS,
    STRUM_CYCLE_ORDER,
    getTempoItalianLabel
} from '../data/strumming.js';
import { getChordById } from '../data/chords.js';
import { getChordTypeBadgeClass } from '../core/music-theory.js';
import { playChord, playMutedStrum, playMetronomeTick } from '../core/audio-engine.js';

const BACKING_PROGRESSION = ['Em', 'G', 'D', 'A'];

const state = {
    timeSignatureId: '4/4',
    activePatternId: 'pop_universal_44',
    steps: [...STRUM_PATTERNS.find(p => p.id === 'pop_universal_44').steps],
    bpm: 92,

    isPlaying: false,
    currentStepIndex: -1,
    barCounter: 0,
    timerId: null,

    backingMode: 'Em', // chordId o 'PROGRESSION'
    progressionIdx: 0,

    playGuitarAudio: true,
    playMetronome: true,
    progressiveSpeed: false, // +5 BPM cada 4 compases

    tapTimestamps: []
};

function getTimeSignature() {
    return TIME_SIGNATURES[state.timeSignatureId] || TIME_SIGNATURES['4/4'];
}

function getActiveChord() {
    if (state.backingMode === 'PROGRESSION') {
        const id = BACKING_PROGRESSION[state.progressionIdx % BACKING_PROGRESSION.length];
        return getChordById(id);
    }
    return getChordById(state.backingMode) || getChordById('Em');
}

function getStepIntervalMs() {
    const ts = getTimeSignature();
    // En 4/4, 3/4, 2/4 hay 2 pasos (corcheas) por tiempo; en 6/8 cada paso es 1 corchea del pulso
    const quarterMs = (60 / state.bpm) * 1000;
    return quarterMs / ts.stepsPerBeat;
}

function renderTimeSignatureButtons() {
    const host = document.getElementById('timeSignatureSelector');
    const infoBox = document.getElementById('timeSignatureDescription');
    if (!host) return;

    host.innerHTML = Object.values(TIME_SIGNATURES).map(ts => `
        <button type="button" class="segmented-btn ${state.timeSignatureId === ts.id ? 'active' : ''}" data-ts="${ts.id}">
            ${ts.id}
        </button>
    `).join('');

    const ts = getTimeSignature();
    if (infoBox) {
        infoBox.textContent = `${ts.label} — ${ts.description}`;
    }

    host.querySelectorAll('[data-ts]').forEach(btn => {
        btn.addEventListener('click', () => {
            const newTsId = btn.dataset.ts;
            if (newTsId === state.timeSignatureId) return;
            state.timeSignatureId = newTsId;
            const firstMatch = STRUM_PATTERNS.find(p => p.timeSignature === newTsId);
            if (firstMatch) {
                state.activePatternId = firstMatch.id;
                state.steps = [...firstMatch.steps];
                updateBpm(firstMatch.defaultBpm);
            }
            if (state.isPlaying) {
                stopStrumming();
                startStrumming();
            } else {
                state.currentStepIndex = -1;
                renderAll();
            }
        });
    });
}

function renderPatternPresets() {
    const host = document.getElementById('strumPresetsGrid');
    const tipEl = document.getElementById('activePatternTip');
    if (!host) return;

    const presets = STRUM_PATTERNS.filter(p => p.timeSignature === state.timeSignatureId);
    const activePreset = presets.find(p => p.id === state.activePatternId);

    if (tipEl) {
        tipEl.textContent = activePreset
            ? activePreset.tip
            : 'Patrón personalizado: haz clic en cualquier pulso del secuenciador para alternar entre Abajo (↓), Arriba (↑), Acento (↓!), Muteado (×) y Silencio (•).';
    }

    host.innerHTML = presets.map(p => {
        const preview = p.steps.map(code => STRUM_ACTIONS[code]?.symbol || '•').join(' ');
        return `
            <button type="button" class="pattern-preset-card ${state.activePatternId === p.id ? 'active' : ''}" data-pattern-id="${p.id}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
                    <strong style="font-size:0.86rem; color:var(--text-primary);">${p.name}</strong>
                    <span class="badge badge-neutral">${p.defaultBpm} BPM</span>
                </div>
                <div style="font-size:0.72rem; color:var(--text-secondary);">${p.style}</div>
                <div class="mono" style="font-size:0.95rem; font-weight:800; color:var(--accent-amber-bright); letter-spacing:0.06em; margin-top:0.15rem;">
                    ${preview}
                </div>
            </button>
        `;
    }).join('');

    host.querySelectorAll('[data-pattern-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const preset = STRUM_PATTERNS.find(p => p.id === btn.dataset.patternId);
            if (!preset) return;
            state.activePatternId = preset.id;
            state.steps = [...preset.steps];
            updateBpm(preset.defaultBpm);
            renderAll();
        });
    });
}

function renderSequencerGrid() {
    const grid = document.getElementById('strumSequencerGrid');
    if (!grid) return;

    const ts = getTimeSignature();
    grid.style.gridTemplateColumns = `repeat(${ts.gridColumns}, minmax(0, 1fr))`;
    grid.innerHTML = '';

    state.steps.forEach((code, idx) => {
        const action = STRUM_ACTIONS[code] || STRUM_ACTIONS.R;
        const isDownbeat = ts.downbeatSteps.includes(idx);
        const isActive = idx === state.currentStepIndex;

        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = [
            'strum-step-cell',
            isDownbeat ? 'is-downbeat' : '',
            isActive ? 'is-active' : ''
        ].filter(Boolean).join(' ');

        cell.innerHTML = `
            <span class="strum-step-count">${ts.stepLabels[idx] || (idx + 1)}</span>
            <span class="strum-step-symbol ${action.cssClass}">${action.symbol}</span>
            <span class="strum-step-label">${action.shortLabel}</span>
        `;

        cell.title = 'Haz clic para cambiar este golpe (↓ / ↑ / ↓! / × / •)';
        cell.addEventListener('click', () => {
            const curPos = STRUM_CYCLE_ORDER.indexOf(code);
            const nextCode = STRUM_CYCLE_ORDER[(curPos + 1) % STRUM_CYCLE_ORDER.length];
            state.steps[idx] = nextCode;
            state.activePatternId = 'custom';
            renderPatternPresets();
            renderSequencerGrid();
        });

        grid.appendChild(cell);
    });
}

function renderBackingChordPreview() {
    const chord = getActiveChord();
    if (!chord) return;

    const titleEl = document.getElementById('backingChordTitle');
    const typeEl = document.getElementById('backingChordType');
    const diagramEl = document.getElementById('backingChordDiagram');

    if (titleEl) {
        titleEl.innerHTML = `
            <span class="notation-classic" style="font-size:1.1rem;">${chord.classic}</span>
            <span class="notation-anglo" style="font-size:0.86rem;">${chord.anglo}</span>
        `;
    }
    if (typeEl) {
        typeEl.textContent = chord.shapeType;
        typeEl.className = `badge ${getChordTypeBadgeClass(chord)}`;
    }
    if (diagramEl) {
        diagramEl.innerHTML = renderChordDiagramSVG(chord, { size: 'sm', showBottomNotes: false });
    }
}

function updatePendulumVisual(stepIndex) {
    const arrowEl = document.getElementById('pendulumArrow');
    const labelEl = document.getElementById('pendulumActionLabel');
    const countEl = document.getElementById('pendulumCountLabel');
    const barEl = document.getElementById('barCounterLabel');
    const ts = getTimeSignature();

    if (barEl) barEl.textContent = `Compás ${Math.max(1, state.barCounter)}`;

    if (stepIndex < 0) {
        if (arrowEl) {
            arrowEl.textContent = '↓';
            arrowEl.className = 'strum-arrow-display move-rest';
        }
        if (labelEl) labelEl.textContent = 'Pulsa Iniciar para practicar';
        if (countEl) countEl.textContent = `Compás ${ts.id}`;
        return;
    }

    const code = state.steps[stepIndex] || 'R';
    const action = STRUM_ACTIONS[code] || STRUM_ACTIONS.R;

    if (arrowEl) {
        arrowEl.textContent = action.symbol;
        arrowEl.className = `strum-arrow-display ${action.moveClass}`;
    }
    if (labelEl) {
        labelEl.textContent = action.code === 'R'
            ? 'Movimiento al aire (sin tocar)'
            : `Rasgueo: ${action.label}`;
    }
    if (countEl) {
        countEl.textContent = `Pulso ${ts.stepLabels[stepIndex] || (stepIndex + 1)} de ${ts.id}`;
    }
}

function executeStep() {
    const ts = getTimeSignature();
    state.currentStepIndex = (state.currentStepIndex + 1) % state.steps.length;

    if (state.currentStepIndex === 0) {
        state.barCounter++;

        // Cambiar acorde si está en modo progresión automática
        if (state.backingMode === 'PROGRESSION' && state.barCounter > 1) {
            state.progressionIdx = (state.progressionIdx + 1) % BACKING_PROGRESSION.length;
            renderBackingChordPreview();
        }

        // Acelerador progresivo: +5 BPM cada 4 compases
        if (state.progressiveSpeed && state.barCounter > 1 && (state.barCounter - 1) % 4 === 0 && state.bpm < 195) {
            state.bpm = Math.min(200, state.bpm + 5);
            syncBpmUI();
            restartIntervalOnly();
        }
    }

    const stepIdx = state.currentStepIndex;
    const code = state.steps[stepIdx] || 'R';
    const action = STRUM_ACTIONS[code] || STRUM_ACTIONS.R;

    // Audio del metrónomo
    if (state.playMetronome) {
        if (ts.accentSteps.includes(stepIdx)) {
            playMetronomeTick('accent');
        } else if (ts.downbeatSteps.includes(stepIdx)) {
            playMetronomeTick('beat');
        } else {
            playMetronomeTick('sub');
        }
    }

    // Audio de guitarra rasgueada
    if (state.playGuitarAudio) {
        const chord = getActiveChord();
        if (action.muted) {
            playMutedStrum(action.accent);
        } else if (action.direction === 'down' || action.direction === 'up') {
            playChord(chord, {
                direction: action.direction,
                accent: action.accent,
                duration: Math.max(0.32, (getStepIntervalMs() / 1000) * 1.65),
                volume: action.accent ? 0.19 : 0.14
            });
        }
    }

    updatePendulumVisual(stepIdx);
    renderSequencerGrid();
}

function restartIntervalOnly() {
    clearInterval(state.timerId);
    state.timerId = setInterval(() => {
        if (!state.isPlaying) return;
        executeStep();
    }, getStepIntervalMs());
}

function startStrumming() {
    state.isPlaying = true;
    state.currentStepIndex = -1;
    state.barCounter = 0;
    state.progressionIdx = 0;
    renderBackingChordPreview();

    const btn = document.getElementById('toggleStrumPlayBtn');
    if (btn) {
        btn.textContent = '⏸ Pausar Rasgueo';
        btn.className = 'btn btn-teal btn-lg';
    }

    executeStep();
    restartIntervalOnly();
}

function stopStrumming() {
    state.isPlaying = false;
    clearInterval(state.timerId);
    state.currentStepIndex = -1;

    const btn = document.getElementById('toggleStrumPlayBtn');
    if (btn) {
        btn.textContent = '▶ Iniciar Rasgueo';
        btn.className = 'btn btn-primary btn-lg';
    }

    updatePendulumVisual(-1);
    renderSequencerGrid();
}

function syncBpmUI() {
    const slider = document.getElementById('strumBpmSlider');
    const valEl = document.getElementById('strumBpmValue');
    const italianEl = document.getElementById('strumTempoItalian');
    if (slider) slider.value = state.bpm;
    if (valEl) valEl.textContent = state.bpm;
    if (italianEl) italianEl.textContent = getTempoItalianLabel(state.bpm);
}

function updateBpm(val) {
    state.bpm = Math.max(40, Math.min(200, parseInt(val, 10) || 92));
    syncBpmUI();
    if (state.isPlaying) {
        restartIntervalOnly();
    }
}

function handleTapTempo() {
    const now = performance.now();
    // Reiniciar si pasó más de 2 segundos desde el último toque
    if (state.tapTimestamps.length > 0 && now - state.tapTimestamps[state.tapTimestamps.length - 1] > 2000) {
        state.tapTimestamps = [];
    }
    state.tapTimestamps.push(now);
    if (state.tapTimestamps.length > 6) state.tapTimestamps.shift();

    playMetronomeTick('beat');

    if (state.tapTimestamps.length >= 2) {
        let totalDiff = 0;
        for (let i = 1; i < state.tapTimestamps.length; i++) {
            totalDiff += state.tapTimestamps[i] - state.tapTimestamps[i - 1];
        }
        const avgMs = totalDiff / (state.tapTimestamps.length - 1);
        const estimatedBpm = Math.round(60000 / avgMs);
        updateBpm(estimatedBpm);
    }
}

function renderAll() {
    syncBpmUI();
    renderTimeSignatureButtons();
    renderPatternPresets();
    renderSequencerGrid();
    renderBackingChordPreview();
    updatePendulumVisual(state.currentStepIndex);
}

function init() {
    renderSharedChrome({ activePage: 'rasgueo', basePath: '..' });
    renderAll();

    document.getElementById('toggleStrumPlayBtn')?.addEventListener('click', () => {
        if (state.isPlaying) stopStrumming();
        else startStrumming();
    });

    document.getElementById('strumBpmSlider')?.addEventListener('input', (e) => updateBpm(e.target.value));
    document.getElementById('strumBpmMinusBtn')?.addEventListener('click', () => updateBpm(state.bpm - 5));
    document.getElementById('strumBpmPlusBtn')?.addEventListener('click', () => updateBpm(state.bpm + 5));
    document.getElementById('tapTempoBtn')?.addEventListener('click', handleTapTempo);

    document.getElementById('backingChordSelect')?.addEventListener('change', (e) => {
        state.backingMode = e.target.value;
        state.progressionIdx = 0;
        renderBackingChordPreview();
    });

    document.getElementById('toggleGuitarAudio')?.addEventListener('change', (e) => {
        state.playGuitarAudio = e.target.checked;
    });

    document.getElementById('toggleStrumMetronome')?.addEventListener('change', (e) => {
        state.playMetronome = e.target.checked;
    });

    document.getElementById('toggleProgressiveSpeed')?.addEventListener('change', (e) => {
        state.progressiveSpeed = e.target.checked;
    });

    document.getElementById('clearPatternBtn')?.addEventListener('click', () => {
        state.steps = state.steps.map(() => 'R');
        state.activePatternId = 'custom';
        renderPatternPresets();
        renderSequencerGrid();
    });

    // Atajo de teclado: Espacio para iniciar/pausar
    window.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
        if (e.code === 'Space') {
            e.preventDefault();
            if (state.isPlaying) stopStrumming();
            else startStrumming();
        }
    });
}

window.addEventListener('DOMContentLoaded', init);
