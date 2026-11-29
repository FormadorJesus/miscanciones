/**
 * ============================================================================
 * CONTROLADOR DE PÁGINA: ESTUDIO DE PRÁCTICA DE CANCIÓN (pages/practica.html)
 * ============================================================================
 */

import { renderSharedChrome } from '../components/navbar.js';
import { renderChordDiagramSVG, renderSingleNoteDiagramSVG } from '../components/chord-diagram.js';
import { getSongById } from '../core/storage.js';
import { getChordById } from '../data/chords.js';
import { TIME_SIGNATURES } from '../data/strumming.js';
import {
    getMidiFromStringFret,
    getNoteInfoFromMidi,
    getStringLabel,
    getFingerLabel,
    getChordTypeBadgeClass
} from '../core/music-theory.js';
import { playMidiNote, playChord, playMetronomeTick } from '../core/audio-engine.js';
import { GuitarPitchDetector } from '../core/pitch-detector.js';

const state = {
    song: null,
    currentNoteIndex: 0,
    practiceMode: 'guided', // 'guided' | 'rhythm'
    currentBpm: 88,
    isAutoPlaying: false,
    autoPlayTimer: null,
    strumSubBeatIndex: 0,
    lastHitTimestamp: 0,
    pitchDetector: null
};

function showAlert(msg) {
    const banner = document.getElementById('statusAlert');
    const text = document.getElementById('statusAlertText');
    if (!banner || !text) return;
    text.textContent = msg;
    banner.classList.remove('hidden');
}

function playStepAudio(stepObj) {
    if (!stepObj) return;
    const chord = stepObj.chordId ? getChordById(stepObj.chordId) : null;
    if (chord) {
        playChord(chord, { direction: stepObj.strum === '↑' ? 'up' : 'down', duration: 1.15 });
    } else {
        const midi = getMidiFromStringFret(stepObj.string, stepObj.fret);
        playMidiNote(midi, { duration: 0.95, volume: 0.26 });
    }
}

function renderSongChordsStrip() {
    const container = document.getElementById('songChordsStrip');
    const section = document.getElementById('songChordsSection');
    if (!container || !section) return;

    const chordIds = state.song.chords || [];
    const chords = chordIds.map(id => getChordById(id)).filter(Boolean);

    if (chords.length === 0) {
        section.classList.add('hidden');
        return;
    }

    section.classList.remove('hidden');
    container.innerHTML = '';

    chords.forEach(chord => {
        const card = document.createElement('div');
        card.className = 'chord-card';
        card.innerHTML = `
            <div class="chord-card-header">
                <div>
                    <div class="dual-notation">
                        <span class="notation-classic" style="font-size:1.05rem;">${chord.classic}</span>
                        <span class="notation-anglo" style="font-size:0.82rem;">${chord.anglo}</span>
                    </div>
                    <div style="font-size:0.72rem; color:var(--text-muted); margin-top:0.15rem;">${chord.fullNameClassic}</div>
                </div>
                <span class="badge ${getChordTypeBadgeClass(chord)}">${chord.shapeType}</span>
            </div>
            <div class="chord-diagram-wrap">
                ${renderChordDiagramSVG(chord, { size: 'sm', showBottomNotes: true })}
            </div>
            <button type="button" class="btn btn-secondary btn-sm listen-chord-btn">🔊 Escuchar acorde</button>
        `;

        card.querySelector('.listen-chord-btn')?.addEventListener('click', () => {
            playChord(chord, { direction: 'down', duration: 1.3 });
        });

        container.appendChild(card);
    });
}

