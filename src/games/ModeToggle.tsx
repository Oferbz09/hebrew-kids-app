import type { TokenMode } from './pools';

export function ModeToggle({ mode, onChange }: { mode: TokenMode; onChange: (m: TokenMode) => void }) {
  return (
    <div className="mode-toggle">
      <button className={mode === 'letters' ? 'on' : ''} onClick={() => onChange('letters')} data-testid="mode-letters">
        אב
      </button>
      <button className={`nikud ${mode === 'syllables' ? 'on' : ''}`} onClick={() => onChange('syllables')} data-testid="mode-syllables">
        בָּ בִּ
      </button>
    </div>
  );
}
