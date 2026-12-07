import { TopBar } from '../components/TopBar';
import { LETTERS } from '../data/letters';
import { VOWELS } from '../data/nikud';
import { activeLetters } from '../lib/content';
import { useAppState } from '../state/store';
import { navigate } from '../lib/router';
import { fromFinal, syllable } from '../lib/hebrew';
import luluImg from '../assets/mascot-lulu.webp';
import { bgHome } from '../assets/art';

interface Node {
  key: string;
  label: string;
  stars: number;
  to: string;
  kind: 'letter' | 'nikud';
  color?: string;
}

/** A winding path: letters interleaved with nikud stations. */
export function MapScreen() {
  const { progress, settings } = useAppState();
  const nodes: Node[] = [];
  const act = activeLetters();
  const shown = LETTERS.filter((l) => act.includes(l.id) || act.includes(fromFinal(l.id)));
  const vs = VOWELS.filter((v) => settings.vowels.includes(v.id));
  shown.forEach((l, i) => {
    nodes.push({ key: l.id, label: l.id, stars: progress.letters[l.id] ?? 0, to: `letters/${encodeURIComponent(l.id)}`, kind: 'letter' });
    if (i % 3 === 2 && vs.length) {
      const v = vs.shift()!;
      nodes.push({ key: v.id, label: syllable('ב', v.id), stars: progress.nikudLessons[v.id] ?? 0, to: `nikud/${v.id}`, kind: 'nikud', color: v.color });
    }
  });
  const current = nodes.findIndex((n) => n.stars === 0);
  const W = 100;
  const STEP = 22;
  const pos = (i: number) => ({ x: 50 + Math.sin(i * 0.9) * 32, y: 14 + i * STEP });
  const H = pos(nodes.length - 1).y + 20;
  const pathD = nodes.map((_, i) => `${i ? 'L' : 'M'}${pos(i).x} ${pos(i).y}`).join(' ');

  return (
    <div className="screen map-screen">
      <img className="page-bg" src={bgHome} alt="" draggable={false} />
      <TopBar title={<span className="nikud">הַמַּפָּה שֶׁלִּי</span>} />
      <div className="map-scroll">
        <div className="map" style={{ height: `${H * 4}px` }}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="map-path">
            <path d={pathD} />
          </svg>
          {nodes.map((n, i) => {
            const p = pos(i);
            return (
              <button
                key={n.key}
                className={`map-node ${n.kind} ${n.stars > 0 ? 'done' : ''} ${i === current ? 'current' : ''}`}
                style={{ left: `${p.x}%`, top: `${(p.y / H) * 100}%`, ['--c' as string]: n.color ?? '#ff8fab' }}
                onClick={() => navigate(n.to)}
                data-testid="map-node"
              >
                <span className="node-label nikud">{n.label}</span>
                {n.stars > 0 && <span className="map-stamp" aria-hidden>🏅</span>}
                <span className="node-stars">{'★'.repeat(n.stars)}{'☆'.repeat(3 - n.stars)}</span>
                {i === current && <img src={luluImg} className="map-owl owl-idle" alt="" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
