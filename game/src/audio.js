// Sunpatch — audio: tiny synthesised sounds (Web Audio, no audio files).
// Plant, water, harvest, coin, pest and festival jingles, all generated.

let audioContext = null;
let muted = false;

function ensureContext() {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audioContext = null;
    }
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

/** Toggle all sound. Returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

/** One short tone: frequency, length in seconds, and wave shape. */
export function playTone(freq, seconds, type = 'sine', volume = 0.12) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

/** A little two-note jingle: the notes play in order, 90 ms apart. */
export function playJingle(notes, type = 'triangle') {
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.22, type, 0.1), i * 90);
  });
}

export const soundPlant = () => playTone(320, 0.12, 'sine', 0.1);
export const soundWater = () => { playTone(700, 0.3, 'sine', 0.06); setTimeout(() => playTone(520, 0.25, 'sine', 0.06), 80); };
export const soundHarvest = () => playJingle([523, 659, 784]);
export const soundCoin = () => playJingle([880, 1174], 'square');
export const soundPest = () => playTone(180, 0.25, 'sawtooth', 0.08);
export const soundFestival = () => playJingle([523, 659, 784, 1046, 1318]);
export const soundError = () => playTone(140, 0.18, 'square', 0.07);
