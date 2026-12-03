/** One SVG arrow, mirrored for the opposite direction so pairs stay identical in size and weight. */
export function ArrowIcon({
  flip = false,
  className,
}: {
  /** When true, the same right-pointing path is mirrored to point left. */
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={`arrow-icon${className ? ` ${className}` : ''}`}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      aria-hidden="true"
      focusable="false"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M4 12h13.5M13.25 6.25 20 12l-6.75 5.75"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
