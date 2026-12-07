import { ART_CHARS } from '../assets/art';

/** Consistent story characters (watercolor cutouts, SVG fallback). */
export type ActorId =
  | 'boy' | 'girl' | 'dad' | 'mom' | 'grandpa' | 'grandma' | 'teacher'
  | 'turtle' | 'elephant' | 'monkey' | 'dog' | 'cat' | 'owl' | 'fox' | 'hedgehog' | 'rabbit'
  | 'horse' | 'camel' | 'cow' | 'fish' | 'butterfly' | 'bird' | 'alien' | 'mouse';

const EMOJI: Record<string, ActorId> = {
  '👦': 'boy', '👧': 'girl', '👨': 'dad', '👩': 'mom', '👴': 'grandpa', '👵': 'grandma',
  '👩‍🏫': 'teacher', '🐢': 'turtle', '🐘': 'elephant', '🐒': 'monkey', '🐶': 'dog', '🐕': 'dog',
  '🐱': 'cat', '🐈': 'cat', '🦉': 'owl', '🦊': 'fox', '🦔': 'hedgehog', '🐇': 'rabbit', '🐴': 'horse', '🐫': 'camel', '🐄': 'cow', '🐮': 'cow',
  '🐟': 'fish', '🦋': 'butterfly', '🐦': 'bird', '👽': 'alien', '🐭': 'mouse',
};

export function resolveActor(token: string): ActorId | null {
  if ((Object.values(EMOJI) as string[]).includes(token)) return token as ActorId;
  return EMOJI[token] ?? null;
}

export type PropId =
  | 'banana' | 'lettuce' | 'milk' | 'apple' | 'cake' | 'flower' | 'book' | 'umbrella'
  | 'rocket' | 'ball' | 'tree' | 'door' | 'box' | 'backpack' | 'candle' | 'tomato'
  | 'berry' | 'honey' | 'ice' | 'coat' | 'basket' | 'gem' | 'medal' | 'rainbow'
  | 'bed' | 'boot' | 'wood' | 'nest' | 'soup' | 'pencil' | 'gift' | 'heart'
  | 'droplet' | 'sun' | 'moon' | 'cloud' | 'leaf' | 'bee' | 'window' | 'house'
  | 'flag' | 'star' | 'boat';

const PROP_EMOJI: Record<string, PropId> = {
  '🍌': 'banana', '🥬': 'lettuce', '🥛': 'milk', '🍎': 'apple', '🎂': 'cake',
  '🌸': 'flower', '🌷': 'flower', '📖': 'book', '☂️': 'umbrella', '🚀': 'rocket',
  '🔴': 'ball', '🌳': 'tree', '🌴': 'tree', '🚪': 'door', '📦': 'box',
  '🎒': 'backpack', '🕯️': 'candle', '🍅': 'tomato', '🍓': 'berry', '🍯': 'honey',
  '🧊': 'ice', '❄️': 'ice', '🧥': 'coat', '🧺': 'basket', '💎': 'gem',
  '🏆': 'medal', '🌈': 'rainbow', '🛏️': 'bed', '👢': 'boot', '🪵': 'wood',
  '🪺': 'nest', '🍲': 'soup', '✏️': 'pencil', '🎁': 'gift', '💛': 'heart',
  '💧': 'droplet', '💦': 'droplet', '☀️': 'sun', '🌙': 'moon', '🌕': 'moon',
  '☁️': 'cloud', '🌿': 'leaf', '🍃': 'leaf', '🍂': 'leaf', '🐝': 'bee',
  '🪟': 'window', '🏠': 'house', '🏡': 'house', '🏫': 'house', '⭐': 'star',
  '✨': 'star', '⛵': 'boat',
};

export type Visual =
  | { kind: 'character'; id: ActorId }
  | { kind: 'prop'; id: PropId };

export function resolveVisual(token: string): Visual | null {
  const a = resolveActor(token);
  if (a) return { kind: 'character', id: a };
  const p = PROP_EMOJI[token];
  if (p) return { kind: 'prop', id: p };
  return null;
}

