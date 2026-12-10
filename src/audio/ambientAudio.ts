import type { AudioMood, SoundEffectId } from '../story/types';

interface ChordVoicing {
  /** Low warm pad notes (Hz) */
  pad: [number, number];
  /** Lyrical upper felt-piano melody pool for this harmony */
  melody: number[];
}

// 8-chord evolving progressions per mood so harmonies breathe and evolve over ~60s cycles without harshness or repetition
const MOOD_PROGRESSIONS: Record<AudioMood, ChordVoicing[]> = {
  title: [
    { pad: [146.83, 220.0], melody: [329.63, 349.23, 440.0, 523.25] }, // Dm9
    { pad: [116.54, 174.61], melody: [293.66, 349.23, 440.0, 329.63] }, // Bbmaj7
    { pad: [130.81, 196.0], melody: [329.63, 392.0, 440.0, 293.66] }, // C6/9
    { pad: [110.0, 164.81], melody: [261.63, 329.63, 392.0, 329.63] }, // Am7
    { pad: [174.61, 220.0], melody: [329.63, 392.0, 440.0, 523.25] }, // Fmaj7
    { pad: [196.0, 233.08], melody: [293.66, 349.23, 440.0, 349.23] }, // Gm9
    { pad: [146.83, 220.0], melody: [261.63, 293.66, 349.23, 329.63] }, // Dm7
    { pad: [110.0, 164.81], melody: [293.66, 329.63, 261.63, 220.0] }, // Asus4 -> Am
  ],
  kitchen: [
    { pad: [146.83, 220.0], melody: [349.23, 329.63, 293.66, 440.0] }, // Dm9
    { pad: [174.61, 261.63], melody: [329.63, 392.0, 440.0, 349.23] }, // Fmaj9
    { pad: [130.81, 196.0], melody: [293.66, 329.63, 392.0, 440.0] }, // Csus2
    { pad: [116.54, 174.61], melody: [293.66, 329.63, 349.23, 440.0] }, // Bbmaj7
    { pad: [196.0, 293.66], melody: [349.23, 392.0, 440.0, 349.23] }, // Gm7
    { pad: [146.83, 220.0], melody: [329.63, 293.66, 261.63, 329.63] }, // Dm7
    { pad: [116.54, 174.61], melody: [261.63, 293.66, 329.63, 293.66] }, // Bbadd9
    { pad: [110.0, 164.81], melody: [261.63, 293.66, 329.63, 220.0] }, // Am7
  ],
  hallway: [
    { pad: [146.83, 220.0], melody: [329.63, 349.23, 293.66, 440.0] }, // Dm9
    { pad: [130.81, 196.0], melody: [293.66, 349.23, 329.63, 261.63] }, // Csus4
    { pad: [116.54, 174.61], melody: [329.63, 293.66, 261.63, 349.23] }, // Bbmaj7#11
    { pad: [110.0, 164.81], melody: [293.66, 329.63, 261.63, 246.94] }, // Am9
    { pad: [123.47, 174.61], melody: [293.66, 329.63, 392.0, 349.23] }, // Bdim/Dm6
    { pad: [146.83, 220.0], melody: [349.23, 329.63, 293.66, 261.63] }, // Dm7
    { pad: [196.0, 233.08], melody: [293.66, 329.63, 349.23, 293.66] }, // Gm9
    { pad: [110.0, 146.83], melody: [261.63, 293.66, 220.0, 261.63] }, // A/D hushed
  ],
  bedroom: [
    { pad: [130.81, 196.0], melody: [329.63, 392.0, 440.0, 329.63] }, // Cmaj7
    { pad: [110.0, 164.81], melody: [293.66, 329.63, 392.0, 440.0] }, // Am9
    { pad: [174.61, 220.0], melody: [329.63, 349.23, 440.0, 392.0] }, // Fmaj7
    { pad: [146.83, 220.0], melody: [293.66, 329.63, 349.23, 329.63] }, // Dm9
    { pad: [196.0, 246.94], melody: [293.66, 329.63, 392.0, 329.63] }, // G6
    { pad: [110.0, 164.81], melody: [261.63, 293.66, 329.63, 392.0] }, // Am7
    { pad: [174.61, 261.63], melody: [329.63, 293.66, 261.63, 329.63] }, // Fadd9
    { pad: [146.83, 220.0], melody: [261.63, 293.66, 329.63, 220.0] }, // Dm7
  ],
  porch: [
    { pad: [110.0, 164.81], melody: [293.66, 329.63, 392.0, 329.63] }, // Am9
    { pad: [146.83, 220.0], melody: [329.63, 349.23, 293.66, 261.63] }, // Dm9
    { pad: [174.61, 220.0], melody: [329.63, 392.0, 349.23, 293.66] }, // Fmaj7
    { pad: [164.81, 246.94], melody: [293.66, 329.63, 392.0, 349.23] }, // Em7
    { pad: [116.54, 174.61], melody: [293.66, 349.23, 329.63, 261.63] }, // Bbmaj7
    { pad: [130.81, 196.0], melody: [293.66, 329.63, 392.0, 293.66] }, // Csus2
    { pad: [146.83, 220.0], melody: [261.63, 293.66, 329.63, 293.66] }, // Dm7
    { pad: [110.0, 164.81], melody: [246.94, 261.63, 293.66, 220.0] }, // Am9
  ],
  greenhouse: [
    { pad: [196.0, 233.08], melody: [293.66, 349.23, 440.0, 392.0] }, // Gm9
    { pad: [155.56, 233.08], melody: [293.66, 349.23, 392.0, 349.23] }, // Ebmaj7
    { pad: [130.81, 196.0], melody: [293.66, 311.13, 392.0, 349.23] }, // Cm9
    { pad: [146.83, 220.0], melody: [293.66, 349.23, 392.0, 293.66] }, // Dm7
    { pad: [116.54, 174.61], melody: [293.66, 349.23, 440.0, 349.23] }, // Bbmaj7
    { pad: [155.56, 233.08], melody: [261.63, 293.66, 349.23, 293.66] }, // Eb6
    { pad: [130.81, 196.0], melody: [293.66, 311.13, 349.23, 293.66] }, // Cm7
    { pad: [146.83, 220.0], melody: [261.63, 293.66, 329.63, 220.0] }, // Dsus4
  ],
  memory_red: [
    { pad: [110.0, 146.83], melody: [261.63, 293.66, 311.13, 293.66] }, // Dark Dm/A
    { pad: [116.54, 146.83], melody: [261.63, 293.66, 349.23, 329.63] }, // Bbmaj7/D
    { pad: [98.0, 146.83], melody: [233.08, 293.66, 329.63, 293.66] }, // Gm6
    { pad: [110.0, 155.56], melody: [261.63, 293.66, 329.63, 261.63] }, // A/Eb suspended
    { pad: [146.83, 220.0], melody: [329.63, 349.23, 311.13, 293.66] }, // Dm tension
    { pad: [116.54, 174.61], melody: [261.63, 293.66, 329.63, 261.63] }, // Bbadd9
    { pad: [130.81, 196.0], melody: [293.66, 311.13, 349.23, 293.66] }, // Cm9
    { pad: [110.0, 146.83], melody: [246.94, 261.63, 220.0, 261.63] }, // Deep hush
  ],
  pier: [
    { pad: [174.61, 261.63], melody: [329.63, 392.0, 440.0, 523.25] }, // Fmaj9 luminous
    { pad: [130.81, 196.0], melody: [329.63, 392.0, 440.0, 493.88] }, // Cmaj7
    { pad: [146.83, 220.0], melody: [329.63, 349.23, 440.0, 392.0] }, // Dm9
    { pad: [116.54, 174.61], melody: [293.66, 349.23, 392.0, 440.0] }, // Bbmaj9
    { pad: [174.61, 220.0], melody: [392.0, 440.0, 523.25, 440.0] }, // Fadd9
    { pad: [164.81, 246.94], melody: [329.63, 392.0, 440.0, 392.0] }, // Em7
    { pad: [146.83, 220.0], melody: [329.63, 349.23, 392.0, 329.63] }, // Dm7
    { pad: [130.81, 196.0], melody: [293.66, 329.63, 392.0, 329.63] }, // C6
  ],
  hospital: [
    { pad: [146.83, 220.0], melody: [329.63, 293.66, 261.63, 329.63] }, // Still Dm
    { pad: [110.0, 164.81], melody: [261.63, 293.66, 329.63, 261.63] }, // Am7
    { pad: [174.61, 220.0], melody: [329.63, 349.23, 329.63, 261.63] }, // Fmaj7
    { pad: [130.81, 196.0], melody: [293.66, 329.63, 261.63, 246.94] }, // Csus2
    { pad: [116.54, 174.61], melody: [293.66, 329.63, 293.66, 261.63] }, // Bbmaj7
    { pad: [146.83, 220.0], melody: [293.66, 329.63, 349.23, 293.66] }, // Dm9
    { pad: [110.0, 164.81], melody: [261.63, 246.94, 220.0, 261.63] }, // Am
    { pad: [146.83, 220.0], melody: [293.66, 261.63, 220.0, 293.66] }, // Quiet rest
  ],
  dawn: [
    { pad: [174.61, 261.63], melody: [329.63, 392.0, 440.0, 523.25] }, // Fmaj9
    { pad: [130.81, 196.0], melody: [329.63, 392.0, 440.0, 392.0] }, // C6/9
    { pad: [146.83, 220.0], melody: [329.63, 349.23, 440.0, 392.0] }, // Dm9
    { pad: [116.54, 174.61], melody: [293.66, 349.23, 440.0, 392.0] }, // Bbmaj7
    { pad: [174.61, 220.0], melody: [392.0, 440.0, 523.25, 440.0] }, // Fadd9
    { pad: [110.0, 164.81], melody: [329.63, 392.0, 440.0, 329.63] }, // Am7
    { pad: [116.54, 174.61], melody: [293.66, 329.63, 392.0, 349.23] }, // Bbmaj9
    { pad: [130.81, 196.0], melody: [329.63, 392.0, 523.25, 440.0] }, // Warm open C
  ],
};

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private mood: AudioMood = 'title';
  private muted = false;
  private paused = false;
  private started = false;

  private phraseTimer: number | null = null;
  private chordIndex = 0;
  private phraseCount = 0;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.78;
      this.masterGain.connect(this.ctx.destination);

      // Dedicated warm low-passed music bus so piano & pad never sound sharp or harsh
      const warmShelf = this.ctx.createBiquadFilter();
      warmShelf.type = 'lowpass';
      warmShelf.frequency.value = 920;
      warmShelf.Q.value = 0.45;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.62;
      this.musicBus.connect(warmShelf);
      warmShelf.connect(this.masterGain);

      // Dual-tap lush diffused echo for velvety spatial depth
      const delayA = this.ctx.createDelay(1.5);
      delayA.delayTime.value = 0.47;
      const delayB = this.ctx.createDelay(1.5);
      delayB.delayTime.value = 0.73;

      const fbA = this.ctx.createGain();
      fbA.gain.value = 0.24;
      const fbB = this.ctx.createGain();
      fbB.gain.value = 0.22;

      const echoFilter = this.ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 640;

      warmShelf.connect(delayA);
      delayA.connect(echoFilter);
      echoFilter.connect(fbA);
      fbA.connect(delayB);
      delayB.connect(fbB);
      fbB.connect(delayA);
      echoFilter.connect(this.masterGain);

      // Dedicated SFX bus
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.85;
      this.sfxBus.connect(this.masterGain);

      this.createNoiseBuffer();
      this.setupRainLayer();
      this.applyRainForMood(this.mood);
    }

    if (this.ctx.state === 'suspended' && !this.paused) {
      this.ctx.resume().catch(() => {});
    }

    if (!this.started) {
      this.started = true;
      this.scheduleNextBar();
    }
  }

  private createNoiseBuffer(): void {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.28;
    }
    this.noiseBuffer = buffer;
  }

  private setupRainLayer(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 780;
    filter.Q.value = 0.55;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.rainSource = source;
    this.rainGain = gain;
  }

  private applyRainForMood(mood: AudioMood): void {
    if (!this.ctx || !this.rainGain) return;
    const now = this.ctx.currentTime;
    const targetRain =
      mood === 'porch'
        ? 0.12
        : mood === 'greenhouse'
        ? 0.15
        : mood === 'memory_red'
        ? 0.18
        : mood === 'hospital'
        ? 0.09
        : 0.0;
    this.rainGain.gain.cancelScheduledValues(now);
    this.rainGain.gain.setTargetAtTime(targetRain, now, 1.4);
  }

  public setMood(nextMood: AudioMood): void {
    if (this.mood !== nextMood) {
      this.mood = nextMood;
      this.chordIndex = 0;
    }
    this.applyRainForMood(nextMood);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, now, 0.08);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (!this.ctx) return;
    if (paused) {
      this.ctx.suspend().catch(() => {});
    } else if (!this.muted) {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Evolving musical phrase scheduler:
   * Advances through an 8-chord progression, pairing gentle breathing felt pads with
   * unhurried, rubato 1–3 note lyrical phrases and occasional silent rest measures.
   */
  private scheduleNextBar(): void {
    if (this.phraseTimer !== null) {
      window.clearTimeout(this.phraseTimer);
    }

    const barMs =
      this.mood === 'memory_red'
        ? 6400
        : this.mood === 'hospital'
        ? 7800
        : 6900;
    const rubato = (Math.random() - 0.5) * 900;

    this.phraseTimer = window.setTimeout(() => {
      if (this.ctx && this.ctx.state === 'running' && !this.muted && !this.paused) {
        this.playEvolvingBar();
      }
      this.scheduleNextBar();
    }, barMs + rubato);
  }

  private playEvolvingBar(): void {
    if (!this.ctx || !this.musicBus) return;

    const progression = MOOD_PROGRESSIONS[this.mood];
    const chord = progression[this.chordIndex % progression.length];
    this.chordIndex = (this.chordIndex + 1) % progression.length;
    this.phraseCount += 1;

    const now = this.ctx.currentTime;

    // 1. Soft breathing ambient pad chord (pure sine warmth, slow swell & exhale)
    chord.pad.forEach((freq, idx) => {
      this.playPadVoice(freq, now + idx * 0.22, 7.6, idx === 0 ? 0.032 : 0.022);
    });

    // 2. Every 4th bar, let pure silence & reverb breathe so the score never feels busy or repetitive
    if (this.phraseCount % 5 === 0) {
      return;
    }

    // 3. Lyrical 2–3 note felt-piano motif with gentle rubato timing
    const noteCount = this.mood === 'hospital' ? 1 : Math.random() < 0.45 ? 2 : 3;
    let offset = 0.65 + Math.random() * 0.6;
    let lastNoteIdx = -1;

    for (let i = 0; i < noteCount; i += 1) {
      let noteIdx = Math.floor(Math.random() * chord.melody.length);
      if (noteIdx === lastNoteIdx) {
        noteIdx = (noteIdx + 1) % chord.melody.length;
      }
      lastNoteIdx = noteIdx;

      const freq = chord.melody[noteIdx];
      const velocity = (0.042 + Math.random() * 0.018) * (i === 0 ? 1 : 0.85);
      this.playFeltPianoNote(freq, now + offset, velocity);
      offset += 1.35 + Math.random() * 1.15;
    }
  }

  private playPadVoice(freq: number, startTime: number, duration: number, peak: number): void {
    if (!this.ctx || !this.musicBus) return;

    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    oscA.type = 'sine';
    oscA.frequency.setValueAtTime(freq, startTime);

    // Tiny gentle detune (+2.4 cents) for warm analog choir/string breath
    oscB.type = 'sine';
    oscB.frequency.setValueAtTime(freq * 1.0014, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + duration * 0.36);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscA.connect(env);
    oscB.connect(env);
    env.connect(this.musicBus);

    oscA.start(startTime);
    oscB.start(startTime);
    oscA.stop(startTime + duration + 0.1);
    oscB.stop(startTime + duration + 0.1);
  }

  private playFeltPianoNote(freq: number, startTime: number, peak: number): void {
    if (!this.ctx || !this.musicBus) return;

    const fundamental = this.ctx.createOscillator();
    const softOvertone = this.ctx.createOscillator();
    const overtoneGain = this.ctx.createGain();
    const noteFilter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, startTime);

    softOvertone.type = 'sine';
    softOvertone.frequency.setValueAtTime(freq * 2, startTime);
    overtoneGain.gain.value = 0.08; // Ultra-gentle woody harmonic, zero harshness

    noteFilter.type = 'lowpass';
    noteFilter.frequency.setValueAtTime(860, startTime);
    noteFilter.frequency.exponentialRampToValueAtTime(340, startTime + 4.4);

    // Feathered felt-hammer attack (110ms) + natural 5s bloom
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + 0.11);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 5.2);

    fundamental.connect(noteFilter);
    softOvertone.connect(overtoneGain);
    overtoneGain.connect(noteFilter);
    noteFilter.connect(env);
    env.connect(this.musicBus);

    fundamental.start(startTime);
    softOvertone.start(startTime);
    fundamental.stop(startTime + 5.4);
    softOvertone.stop(startTime + 5.4);
  }

  public playTypewriterTick(): void {
    if (!this.ctx || !this.sfxBus || this.muted || this.paused) return;
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    const baseFreq = 340 + (Math.random() - 0.5) * 60;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.02);

    filter.type = 'lowpass';
    filter.frequency.value = 540;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.011, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.sfxBus);

    osc.start(now);
    osc.stop(now + 0.03);
  }

  public playClueChime(): void {
    if (!this.ctx || !this.musicBus || this.muted || this.paused) return;
    this.unlock();
    const now = this.ctx.currentTime;
    this.playFeltPianoNote(392.0, now, 0.048);
    this.playFeltPianoNote(523.25, now + 0.16, 0.038);
  }

  public playFlashbackSwell(): void {
    if (!this.ctx || !this.sfxBus || this.muted || this.paused) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 2.1);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.085, now + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    osc.connect(env);
    env.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 2.5);
  }

  public playChoiceConfirm(): void {
    if (!this.ctx || !this.musicBus || this.muted || this.paused) return;
    const now = this.ctx.currentTime;
    this.playFeltPianoNote(293.66, now, 0.044);
    this.playFeltPianoNote(349.23, now + 0.09, 0.036);
  }

  /**
   * Plays rich, word-synced narrative procedural sound effects (chair scrape, thunder,
   * door latch, tape click/beep, shattering clay pot, footsteps, breeze, hospital monitor, etc.).
   */
  public playSfx(id: SoundEffectId): void {
    this.unlock();
    if (!this.ctx || !this.sfxBus || this.muted || this.paused) return;
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;

    switch (id) {
      case 'chair_scrape': {
        // Woody resonant friction drag across floorboards
        if (this.noiseBuffer) {
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(240, now);
          bp.frequency.linearRampToValueAtTime(410, now + 0.22);
          bp.frequency.linearRampToValueAtTime(190, now + 0.52);
          bp.Q.value = 5.5;

          const env = this.ctx.createGain();
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.18, now + 0.08);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

          src.connect(bp);
          bp.connect(env);
          env.connect(this.sfxBus);
          src.start(now);
          src.stop(now + 0.62);
        }
        const wood = this.ctx.createOscillator();
        const wEnv = this.ctx.createGain();
        wood.type = 'sawtooth';
        wood.frequency.setValueAtTime(135, now);
        wood.frequency.linearRampToValueAtTime(168, now + 0.25);
        wood.frequency.linearRampToValueAtTime(112, now + 0.48);
        const wLp = this.ctx.createBiquadFilter();
        wLp.type = 'lowpass';
        wLp.frequency.value = 320;
        wEnv.gain.setValueAtTime(0.0001, now);
        wEnv.gain.linearRampToValueAtTime(0.045, now + 0.06);
        wEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        wood.connect(wLp);
        wLp.connect(wEnv);
        wEnv.connect(this.sfxBus);
        wood.start(now);
        wood.stop(now + 0.54);
        break;
      }

      case 'door_latch': {
        // Crisp two-stage metallic latch click + muted handle turn
        [0, 0.13].forEach((offset, i) => {
          if (!this.ctx || !this.sfxBus) return;
          const osc = this.ctx.createOscillator();
          const env = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(i === 0 ? 740 : 480, now + offset);
          osc.frequency.exponentialRampToValueAtTime(150, now + offset + 0.06);
          env.gain.setValueAtTime(0.0001, now + offset);
          env.gain.linearRampToValueAtTime(0.075, now + offset + 0.008);
          env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.08);
          osc.connect(env);
          env.connect(this.sfxBus);
          osc.start(now + offset);
          osc.stop(now + offset + 0.09);
        });
        break;
      }

      case 'floorboard_creak':
      case 'wardrobe_creak': {
        const osc = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const env = this.ctx.createGain();
        osc.type = 'sawtooth';
        const startF = id === 'wardrobe_creak' ? 195 : 120;
        osc.frequency.setValueAtTime(startF, now);
        osc.frequency.linearRampToValueAtTime(startF * 1.24, now + 0.24);
        osc.frequency.linearRampToValueAtTime(startF * 0.85, now + 0.55);
        lp.type = 'lowpass';
        lp.frequency.value = 340;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.036, now + 0.12);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
        osc.connect(lp);
        lp.connect(env);
        env.connect(this.sfxBus);
        osc.start(now);
        osc.stop(now + 0.66);
        break;
      }

      case 'water_pour': {
        if (!this.noiseBuffer) break;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(620, now);
        bp.frequency.linearRampToValueAtTime(1080, now + 1.1);
        bp.Q.value = 2.2;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.11, now + 0.22);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
        src.connect(bp);
        bp.connect(env);
        env.connect(this.sfxBus);
        src.start(now);
        src.stop(now + 1.4);
        break;
      }

      case 'tape_click': {
        const click = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        click.type = 'square';
        click.frequency.setValueAtTime(920, now);
        click.frequency.exponentialRampToValueAtTime(180, now + 0.035);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1100;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.06, now + 0.005);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        click.connect(lp);
        lp.connect(env);
        env.connect(this.sfxBus);
        click.start(now);
        click.stop(now + 0.05);
        break;
      }

      case 'tape_beep': {
        const beep = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        beep.type = 'sine';
        beep.frequency.setValueAtTime(880, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.052, now + 0.015);
        env.gain.setValueAtTime(0.052, now + 0.24);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        beep.connect(env);
        env.connect(this.sfxBus);
        beep.start(now);
        beep.stop(now + 0.36);
        break;
      }

      case 'watch_tick': {
        [0, 0.36].forEach((offset, i) => {
          if (!this.ctx || !this.sfxBus) return;
          const osc = this.ctx.createOscillator();
          const env = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(i === 0 ? 2200 : 1750, now + offset);
          env.gain.setValueAtTime(0.0001, now + offset);
          env.gain.linearRampToValueAtTime(0.025, now + offset + 0.004);
          env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.03);
          osc.connect(env);
          env.connect(this.sfxBus);
          osc.start(now + offset);
          osc.stop(now + offset + 0.035);
        });
        break;
      }

      case 'porch_rain_step': {
        if (!this.noiseBuffer) break;
        [0, 0.42].forEach((offset) => {
          if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 520;
          bp.Q.value = 1.2;
          const env = this.ctx.createGain();
          env.gain.setValueAtTime(0.0001, now + offset);
          env.gain.linearRampToValueAtTime(0.09, now + offset + 0.04);
          env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2);
          src.connect(bp);
          bp.connect(env);
          env.connect(this.sfxBus);
          src.start(now + offset);
          src.stop(now + offset + 0.24);
        });
        break;
      }

      case 'rain_glass': {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.14);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.045, now + 0.01);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(env);
        env.connect(this.sfxBus);
        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }

      case 'pot_shatter': {
        // Crystalline terracotta ceramic break + scattered shards
        [0, 0.04, 0.09, 0.15, 0.22].forEach((offset, i) => {
          if (!this.ctx || !this.sfxBus) return;
          const osc = this.ctx.createOscillator();
          const env = this.ctx.createGain();
          osc.type = 'triangle';
          const freq = 980 + i * 240 + Math.random() * 200;
          osc.frequency.setValueAtTime(freq, now + offset);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + offset + 0.14);
          env.gain.setValueAtTime(0.0001, now + offset);
          env.gain.linearRampToValueAtTime(0.055 * (1 - i * 0.14), now + offset + 0.006);
          env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
          osc.connect(env);
          env.connect(this.sfxBus);
          osc.start(now + offset);
          osc.stop(now + offset + 0.2);
        });
        break;
      }

      case 'thunder_strike': {
        // Dramatic thunderclap crack + rolling sub-bass storm rumble
        if (this.noiseBuffer) {
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(980, now);
          lp.frequency.exponentialRampToValueAtTime(110, now + 2.6);

          const env = this.ctx.createGain();
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.32, now + 0.06);
          env.gain.exponentialRampToValueAtTime(0.14, now + 0.65);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 2.9);

          src.connect(lp);
          lp.connect(env);
          env.connect(this.sfxBus);
          src.start(now);
          src.stop(now + 3.0);
        }
        const sub = this.ctx.createOscillator();
        const subEnv = this.ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(64, now);
        sub.frequency.exponentialRampToValueAtTime(36, now + 2.4);
        subEnv.gain.setValueAtTime(0.0001, now);
        subEnv.gain.linearRampToValueAtTime(0.18, now + 0.08);
        subEnv.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
        sub.connect(subEnv);
        subEnv.connect(this.sfxBus);
        sub.start(now);
        sub.stop(now + 2.7);
        break;
      }

      case 'brakes_screech': {
        // Brief muffled dreamlike memory sweep (kept restrained so never unpleasant)
        const osc = this.ctx.createOscillator();
        const bp = this.ctx.createBiquadFilter();
        const env = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.75);
        bp.type = 'bandpass';
        bp.frequency.value = 620;
        bp.Q.value = 4.0;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.032, now + 0.09);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        osc.connect(bp);
        bp.connect(env);
        env.connect(this.sfxBus);
        osc.start(now);
        osc.stop(now + 0.9);
        break;
      }

      case 'hospital_monitor': {
        // Distant fragile sine pulse echoing Ward 4B
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1046.5, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.032, now + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        osc.connect(env);
        env.connect(this.sfxBus);
        osc.start(now);
        osc.stop(now + 0.45);
        break;
      }

      case 'heartbeat': {
        // Muffled double lub-dub chest pulse
        [0, 0.24].forEach((offset, i) => {
          if (!this.ctx || !this.sfxBus) return;
          const osc = this.ctx.createOscillator();
          const env = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(i === 0 ? 68 : 56, now + offset);
          osc.frequency.exponentialRampToValueAtTime(34, now + offset + 0.18);
          env.gain.setValueAtTime(0.0001, now + offset);
          env.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.1, now + offset + 0.025);
          env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);
          osc.connect(env);
          env.connect(this.sfxBus);
          osc.start(now + offset);
          osc.stop(now + offset + 0.24);
        });
        break;
      }

      case 'curtain_breeze': {
        if (!this.noiseBuffer) break;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(420, now);
        bp.frequency.linearRampToValueAtTime(760, now + 0.7);
        bp.frequency.linearRampToValueAtTime(360, now + 1.6);
        bp.Q.value = 1.4;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.08, now + 0.55);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 1.75);
        src.connect(bp);
        bp.connect(env);
        env.connect(this.sfxBus);
        src.start(now);
        src.stop(now + 1.8);
        break;
      }
    }
  }

  public dispose(): void {
    if (this.phraseTimer !== null) {
      window.clearTimeout(this.phraseTimer);
      this.phraseTimer = null;
    }
    try {
      this.rainSource?.stop();
    } catch {
      // already stopped
    }
    this.ctx?.close().catch(() => {});
    this.ctx = null;
    this.started = false;
  }
}

export const ambientAudio = new AmbientAudioEngine();
