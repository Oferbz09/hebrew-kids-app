import luluImg from '../assets/mascot-lulu.webp';
import { MASCOT } from '../config';
import type { OwlMood } from '../state/owl';

interface Props {
  mood?: OwlMood;
  size?: number;
  text?: string | null;
  /** changes to replay the animation */
  animKey?: number;
  bubbleSide?: 'start' | 'end' | 'top';
  onClick?: () => void;
}

/** The app mascot – an owl with mood animations and an optional speech bubble. */
export function Mascot({ mood = 'idle', size = 120, text, animKey, bubbleSide = 'start', onClick }: Props) {
  return (
    <div className={`mascot bubble-${bubbleSide}`} style={{ ['--owl-size' as string]: `${size}px` }}>
      {text && (
        <div className="speech" key={`b${animKey}`} role="status">
          {text}
        </div>
      )}
      <img
        key={`o${animKey}`}
        src={luluImg}
        alt={MASCOT.name}
        className={`owl owl-${mood}`}
        width={size}
        height={Math.round(size * 1.1)}
        draggable={false}
        onClick={onClick}
      />
    </div>
  );
}
