/** Consistent SVG story characters (no emoji). viewBox 0 0 80 100, standing on the baseline. */
export type ActorId =
  | 'boy' | 'girl' | 'dad' | 'mom' | 'grandpa' | 'grandma' | 'teacher'
  | 'turtle' | 'elephant' | 'monkey' | 'dog' | 'cat' | 'owl' | 'hedgehog' | 'rabbit'
  | 'horse' | 'camel' | 'fish' | 'butterfly' | 'bird' | 'alien' | 'mouse';

const EMOJI: Record<string, ActorId> = {
  '👦': 'boy', '👧': 'girl', '👨': 'dad', '👩': 'mom', '👴': 'grandpa', '👵': 'grandma',
  '👩‍🏫': 'teacher', '🐢': 'turtle', '🐘': 'elephant', '🐒': 'monkey', '🐶': 'dog', '🐕': 'dog',
  '🐱': 'cat', '🦉': 'owl', '🦔': 'hedgehog', '🐇': 'rabbit', '🐴': 'horse', '🐫': 'camel',
  '🐟': 'fish', '🦋': 'butterfly', '🐦': 'bird', '👽': 'alien', '🐭': 'mouse',
};

export function resolveActor(token: string): ActorId | null {
  if ((Object.values(EMOJI) as string[]).includes(token)) return token as ActorId;
  return EMOJI[token] ?? null;
}

