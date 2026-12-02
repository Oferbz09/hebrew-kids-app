import { useOwl, owlTap } from '../state/owl';
import { Mascot } from './Mascot';

/** Small owl companion pinned to the screen corner, talks via owlSay(). Tap = wiggle + repeat the last hint. */
export function OwlDock() {
  const o = useOwl();
  return (
    <div className="owl-dock">
      <Mascot
        mood={o.mood}
        text={o.text}
        animKey={o.key}
        size={92}
        onClick={owlTap}
      />
    </div>
  );
}
