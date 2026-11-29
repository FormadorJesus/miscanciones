/**
 * ============================================================================
 * DETECCIÓN DE TONO EN TIEMPO REAL POR MICRÓFONO (NSDF / MCLEOD)
 * ============================================================================
 */

import { getAudioContext } from './audio-engine.js';
import { freqToMidiFloat, getNoteInfoFromMidi } from './music-theory.js';

export class GuitarPitchDetector {
    constructor({ onNoteDetected, onError, onStateChange, noiseGate = 0.012 } = {}) {
        this.onNoteDetected = onNoteDetected;
        this.onError = onError;
        this.onStateChange = onStateChange;
        this.noiseGate = noiseGate;

        this.analyser = null;
        this.micStream = null;
        this.isActive = false;
        this.rafId = null;
        this.timeBuf = null;
    }

    async toggle() {
        if (this.isActive) {
            this.stop();
            return false;
        }
        return this.start();
    }

    async start() {
        try {
            const ctx = getAudioContext();
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    autoGainControl: false,
                    noiseSuppression: false
                }
            });

            this.micStream = stream;
            this.analyser = ctx.createAnalyser();
            this.analyser.fftSize = 4096;
            this.timeBuf = new Float32Array(this.analyser.fftSize);

            const source = ctx.createMediaStreamSource(stream);
            source.connect(this.analyser);

            this.isActive = true;
            this.onStateChange?.(true);
            this._loop();
            return true;
        } catch (err) {
            this.isActive = false;
            this.onStateChange?.(false);
            this.onError?.(
                'No se pudo acceder al micrófono. Verifica los permisos del navegador (HTTPS / GitHub Pages) o usa el botón "Simular Acierto".',
                err
            );
            return false;
        }
    }

    stop() {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        if (this.micStream) {
            this.micStream.getTracks().forEach(track => track.stop());
            this.micStream = null;
        }
        this.isActive = false;
        this.onStateChange?.(false);
    }

    _loop() {
        const tick = () => {
            if (!this.isActive || !this.analyser) return;
            this.rafId = requestAnimationFrame(tick);

            this.analyser.getFloatTimeDomainData(this.timeBuf);
            const ctx = getAudioContext();
            const freq = this._detectPitchNSDF(this.timeBuf, ctx.sampleRate);

            if (freq && freq >= 72 && freq <= 1250) {
                const midi = Math.round(freqToMidiFloat(freq));
                const noteInfo = getNoteInfoFromMidi(midi);
                this.onNoteDetected?.(noteInfo, freq);
            }
        };
        tick();
    }

    _detectPitchNSDF(buffer, sampleRate) {
        const len = Math.min(buffer.length, 2048);
        let rms = 0;
        for (let i = 0; i < len; i++) {
            rms += buffer[i] * buffer[i];
        }
        rms = Math.sqrt(rms / len);
        if (rms < this.noiseGate) return null;

        const minTau = Math.floor(sampleRate / 1200);
        const maxTau = Math.min(Math.floor(sampleRate / 72), Math.floor(len / 2));
        const nsdf = new Float32Array(maxTau + 1);

        for (let tau = minTau; tau <= maxTau; tau++) {
            let acf = 0;
            let div = 0;
            const limit = len - tau;
            for (let i = 0; i < limit; i++) {
                const a = buffer[i];
                const b = buffer[i + tau];
                acf += a * b;
                div += a * a + b * b;
            }
            nsdf[tau] = div > 0 ? (2 * acf) / div : 0;
        }

        let maxVal = 0;
        for (let tau = minTau; tau <= maxTau; tau++) {
            if (nsdf[tau] > maxVal) maxVal = nsdf[tau];
        }
        if (maxVal < 0.58) return null;

        const thresh = Math.max(0.58, maxVal * 0.8);
        let bestTau = -1;
        for (let tau = minTau + 1; tau < maxTau; tau++) {
            if (nsdf[tau] >= thresh && nsdf[tau] > nsdf[tau - 1] && nsdf[tau] >= nsdf[tau + 1]) {
                bestTau = tau;
                break;
            }
        }
        if (bestTau === -1) return null;
        return sampleRate / bestTau;
    }
}
