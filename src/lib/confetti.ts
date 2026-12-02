import confetti from 'canvas-confetti';

const colors = ['#ff6b9d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff', '#ff9f1c'];
let burstGen = 0;

export function burst(x = 0.5, y = 0.5) {
  void confetti({ particleCount: 70, spread: 75, origin: { x, y }, colors, scalar: 1.1, disableForReducedMotion: true });
}

/** Start a short celebration; a later resetConfetti()/celebrate() cancels the previous loop. */
export function celebrate() {
  const my = ++burstGen;
  const end = Date.now() + 900;
  const frame = () => {
    if (my !== burstGen) return;
    void confetti({ particleCount: 6, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors });
    void confetti({ particleCount: 6, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}

export function resetConfetti() {
  burstGen++;
  confetti.reset();
}
