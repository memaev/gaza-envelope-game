export const CheckIcon = ({ size = 16 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const GripIcon = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    {[3.5, 8, 12.5].map((cy) => [5, 11].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.4" fill="currentColor" />))}
  </svg>
);

export const XIcon = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
  </svg>
);

export const PinIcon = () => (
  <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
    <path d="M24 44s-13-12.2-13-22a13 13 0 0 1 26 0c0 9.8-13 22-13 22z" fill="#CF5A26" stroke="#16313F" strokeWidth="2.5" />
    <circle cx="24" cy="21" r="5" fill="#fff" />
  </svg>
);
