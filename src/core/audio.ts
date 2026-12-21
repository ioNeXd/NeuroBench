/**
 * Zero-asset procedural Web Audio API sound synthesizer & Web Vibration haptics.
 * Designed for low-latency cognitive benchmarks with soft ADSR envelopes so sounds
 * feel crisp and musical without ear fatigue.
 */

const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

class SensoryEngine {
  private ctx: AudioContext | null = null;
  public soundEnabled = true;
  public hapticsEnabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.soundEnabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    peakGain = 0.09,
    delaySec = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public vibrate(pattern: number | number[]): void {
    if (!this.hapticsEnabled || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported browsers
      }
    }
  }

  public click(): void {
    this.playTone(520, 0.045, 'triangle', 0.06);
    this.vibrate(8);
  }

  public hit(combo = 0): void {
    const idx = Math.min(PENTATONIC_HZ.length - 1, Math.max(0, combo % PENTATONIC_HZ.length));
    this.playTone(PENTATONIC_HZ[idx], 0.11, 'sine', 0.09);
    this.vibrate(10);
  }

  public success(): void {
    this.hit(4);
  }

  public tone(freq: number, durationSec = 0.08, peakGain = 0.09): void {
    this.playTone(freq, durationSec, 'sine', peakGain);
  }

  public sequenceNote(tileIndex: number): void {
    const freq = PENTATONIC_HZ[tileIndex % PENTATONIC_HZ.length];
    this.playTone(freq, 0.22, 'sine', 0.11);
  }

  public metronome(accent = false): void {
    this.playTone(accent ? 880 : 540, 0.065, 'triangle', accent ? 0.13 : 0.09);
  }

  public auditoryCue(): void {
    // Pure crisp 660Hz cue for Auditory Reaction test (forces audio context even if muted only when user starts auditory test? Respect soundEnabled; auditory test reminds user if muted)
    this.playTone(660, 0.18, 'sine', 0.15);
  }

  public error(): void {
    this.playTone(175, 0.16, 'triangle', 0.09);
    this.playTone(145, 0.16, 'sine', 0.07, 0.05);
    this.vibrate([22, 35, 22]);
  }

  public levelUp(): void {
    this.playTone(392, 0.12, 'sine', 0.08, 0);
    this.playTone(523.25, 0.14, 'sine', 0.09, 0.07);
    this.playTone(659.25, 0.22, 'sine', 0.1, 0.14);
    this.vibrate([12, 24, 18]);
  }

  public recordFanfare(): void {
    this.playTone(392, 0.14, 'sine', 0.09, 0);
    this.playTone(493.88, 0.14, 'sine', 0.09, 0.08);
    this.playTone(587.33, 0.14, 'sine', 0.09, 0.16);
    this.playTone(783.99, 0.34, 'sine', 0.11, 0.24);
    this.vibrate([15, 25, 15, 25, 25]);
  }
}

export const sensory = new SensoryEngine();
