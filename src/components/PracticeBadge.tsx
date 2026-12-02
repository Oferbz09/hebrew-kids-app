import { navigate } from '../lib/router';
import { useAppState } from '../state/store';
import { NikudChips } from './NikudChips';
import { BASE_LETTERS } from '../data/letters';

/** Read-only summary of "what we practice" – tap opens the (parent-gated) practice setup. */
export function PracticeBadge() {
  const { settings } = useAppState();
  const all = settings.letters.length >= BASE_LETTERS.length;
  return (
    <button className="practice-btn" onClick={() => navigate('practice')} data-testid="practice-btn" aria-label="מה מתרגלים">
      <span aria-hidden>🎯</span>
      <NikudChips compact />
      <span className="practice-letters">{all ? 'א–ת' : settings.letters.join(' ')}</span>
    </button>
  );
}
