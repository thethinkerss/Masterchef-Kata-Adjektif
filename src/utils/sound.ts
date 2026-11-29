let audioCtx: AudioContext | null = null;

// Background music scheduler state (Soft Fingerpicked Acoustic Guitar)
let bgmMasterGain: GainNode | null = null;
let bgmFilter: BiquadFilterNode | null = null;
let bgmIntervalId: number | null = null;
let bgmStepIndex = 0;
let bgmShouldPlay = false;
let lastBarTriggeredAt = 0;
let lastUnlockedAt = 0;
let stateChangeListeners: Array<(unlocked: boolean) => void> = [];

interface GuitarArpeggioNote {
  freq: number;
  offset: number;
  dur: number;
  gain: number;
  isBass?: boolean;
}

interface GuitarBar {
  notes: GuitarArpeggioNote[];
}

// Gentle acoustic fingerpicking progression (Cmaj7 -> G/B -> Am7 -> Fmaj7 -> Dm7 -> G6)
// Warm 3.2s bars (~75 BPM gentle fingerstyle café ambience)
const ACOUSTIC_GUITAR_BARS: GuitarBar[] = [
  {
    // Cmaj7 fingerpicking (C3 bass + G3, B3, E4, C4, E4, G4)
    notes: [
      { freq: 130.81, offset: 0.0, dur: 2.3, gain: 0.16, isBass: true },
      { freq: 196.0, offset: 0.38, dur: 1.5, gain: 0.085 },
      { freq: 246.94, offset: 0.76, dur: 1.4, gain: 0.085 },
      { freq: 329.63, offset: 1.14, dur: 1.5, gain: 0.095 },
      { freq: 246.94, offset: 1.52, dur: 1.3, gain: 0.08 },
      { freq: 196.0, offset: 1.9, dur: 1.3, gain: 0.08 },
      { freq: 392.0, offset: 2.28, dur: 1.4, gain: 0.095 },
      { freq: 329.63, offset: 2.66, dur: 1.2, gain: 0.08 },
    ],
  },
  {
    // G/B fingerpicking (B2 bass + G3, D4, G4, D4, B3)
    notes: [
      { freq: 123.47, offset: 0.0, dur: 2.3, gain: 0.15, isBass: true },
      { freq: 196.0, offset: 0.38, dur: 1.5, gain: 0.085 },
      { freq: 293.66, offset: 0.76, dur: 1.5, gain: 0.09 },
      { freq: 392.0, offset: 1.14, dur: 1.6, gain: 0.095 },
      { freq: 293.66, offset: 1.52, dur: 1.3, gain: 0.08 },
      { freq: 246.94, offset: 1.9, dur: 1.3, gain: 0.08 },
      { freq: 329.63, offset: 2.28, dur: 1.4, gain: 0.09 },
      { freq: 293.66, offset: 2.66, dur: 1.2, gain: 0.08 },
    ],
  },
  {
    // Am7 fingerpicking (A2 bass + E3, G3, C4, E4, C4, G3)
    notes: [
      { freq: 110.0, offset: 0.0, dur: 2.4, gain: 0.16, isBass: true },
      { freq: 164.81, offset: 0.38, dur: 1.5, gain: 0.085 },
      { freq: 196.0, offset: 0.76, dur: 1.5, gain: 0.085 },
      { freq: 261.63, offset: 1.14, dur: 1.6, gain: 0.095 },
      { freq: 329.63, offset: 1.52, dur: 1.5, gain: 0.095 },
      { freq: 261.63, offset: 1.9, dur: 1.3, gain: 0.08 },
      { freq: 196.0, offset: 2.28, dur: 1.3, gain: 0.08 },
      { freq: 261.63, offset: 2.66, dur: 1.2, gain: 0.085 },
    ],
  },
  {
    // Fmaj7 -> G6 gentle cadence (F2 bass + C3, A3, E4, D4, B3)
    notes: [
      { freq: 87.31, offset: 0.0, dur: 1.8, gain: 0.16, isBass: true },
      { freq: 174.61, offset: 0.38, dur: 1.4, gain: 0.085 },
      { freq: 220.0, offset: 0.76, dur: 1.4, gain: 0.09 },
      { freq: 329.63, offset: 1.14, dur: 1.5, gain: 0.095 },
      { freq: 98.0, offset: 1.6, dur: 1.8, gain: 0.15, isBass: true },
      { freq: 196.0, offset: 1.98, dur: 1.4, gain: 0.085 },
      { freq: 293.66, offset: 2.36, dur: 1.4, gain: 0.09 },
      { freq: 246.94, offset: 2.74, dur: 1.2, gain: 0.085 },
    ],
  },
];