function Face({ cx = 40, cy = 28, skin = '#f6d2b3' }: { cx?: number; cy?: number; skin?: string }) {
  return (
    <>
      <circle cx={cx} cy={cy} r="16" fill={skin} />
      <circle cx={cx - 5} cy={cy} r="2" fill="#3d2c5e" />
      <circle cx={cx + 5} cy={cy} r="2" fill="#3d2c5e" />
      <path d={`M${cx - 4} ${cy + 7} Q ${cx} ${cy + 11} ${cx + 4} ${cy + 7}`} fill="none" stroke="#c26a6a" strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
}

export function Character({ id }: { id: ActorId }) {
  switch (id) {
    case 'boy':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="16" ry="4" fill="#0002" />
          <rect x="26" y="44" width="28" height="30" rx="8" fill="#5c7cfa" />
          <rect x="22" y="72" width="12" height="22" rx="5" fill="#364fc7" />
          <rect x="46" y="72" width="12" height="22" rx="5" fill="#364fc7" />
          <circle cx="40" cy="22" r="18" fill="#5c3d2e" />
          <Face cy={30} skin="#e8b894" />
        </svg>
      );
    case 'girl':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="16" ry="4" fill="#0002" />
          <path d="M24 48 Q 40 70 56 48 L 56 78 Q 40 88 24 78 Z" fill="#f783ac" />
          <rect x="22" y="76" width="12" height="18" rx="5" fill="#e64980" />
          <rect x="46" y="76" width="12" height="18" rx="5" fill="#e64980" />
          <path d="M18 28 Q 40 -6 62 28 L 58 44 Q 40 36 22 44 Z" fill="#6d4c3d" />
          <Face cy={32} skin="#f0c4a0" />
        </svg>
      );
    case 'dad':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="18" ry="4" fill="#0002" />
          <rect x="24" y="46" width="32" height="32" rx="8" fill="#4263eb" />
          <rect x="22" y="74" width="13" height="20" rx="5" fill="#343a40" />
          <rect x="45" y="74" width="13" height="20" rx="5" fill="#343a40" />
          <circle cx="40" cy="22" r="16" fill="#4a3426" />
          <rect x="28" y="14" width="24" height="6" rx="3" fill="#2b2118" />
          <Face cy={28} skin="#d9a07a" />
        </svg>
      );
    case 'mom':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="18" ry="4" fill="#0002" />
          <path d="M22 48 L 58 48 L 54 80 L 26 80 Z" fill="#ae3ec9" />
          <rect x="24" y="78" width="12" height="16" rx="5" fill="#7048e8" />
          <rect x="44" y="78" width="12" height="16" rx="5" fill="#7048e8" />
          <path d="M16 30 Q 40 4 64 30 L 58 48 Q 40 40 22 48 Z" fill="#5c3d2e" />
          <Face cy={32} skin="#e8b894" />
        </svg>
      );
    case 'grandpa':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="18" ry="4" fill="#0002" />
          <rect x="24" y="48" width="32" height="30" rx="8" fill="#748ffc" />
          <rect x="22" y="74" width="13" height="20" rx="5" fill="#495057" />
          <rect x="45" y="74" width="13" height="20" rx="5" fill="#495057" />
          <circle cx="40" cy="24" r="16" fill="#dee2e6" />
          <Face cy={30} skin="#e6c2a0" />
          <path d="M28 40 Q 40 48 52 40" fill="#f1f3f5" />
        </svg>
      );
    case 'grandma':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="18" ry="4" fill="#0002" />
          <path d="M22 48 L 58 48 L 54 80 L 26 80 Z" fill="#ffa94d" />
          <rect x="24" y="78" width="12" height="16" rx="5" fill="#e8590c" />
          <rect x="44" y="78" width="12" height="16" rx="5" fill="#e8590c" />
          <circle cx="40" cy="26" r="17" fill="#e9ecef" />
          <Face cy={32} skin="#efc9a8" />
        </svg>
      );
    case 'teacher':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="18" ry="4" fill="#0002" />
          <rect x="24" y="46" width="32" height="32" rx="8" fill="#2f9e44" />
          <rect x="22" y="74" width="13" height="20" rx="5" fill="#1e6b32" />
          <rect x="45" y="74" width="13" height="20" rx="5" fill="#1e6b32" />
          <path d="M18 28 Q 40 6 62 28 L 56 46 Q 40 38 24 46 Z" fill="#4a3426" />
          <Face cy={32} skin="#c98a5e" />
        </svg>
      );
    case 'turtle':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="94" rx="20" ry="4" fill="#0002" />
          <ellipse cx="42" cy="62" rx="26" ry="20" fill="#5d9c59" />
          <ellipse cx="42" cy="62" rx="18" ry="13" fill="#8fce78" />
          <circle cx="18" cy="58" r="12" fill="#8fce78" />
          <circle cx="14" cy="54" r="2" fill="#3d2c5e" />
          <ellipse cx="28" cy="82" rx="6" ry="8" fill="#6d8f4e" />
          <ellipse cx="50" cy="84" rx="6" ry="8" fill="#6d8f4e" />
          <ellipse cx="62" cy="74" rx="7" ry="4" fill="#6d8f4e" />
        </svg>
      );
    case 'elephant':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="42" cy="94" rx="22" ry="4" fill="#0002" />
          <ellipse cx="44" cy="60" rx="24" ry="22" fill="#adb5bd" />
          <circle cx="22" cy="50" r="14" fill="#ced4da" />
          <path d="M16 56 Q 4 86 22 90" fill="none" stroke="#adb5bd" strokeWidth="8" strokeLinecap="round" />
          <circle cx="18" cy="46" r="2.2" fill="#3d2c5e" />
          <path d="M10 48 L 2 58" stroke="#ced4da" strokeWidth="4" fill="none" />
          <rect x="32" y="78" width="8" height="16" rx="3" fill="#868e96" />
          <rect x="50" y="78" width="8" height="16" rx="3" fill="#868e96" />
        </svg>
      );
    case 'monkey':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="16" ry="4" fill="#0002" />
          <circle cx="22" cy="28" r="10" fill="#8d6e4f" />
          <circle cx="58" cy="28" r="10" fill="#8d6e4f" />
          <circle cx="40" cy="36" r="18" fill="#8d6e4f" />
          <ellipse cx="40" cy="42" rx="12" ry="10" fill="#f3d2b3" />
          <circle cx="34" cy="36" r="2" fill="#3d2c5e" />
          <circle cx="46" cy="36" r="2" fill="#3d2c5e" />
          <ellipse cx="40" cy="70" rx="16" ry="18" fill="#8d6e4f" />
          <rect x="26" y="82" width="10" height="14" rx="4" fill="#6f4e37" />
          <rect x="44" y="82" width="10" height="14" rx="4" fill="#6f4e37" />
        </svg>
      );
    case 'dog':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="18" ry="4" fill="#0002" />
          <ellipse cx="42" cy="66" rx="20" ry="18" fill="#d4a056" />
          <circle cx="28" cy="40" r="16" fill="#d4a056" />
          <path d="M14 28 L 10 10 L 28 24 Z" fill="#c08a3e" />
          <path d="M40 26 L 52 8 L 46 30 Z" fill="#c08a3e" />
          <circle cx="24" cy="38" r="2" fill="#3d2c5e" />
          <ellipse cx="18" cy="46" rx="5" ry="3" fill="#5a3a1e" />
          <rect x="32" y="80" width="8" height="16" rx="3" fill="#b8863a" />
          <rect x="48" y="80" width="8" height="16" rx="3" fill="#b8863a" />
          <path d="M60 66 Q 74 60 70 80" fill="none" stroke="#d4a056" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="16" ry="4" fill="#0002" />
          <ellipse cx="42" cy="68" rx="18" ry="16" fill="#ffa94d" />
          <circle cx="32" cy="40" r="16" fill="#ffa94d" />
          <path d="M18 28 L 16 10 L 30 24 Z" fill="#ff922b" />
          <path d="M36 24 L 50 10 L 46 28 Z" fill="#ff922b" />
          <circle cx="28" cy="38" r="2" fill="#3d2c5e" />
          <path d="M26 46 Q 32 50 36 46" fill="none" stroke="#e8590c" strokeWidth="1.4" />
          <rect x="32" y="80" width="8" height="16" rx="3" fill="#f59f00" />
          <rect x="46" y="80" width="8" height="16" rx="3" fill="#f59f00" />
          <path d="M58 68 Q 76 50 64 86" fill="none" stroke="#ffa94d" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="16" ry="4" fill="#0002" />
          <ellipse cx="40" cy="58" rx="24" ry="30" fill="#6f8ab7" />
          <ellipse cx="40" cy="64" rx="16" ry="16" fill="#f6e7c9" />
          <circle cx="30" cy="44" r="10" fill="#fff" />
          <circle cx="50" cy="44" r="10" fill="#fff" />
          <circle cx="30" cy="45" r="5" fill="#3d2c5e" />
          <circle cx="50" cy="45" r="5" fill="#3d2c5e" />
          <path d="M36 54 L 40 62 L 44 54 Z" fill="#f4a259" />
          <path d="M16 28 L 24 40 L 32 30 Z" fill="#5c6f96" />
          <path d="M64 28 L 56 40 L 48 30 Z" fill="#5c6f96" />
        </svg>
      );
    case 'hedgehog':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="94" rx="18" ry="4" fill="#0002" />
          <path d="M16 70 L 22 36 L 30 62 L 38 28 L 46 62 L 54 30 L 64 70 Z" fill="#6d4c3d" />
          <ellipse cx="40" cy="72" rx="22" ry="16" fill="#c9a27c" />
          <circle cx="22" cy="70" r="8" fill="#e6c8a0" />
          <circle cx="18" cy="68" r="1.8" fill="#3d2c5e" />
        </svg>
      );
    case 'rabbit':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="16" ry="4" fill="#0002" />
          <ellipse cx="30" cy="22" rx="6" ry="18" fill="#f0d0c0" />
          <ellipse cx="50" cy="22" rx="6" ry="18" fill="#f0d0c0" />
          <circle cx="40" cy="48" r="16" fill="#f4d6c6" />
          <circle cx="34" cy="46" r="2" fill="#3d2c5e" />
          <circle cx="46" cy="46" r="2" fill="#3d2c5e" />
          <ellipse cx="40" cy="76" rx="16" ry="16" fill="#f4d6c6" />
        </svg>
      );
    case 'horse':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="42" cy="96" rx="20" ry="4" fill="#0002" />
          <ellipse cx="44" cy="64" rx="22" ry="16" fill="#a67c52" />
          <path d="M30 54 L 18 28 L 28 28 L 38 50 Z" fill="#a67c52" />
          <rect x="32" y="76" width="7" height="18" rx="3" fill="#7a5533" />
          <rect x="50" y="76" width="7" height="18" rx="3" fill="#7a5533" />
          <circle cx="20" cy="30" r="2" fill="#3d2c5e" />
          <path d="M22 18 Q 32 8 28 28" fill="#5c3d2e" />
        </svg>
      );
    case 'camel':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="42" cy="96" rx="20" ry="4" fill="#0002" />
          <path d="M18 70 Q 18 40 32 48 Q 40 28 50 48 Q 62 38 66 58 L 66 76 L 18 76 Z" fill="#d4a056" />
          <path d="M16 58 L 8 40 L 18 46" fill="#d4a056" />
          <rect x="26" y="76" width="8" height="16" rx="3" fill="#b8863a" />
          <rect x="50" y="76" width="8" height="16" rx="3" fill="#b8863a" />
          <circle cx="12" cy="42" r="1.8" fill="#3d2c5e" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="55" rx="24" ry="14" fill="#4dabf7" />
          <path d="M62 55 L 78 40 L 78 70 Z" fill="#228be6" />
          <circle cx="28" cy="52" r="3" fill="#fff" />
          <circle cx="28" cy="52" r="1.5" fill="#3d2c5e" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="28" cy="48" rx="16" ry="22" fill="#ff8fab" opacity=".9" />
          <ellipse cx="52" cy="48" rx="16" ry="22" fill="#74c0fc" opacity=".9" />
          <rect x="38" y="30" width="4" height="40" rx="2" fill="#5c3d2e" />
          <circle cx="40" cy="28" r="4" fill="#5c3d2e" />
        </svg>
      );
    case 'bird':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="42" cy="58" rx="18" ry="14" fill="#74c0fc" />
          <circle cx="28" cy="48" r="10" fill="#4dabf7" />
          <circle cx="24" cy="46" r="2" fill="#3d2c5e" />
          <path d="M16 48 L 8 50 L 16 54 Z" fill="#ffd43b" />
          <path d="M44 50 L 70 34 L 58 58 Z" fill="#228be6" />
        </svg>
      );
    case 'alien':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="96" rx="16" ry="4" fill="#0002" />
          <ellipse cx="40" cy="70" rx="16" ry="18" fill="#8ce99a" />
          <circle cx="40" cy="36" r="20" fill="#69db7c" />
          <ellipse cx="32" cy="36" rx="6" ry="10" fill="#3d2c5e" />
          <ellipse cx="48" cy="36" rx="6" ry="10" fill="#3d2c5e" />
          <circle cx="22" cy="14" r="4" fill="#69db7c" />
          <circle cx="58" cy="14" r="4" fill="#69db7c" />
        </svg>
      );
    case 'mouse':
      return (
        <svg viewBox="0 0 80 100" aria-hidden>
          <ellipse cx="40" cy="94" rx="16" ry="4" fill="#0002" />
          <circle cx="24" cy="40" r="10" fill="#ced4da" />
          <circle cx="52" cy="40" r="10" fill="#ced4da" />
          <ellipse cx="40" cy="58" rx="18" ry="16" fill="#dee2e6" />
          <circle cx="34" cy="56" r="2" fill="#3d2c5e" />
          <circle cx="46" cy="56" r="2" fill="#3d2c5e" />
          <ellipse cx="40" cy="64" rx="4" ry="3" fill="#faa2c1" />
        </svg>
      );
  }
}
