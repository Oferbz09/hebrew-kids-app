import type { ReactNode } from 'react';
import type { SceneId } from '../data/stories';
import { Character, Prop, resolveVisual } from './characters';

/**
 * A simple illustrated scene for a story page: an SVG background (sky, ground, props)
 * with 1–3 illustrated SVG characters placed on top. Pure SVG/CSS – no image files, works offline.
 */
const SKY: Record<string, [string, string]> = {
  day: ['#9fdcff', '#e9f8ff'],
  night: ['#141a46', '#3a3f8f'],
  rain: ['#8d9db0', '#d3dbe4'],
  space: ['#05071f', '#1d1650'],
  warm: ['#ffd98f', '#fff3d6'],
  room: ['#ffe9d2', '#fff4e8'],
  class: ['#e5f4e8', '#f4fbf5'],
};

const Sky = ({ k }: { k: keyof typeof SKY }) => (
  <>
    <defs>
      <linearGradient id={`sky-${k}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={SKY[k][0]} />
        <stop offset="1" stopColor={SKY[k][1]} />
      </linearGradient>
    </defs>
    <rect width="400" height="240" fill={`url(#sky-${k})`} />
  </>
);
const Sun = ({ x = 340, y = 46 }) => (
  <g className="sc-sun">
    <circle cx={x} cy={y} r="38" fill="#ffe066" opacity=".28" />
    <circle cx={x} cy={y} r="26" fill="#ffd43b" />
    <circle cx={x - 6} cy={y - 6} r="6" fill="#fff6c2" opacity=".7" />
  </g>
);
const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="sc-cloud" fill="#fff" opacity=".95">
      <ellipse cx="0" cy="0" rx="28" ry="15" />
      <ellipse cx="22" cy="-8" rx="20" ry="15" />
      <ellipse cx="42" cy="2" rx="22" ry="13" />
    </g>
  </g>
);
const Stars = ({ n = 18 }) => (
  <g fill="#fff8c4">
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} className="sc-star" style={{ animationDelay: `${(i % 6) * 0.4}s` }} cx={(i * 83) % 400} cy={(i * 47) % 130 + 8} r={i % 3 === 0 ? 2.4 : 1.5} />
    ))}
  </g>
);
const Hills = ({ a = '#8fd37f', b = '#6cbf63' }) => (
  <>
    <path d="M0 175 Q 90 130 190 170 T 400 160 V240 H0 Z" fill={a} />
    <path d="M0 200 Q 120 165 240 195 T 400 190 V240 H0 Z" fill={b} />
  </>
);
const Flowers = () => (
  <g>
    {[30, 95, 170, 260, 330, 375].map((x, i) => (
      <g key={x} transform={`translate(${x} ${214 + (i % 2) * 10})`}>
        <line x1="0" y1="0" x2="0" y2="10" stroke="#2f9e44" strokeWidth="2" />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 5} cy={Math.sin((a * Math.PI) / 180) * 5 - 2} r="3.2" fill={['#ff8fab', '#ffd43b', '#b197fc'][i % 3]} />
        ))}
        <circle cy="-2" r="2.2" fill="#fff8c4" />
      </g>
    ))}
  </g>
);
const Tree = ({ x, y = 170, s = 1, c = '#4caf50' }: { x: number; y?: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-7" y="0" width="14" height="40" rx="4" fill="#8d5b2e" />
    <rect x="-3" y="6" width="4" height="16" rx="1" fill="#6f4e37" opacity=".45" />
    <circle cx="0" cy="-16" r="28" fill={c} />
    <circle cx="-18" cy="0" r="18" fill={c} />
    <circle cx="18" cy="0" r="18" fill={c} />
    <circle cx="-8" cy="-28" r="12" fill="#8ce99a" opacity=".45" />
  </g>
);
const Room = ({ wall = 'room' as const }: { wall?: 'room' | 'class' }) => (
  <>
    <Sky k={wall} />
    <rect y="186" width="400" height="54" fill={wall === 'room' ? '#e3b98c' : '#cfd8dc'} />
    <rect y="182" width="400" height="6" fill={wall === 'room' ? '#c99a6b' : '#b0bec5'} />
  </>
);

function Background({ scene }: { scene: SceneId }) {
  switch (scene) {
    case 'sea':
      return (
        <>
          <Sky k="day" /> <Sun /> <Cloud x={60} y={50} /> <Cloud x={190} y={34} s={0.7} />
          <path className="sc-wave" d="M0 150 Q 25 140 50 150 T 100 150 T 150 150 T 200 150 T 250 150 T 300 150 T 350 150 T 400 150 V200 H0 Z" fill="#4dabf7" />
          <path className="sc-wave sc-wave2" d="M0 165 Q 25 156 50 165 T 100 165 T 150 165 T 200 165 T 250 165 T 300 165 T 350 165 T 400 165 V205 H0 Z" fill="#339af0" />
          <path d="M0 200 Q 200 185 400 200 V240 H0 Z" fill="#f8dd8f" />
          <g className="sc-fish" transform="translate(80 168)">
            <ellipse cx="0" cy="0" rx="14" ry="7" fill="#74c0fc" />
            <path d="M12 0 L 22 -6 L 22 6 Z" fill="#4dabf7" />
            <circle cx="-6" cy="-1" r="1.4" fill="#1c2a4a" />
          </g>
          <circle cx="70" cy="214" r="4" fill="#fff" opacity=".5" />
          <circle cx="130" cy="222" r="3" fill="#fff" opacity=".4" />
        </>
      );
    case 'night':
      return (
        <>
          <Sky k="night" /> <Stars />
          <g className="sc-moon"><circle cx="330" cy="52" r="26" fill="#fff3bf" /><circle cx="342" cy="44" r="22" fill="#2a2f6b" /></g>
          <Hills a="#2f5d50" b="#244a40" />
        </>
      );
    case 'home':
      return (
        <>
          <Room />
          <rect x="250" y="40" width="110" height="86" rx="8" fill="#9fdcff" stroke="#fff" strokeWidth="8" />
          <line x1="305" y1="40" x2="305" y2="126" stroke="#fff" strokeWidth="5" />
          <rect x="40" y="56" width="56" height="44" rx="4" fill="#ffd6a5" stroke="#c99a6b" strokeWidth="4" />
          <circle cx="68" cy="78" r="10" fill="#ffadad" />
          <path d="M250 40 L 250 126" stroke="#ffc9c9" strokeWidth="10" opacity=".55" />
          <path d="M360 40 L 360 126" stroke="#ffc9c9" strokeWidth="10" opacity=".55" />
          <rect x="30" y="168" width="90" height="12" rx="3" fill="#c98a5e" />
          <rect x="38" y="180" width="8" height="22" fill="#a56a3e" />
          <rect x="104" y="180" width="8" height="22" fill="#a56a3e" />
          <ellipse cx="200" cy="226" rx="70" ry="10" fill="#f783ac" opacity=".35" />
        </>
      );
    case 'party':
      return (
        <>
          <Room />
          <path d="M0 20 Q 200 70 400 20" stroke="#c99a6b" strokeWidth="2" fill="none" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${i * 45 + 10} ${26 + Math.sin((i / 8) * Math.PI) * 22} l 14 26 l 14 -26 Z`} fill={['#ff8fab', '#ffd43b', '#74c0fc', '#b2f2bb'][i % 4]} />
          ))}
          {[60, 340].map((x, i) => (
            <g key={x} className="sc-balloon" style={{ animationDelay: `${i * 0.7}s` }}>
              <line x1={x} y1={130} x2={x} y2={175} stroke="#888" />
              <ellipse cx={x} cy={110} rx="20" ry="25" fill={i ? '#74c0fc' : '#ff8fab'} />
            </g>
          ))}
        </>
      );
    case 'school':
      return (
        <>
          <Room wall="class" />
          <rect x="90" y="28" width="220" height="112" rx="8" fill="#2f6b4f" stroke="#a0785a" strokeWidth="8" />
          <text x="200" y="96" fill="#fff" fontSize="46" textAnchor="middle" fontFamily="Varela Round, sans-serif" opacity=".85">א ב ג</text>
          <rect x="40" y="168" width="70" height="10" rx="2" fill="#a0785a" />
          <rect x="48" y="178" width="8" height="18" fill="#7a5a43" />
          <rect x="94" y="178" width="8" height="18" fill="#7a5a43" />
          <rect x="290" y="168" width="70" height="10" rx="2" fill="#a0785a" />
          <rect x="298" y="178" width="8" height="18" fill="#7a5a43" />
          <rect x="344" y="178" width="8" height="18" fill="#7a5a43" />
        </>
      );
    case 'farm':
      return (
        <>
          <Sky k="day" /> <Sun /> <Cloud x={70} y={46} />
          <Hills />
          <g transform="translate(40 120)">
            <rect width="80" height="62" fill="#e8590c" /> <path d="M-8 2 L40 -32 L88 2 Z" fill="#c92a2a" />
            <rect x="28" y="26" width="24" height="36" fill="#fff" />
          </g>
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={170 + i * 22} y="176" width="6" height="30" fill="#c99a6b" />)}
          <rect x="166" y="184" width="222" height="5" fill="#c99a6b" />
        </>
      );
    case 'desert':
      return (
        <>
          <Sky k="warm" /> <Sun x={320} y={50} />
          <path d="M0 170 Q 100 130 200 168 T 400 150 V240 H0 Z" fill="#f4c26b" />
          <path d="M0 200 Q 140 170 260 198 T 400 190 V240 H0 Z" fill="#e8a94a" />
          <g transform="translate(340 150)" fill="#5c940d"><rect x="-6" y="0" width="12" height="44" rx="6" /><rect x="-20" y="12" width="10" height="20" rx="5" /><rect x="10" y="6" width="10" height="18" rx="5" /></g>
        </>
      );
    case 'forest':
      return (
        <>
          <Sky k="day" /> <Cloud x={150} y={40} s={0.8} />
          <Hills a="#7cc46e" b="#5aa85a" />
          <Tree x={40} y={150} s={1.3} c="#2b8a3e" /> <Tree x={120} y={160} c="#37b24d" />
          <Tree x={290} y={156} s={1.15} c="#2f9e44" /> <Tree x={370} y={148} s={1.35} c="#2b8a3e" />
        </>
      );
    case 'park':
      return (
        <>
          <Sky k="day" /> <Sun /> <Cloud x={50} y={40} />
          <Hills /> <Tree x={70} y={160} s={1.2} /> <Tree x={345} y={166} />
          <g transform="translate(190 190)"><rect width="70" height="8" rx="3" fill="#a0785a" /><rect x="6" y="8" width="6" height="14" fill="#7a5a43" /><rect x="58" y="8" width="6" height="14" fill="#7a5a43" /></g>
          <Flowers />
        </>
      );
    case 'rain':
      return (
        <>
          <Sky k="rain" />
          <Cloud x={40} y={40} s={1.3} /> <Cloud x={230} y={30} s={1.1} />
          <Hills a="#7fae78" b="#5f9a5f" />
          <g className="sc-rain" stroke="#4dabf7" strokeWidth="3" strokeLinecap="round" opacity=".7">
            {Array.from({ length: 22 }, (_, i) => <line key={i} x1={(i * 53) % 400} y1={(i * 37) % 160 + 60} x2={(i * 53) % 400 - 5} y2={(i * 37) % 160 + 72} />)}
          </g>
        </>
      );
    case 'sky':
      return (
        <>
          <Sky k="day" /> <Sun x={80} y={60} />
          <Cloud x={190} y={70} s={1.4} /> <Cloud x={300} y={150} s={1.1} /> <Cloud x={40} y={170} s={0.9} />
        </>
      );
    case 'moon':
      return (
        <>
          <Sky k="space" /> <Stars n={24} />
          <g transform="translate(70 60)"><circle r="20" fill="#4dabf7" /><path d="M-12 -6 q 8 -8 14 0 q 6 6 -4 12 q -8 2 -10 -12" fill="#69db7c" /></g>
          <path d="M0 170 Q 200 140 400 170 V240 H0 Z" fill="#adb5bd" />
          {[[80, 200, 18], [250, 190, 12], [340, 212, 16]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r / 3} fill="#868e96" />)}
        </>
      );
    case 'space':
      return (
        <>
          <Sky k="space" /> <Stars n={40} />
          <circle cx="330" cy="180" r="30" fill="#ffd8a8" opacity=".9" /><ellipse cx="330" cy="180" rx="48" ry="9" fill="none" stroke="#ffc078" strokeWidth="4" />
        </>
      );
    case 'garden':
    default:
      return (
        <>
          <Sky k="day" /> <Sun /> <Cloud x={50} y={44} /> <Cloud x={200} y={30} s={0.7} />
          <Hills /> <Tree x={360} y={162} s={0.9} /> <Flowers />
        </>
      );
  }
}

export function SceneView({ scene, actors, children }: { scene: SceneId; actors: string[]; children?: ReactNode }) {
  return (
    <div className={`scene scene-${scene}`} data-testid="scene" data-scene={scene}>
      <svg className="scene-bg" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <Background scene={scene} />
      </svg>
      {actors.slice(0, 3).map((a, i) => {
        const v = resolveVisual(a);
        if (!v) return null;
        const sky = v.kind === 'prop' && ['sun', 'moon', 'cloud', 'star', 'rainbow'].includes(v.id);
        return (
          <span key={`${i}-${a}`} className={`actor actor-${i}${v.kind === 'prop' ? ' prop' : ''}${sky ? ' sky-prop' : ''}`} aria-hidden data-actor={v.id} data-kind={v.kind}>
            {v.kind === 'character' ? <Character id={v.id} /> : <Prop id={v.id} />}
          </span>
        );
      })}
      {children}
    </div>
  );
}