function notifyAudioUnlocked(unlocked: boolean): void {
  stateChangeListeners.forEach((cb) => cb(unlocked));
}

export function subscribeAudioUnlocked(cb: (unlocked: boolean) => void): () => void {
  stateChangeListeners.push(cb);
  cb(isAudioUnlocked());
  return () => {
    stateChangeListeners = stateChangeListeners.filter((item) => item !== cb);
  };
}

export function isAudioUnlocked(): boolean {
  return Boolean(audioCtx && audioCtx.state === 'running');
}

export function getLastUnlockedAt(): number {
  return lastUnlockedAt;
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
      audioCtx.onstatechange = () => {
        const running = audioCtx?.state === 'running';
        if (running) {
          lastUnlockedAt = Date.now();
        }
        notifyAudioUnlocked(running);
      };
    }
  }
  return audioCtx;
}

function ensureBgmChain(ctx: AudioContext): {
  master: GainNode;
  filter: BiquadFilterNode;
} {
  if (bgmMasterGain && bgmFilter) {
    return { master: bgmMasterGain, filter: bgmFilter };
  }

  // Acoustic guitar wooden body resonance boost around 210 Hz + silky high rolloff
  const bodyEq = ctx.createBiquadFilter();
  bodyEq.type = 'peaking';
  bodyEq.frequency.setValueAtTime(210, ctx.currentTime);
  bodyEq.Q.setValueAtTime(1.1, ctx.currentTime);
  bodyEq.gain.setValueAtTime(3.5, ctx.currentTime);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2350, ctx.currentTime);
  filter.Q.setValueAtTime(0.55, ctx.currentTime);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);

  // Subtle warm acoustic room reflection
  const delay = ctx.createDelay(1.0);
  delay.delayTime.setValueAtTime(0.28, ctx.currentTime);

  const feedback = ctx.createGain();
  feedback.gain.setValueAtTime(0.2, ctx.currentTime);

  const delayFilter = ctx.createBiquadFilter();
  delayFilter.type = 'lowpass';
  delayFilter.frequency.setValueAtTime(1150, ctx.currentTime);

  filter.connect(bodyEq);
  bodyEq.connect(master);

  bodyEq.connect(delay);
  delay.connect(delayFilter);
  delayFilter.connect(feedback);
  feedback.connect(delay);
  delayFilter.connect(master);

  master.connect(ctx.destination);

  bgmFilter = filter;
  bgmMasterGain = master;

  return { master, filter };
}

/**
 * Synthesizes a soft nylon/acoustic guitar finger-plucked string:
 * Fundamental + warm 2nd & 3rd harmonics through a per-note lowpass pluck envelope.
 */
function scheduleAcousticGuitarPluck(
  ctx: AudioContext,
  destination: AudioNode,
  note: GuitarArpeggioNote,
  startTime: number,
): void {
  const stringFilter = ctx.createBiquadFilter();
  stringFilter.type = 'lowpass';
  // Warm finger pluck starts brighter then gently damps to warm body resonance
  const brightCutoff = Math.min(3400, note.freq * (note.isBass ? 5.2 : 4.5));
  const settledCutoff = Math.max(280, note.freq * 1.45);
  stringFilter.frequency.setValueAtTime(brightCutoff, startTime);
  stringFilter.frequency.exponentialRampToValueAtTime(
    settledCutoff,
    startTime + Math.min(0.55, note.dur * 0.45),
  );
  stringFilter.Q.setValueAtTime(0.7, startTime);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, startTime);
  // Soft finger-flesh attack (14ms) -> natural exponential acoustic string decay
  amp.gain.linearRampToValueAtTime(note.gain, startTime + 0.014);
  amp.gain.exponentialRampToValueAtTime(note.gain * 0.42, startTime + 0.24);
  amp.gain.exponentialRampToValueAtTime(0.0001, startTime + note.dur);

  // Fundamental string body (triangle + sine blend)
  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(note.freq, startTime);

  // Warm octave overtone
  const osc2 = ctx.createOscillator();
  const osc2Gain = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(note.freq * 2, startTime);
  osc2Gain.gain.setValueAtTime(note.isBass ? 0.34 : 0.24, startTime);

  // Delicate 3rd harmonic shimmer for acoustic string character
  const osc3 = ctx.createOscillator();
  const osc3Gain = ctx.createGain();
  osc3.type = 'sine';
  osc3.frequency.setValueAtTime(note.freq * 3, startTime);
  osc3Gain.gain.setValueAtTime(0.08, startTime);

  osc1.connect(stringFilter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(stringFilter);
  osc3.connect(osc3Gain);
  osc3Gain.connect(stringFilter);

  stringFilter.connect(amp);
  amp.connect(destination);

  const stopAt = startTime + note.dur + 0.06;
  osc1.start(startTime);
  osc2.start(startTime);
  osc3.start(startTime);
  osc1.stop(stopAt);
  osc2.stop(stopAt);
  osc3.stop(stopAt);
}

