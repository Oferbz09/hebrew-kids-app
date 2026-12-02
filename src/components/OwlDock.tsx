import { useOwl, owlTap } from '../state/owl';
import { Mascot } from './Mascot';

/** Companion sits in a reserved bottom dock so it never covers the page content. */
export function OwlDock() {
  const o = useOwl();
  return (
    <div className="owl-dock" data-testid="owl-dock">
      <Mascot mood={o.mood} text="" animKey={o.key} size={72} onClick={owlTap} />
      {o.text ? (
        <div className="dock-speech nikud" data-testid="owl-speech">
          {o.text}
        </div>
      ) : null}
    </div>
  );
}
