import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { owlSay, owlPraise, phrase, phraseFirst } from '../state/owl';

type Pt = { x: number; y: number };
const SAMPLES = 36;
const NEAR = 10; // svg units – how close the finger must pass a sample point
const START_TOL = 16; // how close to the green dot a stroke must start
const COVER_OK = 0.82;

interface Props {
  strokes: string[];
  onComplete: (stars: number) => void;
}

/**
 * Guided tracing. The child draws each stroke in order, starting at the green
 * dot. Coverage of sampled points along the stroke decides success. Never fails:
 * an incomplete stroke is simply cleared with a gentle hint.
 */
export function Tracer({ strokes, onComplete }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const [samples, setSamples] = useState<Pt[][]>([]);
  const [current, setCurrent] = useState(0);
  const [ink, setInk] = useState<Pt[]>([]);
  const [doneInk, setDoneInk] = useState<Pt[][]>([]);
  const covered = useRef<Set<number>>(new Set());
  const drawing = useRef(false);
  const offCount = useRef(0);
  const mistakes = useRef(0);
  const [, force] = useState(0);

  useLayoutEffect(() => {
    const s = pathRefs.current.map((p) => {
      if (!p) return [];
      const len = p.getTotalLength();
      return Array.from({ length: SAMPLES + 1 }, (_, i) => {
        const pt = p.getPointAtLength((len * i) / SAMPLES);
        return { x: pt.x, y: pt.y };
      });
    });
    setSamples(s);
  }, [strokes]);

  const reset = useCallback(() => {
    setCurrent(0);
    setInk([]);
    setDoneInk([]);
    covered.current = new Set();
    mistakes.current = 0;
    force((n) => n + 1);
  }, []);

  // reset when the letter changes
  useLayoutEffect(reset, [strokes, reset]);

  const toSvg = (e: React.PointerEvent): Pt => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: p.x, y: p.y };
  };

  const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
  const finished = current >= strokes.length;

  const onDown = (e: React.PointerEvent) => {
    if (finished || !samples[current]) return;
    const p = toSvg(e);
    if (dist(p, samples[current][0]) > START_TOL) {
      sfx.gentle();
      owlSay(phraseFirst('traceStart'), 'encourage');
      mistakes.current++;
      return;
    }
    svgRef.current?.setPointerCapture?.(e.pointerId);
    drawing.current = true;
    covered.current = new Set();
    offCount.current = 0;
    setInk([p]);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const p = toSvg(e);
    const sm = samples[current];
    let near = false;
    sm.forEach((s, i) => {
      const d = dist(p, s);
      if (d < NEAR) covered.current.add(i);
      if (d < NEAR * 1.8) near = true;
    });
    if (!near) offCount.current++;
    setInk((k) => [...k, p]);
  };

  const onUp = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const ratio = covered.current.size / (SAMPLES + 1);
    const reachedEnd = covered.current.has(SAMPLES) || covered.current.has(SAMPLES - 1);
    if (ratio >= COVER_OK && reachedEnd) {
      sfx.correct();
      setDoneInk((d) => [...d, ink]);
      setInk([]);
      if (offCount.current > 8) mistakes.current++;
      const next = current + 1;
      setCurrent(next);
      if (next >= strokes.length) {
        const stars = mistakes.current === 0 ? 3 : mistakes.current <= 2 ? 2 : 1;
        owlPraise();
        onComplete(stars);
      } else {
        owlSay(phrase('traceStroke'), 'happy');
      }
    } else {
      sfx.gentle();
      mistakes.current++;
      owlSay(phrase('traceOff'), 'encourage');
      setInk([]);
    }
  };

  const poly = (pts: Pt[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const start = samples[current]?.[0];
  const dir = useMemo(() => {
    const s = samples[current];
    if (!s) return null;
    const a = s[0], b = s[4];
    return { x: a.x, y: a.y, ang: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
  }, [samples, current]);

  return (
    <div className="tracer">
      <div className="tracer-bar">
        <button type="button" className="icon-btn soft" onClick={reset} aria-label="מחדש" data-testid="trace-reset">
          🔄
        </button>
      </div>
      <svg
        ref={svgRef}
        viewBox="0 0 100 104"
        className="tracer-svg"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        data-testid="tracer"
        data-current-stroke={current}
        data-finished={finished ? '1' : '0'}
      >
        <line x1="4" x2="96" y1="18" y2="18" className="guide-line" />
        <line x1="4" x2="96" y1="84" y2="84" className="guide-line base" />
        {strokes.map((d, i) => (
          <path
            key={i}
            ref={(el) => {
              pathRefs.current[i] = el;
            }}
            d={d}
            className={`stroke-guide ${i < current ? 'done' : ''} ${i === current ? 'active' : ''}`}
          />
        ))}
        {!finished && strokes[current] && <path d={strokes[current]} className="stroke-dash" />}
        {doneInk.map((k, i) => (
          <polyline key={i} points={poly(k)} className="ink done" />
        ))}
        {ink.length > 0 && <polyline points={poly(ink)} className="ink" />}
        {!finished && start && dir && (
          <g>
            <circle cx={start.x} cy={start.y} r="6" className="start-dot" />
            <g transform={`translate(${dir.x} ${dir.y}) rotate(${dir.ang})`}>
              <path d="M9 -4 L15 0 L9 4" className="dir-arrow" />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
