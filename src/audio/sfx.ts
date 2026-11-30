/** Tiny synthesized sound effects (Web Audio) – no files needed. */
let ctx: AudioContext | null = null;
let enabled = true;
export const setSfxEnabled = (v: boolean) => (enabled = v);

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18, slideTo?: number) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  const t0 = c.currentTime + start;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export const sfx = {
  pop: () => tone(600, 0, 0.12, 'triangle', 0.25, 1400),
  tap: () => tone(880, 0, 0.06, 'sine', 0.1),
  correct: () => {
    tone(660, 0, 0.15, 'sine', 0.2);
    tone(990, 0.1, 0.25, 'sine', 0.2);
  },
  gentle: () => tone(330, 0, 0.25, 'sine', 0.12, 260),
  flip: () => tone(500, 0, 0.08, 'triangle', 0.12, 700),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.2)),
  sparkle: () => [1200, 1500, 1800].forEach((f, i) => tone(f, i * 0.06, 0.15, 'sine', 0.08)),
};