export function Prop({ id }: { id: PropId }) {
  const shadow = <ellipse cx="40" cy="96" rx="16" ry="3.5" fill="#0002" />;
  switch (id) {
    case 'banana':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M22 30 Q 8 60 28 88 Q 48 92 58 70 Q 36 70 32 42 Z" fill="#ffe066" stroke="#f59f00" strokeWidth="2" /><path d="M22 30 Q 20 22 26 20" fill="#74b816" /></svg>;
    case 'lettuce':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<ellipse cx="40" cy="62" rx="22" ry="26" fill="#69db7c" /><ellipse cx="32" cy="58" rx="12" ry="16" fill="#8ce99a" /><ellipse cx="50" cy="64" rx="10" ry="14" fill="#2f9e44" opacity=".5" /></svg>;
    case 'milk':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="26" y="36" width="28" height="48" rx="6" fill="#fff" stroke="#74c0fc" strokeWidth="3" /><rect x="30" y="22" width="20" height="16" rx="4" fill="#d0ebff" /><rect x="30" y="48" width="20" height="14" fill="#e7f5ff" /></svg>;
    case 'apple':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<circle cx="40" cy="62" r="22" fill="#fa5252" /><path d="M40 44 Q 44 28 52 30" fill="none" stroke="#2b8a3e" strokeWidth="3" /><circle cx="32" cy="54" r="5" fill="#fff" opacity=".35" /></svg>;
    case 'cake':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="16" y="58" width="48" height="28" rx="6" fill="#f7d9a8" /><rect x="16" y="48" width="48" height="14" fill="#ffc9c9" /><rect x="36" y="30" width="8" height="18" fill="#ffe066" /><circle cx="40" cy="28" r="5" fill="#ff6b6b" /></svg>;
    case 'flower':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<line x1="40" y1="58" x2="40" y2="94" stroke="#2f9e44" strokeWidth="4" /><circle cx="40" cy="48" r="8" fill="#ffd43b" />{[[28,40],[52,40],[28,56],[52,56],[40,32]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="8" fill="#ff8fab" />))}</svg>;
    case 'book':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M18 28 L 40 34 L 62 28 L 62 78 L 40 84 L 18 78 Z" fill="#4c6ef5" /><path d="M40 34 L 40 84" stroke="#fff" strokeWidth="2" /></svg>;
    case 'umbrella':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M14 54 Q 40 16 66 54 Z" fill="#ff6b9d" /><line x1="40" y1="54" x2="40" y2="90" stroke="#5c3d2e" strokeWidth="3" /><path d="M40 90 Q 50 94 54 86" fill="none" stroke="#5c3d2e" strokeWidth="3" /></svg>;
    case 'rocket':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M40 12 L 58 70 L 22 70 Z" fill="#74c0fc" /><rect x="30" y="70" width="20" height="10" fill="#fab005" /><path d="M30 80 L 26 94 L 40 84 L 54 94 L 50 80" fill="#ff6b6b" /><circle cx="40" cy="44" r="7" fill="#e7f5ff" /></svg>;
    case 'ball':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<circle cx="40" cy="58" r="22" fill="#fa5252" /><path d="M18 58 H 62 M 40 36 V 80" stroke="#fff" strokeWidth="3" /><path d="M24 42 Q 40 58 56 42" fill="none" stroke="#fff" strokeWidth="3" /></svg>;
    case 'tree':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="35" y="64" width="10" height="28" rx="3" fill="#9c6b3f" /><circle cx="40" cy="48" r="22" fill="#2f9e44" /><circle cx="26" cy="58" r="12" fill="#37b24d" /><circle cx="54" cy="58" r="12" fill="#2b8a3e" /></svg>;
    case 'door':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="22" y="20" width="36" height="72" rx="4" fill="#c98a5e" stroke="#8d5b2e" strokeWidth="3" /><circle cx="50" cy="58" r="4" fill="#ffd43b" /></svg>;
    case 'box':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="16" y="40" width="48" height="40" fill="#f4a259" /><path d="M16 40 L 40 24 L 64 40" fill="#e67700" /><rect x="16" y="40" width="48" height="8" fill="#d9480f" /></svg>;
    case 'backpack':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="22" y="32" width="36" height="48" rx="10" fill="#4c6ef5" /><rect x="28" y="44" width="24" height="20" rx="4" fill="#d0ebff" /><rect x="30" y="22" width="20" height="12" rx="4" fill="#364fc7" /></svg>;
    case 'candle':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="32" y="42" width="16" height="40" rx="3" fill="#fff4d6" /><ellipse cx="40" cy="32" rx="6" ry="10" fill="#ffd43b" /><ellipse cx="40" cy="28" rx="3" ry="5" fill="#ff922b" /></svg>;
    case 'tomato':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<circle cx="40" cy="62" r="22" fill="#fa5252" /><path d="M40 42 Q 32 30 24 36 Q 40 34 40 42 Q 48 30 56 36 Q 40 34 40 42" fill="#2f9e44" /></svg>;
    case 'berry':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M40 28 Q 64 36 58 72 Q 40 88 22 72 Q 16 36 40 28 Z" fill="#e03131" /><circle cx="32" cy="56" r="3" fill="#fff" opacity=".4" /><path d="M40 28 Q 34 18 28 22" fill="#2f9e44" /></svg>;
    case 'honey':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M24 40 H 56 L 52 86 H 28 Z" fill="#fab005" /><rect x="24" y="32" width="32" height="12" rx="3" fill="#f59f00" /></svg>;
    case 'ice':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="24" y="36" width="32" height="44" rx="8" fill="#d0ebff" stroke="#74c0fc" strokeWidth="3" /><path d="M32 48 L 48 68 M 48 48 L 32 68" stroke="#fff" strokeWidth="3" /></svg>;
    case 'coat':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M24 28 L 56 28 L 62 86 L 18 86 Z" fill="#4c6ef5" /><path d="M40 28 V 86" stroke="#364fc7" strokeWidth="3" /></svg>;
    case 'basket':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M18 48 H 62 L 56 86 H 24 Z" fill="#f4a259" /><path d="M26 48 Q 40 20 54 48" fill="none" stroke="#c77b2c" strokeWidth="4" /></svg>;
    case 'gem':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M40 24 L 62 48 L 40 88 L 18 48 Z" fill="#66d9e8" /><path d="M40 24 L 40 88" stroke="#fff" strokeWidth="2" opacity=".6" /></svg>;
    case 'medal':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M24 16 L 40 40 L 56 16" fill="#fa5252" /><circle cx="40" cy="64" r="22" fill="#ffd43b" /><text x="40" y="72" textAnchor="middle" fontSize="22" fill="#c77b12" fontFamily="Varela Round,sans-serif">1</text></svg>;
    case 'rainbow':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M10 80 Q 40 8 70 80" fill="none" stroke="#fa5252" strokeWidth="6" /><path d="M16 80 Q 40 18 64 80" fill="none" stroke="#ffd43b" strokeWidth="6" /><path d="M22 80 Q 40 28 58 80" fill="none" stroke="#4dabf7" strokeWidth="6" /></svg>;
    case 'bed':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="10" y="58" width="60" height="22" rx="6" fill="#4c6ef5" /><rect x="14" y="46" width="22" height="16" rx="6" fill="#ffc9c9" /><rect x="10" y="78" width="8" height="12" fill="#364fc7" /><rect x="62" y="78" width="8" height="12" fill="#364fc7" /></svg>;
    case 'boot':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M28 20 H 48 V 60 H 64 V 84 H 24 V 20 Z" fill="#8d5b2e" /><rect x="24" y="72" width="40" height="12" fill="#5c3d2e" /></svg>;
    case 'wood':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="14" y="44" width="52" height="16" rx="6" fill="#c98a5e" /><rect x="18" y="64" width="48" height="12" rx="5" fill="#a56a3e" /></svg>;
    case 'nest':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<ellipse cx="40" cy="70" rx="26" ry="16" fill="#c98a5e" /><ellipse cx="40" cy="66" rx="16" ry="8" fill="#e9d2b3" /><circle cx="34" cy="64" r="5" fill="#fff" /><circle cx="46" cy="64" r="5" fill="#fff" /></svg>;
    case 'soup':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<ellipse cx="40" cy="70" rx="26" ry="16" fill="#fab005" /><ellipse cx="40" cy="62" rx="26" ry="10" fill="#ffe066" /><path d="M58 40 Q 72 36 66 70" fill="none" stroke="#868e96" strokeWidth="3" /></svg>;
    case 'pencil':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M28 80 L 36 18 L 48 20 L 40 82 Z" fill="#ffd43b" /><path d="M36 18 L 32 8 L 48 20" fill="#e8b894" /><rect x="30" y="78" width="12" height="10" fill="#fa5252" /></svg>;
    case 'gift':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="18" y="40" width="44" height="40" rx="4" fill="#fa5252" /><rect x="36" y="40" width="8" height="40" fill="#ffd43b" /><rect x="18" y="56" width="44" height="8" fill="#ffd43b" /><path d="M28 40 Q 40 20 40 40 Q 40 20 52 40" fill="#ffd43b" /></svg>;
    case 'heart':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M40 84 C 10 58 16 28 40 42 C 64 28 70 58 40 84" fill="#ff6b9d" /></svg>;
    case 'droplet':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M40 20 C 40 20 18 58 18 68 A 22 22 0 1 0 62 68 C 62 58 40 20 40 20" fill="#4dabf7" /><circle cx="32" cy="62" r="5" fill="#fff" opacity=".5" /></svg>;
    case 'sun':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<circle cx="40" cy="50" r="16" fill="#ffd43b" /><g stroke="#ffd43b" strokeWidth="4" strokeLinecap="round">{[0,45,90,135,180,225,270,315].map((a)=>(<line key={a} x1="40" y1="50" x2={40+Math.cos(a*Math.PI/180)*32} y2={50+Math.sin(a*Math.PI/180)*32} />))}</g></svg>;
    case 'moon':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<circle cx="40" cy="50" r="22" fill="#fff3bf" /><circle cx="50" cy="44" r="16" fill="#1d1650" /></svg>;
    case 'cloud':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<ellipse cx="40" cy="60" rx="24" ry="14" fill="#fff" /><ellipse cx="28" cy="52" rx="12" ry="10" fill="#fff" /><ellipse cx="52" cy="50" rx="14" ry="12" fill="#fff" /></svg>;
    case 'leaf':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M20 72 Q 24 24 60 28 Q 64 72 20 72" fill="#37b24d" /><path d="M24 68 Q 40 40 58 32" fill="none" stroke="#2b8a3e" strokeWidth="2" /></svg>;
    case 'bee':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<ellipse cx="32" cy="50" rx="10" ry="14" fill="#fff" opacity=".85" /><ellipse cx="48" cy="50" rx="10" ry="14" fill="#fff" opacity=".85" /><ellipse cx="40" cy="58" rx="16" ry="12" fill="#ffd43b" /><rect x="28" y="52" width="24" height="5" fill="#3d2c5e" /><circle cx="26" cy="54" r="4" fill="#3d2c5e" /></svg>;
    case 'window':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="16" y="20" width="48" height="60" rx="4" fill="#9fdcff" stroke="#fff" strokeWidth="6" /><line x1="40" y1="20" x2="40" y2="80" stroke="#fff" strokeWidth="4" /><line x1="16" y1="50" x2="64" y2="50" stroke="#fff" strokeWidth="4" /></svg>;
    case 'house':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<rect x="18" y="48" width="44" height="40" fill="#f4a259" /><path d="M12 48 L 40 20 L 68 48 Z" fill="#c92a2a" /><rect x="34" y="62" width="14" height="26" fill="#fff4e0" /></svg>;
    case 'flag':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<line x1="24" y1="20" x2="24" y2="90" stroke="#5c3d2e" strokeWidth="4" /><path d="M24 22 L 64 34 L 24 48 Z" fill="#fa5252" /></svg>;
    case 'star':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M40 18 L 46 38 L 68 38 L 50 52 L 56 74 L 40 60 L 24 74 L 30 52 L 12 38 L 34 38 Z" fill="#ffd43b" /></svg>;
    case 'boat':
      return <svg viewBox="0 0 80 100" aria-hidden>{shadow}<path d="M14 64 L 66 64 L 58 84 L 22 84 Z" fill="#e8590c" /><path d="M40 20 L 40 64" stroke="#5c3d2e" strokeWidth="3" /><path d="M40 22 L 62 50 L 40 50 Z" fill="#fff" /></svg>;
  }
}


