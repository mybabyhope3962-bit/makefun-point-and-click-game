// Sound, all generated with WebAudio: rain on the tower, the odd rumble of
// thunder, a cat with opinions, and the small satisfactions of picking
// things up. No audio files, nothing fetched.

export const audio = {
  ctx: null,
  master: null,
  muted: false,
  rainGain: null,
  thunderTimer: 14,
};

function ensureContext() {
  if (audio.ctx !== null) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  audio.ctx = new AC();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = audio.muted ? 0 : 0.5;
  audio.master.connect(audio.ctx.destination);
  startRain();
  return true;
}

export function unlockAudio() {
  if (!ensureContext()) return;
  if (audio.ctx.state === 'suspended') audio.ctx.resume();
}

export function setMuted(muted) {
  audio.muted = muted;
  if (audio.master) audio.master.gain.value = muted ? 0 : 0.5;
}

function startRain() {
  const ctx = audio.ctx;
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.04 * white) / 1.04;
    data[i] = last * 3.2;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  audio.rainGain = ctx.createGain();
  audio.rainGain.gain.value = 0.12;
  source.connect(filter);
  filter.connect(audio.rainGain);
  audio.rainGain.connect(audio.master);
  source.start();
}

function tone(freqFrom, freqTo, seconds, type, gainValue, delay = 0) {
  if (!ensureContext()) return;
  const ctx = audio.ctx;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), start + seconds);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(gainValue, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

function noiseBurst(seconds, filterFreq, gainValue, delay = 0) {
  if (!ensureContext()) return;
  const ctx = audio.ctx;
  const start = ctx.currentTime + delay;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = gainValue;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  source.start(start);
}

export function playSound(name) {
  if (name === 'click') tone(660, 520, 0.07, 'triangle', 0.12);
  else if (name === 'pickup') {
    tone(520, 520, 0.09, 'sine', 0.16);
    tone(780, 780, 0.14, 'sine', 0.16, 0.07);
  } else if (name === 'meow') {
    tone(620, 880, 0.16, 'sawtooth', 0.05);
    tone(880, 540, 0.22, 'sawtooth', 0.05, 0.14);
  } else if (name === 'snip') {
    noiseBurst(0.06, 3200, 0.25);
    noiseBurst(0.06, 2800, 0.25, 0.16);
  } else if (name === 'pour') {
    noiseBurst(0.7, 700, 0.14);
    tone(180, 120, 0.6, 'sine', 0.06);
  } else if (name === 'unlock') {
    noiseBurst(0.05, 2400, 0.2);
    tone(340, 220, 0.12, 'square', 0.06, 0.06);
    tone(560, 560, 0.1, 'sine', 0.12, 0.14);
  } else if (name === 'match') {
    noiseBurst(0.14, 1800, 0.3);
    tone(440, 440, 0.3, 'sine', 0.08, 0.2);
    tone(554, 554, 0.3, 'sine', 0.08, 0.38);
    tone(659, 659, 0.55, 'sine', 0.1, 0.56);
  } else if (name === 'thunder') {
    noiseBurst(1.6, 120, 0.3);
    tone(58, 40, 1.4, 'sine', 0.12);
  } else if (name === 'step') tone(140, 90, 0.05, 'triangle', 0.04);
}

/** Occasional distant thunder while the storm lasts. */
export function updateAudio(dt, stormy) {
  if (audio.ctx === null || !stormy) return;
  audio.thunderTimer -= dt;
  if (audio.thunderTimer <= 0) {
    playSound('thunder');
    audio.thunderTimer = 16 + Math.random() * 22;
  }
}