function renderPracticeScreen() {
    const song = state.song;
    if (!song || !song.notes || song.notes.length === 0) return;

    const total = song.notes.length;
    const idx = state.currentNoteIndex % total;
    const nextIdx = (idx + 1) % total;

    const currObj = song.notes[idx];
    const nextObj = song.notes[nextIdx];

    const currMidi = getMidiFromStringFret(currObj.string, currObj.fret);
    const nextMidi = getMidiFromStringFret(nextObj.string, nextObj.fret);
    const currInfo = getNoteInfoFromMidi(currMidi);
    const nextInfo = getNoteInfoFromMidi(nextMidi);

    const currChord = currObj.chordId ? getChordById(currObj.chordId) : null;
    const nextChord = nextObj.chordId ? getChordById(nextObj.chordId) : null;

    // 1. Panel "Tocando Ahora"
    document.getElementById('currentStepCounter').textContent = `Paso ${idx + 1} / ${total}`;
    document.getElementById('currentSectionBadge').textContent = currObj.section || 'Parte Principal';

    const currShapeBadge = document.getElementById('currentShapeBadge');
    if (currChord) {
        document.getElementById('currentNoteClassic').textContent = currChord.classic;
        document.getElementById('currentNoteAnglo').textContent = currChord.anglo;
        document.getElementById('currentNotePositionText').textContent =
            `${currChord.fullNameClassic} (${currChord.fullNameAnglo})`;
        currShapeBadge.textContent = currChord.shapeType;
        currShapeBadge.className = `badge ${getChordTypeBadgeClass(currChord)}`;
        currShapeBadge.classList.remove('hidden');
        document.getElementById('currentDiagramHost').innerHTML = renderChordDiagramSVG(currChord, { size: 'md', showBottomNotes: true });
    } else {
        document.getElementById('currentNoteClassic').textContent = currInfo.fullClassic;
        document.getElementById('currentNoteAnglo').textContent = currInfo.fullAnglo;
        document.getElementById('currentNotePositionText').textContent =
            `${getStringLabel(currObj.string)} · Traste ${currObj.fret} · ${getFingerLabel(currObj.finger)}`;
        currShapeBadge.textContent = 'Nota / Riff';
        currShapeBadge.className = 'badge badge-teal';
        currShapeBadge.classList.remove('hidden');
        document.getElementById('currentDiagramHost').innerHTML = renderSingleNoteDiagramSVG({
            string: currObj.string,
            fret: currObj.fret,
            finger: currObj.finger
        });
    }
    document.getElementById('currentNoteTechniqueTip').textContent =
        currObj.tip || `${getFingerLabel(currObj.finger)} en traste ${currObj.fret}`;

    // 2. Panel "Próxima Nota / Acorde"
    document.getElementById('nextSectionBadge').textContent =
        nextIdx === 0 ? 'Vuelta al inicio (Repetición)' : (nextObj.section || 'Siguiente paso');

    const nextShapeBadge = document.getElementById('nextShapeBadge');
    if (nextChord) {
        document.getElementById('nextNoteClassic').textContent = nextChord.classic;
        document.getElementById('nextNoteAnglo').textContent = nextChord.anglo;
        document.getElementById('nextNotePositionText').textContent =
            `${nextChord.fullNameClassic} · ${nextChord.shapeType}`;
        nextShapeBadge.textContent = nextChord.shapeType;
        nextShapeBadge.className = `badge ${getChordTypeBadgeClass(nextChord)}`;
        document.getElementById('nextDiagramHost').innerHTML = renderChordDiagramSVG(nextChord, { size: 'sm', showBottomNotes: false });
    } else {
        document.getElementById('nextNoteClassic').textContent = nextInfo.fullClassic;
        document.getElementById('nextNoteAnglo').textContent = nextInfo.fullAnglo;
        document.getElementById('nextNotePositionText').textContent =
            `${nextObj.string}ª Cuerda · Traste ${nextObj.fret} (${getFingerLabel(nextObj.finger)})`;
        nextShapeBadge.textContent = 'Nota / Riff';
        nextShapeBadge.className = 'badge badge-neutral';
        document.getElementById('nextDiagramHost').innerHTML = renderSingleNoteDiagramSVG({
            string: nextObj.string,
            fret: nextObj.fret,
            finger: nextObj.finger
        });
    }
    document.getElementById('nextNoteTechniqueTip').textContent =
        nextObj.tip || `Prepara ${getFingerLabel(nextObj.finger)}`;

    // 3. Rasgueo activo
    const strumDir = currObj.strum || '↓';
    const arrowEl = document.getElementById('activeStrumArrowBig');
    const labelEl = document.getElementById('activeStrumLabelText');
    arrowEl.textContent = strumDir;
    if (strumDir === '↑') {
        arrowEl.style.color = 'var(--accent-teal-bright)';
        labelEl.textContent = 'Rasgueo hacia ARRIBA (↑)';
    } else {
        arrowEl.style.color = 'var(--accent-amber-bright)';
        labelEl.textContent = 'Rasgueo hacia ABAJO (↓)';
    }

    renderStrumPatternGrid();
    renderAllSongNotesTrack();

    const pct = Math.round(((idx + 1) / total) * 100);
    document.getElementById('songProgressBar').style.width = `${pct}%`;
    document.getElementById('songProgressPctText').textContent = `${pct}%`;
}

