import type { ReactNode } from 'react';
import { ArrowIcon } from './ArrowIcon';

/** Clickable step dots. Earlier / unlocked steps can be revisited; later ones stay closed. */
export function LessonDots({
  total,
  step,
  unlocked,
  onPick,
}: {
  total: number;
  step: number;
  unlocked: number;
  onPick: (i: number) => void;
}) {
  return (
    <div className="lesson-dots" data-testid="lesson-dots" role="tablist" aria-label="שלבים">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          className={`lesson-dot ${i === step ? 'on' : ''} ${i < unlocked ? 'done' : ''}`}
          disabled={i > unlocked}
          onClick={() => onPick(i)}
          data-testid="lesson-dot"
          data-step={i}
          aria-label={`שלב ${i + 1}`}
          aria-current={i === step ? 'step' : undefined}
        />
      ))}
    </div>
  );
}

/** Centered next (and optional back-step) using the shared arrow. */
export function LessonCta({
  onBack,
  onNext,
  nextLabel,
  nextDisabled,
  nextTestId = 'lesson-next',
}: {
  onBack?: () => void;
  onNext: () => void;
  nextLabel: ReactNode;
  nextDisabled?: boolean;
  nextTestId?: string;
}) {
  return (
    <div className="lesson-cta">
      {onBack ? (
        <button type="button" className="icon-btn" onClick={onBack} aria-label="השלב הקודם" data-testid="lesson-back">
          <ArrowIcon />
        </button>
      ) : (
        <span className="lesson-cta-spacer" aria-hidden />
      )}
      <button type="button" className="big-btn green lesson-next-btn" disabled={nextDisabled} onClick={onNext} data-testid={nextTestId}>
        <span className="nikud">{nextLabel}</span> <ArrowIcon flip />
      </button>
      <span className="lesson-cta-spacer" aria-hidden />
    </div>
  );
}
