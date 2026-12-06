import type { ReactNode } from 'react';
import type { SceneId } from '../data/stories';
import { Character, Prop, resolveVisual } from './characters';
import { ART_SCENES } from '../assets/art';

/**
 * A story-page scene: a shared watercolor setting with up to three character/prop figures on top.
 */
export function SceneView({ scene, actors, children }: { scene: SceneId; actors: string[]; children?: ReactNode }) {
  const bg = ART_SCENES[scene] ?? ART_SCENES.garden;
  return (
    <div className={`scene scene-${scene}`} data-testid="scene" data-scene={scene}>
      <img className="scene-bg" src={bg} alt="" draggable={false} />
      {actors.slice(0, 3).map((a, i) => {
        const v = resolveVisual(a);
        if (!v) return null;
        const sky = v.kind === 'prop' && ['sun', 'moon', 'cloud', 'star', 'rainbow'].includes(v.id);
        return (
          <span key={`${i}-${a}`} className={`actor actor-${i}${v.kind === 'prop' ? ' prop' : ''}${sky ? ' sky-prop' : ''}`} aria-hidden data-actor={v.id} data-kind={v.kind}>
            {v.kind === 'character' ? <Character id={v.id} /> : <Prop id={v.id} />}
          </span>
        );
      })}
      {children}
    </div>
  );
}
