import { useOwl, owlSay } from '../state/owl';
import { Mascot } from './Mascot';
import { pick } from '../lib/hebrew';
import { PHRASES } from '../data/phrases';

/** Small owl companion pinned to the screen corner, talks via owlSay(). */
export function OwlDock() {
  const o = useOwl();
  return (
    <div className="owl-dock">
      <Mascot
        mood={o.mood}
        text={o.text}
        animKey={o.key}
        size={92}
        onClick={() => owlSay(pick(PHRASES.success), 'wave')}
      />
    </div>
  );
}