function renderStrumPatternGrid() {
    const container = document.getElementById('strumPatternGrid');
    if (!container) return;
    container.innerHTML = '';

    const pattern = state.song.strumPattern || ['↓', '•', '↓', '↑', '•', '↑', '↓', '↑'];
    const tsConfig = TIME_SIGNATURES[state.song.timeSignature] || TIME_SIGNATURES['4/4'];
    const labels = tsConfig?.stepLabels || ['1', 'y', '2', 'y', '3', 'y', '4', 'y'];
    container.style.gridTemplateColumns = pattern.length === 6
        ? 'repeat(3, minmax(0, 1fr))'
        : 'repeat(4, minmax(0, 1fr))';

    pattern.forEach((symbol, i) => {
        const isActive = i === (state.strumSubBeatIndex % pattern.length);
        const cell = document.createElement('div');
        cell.className = `strum-step-cell ${isActive ? 'is-active' : ''}`;
        cell.style.padding = '0.45rem 0.25rem';
        const colorCls = symbol === '↓' ? 'sym-down' : symbol === '↑' ? 'sym-up' : 'sym-rest';
        cell.innerHTML = `
            <span class="strum-step-count">${labels[i] || (i + 1)}</span>
            <span class="mono ${colorCls}" style="font-size:1.15rem; font-weight:900;">${symbol}</span>
        `;
        container.appendChild(cell);
    });
}

function renderAllSongNotesTrack() {
    const track = document.getElementById('allSongNotesTrack');
    if (!track) return;
    track.innerHTML = '';

    state.song.notes.forEach((noteItem, idx) => {
        const midi = getMidiFromStringFret(noteItem.string, noteItem.fret);
        const info = getNoteInfoFromMidi(midi);
        const chord = noteItem.chordId ? getChordById(noteItem.chordId) : null;

        const isCurrent = idx === state.currentNoteIndex;
        const isNext = idx === (state.currentNoteIndex + 1) % state.song.notes.length;
        const isDone = idx < state.currentNoteIndex;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = [
            'note-step-btn',
            isCurrent ? 'is-current' : '',
            !isCurrent && isNext ? 'is-next' : '',
            !isCurrent && !isNext && isDone ? 'is-done' : ''
        ].filter(Boolean).join(' ');

        const topRight = noteItem.strum === '↑'
            ? `<span style="color:var(--accent-teal-bright); font-weight:900;">↑</span>`
            : `<span style="color:var(--accent-amber-bright); font-weight:900;">↓</span>`;

        btn.innerHTML = `
            <div class="mono" style="display:flex; justify-content:space-between; font-size:0.68rem; opacity:0.8;">
                <span>#${idx + 1} · ${chord ? chord.shapeType : `${noteItem.string}ªC`}</span>
                ${topRight}
            </div>
            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:0.25rem;">
                <strong style="font-size:0.9rem;">${chord ? chord.classic : info.classic}</strong>
                <span class="mono" style="font-size:0.75rem; color:var(--accent-amber-bright);">${chord ? chord.anglo : info.fullAnglo}</span>
            </div>
            <div class="mono" style="font-size:0.66rem; opacity:0.72;">
                ${chord ? chord.fullNameClassic : `Traste ${noteItem.fret}`}
            </div>
        `;

        btn.addEventListener('click', () => {
            state.currentNoteIndex = idx;
            renderPracticeScreen();
            playStepAudio(noteItem);
        });
        track.appendChild(btn);
    });
}

