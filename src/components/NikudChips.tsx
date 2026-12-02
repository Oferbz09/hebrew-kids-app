import { VOWELS, type VowelId } from '../data/nikud';
import { actions, useAppState } from '../state/store';
import { syllable } from '../lib/hebrew';
import { sfx } from '../audio/sfx';

/** Shows the selected nikud as chips. `editable` lets the parent toggle them (practice setup). */
export function NikudChips({ editable = false, compact = false }: { editable?: boolean; compact?: boolean }) {
  const { settings } = useAppState();
  const toggle = (id: VowelId) => {
    const has = settings.vowels.includes(id);
    if (has && settings.vowels.length === 1) return; // keep at least one
    sfx.tap();
    actions.updateSettings({
      vowels: has ? settings.vowels.filter((v) => v !== id) : VOWELS.map((v) => v.id).filter((v) => v === id || settings.vowels.includes(v)),
    });
  };
  const list = editable ? VOWELS : VOWELS.filter((v) => settings.vowels.includes(v.id));
  return (
    <span className={`nikud-chips ${compact ? 'compact' : ''}`} data-testid="nikud-chips">
      {list.map((v) => {
        const on = settings.vowels.includes(v.id);
        const inner = (
          <>
            <span className="chip-syl nikud">{syllable('ב', v.id)}</span>
            {!compact && <span className="chip-name nikud">{v.name}</span>}
          </>
        );
        return editable ? (
          <button
            key={v.id}
            className={`chip ${on ? 'on' : ''}`}
            style={{ ['--c' as string]: v.color }}
            onClick={() => toggle(v.id)}
            aria-pressed={on}
            data-vowel={v.id}
          >
            {inner}
          </button>
        ) : (
          <span key={v.id} className="chip on" style={{ ['--c' as string]: v.color }} data-vowel={v.id}>
            {inner}
          </span>
        );
      })}
    </span>
  );
}