function Face({
  cx = 40,
  cy = 26,
  skin = '#f6d2b3',
  r = 11,
  lashes = false,
  glasses = false,
}: {
  cx?: number;
  cy?: number;
  skin?: string;
  r?: number;
  lashes?: boolean;
  glasses?: boolean;
}) {
  return (
    <>
      <ellipse cx={cx - r + 0.5} cy={cy + 1.5} rx="3.1" ry="4.2" fill={skin} />
      <ellipse cx={cx + r - 0.5} cy={cy + 1.5} rx="3.1" ry="4.2" fill={skin} />
      <circle cx={cx} cy={cy} r={r} fill={skin} />
      <ellipse cx={cx - 5.2} cy={cy + 4.2} rx="2.6" ry="1.6" fill="#f4a8a0" opacity=".5" />
      <ellipse cx={cx + 5.2} cy={cy + 4.2} rx="2.6" ry="1.6" fill="#f4a8a0" opacity=".5" />
      <path d={`M${cx - 7} ${cy - 4.2} Q ${cx - 4.5} ${cy - 6.2} ${cx - 2} ${cy - 4.4}`} fill="none" stroke="#5c3d2e" strokeWidth="1.2" strokeLinecap="round" />
      <path d={`M${cx + 2} ${cy - 4.4} Q ${cx + 4.5} ${cy - 6.2} ${cx + 7} ${cy - 4.2}`} fill="none" stroke="#5c3d2e" strokeWidth="1.2" strokeLinecap="round" />
      <g className="sc-blink">
        <ellipse cx={cx - 4.2} cy={cy - 0.4} rx="2.1" ry="2.4" fill="#fff" />
        <ellipse cx={cx + 4.2} cy={cy - 0.4} rx="2.1" ry="2.4" fill="#fff" />
        <circle cx={cx - 4.0} cy={cy - 0.2} r="1.45" fill="#3d2c5e" />
        <circle cx={cx + 4.4} cy={cy - 0.2} r="1.45" fill="#3d2c5e" />
        <circle cx={cx - 3.5} cy={cy - 0.8} r="0.5" fill="#fff" />
        <circle cx={cx + 4.9} cy={cy - 0.8} r="0.5" fill="#fff" />
        {lashes && (
          <>
            <path d={`M${cx - 6.4} ${cy - 3.4} L ${cx - 5.2} ${cy - 2.2}`} stroke="#3d2c5e" strokeWidth="1" strokeLinecap="round" />
            <path d={`M${cx - 4.4} ${cy - 3.8} L ${cx - 4.2} ${cy - 2.6}`} stroke="#3d2c5e" strokeWidth="1" strokeLinecap="round" />
            <path d={`M${cx + 2.6} ${cy - 3.8} L ${cx + 2.8} ${cy - 2.6}`} stroke="#3d2c5e" strokeWidth="1" strokeLinecap="round" />
            <path d={`M${cx + 5.0} ${cy - 3.4} L ${cx + 6.2} ${cy - 2.2}`} stroke="#3d2c5e" strokeWidth="1" strokeLinecap="round" />
          </>
        )}
      </g>
      {glasses && (
        <g fill="none" stroke="#495057" strokeWidth="1.5">
          <circle cx={cx - 4.2} cy={cy - 0.2} r="4.4" />
          <circle cx={cx + 4.2} cy={cy - 0.2} r="4.4" />
          <path d={`M${cx - 0.2} ${cy - 0.2} H ${cx + 0.2}`} />
          <path d={`M${cx - 8.6} ${cy - 0.6} L ${cx - r + 1} ${cy - 1}`} />
          <path d={`M${cx + 8.6} ${cy - 0.6} L ${cx + r - 1} ${cy - 1}`} />
        </g>
      )}
      <path d={`M${cx - 0.8} ${cy + 2.6} Q ${cx} ${cy + 4.4} ${cx + 1.2} ${cy + 2.8}`} fill="none" stroke="#c9a08a" strokeWidth="1.15" strokeLinecap="round" />
      <path d={`M${cx - 3.4} ${cy + 6.4} Q ${cx} ${cy + 9.2} ${cx + 3.4} ${cy + 6.4}`} fill="none" stroke="#c26a6a" strokeWidth="1.5" strokeLinecap="round" />
    </>
  );
}