function setPracticeMode(mode) {
    state.practiceMode = mode;
    const guidedBtn = document.getElementById('modeGuidedBtn');
    const rhythmBtn = document.getElementById('modeRhythmAutoBtn');

    if (mode === 'guided') {
        guidedBtn.classList.add('active-teal');
        rhythmBtn.classList.remove('active');
        stopAutoPlay();
    } else {
        guidedBtn.classList.remove('active-teal');
        rhythmBtn.classList.add('active');
    }
}

function updateBpm(val) {
    state.currentBpm = Math.max(40, Math.min(180, parseInt(val, 10) || 88));
    document.getElementById('practiceBpmSlider').value = state.currentBpm;
    document.getElementById('practiceBpmValue').textContent = state.currentBpm;
    if (state.isAutoPlaying) {
        stopAutoPlay();
        startAutoPlay();
    }
}

function advanceStep(playSound = false) {
    state.currentNoteIndex = (state.currentNoteIndex + 1) % state.song.notes.length;
    renderPracticeScreen();

    const panel = document.getElementById('currentNotePanel');
    panel.classList.remove('beat-active');
    void panel.offsetWidth;
    panel.classList.add('beat-active');

    if (playSound) {
        playStepAudio(state.song.notes[state.currentNoteIndex]);
        const accentInterval = state.song.timeSignature === '6/8' || state.song.timeSignature === '2/4'
            ? 2
            : (state.song.timeSignature === '3/4' ? 3 : 4);
        playMetronomeTick(state.currentNoteIndex % accentInterval === 0 ? 'accent' : 'beat');
    }
}

function startAutoPlay() {
    state.isAutoPlaying = true;
    const btn = document.getElementById('playPauseAutoBtn');
    btn.textContent = '⏸ Pausar Ritmo';
    btn.className = 'btn btn-teal';

    const intervalMs = (60 / state.currentBpm) * 1000;
    const accentInterval = state.song.timeSignature === '6/8' || state.song.timeSignature === '2/4'
        ? 2
        : (state.song.timeSignature === '3/4' ? 3 : 4);
    playStepAudio(state.song.notes[state.currentNoteIndex]);
    playMetronomeTick(state.currentNoteIndex % accentInterval === 0 ? 'accent' : 'beat');

    state.autoPlayTimer = setInterval(() => {
        if (!state.isAutoPlaying) return;
        state.strumSubBeatIndex++;
        advanceStep(true);
    }, intervalMs);
}

function stopAutoPlay() {
    state.isAutoPlaying = false;
    clearInterval(state.autoPlayTimer);
    const btn = document.getElementById('playPauseAutoBtn');
    if (btn) {
        btn.textContent = '▶ Iniciar Ritmo / Auto-Play';
        btn.className = 'btn btn-primary';
    }
}

function initMicrophone() {
    const micBtn = document.getElementById('toggleMicBtn');
    const micDot = document.getElementById('micStatusDot');
    const micText = document.getElementById('micBtnText');
    const liveLabel = document.getElementById('liveMicDetectedNote');

    state.pitchDetector = new GuitarPitchDetector({
        onStateChange(active) {
            if (micText) micText.textContent = active ? 'Micrófono Activo' : 'Activar Micrófono';
            if (micDot) {
                micDot.className = active ? 'mic-live-dot' : '';
                micDot.style.background = active ? '#10b981' : '#0b0e14';
            }
            if (!active && liveLabel) {
                liveLabel.textContent = 'Micrófono desactivado';
            }
        },
        onError(message) {
            showAlert(message);
        },
        onNoteDetected(detectedInfo) {
            if (liveLabel) {
                liveLabel.textContent = `${detectedInfo.fullClassic} / ${detectedInfo.fullAnglo}`;
            }

            const now = performance.now();
            if (state.practiceMode === 'guided' && now - state.lastHitTimestamp > 360) {
                const currObj = state.song.notes[state.currentNoteIndex];
                const targetMidi = getMidiFromStringFret(currObj.string, currObj.fret);
                const targetInfo = getNoteInfoFromMidi(targetMidi);

                if (detectedInfo.noteIndex === targetInfo.noteIndex) {
                    state.lastHitTimestamp = now;
                    advanceStep(false);
                }
            }
        }
    });

    micBtn?.addEventListener('click', () => state.pitchDetector.toggle());
}

