// Tiny synthesized sound effects — no audio files needed.

const MUTE_KEY = 'summer-party-2025-muted';

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (isMuted()) return null;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function isMuted(): boolean {
  return localStorage.getItem(MUTE_KEY) === '1';
}

export function setMuted(muted: boolean) {
  localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
}

function noiseBuffer(context: AudioContext, seconds: number): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

export function playAirHorn() {
  const context = getCtx();
  if (!context) return;
  const now = context.currentTime;
  const blasts = [0, 0.32, 0.64];
  for (const offset of blasts) {
    const osc = context.createOscillator();
    const osc2 = context.createOscillator();
    const gain = context.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'square';
    osc.frequency.setValueAtTime(370, now + offset);
    osc2.frequency.setValueAtTime(371.5, now + offset);
    gain.gain.setValueAtTime(0, now + offset);
    gain.gain.linearRampToValueAtTime(0.22, now + offset + 0.03);
    gain.gain.setValueAtTime(0.22, now + offset + 0.22);
    gain.gain.linearRampToValueAtTime(0, now + offset + 0.3);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(context.destination);
    osc.start(now + offset);
    osc2.start(now + offset);
    osc.stop(now + offset + 0.32);
    osc2.stop(now + offset + 0.32);
  }
}

export function playWaveCrash() {
  const context = getCtx();
  if (!context) return;
  const now = context.currentTime;
  const noise = context.createBufferSource();
  noise.buffer = noiseBuffer(context, 1.4);
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(200, now);
  filter.frequency.linearRampToValueAtTime(900, now + 0.4);
  filter.frequency.linearRampToValueAtTime(120, now + 1.3);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.35, now + 0.35);
  gain.gain.linearRampToValueAtTime(0, now + 1.4);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(context.destination);
  noise.start(now);
  noise.stop(now + 1.4);
}

export function playPop() {
  const context = getCtx();
  if (!context) return;
  const now = context.currentTime;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.12);
  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
  osc.connect(gain);
  gain.connect(context.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}
