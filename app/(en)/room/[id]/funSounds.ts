/** The sounds of what is thrown and of a reveal's outcome. Loaded with the drawings (fun.ts); synthesized like lib/sounds.ts. */

import type { Throw } from '@/lib/limits';
import { audio, tone } from '@/lib/sounds';

/** A burst of filtered noise: snow, air or thunder, by its filter and length. */
function noise(ac: AudioContext, at: number, seconds: number, gain: number, type: BiquadFilterType, from: number, to: number) {
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * seconds), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + seconds);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gain, at + Math.min(0.02, seconds / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  source.connect(filter).connect(g).connect(ac.destination);
  source.start(at);
}

/** Through the air, then where it lands `flight` seconds later. */
export function playThrow(kind: Throw, flight: number): void {
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime, hit = now + flight;
  noise(ac, now, Math.min(flight, 0.5), 0.05, 'bandpass', 500, 1600);
  if (kind === 'snowball') {
    noise(ac, hit, 0.16, 0.3, 'lowpass', 1800, 250);
    tone(ac, 110, hit, 0.12, 0.16);
  } else if (kind === 'plane') {
    noise(ac, hit, 0.07, 0.12, 'highpass', 2500, 1200);
  } else {
    noise(ac, hit, 0.09, 0.26, 'bandpass', 900, 2600);
    [1046.5, 1318.5, 1568].forEach((f, i) => tone(ac, f, hit + 0.05 + i * 0.06, 0.25, 0.05));
  }
}

export function playThunder(): void {
  const ac = audio();
  if (!ac) return;
  noise(ac, ac.currentTime, 0.12, 0.2, 'highpass', 3000, 900);
  noise(ac, ac.currentTime + 0.05, 1.3, 0.34, 'lowpass', 420, 60);
}

/** Three notes that go nowhere. */
export function playPuzzled(): void {
  const ac = audio();
  if (!ac) return;
  [392, 370, 311].forEach((f, i) => tone(ac, f, ac.currentTime + i * 0.17, i === 2 ? 0.45 : 0.16, 0.12));
}