function init() {
    const micBtnHtml = `
        <button id="toggleMicBtn" type="button" class="btn btn-teal btn-sm">
            <span id="micStatusDot" style="width:9px; height:9px; border-radius:50%; background:#0b0e14; display:inline-block;"></span>
            <span id="micBtnText">Activar Micrófono</span>
        </button>
    `;
    renderSharedChrome({ activePage: 'library', basePath: '..', rightSlotHtml: micBtnHtml });

    const params = new URLSearchParams(window.location.search);
    const songId = params.get('id');
    state.song = getSongById(songId);

    if (!state.song) {
        showAlert('No se encontró la canción solicitada.');
        return;
    }

    document.title = `${state.song.title} (${state.song.artist}) | GuitarStudio`;
    document.getElementById('practiceSongGenre').textContent = state.song.genre || 'Guitarra';
    document.getElementById('practiceSongDifficulty').textContent = state.song.difficulty || 'Intermedio';
    document.getElementById('practiceSongTuning').textContent = `Afinación: ${state.song.tuning || 'Estándar'}`;
    document.getElementById('practiceSongTitle').textContent = state.song.title;
    document.getElementById('practiceSongArtist').textContent = state.song.artist;
    document.getElementById('practiceTimeSignature').textContent = state.song.timeSignature || '4/4';
    document.getElementById('practiceStrumDescription').textContent = state.song.strumDescription || '';
    document.getElementById('practiceSongTablature').textContent = state.song.tablature || '';
    document.getElementById('practiceSongNotesSummary').textContent = state.song.description || '';

    updateBpm(state.song.bpm || 88);
    renderSongChordsStrip();
    renderPracticeScreen();
    initMicrophone();

    // Controles
    document.getElementById('modeGuidedBtn')?.addEventListener('click', () => setPracticeMode('guided'));
    document.getElementById('modeRhythmAutoBtn')?.addEventListener('click', () => setPracticeMode('rhythm'));
    document.getElementById('practiceBpmSlider')?.addEventListener('input', (e) => updateBpm(e.target.value));
    document.getElementById('resetBpmBtn')?.addEventListener('click', () => updateBpm(state.song.bpm || 88));

    document.getElementById('playPauseAutoBtn')?.addEventListener('click', () => {
        if (state.isAutoPlaying) {
            stopAutoPlay();
        } else {
            setPracticeMode('rhythm');
            startAutoPlay();
        }
    });

    document.getElementById('playCurrentNoteBtn')?.addEventListener('click', () => {
        playStepAudio(state.song.notes[state.currentNoteIndex]);
    });

    document.getElementById('simulateHitBtn')?.addEventListener('click', () => {
        playStepAudio(state.song.notes[state.currentNoteIndex]);
        advanceStep(false);
    });

    document.getElementById('restartSongBtn')?.addEventListener('click', () => {
        state.currentNoteIndex = 0;
        state.strumSubBeatIndex = 0;
        renderPracticeScreen();
        playStepAudio(state.song.notes[0]);
    });

    document.getElementById('closeAlertBtn')?.addEventListener('click', () => {
        document.getElementById('statusAlert')?.classList.add('hidden');
    });
}

window.addEventListener('DOMContentLoaded', init);