function playBgmBar(): void {
  if (!bgmShouldPlay) return;
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running') return;

  lastBarTriggeredAt = Date.now();
  const { filter } = ensureBgmChain(ctx);
  const bar = ACOUSTIC_GUITAR_BARS[bgmStepIndex % ACOUSTIC_GUITAR_BARS.length];
  bgmStepIndex += 1;

  const now = ctx.currentTime + 0.03;

  bar.notes.forEach((note, idx) => {
    // Subtle human fingerpicking micro-timing (0–10ms)
    const humanOffset = (idx % 3) * 0.004;
    scheduleAcousticGuitarPluck(ctx, filter, note, now + note.offset + humanOffset);
  });
}

function startSchedulerIfReady(ctx: AudioContext): void {
  if (!bgmShouldPlay || ctx.state !== 'running') return;

  const { master } = ensureBgmChain(ctx);
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setTargetAtTime(0.9, now, 0.18);

  const timeSinceLastBar = Date.now() - lastBarTriggeredAt;
  if (bgmIntervalId === null) {
    playBgmBar();
    bgmIntervalId = window.setInterval(playBgmBar, 3200);
  } else if (timeSinceLastBar > 3000) {
    playBgmBar();
  }
}

export async function unlockAndStartMusic(muted: boolean, bgmEnabled: boolean): Promise<boolean> {
  bgmShouldPlay = !muted && bgmEnabled;
  if (typeof window === 'undefined') return false;

  const ctx = getOrCreateAudioContext();
  if (!ctx) return false;

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }

  const running = ctx.state === 'running';
  if (running && lastUnlockedAt === 0) {
    lastUnlockedAt = Date.now();
  }
  notifyAudioUnlocked(running);

  if (running) {
    if (bgmShouldPlay) {
      startSchedulerIfReady(ctx);
    } else {
      pauseScheduler(ctx);
    }
    return true;
  }
  return false;
}

function pauseScheduler(ctx: AudioContext | null): void {
  if (typeof window !== 'undefined' && bgmIntervalId !== null) {
    window.clearInterval(bgmIntervalId);
    bgmIntervalId = null;
  }
  if (ctx && bgmMasterGain) {
    const now = ctx.currentTime;
    bgmMasterGain.gain.cancelScheduledValues(now);
    bgmMasterGain.gain.setTargetAtTime(0.0001, now, 0.1);
  }
}

export function syncBackgroundMusic(muted: boolean, bgmEnabled: boolean): void {
  const active = !muted && bgmEnabled;
  bgmShouldPlay = active;

  if (typeof window === 'undefined') return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  if (!active) {
    pauseScheduler(ctx);
    return;
  }

  if (ctx.state === 'running') {
    startSchedulerIfReady(ctx);
  } else {
    ctx
      .resume()
      .then(() => {
        notifyAudioUnlocked(ctx.state === 'running');
        if (bgmShouldPlay && ctx.state === 'running') {
          startSchedulerIfReady(ctx);
        }
      })
      .catch(() => {});
  }
}

export function stopBackgroundMusic(): void {
  bgmShouldPlay = false;
  pauseScheduler(audioCtx);
}

function getReadySfxContext(): AudioContext | null {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function playArrivalBell(muted: boolean): void {
  if (muted) return;
  const ctx = getReadySfxContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const tones = [880, 1318.5];
  tones.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.045);

    gain.gain.setValueAtTime(0.001, now + idx * 0.045);
    gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.07 : 0.04, now + idx * 0.045 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.34);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.045);
    osc.stop(now + idx * 0.045 + 0.36);
  });
}

export function playSuccessChime(muted: boolean): void {
  if (muted) return;
  const ctx = getReadySfxContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.08);

    gain.gain.setValueAtTime(0.001, now + idx * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.08);
    osc.stop(now + idx * 0.08 + 0.24);
  });
}

export function playErrorTone(muted: boolean): void {
  if (muted) return;
  const ctx = getReadySfxContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(175, now + 0.16);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.2);
}

export function playMilestoneFanfare(muted: boolean): void {
  if (muted) return;
  const ctx = getReadySfxContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const chord = [523.25, 659.25, 783.99, 1046.5];
  chord.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.07);

    gain.gain.setValueAtTime(0.001, now + idx * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.1, now + idx * 0.07 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.36);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.07);
    osc.stop(now + idx * 0.07 + 0.38);
  });
}
