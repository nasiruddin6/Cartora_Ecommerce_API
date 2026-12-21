/** Circle and check mark that draw themselves once. */
export default function SuccessMark() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="mx-auto size-36 lg:size-44">
      <defs>
        <linearGradient id="success-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a9cf5" />
          <stop offset="1" stopColor="#c400e0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#success-gradient)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="50" cy="50" r="44" pathLength="1" className="draw-line" />
        <path d="M30 52 44 66 71 36" pathLength="1" className="draw-line [animation-delay:500ms]" />
      </g>
    </svg>
  )
}