function HumanShadow() {
  return <ellipse cx="40" cy="96.5" rx="16" ry="3.2" fill="#0002" />;
}

function Hand({ x, y, skin, flip = false }: { x: number; y: number; skin: string; flip?: boolean }) {
  const sx = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
      <ellipse cx="0" cy="0" rx="4.5" ry="4.8" fill={skin} />
      <ellipse cx="4.3" cy="-1.5" rx="1.7" ry="2.6" fill={skin} />
    </g>
  );
}


export function Character({ id }: { id: ActorId }) {
  const src = ART_CHARS[id];
  if (src) {
    return <img src={src} alt="" draggable={false} className="actor-img" />;
  }
  switch (id) {
    case 'boy':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <HumanShadow />
          {/* arms */}
          <path d="M28 50 Q 16 60 15 74" fill="none" stroke="#e8b894" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M52 50 Q 64 60 65 74" fill="none" stroke="#e8b894" strokeWidth="5.5" strokeLinecap="round" />
          <Hand x={14.5} y={76} skin="#e8b894" flip />
          <Hand x={65.5} y={76} skin="#e8b894" />
          {/* legs + shoes */}
          <rect x="28" y="72" width="9" height="18" rx="4" fill="#343a94" />
          <rect x="43" y="72" width="9" height="18" rx="4" fill="#343a94" />
          <ellipse cx="32.5" cy="91.5" rx="7" ry="3.6" fill="#e8590c" />
          <ellipse cx="47.5" cy="91.5" rx="7" ry="3.6" fill="#e8590c" />
          {/* torso + short sleeves */}
          <path d="M26 48 Q 18 54 16 62" fill="none" stroke="#4c6ef5" strokeWidth="8" strokeLinecap="round" />
          <path d="M54 48 Q 62 54 64 62" fill="none" stroke="#4c6ef5" strokeWidth="8" strokeLinecap="round" />
          <path d="M26 46 C 26 44 54 44 54 46 L 53 74 Q 40 78 27 74 Z" fill="#4c6ef5" />
          <path d="M32 46 L 32 62" stroke="#fff" strokeWidth="1.2" opacity=".45" />
          <rect x="36.5" y="37" width="7" height="9" rx="2.5" fill="#e8b894" />
          {/* hair back + head */}
          <circle cx="40" cy="22" r="13.5" fill="#5c3d2e" />
          <Face cy={25} skin="#e8b894" />
          <path d="M28 18 Q 40 8 52 18 Q 50 14 40 13 Q 30 14 28 18 Z" fill="#4a3224" />
          <path d="M27 24 Q 26 16 32 14" fill="#4a3224" />
          <path d="M53 24 Q 54 16 48 14" fill="#4a3224" />
        </svg>
      );
    case 'girl':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <HumanShadow />
          {/* arms */}
          <path d="M28 51 Q 16 62 15 75" fill="none" stroke="#f0c4a0" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M52 51 Q 64 62 65 75" fill="none" stroke="#f0c4a0" strokeWidth="5.5" strokeLinecap="round" />
          <Hand x={14.5} y={77} skin="#f0c4a0" flip />
          <Hand x={65.5} y={77} skin="#f0c4a0" />
          {/* legs + shoes */}
          <rect x="29" y="74" width="8.5" height="16" rx="4" fill="#f0c4a0" />
          <rect x="42.5" y="74" width="8.5" height="16" rx="4" fill="#f0c4a0" />
          <ellipse cx="33" cy="91.5" rx="7.2" ry="3.7" fill="#c2255c" />
          <ellipse cx="47" cy="91.5" rx="7.2" ry="3.7" fill="#c2255c" />
          {/* dress + short sleeves */}
          <path d="M24 50 Q 18 54 16 60" fill="none" stroke="#f783ac" strokeWidth="8" strokeLinecap="round" />
          <path d="M56 50 Q 62 54 64 60" fill="none" stroke="#f783ac" strokeWidth="8" strokeLinecap="round" />
          <path d="M27 47 C 27 45 53 45 53 47 L 59 76 Q 40 82 21 76 Z" fill="#f783ac" />
          <path d="M27 47 C 27 45 53 45 53 47 L 50 56 L 30 56 Z" fill="#ff9ec4" />
          <path d="M32 47 H 48" stroke="#fff" strokeWidth="2.4" opacity=".55" />
          <rect x="36.5" y="37.5" width="7" height="9" rx="2.5" fill="#f0c4a0" />
          {/* pigtails */}
          <ellipse cx="16" cy="30" rx="7.5" ry="10" fill="#6d4c3d" />
          <ellipse cx="64" cy="30" rx="7.5" ry="10" fill="#6d4c3d" />
          <circle cx="16" cy="21.5" r="3.3" fill="#ff8fb3" />
          <circle cx="64" cy="21.5" r="3.3" fill="#ff8fb3" />
          {/* hair cap, ending at the ears so the jaw stays clear */}
          <path d="M25 22 Q 40 6 55 22 L 54 28 Q 40 24 26 28 Z" fill="#6d4c3d" />
          <Face cy={26} skin="#f0c4a0" lashes />
          {/* bangs */}
          <path d="M29 16 Q 40 23 51 16 Q 46 13 40 13 Q 34 13 29 16 Z" fill="#5a3d30" />
          <path d="M26 21 Q 28 15 34 15 L 30 23 Z" fill="#5a3d30" />
          <path d="M54 21 Q 52 15 46 15 L 50 23 Z" fill="#5a3d30" />
        </svg>
      );
    case 'dad':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <HumanShadow />
          <path d="M27 50 Q 14 62 14 76" fill="none" stroke="#d9a07a" strokeWidth="6" strokeLinecap="round" />
          <path d="M53 50 Q 66 62 66 76" fill="none" stroke="#d9a07a" strokeWidth="6" strokeLinecap="round" />
          <Hand x={13.5} y={78} skin="#d9a07a" flip />
          <Hand x={66.5} y={78} skin="#d9a07a" />
          <rect x="27" y="72" width="10" height="18" rx="4" fill="#212529" />
          <rect x="43" y="72" width="10" height="18" rx="4" fill="#212529" />
          <ellipse cx="32" cy="91.5" rx="7.2" ry="3.6" fill="#495057" />
          <ellipse cx="48" cy="91.5" rx="7.2" ry="3.6" fill="#495057" />
          <path d="M25 47 Q 16 54 15 62" fill="none" stroke="#4263eb" strokeWidth="8" strokeLinecap="round" />
          <path d="M55 47 Q 64 54 65 62" fill="none" stroke="#4263eb" strokeWidth="8" strokeLinecap="round" />
          <path d="M25 45 C 25 43 55 43 55 45 L 54 74 Q 40 78 26 74 Z" fill="#4263eb" />
          <rect x="36" y="45" width="8" height="10" rx="1" fill="#fff" opacity=".35" />
          <rect x="36.5" y="36" width="7" height="10" rx="2.5" fill="#d9a07a" />
          <circle cx="40" cy="20" r="13.4" fill="#4a3426" />
          <Face cy={24} skin="#d9a07a" r={11.2} />
          <path d="M27 15 Q 40 7 53 15 Q 48 12 40 11.5 Q 32 12 27 15 Z" fill="#2b2118" />
          <path d="M32 33 Q 40 39 48 33 Q 40 37 32 33 Z" fill="#4a3426" opacity=".85" />
        </svg>
      );
    case 'mom':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <HumanShadow />
          <path d="M28 51 Q 15 62 15 76" fill="none" stroke="#e8b894" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M52 51 Q 65 62 65 76" fill="none" stroke="#e8b894" strokeWidth="5.5" strokeLinecap="round" />
          <Hand x={14.5} y={78} skin="#e8b894" flip />
          <Hand x={65.5} y={78} skin="#e8b894" />
          <rect x="29" y="74" width="8.5" height="16" rx="4" fill="#e8b894" />
          <rect x="42.5" y="74" width="8.5" height="16" rx="4" fill="#e8b894" />
          <ellipse cx="33" cy="91.5" rx="7.2" ry="3.6" fill="#7048e8" />
          <ellipse cx="47" cy="91.5" rx="7.2" ry="3.6" fill="#7048e8" />
          <path d="M26 47 C 26 45 54 45 54 47 L 58 76 Q 40 82 22 76 Z" fill="#ae3ec9" />
          <path d="M26 47 C 26 45 54 45 54 47 L 51 56 L 29 56 Z" fill="#be4bdb" />
          <rect x="36.5" y="37.5" width="7" height="9" rx="2.5" fill="#e8b894" />
          {/* long hair */}
          <path d="M22 26 Q 40 4 58 26 L 60 56 Q 40 64 20 56 Z" fill="#5c3d2e" />
          <Face cy={26} skin="#e8b894" lashes />
          <path d="M28 16 Q 40 22 52 16 Q 46 12 40 12 Q 34 12 28 16 Z" fill="#4a3224" />
        </svg>
      );
    case 'grandpa':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <HumanShadow />
          <path d="M27 50 Q 14 62 14 76" fill="none" stroke="#e6c2a0" strokeWidth="6" strokeLinecap="round" />
          <path d="M53 50 Q 66 62 66 76" fill="none" stroke="#e6c2a0" strokeWidth="6" strokeLinecap="round" />
          <Hand x={13.5} y={78} skin="#e6c2a0" flip />
          <Hand x={66.5} y={78} skin="#e6c2a0" />
          <rect x="27" y="72" width="10" height="18" rx="4" fill="#495057" />
          <rect x="43" y="72" width="10" height="18" rx="4" fill="#495057" />
          <ellipse cx="32" cy="91.5" rx="7.2" ry="3.6" fill="#343a40" />
          <ellipse cx="48" cy="91.5" rx="7.2" ry="3.6" fill="#343a40" />
          <path d="M25 46 C 25 44 55 44 55 46 L 54 74 Q 40 78 26 74 Z" fill="#748ffc" />
          <rect x="34" y="54" width="12" height="8" rx="1" fill="#5c7cfa" />
          <rect x="36.5" y="36.5" width="7" height="10" rx="2.5" fill="#e6c2a0" />
          <circle cx="40" cy="21.5" r="13.4" fill="#dee2e6" />
          <Face cy={25} skin="#e6c2a0" glasses />
          <path d="M30 16 Q 40 10 50 16 Q 48 14 40 13.5 Q 32 14 30 16 Z" fill="#f1f3f5" />
          <path d="M30 34 Q 40 44 50 34 Q 40 40 30 34 Z" fill="#f1f3f5" />
        </svg>
      );
    case 'grandma':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <HumanShadow />
          <path d="M28 51 Q 15 62 15 76" fill="none" stroke="#efc9a8" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M52 51 Q 65 62 65 76" fill="none" stroke="#efc9a8" strokeWidth="5.5" strokeLinecap="round" />
          <Hand x={14.5} y={78} skin="#efc9a8" flip />
          <Hand x={65.5} y={78} skin="#efc9a8" />
          <rect x="29" y="74" width="8.5" height="16" rx="4" fill="#efc9a8" />
          <rect x="42.5" y="74" width="8.5" height="16" rx="4" fill="#efc9a8" />
          <ellipse cx="33" cy="91.5" rx="7.2" ry="3.6" fill="#e8590c" />
          <ellipse cx="47" cy="91.5" rx="7.2" ry="3.6" fill="#e8590c" />
          <path d="M26 47 C 26 45 54 45 54 47 L 58 76 Q 40 82 22 76 Z" fill="#ffa94d" />
          <path d="M26 47 C 26 45 54 45 54 47 L 51 56 L 29 56 Z" fill="#ffc078" />
          <rect x="36.5" y="37.5" width="7" height="9" rx="2.5" fill="#efc9a8" />
          {/* bun + hair */}
          <circle cx="40" cy="10" r="7.5" fill="#e9ecef" />
          <path d="M23 28 Q 40 8 57 28 L 56 44 Q 40 50 24 44 Z" fill="#e9ecef" />
          <Face cy={26} skin="#efc9a8" glasses lashes />
          <path d="M29 17 Q 40 22 51 17 Q 46 14 40 14 Q 34 14 29 17 Z" fill="#dee2e6" />
        </svg>
      );
    case 'teacher':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <HumanShadow />
          <path d="M28 52 Q 16 62 15 75" fill="none" stroke="#c98a5e" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M52 52 Q 64 62 65 75" fill="none" stroke="#c98a5e" strokeWidth="5.5" strokeLinecap="round" />
          <Hand x={14.5} y={77} skin="#c98a5e" flip />
          <Hand x={65.5} y={77} skin="#c98a5e" />
          <rect x="29" y="74" width="8.5" height="16" rx="4" fill="#c98a5e" />
          <rect x="42.5" y="74" width="8.5" height="16" rx="4" fill="#c98a5e" />
          <ellipse cx="33" cy="91.5" rx="7.2" ry="3.6" fill="#3d2b20" />
          <ellipse cx="47" cy="91.5" rx="7.2" ry="3.6" fill="#3d2b20" />
          {/* short sleeves + dress */}
          <path d="M26 50 Q 18 55 16 62" fill="none" stroke="#2f9e44" strokeWidth="8" strokeLinecap="round" />
          <path d="M54 50 Q 62 55 64 62" fill="none" stroke="#2f9e44" strokeWidth="8" strokeLinecap="round" />
          <path d="M26 47 C 26 45 54 45 54 47 L 58 76 Q 40 82 22 76 Z" fill="#2f9e44" />
          <path d="M26 47 C 26 45 54 45 54 47 L 51 56 L 29 56 Z" fill="#37b24d" />
          <path d="M32 47 H 48" stroke="#fff" strokeWidth="2.2" opacity=".55" />
          <rect x="36.5" y="37.5" width="7" height="9" rx="2.5" fill="#c98a5e" />
          {/* bun + full hair covering the crown, ending at the ears */}
          <circle cx="40" cy="9" r="8" fill="#4a3426" />
          <path d="M23 22 Q 40 4 57 22 L 56 30 Q 40 26 24 30 Z" fill="#4a3426" />
          <ellipse cx="22" cy="28" rx="6" ry="8" fill="#4a3426" />
          <ellipse cx="58" cy="28" rx="6" ry="8" fill="#4a3426" />
          <Face cy={26} skin="#c98a5e" lashes glasses />
          <path d="M28 16 Q 40 24 52 16 Q 46 13 40 13 Q 34 13 28 16 Z" fill="#3d2b20" />
          <path d="M25 21 Q 28 15 34 16 L 29 24 Z" fill="#3d2b20" />
          <path d="M55 21 Q 52 15 46 16 L 51 24 Z" fill="#3d2b20" />
        </svg>
      );
    case 'turtle':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="42" cy="96" rx="22" ry="3.5" fill="#0002" />
          <ellipse cx="30" cy="80" rx="6" ry="9" fill="#6f8f46" />
          <ellipse cx="52" cy="80" rx="6" ry="9" fill="#6f8f46" />
          <ellipse cx="62" cy="70" rx="8" ry="5" fill="#6f8f46" />
          <ellipse cx="44" cy="62" rx="26" ry="20" fill="#3f7a45" />
          <ellipse cx="44" cy="62" rx="20" ry="14" fill="#5fa15a" />
          <circle cx="36" cy="58" r="3.5" fill="#d9f99d" />
          <circle cx="48" cy="54" r="3" fill="#d9f99d" />
          <circle cx="50" cy="66" r="3.2" fill="#d9f99d" />
          <g className="sc-head">
            <ellipse cx="18" cy="58" rx="11" ry="10" fill="#8fce78" />
            <circle cx="14" cy="55" r="2.2" fill="#2b2438" />
            <circle cx="14.7" cy="54.3" r="0.7" fill="#fff" />
            <path d="M8 60 Q 12 64 16 61" fill="none" stroke="#3f7a45" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'elephant':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="44" cy="96" rx="24" ry="3.5" fill="#0002" />
          <rect x="30" y="74" width="11" height="20" rx="5" fill="#7b8492" />
          <rect x="50" y="74" width="11" height="20" rx="5" fill="#7b8492" />
          <ellipse cx="48" cy="62" rx="22" ry="20" fill="#9aa5b3" />
          <ellipse cx="54" cy="56" rx="10" ry="9" fill="#c5ccd6" opacity=".55" />
          <rect x="36" y="70" width="12" height="24" rx="6" fill="#8b95a3" />
          <rect x="54" y="70" width="12" height="24" rx="6" fill="#8b95a3" />
          <path d="M38 92 h8 M56 92 h8" stroke="#dfe3ea" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M68 58 Q 78 52 74 80" fill="none" stroke="#8b95a3" strokeWidth="3" strokeLinecap="round" />
          <circle cx="74" cy="81" r="3.2" fill="#6d7682" />
          <g className="sc-ear">
            <ellipse cx="52" cy="40" rx="16" ry="18" fill="#7d8796" />
            <ellipse cx="52" cy="42" rx="10" ry="12" fill="#e7b6b6" />
          </g>
          <ellipse cx="28" cy="50" rx="16" ry="15" fill="#9aa5b3" />
          <ellipse cx="24" cy="44" rx="5.2" ry="6" fill="#fff" />
          <circle cx="24.4" cy="45" r="2.5" fill="#2b2438" />
          <circle cx="25.6" cy="43.6" r="0.9" fill="#fff" />
          <ellipse cx="20" cy="52" rx="3.2" ry="2" fill="#e8a0a0" opacity=".5" />
          <path d="M16 58 Q 11 62 16 67" fill="#f7f1e4" />
          <g className="sc-trunk">
            <path d="M18 55 Q 6 66 10 82 Q 12 92 22 90 Q 14 78 18 66 Q 22 58 26 56 Z" fill="#8b95a3" />
            <ellipse cx="19" cy="89" rx="6" ry="3.6" fill="#7d8796" />
            <circle cx="17" cy="89" r="1.05" fill="#4d5560" />
            <circle cx="21.2" cy="89" r="1.05" fill="#4d5560" />
          </g>
        </svg>
      );
    case 'monkey':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="18" ry="3.5" fill="#0002" />
          <ellipse cx="40" cy="72" rx="16" ry="18" fill="#8d6e4f" />
          <rect x="24" y="82" width="11" height="14" rx="5" fill="#6f4e37" />
          <rect x="45" y="82" width="11" height="14" rx="5" fill="#6f4e37" />
          <path d="M22 64 Q 8 80 18 90" fill="none" stroke="#8d6e4f" strokeWidth="6" strokeLinecap="round" />
          <path d="M58 64 Q 74 78 64 92" fill="none" stroke="#8d6e4f" strokeWidth="6" strokeLinecap="round" />
          <g className="sc-ear">
            <circle cx="20" cy="30" r="10" fill="#8d6e4f" />
            <circle cx="20" cy="30" r="6" fill="#f3d2b3" />
            <circle cx="60" cy="30" r="10" fill="#8d6e4f" />
            <circle cx="60" cy="30" r="6" fill="#f3d2b3" />
          </g>
          <circle cx="40" cy="38" r="18" fill="#8d6e4f" />
          <ellipse cx="40" cy="44" rx="13" ry="11" fill="#f3d2b3" />
          <g className="sc-blink">
            <circle cx="34" cy="38" r="2.3" fill="#2b2438" />
            <circle cx="46" cy="38" r="2.3" fill="#2b2438" />
            <circle cx="34.7" cy="37.2" r="0.7" fill="#fff" />
            <circle cx="46.7" cy="37.2" r="0.7" fill="#fff" />
          </g>
          <ellipse cx="40" cy="48" rx="3.2" ry="2.4" fill="#c98a6a" />
          <path d="M35 52 Q 40 56 45 52" fill="none" stroke="#c26a6a" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'dog':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="42" cy="96" rx="20" ry="3.5" fill="#0002" />
          <ellipse cx="46" cy="66" rx="20" ry="18" fill="#d4a056" />
          <rect x="34" y="80" width="9" height="16" rx="4" fill="#b8863a" />
          <rect x="50" y="80" width="9" height="16" rx="4" fill="#b8863a" />
          <path d="M62 64 Q 76 58 72 84" fill="none" stroke="#d4a056" strokeWidth="5" strokeLinecap="round" className="sc-tail" />
          <circle cx="30" cy="40" r="16" fill="#d4a056" />
          <g className="sc-ear">
            <path d="M16 30 L 8 8 L 28 24 Z" fill="#c08a3e" />
            <path d="M40 26 L 54 6 L 48 30 Z" fill="#c08a3e" />
          </g>
          <ellipse cx="20" cy="46" rx="7" ry="5" fill="#5a3a1e" />
          <g className="sc-blink">
            <circle cx="26" cy="38" r="2.2" fill="#2b2438" />
            <circle cx="26.8" cy="37.2" r="0.7" fill="#fff" />
          </g>
          <path d="M24 50 Q 30 54 34 50" fill="none" stroke="#8a5a28" strokeWidth="1.4" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="42" cy="96" rx="18" ry="3.5" fill="#0002" />
          <ellipse cx="44" cy="68" rx="18" ry="16" fill="#ffa94d" />
          <rect x="34" y="80" width="8" height="16" rx="3" fill="#f59f00" />
          <rect x="48" y="80" width="8" height="16" rx="3" fill="#f59f00" />
          <path d="M60 66 Q 76 46 66 88" fill="none" stroke="#ffa94d" strokeWidth="5" strokeLinecap="round" className="sc-tail" />
          <circle cx="32" cy="40" r="16" fill="#ffa94d" />
          <path d="M18 28 L 14 8 L 30 24 Z" fill="#ff922b" />
          <path d="M36 24 L 52 8 L 48 28 Z" fill="#ff922b" />
          <g className="sc-blink">
            <ellipse cx="28" cy="38" rx="2.4" ry="2.8" fill="#2b2438" />
            <ellipse cx="38" cy="38" rx="2.4" ry="2.8" fill="#2b2438" />
            <circle cx="28.8" cy="37" r="0.7" fill="#fff" />
          </g>
          <path d="M16 42 H 24 M 42 42 H 50" stroke="#e8590c" strokeWidth="1.2" />
          <path d="M30 46 Q 34 50 38 46" fill="none" stroke="#e8590c" strokeWidth="1.4" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="16" ry="3.5" fill="#0002" />
          <ellipse cx="40" cy="60" rx="24" ry="30" fill="#6f8ab7" />
          <ellipse cx="40" cy="68" rx="16" ry="16" fill="#f6e7c9" />
          <path d="M14 26 L 24 42 L 34 30 Z" fill="#5c6f96" />
          <path d="M66 26 L 56 42 L 46 30 Z" fill="#5c6f96" />
          <circle cx="30" cy="44" r="11" fill="#fff" />
          <circle cx="50" cy="44" r="11" fill="#fff" />
          <g className="sc-blink">
            <circle cx="30" cy="45" r="5.2" fill="#3d2c5e" />
            <circle cx="50" cy="45" r="5.2" fill="#3d2c5e" />
            <circle cx="32" cy="43" r="1.6" fill="#fff" />
            <circle cx="52" cy="43" r="1.6" fill="#fff" />
          </g>
          <path d="M36 56 L 40 66 L 44 56 Z" fill="#f4a259" />
        </svg>
      );
    case 'hedgehog':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="42" cy="96" rx="20" ry="3.5" fill="#0002" />
          <path d="M18 70 L 22 34 L 32 60 L 40 24 L 48 60 L 58 28 L 68 70 Z" fill="#5c4030" />
          <ellipse cx="42" cy="72" rx="24" ry="16" fill="#c9a27c" />
          <ellipse cx="22" cy="70" rx="10" ry="9" fill="#e6c8a0" />
          <circle cx="18" cy="68" r="2" fill="#2b2438" />
          <circle cx="18.7" cy="67.3" r="0.6" fill="#fff" />
          <ellipse cx="14" cy="74" rx="3" ry="2" fill="#e8a0a0" />
        </svg>
      );
    case 'rabbit':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="16" ry="3.5" fill="#0002" />
          <g className="sc-ear">
            <ellipse cx="28" cy="20" rx="6" ry="20" fill="#f0d0c0" />
            <ellipse cx="28" cy="22" rx="3" ry="14" fill="#f8b4c4" />
            <ellipse cx="50" cy="20" rx="6" ry="20" fill="#f0d0c0" />
            <ellipse cx="50" cy="22" rx="3" ry="14" fill="#f8b4c4" />
          </g>
          <ellipse cx="40" cy="76" rx="16" ry="16" fill="#f4d6c6" />
          <circle cx="40" cy="48" r="16" fill="#f4d6c6" />
          <g className="sc-blink">
            <circle cx="34" cy="46" r="2.1" fill="#2b2438" />
            <circle cx="46" cy="46" r="2.1" fill="#2b2438" />
            <circle cx="34.7" cy="45.3" r="0.6" fill="#fff" />
          </g>
          <ellipse cx="40" cy="54" rx="3" ry="2.4" fill="#f8b4c4" />
        </svg>
      );
    case 'horse':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="44" cy="96" rx="22" ry="3.5" fill="#0002" />
          <rect x="32" y="76" width="8" height="18" rx="3" fill="#7a5533" />
          <rect x="50" y="76" width="8" height="18" rx="3" fill="#7a5533" />
          <ellipse cx="46" cy="64" rx="22" ry="16" fill="#a67c52" />
          <path d="M62 58 Q 74 48 70 80" fill="none" stroke="#7a5533" strokeWidth="4" strokeLinecap="round" className="sc-tail" />
          <path d="M32 56 L 16 28 L 30 26 L 40 52 Z" fill="#a67c52" />
          <path d="M22 16 Q 34 4 30 28" fill="#5c3d2e" className="sc-ear" />
          <ellipse cx="16" cy="32" rx="6" ry="5" fill="#8d6240" />
          <circle cx="20" cy="28" r="2" fill="#2b2438" />
          <circle cx="20.6" cy="27.3" r="0.6" fill="#fff" />
        </svg>
      );
    case 'cow':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="44" cy="96" rx="22" ry="3.5" fill="#0002" />
          <rect x="30" y="76" width="9" height="18" rx="3" fill="#cfc8b8" />
          <rect x="50" y="76" width="9" height="18" rx="3" fill="#cfc8b8" />
          <ellipse cx="46" cy="62" rx="22" ry="18" fill="#f8f1e3" />
          <ellipse cx="38" cy="58" rx="6" ry="5" fill="#3d2c5e" />
          <ellipse cx="58" cy="64" rx="5" ry="4" fill="#3d2c5e" />
          <path d="M28 52 L 16 28 L 28 32 Z" fill="#f8f1e3" />
          <path d="M22 24 L 16 10 L 20 26" fill="#e9ecef" />
          <path d="M12 28 L 8 12 L 16 26" fill="#e9ecef" />
          <circle cx="14" cy="30" r="2" fill="#2b2438" />
          <circle cx="14.7" cy="29.3" r="0.6" fill="#fff" />
          <ellipse cx="10" cy="36" rx="4" ry="3" fill="#f8b4c4" />
        </svg>
      );
    case 'camel':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="44" cy="96" rx="22" ry="3.5" fill="#0002" />
          <rect x="26" y="76" width="9" height="16" rx="3" fill="#b8863a" />
          <rect x="52" y="76" width="9" height="16" rx="3" fill="#b8863a" />
          <path d="M20 72 Q 20 42 34 48 Q 42 24 52 48 Q 64 36 68 58 L 68 76 L 20 76 Z" fill="#d4a056" />
          <path d="M20 58 L 8 36 L 20 44 Z" fill="#d4a056" />
          <circle cx="11" cy="38" r="2" fill="#2b2438" />
          <circle cx="11.7" cy="37.3" r="0.6" fill="#fff" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <g className="sc-fish-body">
            <ellipse cx="38" cy="55" rx="24" ry="16" fill="#39a0ed" />
            <ellipse cx="34" cy="50" rx="10" ry="7" fill="#74c0fc" opacity=".7" />
            <path d="M58 55 L 78 36 L 74 55 L 78 74 Z" fill="#1c7ed6" />
            <path d="M38 40 Q 44 28 52 40" fill="#1c7ed6" />
            <circle cx="26" cy="52" r="4.2" fill="#fff" />
            <circle cx="26.6" cy="52.4" r="2.1" fill="#2b2438" />
            <circle cx="27.4" cy="51.4" r="0.7" fill="#fff" />
            <path d="M18 58 Q 24 62 28 58" fill="none" stroke="#1864ab" strokeWidth="1.6" />
          </g>
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <g className="sc-wings">
            <ellipse cx="26" cy="42" rx="16" ry="20" fill="#ff8fab" />
            <ellipse cx="26" cy="64" rx="12" ry="14" fill="#f783ac" />
            <ellipse cx="54" cy="42" rx="16" ry="20" fill="#74c0fc" />
            <ellipse cx="54" cy="64" rx="12" ry="14" fill="#4dabf7" />
            <circle cx="26" cy="40" r="5" fill="#ffe066" />
            <circle cx="54" cy="40" r="5" fill="#ffe066" />
          </g>
          <rect x="38" y="32" width="4" height="42" rx="2" fill="#5c3d2e" />
          <circle cx="40" cy="28" r="4.5" fill="#5c3d2e" />
        </svg>
      );
    case 'bird':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="44" cy="60" rx="18" ry="14" fill="#4dabf7" />
          <circle cx="28" cy="48" r="11" fill="#74c0fc" />
          <g className="sc-blink">
            <circle cx="24" cy="46" r="2.2" fill="#2b2438" />
            <circle cx="24.7" cy="45.3" r="0.6" fill="#fff" />
          </g>
          <path d="M16 48 L 6 52 L 16 56 Z" fill="#ffd43b" />
          <path d="M46 50 L 72 30 L 60 60 Z" fill="#228be6" className="sc-wings" />
          <path d="M40 72 L 34 86 M 48 72 L 54 86" stroke="#f59f00" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'alien':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="16" ry="3.5" fill="#0002" />
          <ellipse cx="40" cy="72" rx="16" ry="18" fill="#8ce99a" />
          <circle cx="40" cy="36" r="20" fill="#69db7c" />
          <line x1="22" y1="14" x2="26" y2="22" stroke="#69db7c" strokeWidth="3" />
          <line x1="58" y1="14" x2="54" y2="22" stroke="#69db7c" strokeWidth="3" />
          <circle cx="22" cy="12" r="4" fill="#69db7c" />
          <circle cx="58" cy="12" r="4" fill="#69db7c" />
          <ellipse cx="32" cy="36" rx="6" ry="10" fill="#2b2438" />
          <ellipse cx="48" cy="36" rx="6" ry="10" fill="#2b2438" />
          <circle cx="33" cy="33" r="1.6" fill="#fff" />
          <circle cx="49" cy="33" r="1.6" fill="#fff" />
        </svg>
      );
    case 'mouse':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="42" cy="96" rx="16" ry="3.5" fill="#0002" />
          <circle cx="24" cy="40" r="11" fill="#ced4da" />
          <circle cx="24" cy="40" r="6" fill="#f8b4c4" opacity=".6" />
          <circle cx="54" cy="40" r="11" fill="#ced4da" />
          <circle cx="54" cy="40" r="6" fill="#f8b4c4" opacity=".6" />
          <ellipse cx="40" cy="62" rx="20" ry="18" fill="#dee2e6" />
          <g className="sc-blink">
            <circle cx="34" cy="56" r="2.2" fill="#2b2438" />
            <circle cx="46" cy="56" r="2.2" fill="#2b2438" />
            <circle cx="34.7" cy="55.3" r="0.6" fill="#fff" />
          </g>
          <ellipse cx="40" cy="64" rx="4.5" ry="3" fill="#faa2c1" />
          <path d="M60 66 Q 76 50 70 86" fill="none" stroke="#ced4da" strokeWidth="4" strokeLinecap="round" className="sc-tail" />
        </svg>
      );
  }
}
