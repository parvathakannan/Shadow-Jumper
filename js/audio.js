/**
 * Phase 21: Procedural Web Audio API sound engine for background music
 * and atmospheric sound effects with individual Music & SFX controls.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.musicTimer = null;
    this.step = 0;
  }

  #ensureContext() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startMusic() {
    if (!this.musicEnabled || this.musicTimer) return;
    const notes = [146.83, 174.61, 220.0, 261.63, 220.0, 174.61]; // D minor dark ambient
    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled) return;
      try {
        const ctx = this.#ensureContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(notes[this.step % notes.length], ctx.currentTime);
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.85);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.9);
        this.step += 1;
      } catch {
        // Ignore if blocked before user gesture
      }
    }, 900);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  setMusic(enabled) {
    this.musicEnabled = enabled;
    if (enabled) this.startMusic();
    else this.stopMusic();
  }

  setSfx(enabled) {
    this.sfxEnabled = enabled;
  }

  #tone(freqStart, freqEnd, duration, type = "sine", volume = 0.08) {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.#ensureContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + duration);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore audio errors
    }
  }

  playJump() {
    this.#tone(240, 520, 0.12, "sine", 0.07);
  }

  playSwitch() {
    this.#tone(440, 880, 0.18, "triangle", 0.09);
  }

  playPortal() {
    this.#tone(680, 220, 0.25, "sine", 0.09);
  }

  playHazard() {
    this.#tone(180, 65, 0.22, "sawtooth", 0.07);
  }

  playVictory() {
    if (!this.sfxEnabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      setTimeout(() => this.#tone(freq, freq * 1.02, 0.22, "triangle", 0.09), i * 110);
    });
  }
}
