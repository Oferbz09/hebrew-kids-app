import { TopBar } from '../components/TopBar';
import { PracticeBadge } from '../components/PracticeBadge';
import { navigate } from '../lib/router';
import { useAppState } from '../state/store';
import { sfx } from '../audio/sfx';

export const GAMES = [
  { id: 'bubbles', icon: '🫧', label: 'פִּיצוּץ בּוּעוֹת', color: '#a0e7e5' },
  { id: 'memory', icon: '🃏', label: 'זִכָּרוֹן', color: '#ffaebc' },
  { id: 'catch', icon: '🧺', label: 'תּוֹפְסִים אוֹתִיּוֹת', color: '#fbe7c6' },
  { id: 'picture', icon: '🖼️', label: 'תְּמוּנָה וּמִלָּה', color: '#b4f8c8' },
  { id: 'letter', icon: '✏️', label: 'הָאוֹת הַחֲסֵרָה', color: '#ffd6e0' },
  { id: 'nikud', icon: '🎯', label: 'אֵיזֶה נִקּוּד?', color: '#c3b1e1' },
  { id: 'sentence', icon: '📝', label: 'הַמִּלָּה הַחֲסֵרָה', color: '#ffe5a5' },
  { id: 'listen', icon: '👂', label: 'שׁוֹמְעִים וּבוֹחֲרִים', color: '#cde7ff' },
  { id: 'spell', icon: '🧩', label: 'בּוֹנִים מִלָּה', color: '#f8d5ff' },
  { id: 'odd', icon: '🔎', label: 'מִי הַשּׁוֹנֶה?', color: '#d4f0c3' },
  { id: 'find', icon: '🔤', label: 'מְחַפְּשִׂים אוֹת', color: '#ffe0c2' },
];

export function Games() {
  const { progress } = useAppState();
  return (
    <div className="screen">
      <TopBar title={<span className="nikud">מִשְׂחָקִים</span>} />
      <PracticeBadge />
      <div className="tile-grid games">
        {GAMES.map((g, i) => (
          <button
            key={g.id}
            className="tile pop-in"
            style={{ background: g.color, animationDelay: `${i * 50}ms` }}
            onClick={() => {
              sfx.tap();
              navigate(`games/${g.id}`);
            }}
            data-testid={`game-${g.id}`}
          >
            <span className="tile-icon">{g.icon}</span>
            <span className="tile-label nikud">{g.label}</span>
            {(progress.gamesPlayed[g.id] ?? 0) > 0 && <span className="played">🏅 {progress.gamesPlayed[g.id]}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
