/**
 * ============================================================================
 * MOTOR DE AUDIO WEB AUDIO API (SINTETIZADOR DE GUITARRA Y METRÓNOMO)
 * ============================================================================
 */

import { getMidiFromStringFret, midiToFreq } from './music-theory.js';

let audioCtx = null;
let noiseBuffer = null;

export function getAudioContext() {
    if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

function getNoiseBuffer(ctx) {
    if (noiseBuffer) return noiseBuffer;
    const bufferSize = ctx.sampleRate * 0.25;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
}

function createSoftClipCurve(amount = 18) {
    const samples = 256;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
}

/**
 * Sintetiza una nota individual de guitarra con envolvente de pulsación natural.
 */
export function playMidiNote(midi, {
    duration = 1.0,
    volume = 0.24,
    startTime = null,
    overdrive = false
} = {}) {
    const ctx = getAudioContext();
    const now = startTime ?? ctx.currentTime;
    const freq = midiToFreq(midi);

    const oscMain = ctx.createOscillator();
    const oscHarmonic = ctx.createOscillator();
    const harmonicGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    oscMain.type = overdrive ? 'sawtooth' : 'triangle';
    oscHarmonic.type = 'sawtooth';
    oscMain.frequency.setValueAtTime(freq, now);
    oscHarmonic.frequency.setValueAtTime(freq * 2, now);

    harmonicGain.gain.setValueAtTime(overdrive ? 0.28 : 0.14, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * (overdrive ? 7 : 5.5), 4200), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 320), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    oscMain.connect(filter);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(filter);

    if (overdrive) {
        const shaper = ctx.createWaveShaper();
        shaper.curve = createSoftClipCurve(24);
        shaper.oversample = '2x';
        filter.connect(shaper);
        shaper.connect(gain);
    } else {
        filter.connect(gain);
    }

    gain.connect(ctx.destination);

    oscMain.start(now);
    oscHarmonic.start(now);
    oscMain.stop(now + duration + 0.04);
    oscHarmonic.stop(now + duration + 0.04);
}

/**
 * Rasguea un acorde completo respetando la dirección de púa (down / up) y carácter (Power Chord / Abierto).
 */
export function playChord(chord, {
    direction = 'down',
    accent = false,
    duration = 1.25,
    volume = 0.15
} = {}) {
    if (!chord || !Array.isArray(chord.frets)) return;
    const ctx = getAudioContext();
    const baseTime = ctx.currentTime;

    // Recopilar cuerdas activas en orden 6ª -> 1ª
    const activeMidis = [];
    chord.frets.forEach((fret, idx) => {
        if (fret >= 0) {
            const stringNum = 6 - idx;
            activeMidis.push(getMidiFromStringFret(stringNum, fret));
        }
    });

    if (activeMidis.length === 0) return;

    const ordered = direction === 'up' ? [...activeMidis].reverse() : activeMidis;
    const staggerSec = direction === 'up' ? 0.017 : 0.023;
    const perNoteVolume = (volume * (accent ? 1.28 : 1.0)) / Math.sqrt(ordered.length / 2.2);
    const isDrive = Boolean(chord.isPowerChord);

    ordered.forEach((midi, i) => {
        playMidiNote(midi, {
            duration: isDrive ? Math.min(duration, 0.85) : duration,
            volume: Math.min(perNoteVolume, 0.24),
            startTime: baseTime + i * staggerSec,
            overdrive: isDrive
        });
    });
}

/**
 * Reproduce un golpe percusivo / muteado de cuerdas (Chuck / Palm Mute).
 */
export function playMutedStrum(accent = false) {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Ruido filtrado (chasquido de púa sobre cuerdas silenciadas)
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1450, now);
    bandpass.Q.setValueAtTime(1.4, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(accent ? 0.26 : 0.18, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    src.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    src.start(now);
    src.stop(now + 0.085);

    // Golpe grave apagado del cuerpo de las cuerdas
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'triangle';
    thumpOsc.frequency.setValueAtTime(130, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(55, now + 0.06);
    thumpGain.gain.setValueAtTime(0.16, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.07);
}

/**
 * Metrónomo preciso con 3 niveles: 'accent' (pulso 1), 'beat' (pulso normal), 'sub' (contratiempo).
 */
export function playMetronomeTick(level = 'beat') {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    let freq = 760;
    let vol = 0.11;
    let dur = 0.045;

    if (level === 'accent' || level === true) {
        freq = 1120;
        vol = 0.16;
        dur = 0.055;
    } else if (level === 'sub') {
        freq = 540;
        vol = 0.055;
        dur = 0.032;
    }

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
}
