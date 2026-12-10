import type { AudioMood } from '../story/types';

// Musical frequencies (Hz) for minimalist felt-piano motifs
const MOOD_SCALES: Record<AudioMood, number[]> = {
  title: [146.83, 220.0, 261.63, 329.63, 349.23, 440.0], // Dm9 / Fmaj7
  kitchen: [146.83, 220.0, 293.66, 329.63, 349.23, 440.0],
  hallway: [146.83, 207.65, 220.0, 293.66, 329.63, 349.23], // Slight haunting tension
  greenhouse: [196.0, 233.08, 293.66, 349.23, 440.0, 523.25], // Gm7 / rain dusk
  memory_red: [110.0, 146.83, 155.56, 220.0, 293.66, 311.13], // Deep dread & fracture
  dawn: [174.61, 220.0, 261.63, 329.63, 392.0, 440.0], // Warm Fmaj9 resolution
};

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;

  private mood: AudioMood = 'title';
  private muted = false;
  private paused = false;
  private started = false;
  private noteTimer: number | null = null;
  private stepCounter = 0;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.55;

      // Subtle atmospheric echo for felt piano notes
      this.delayNode = this.ctx.createDelay(1.5);
      this.delayNode.delayTime.value = 0.58;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.28;

      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1100;

      this.musicGain.connect(this.masterGain);
      this.musicGain.connect(this.delayNode);
      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.masterGain);

      this.setupRainLayer();
    }

    if (this.ctx.state === 'suspended' && !this.paused) {
      this.ctx.resume().catch(() => {
        // Ignore autoplay rejection until next user gesture
      });
    }

    if (!this.started) {
      this.started = true;
      this.scheduleNextNote();
    }
  }

  private setupRainLayer(): void {
    if (!this.ctx || !this.masterGain) return;

    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish soft rainfall noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.018) * 0.25;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 0.65;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.rainSource = source;
    this.rainGain = gain;
  }

  public setMood(nextMood: AudioMood): void {
    this.mood = nextMood;
    if (!this.ctx || !this.rainGain) return;

    const now = this.ctx.currentTime;
    const targetRain =
      nextMood === 'greenhouse' ? 0.14 : nextMood === 'memory_red' ? 0.18 : 0.0;
    this.rainGain.gain.cancelScheduledValues(now);
    this.rainGain.gain.setTargetAtTime(targetRain, now, 1.2);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.08);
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

  private scheduleNextNote(): void {
    if (this.noteTimer !== null) {
      window.clearTimeout(this.noteTimer);
    }

    const baseInterval =
      this.mood === 'memory_red'
        ? 2200
        : this.mood === 'dawn'
        ? 3100
        : 2700;
    const jitter = Math.random() * 1400;

    this.noteTimer = window.setTimeout(() => {
      if (this.ctx && this.ctx.state === 'running' && !this.muted && !this.paused) {
        this.playAmbientPianoNote();
      }
      this.scheduleNextNote();
    }, baseInterval + jitter);
  }

  private playAmbientPianoNote(): void {
    if (!this.ctx || !this.musicGain) return;
    const scale = MOOD_SCALES[this.mood];
    const now = this.ctx.currentTime;

    // Gentle arpeggiated / melancholic selection
    const idx =
      this.stepCounter % 4 === 0
        ? 0
        : Math.floor(Math.random() * scale.length);
    const freq = scale[idx];
    this.stepCounter += 1;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.14;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.mood === 'memory_red' ? 620 : 1250, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 3.8);

    const peak = this.mood === 'memory_red' ? 0.11 : 0.085;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.07);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 4.6);
    overtone.stop(now + 4.6);
  }

  public playTypewriterTick(): void {
    if (!this.ctx || !this.masterGain || this.muted || this.paused) return;
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    const baseFreq = 520 + (Math.random() - 0.5) * 90;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.025);

    filter.type = 'lowpass';
    filter.frequency.value = 900;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.02, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playClueChime(): void {
    if (!this.ctx || !this.musicGain || this.muted || this.paused) return;
    this.unlock();
    const now = this.ctx.currentTime;
    const notes = [440, 523.25]; // A4 -> C5 fragile chime

    notes.forEach((freq, i) => {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);

      env.gain.setValueAtTime(0.0001, now + i * 0.12);
      env.gain.linearRampToValueAtTime(0.07, now + i * 0.12 + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 1.8);

      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 1.9);
    });
  }

  public playFlashbackSwell(): void {
    if (!this.ctx || !this.masterGain || this.muted || this.paused) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, now);
    osc.frequency.exponentialRampToValueAtTime(73.4, now + 1.9);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.3);
  }

  public playChoiceConfirm(): void {
    if (!this.ctx || !this.musicGain || this.muted || this.paused) return;
    const now = this.ctx.currentTime;
    [293.66, 349.23].forEach((freq, i) => {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);

      env.gain.setValueAtTime(0.0001, now + i * 0.06);
      env.gain.linearRampToValueAtTime(0.06, now + i * 0.06 + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 1.3);

      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 1.4);
    });
  }

  public dispose(): void {
    if (this.noteTimer !== null) {
      window.clearTimeout(this.noteTimer);
      this.noteTimer = null;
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
