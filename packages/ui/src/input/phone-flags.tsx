import { useId, type ReactNode } from "react";

// Flag art needs fixed brand colours, so these literals are the one place raw hex is allowed (not themeable on purpose).
function Round({ children }: { children: ReactNode }) {
  const id = useId();
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className="size-5 shrink-0 rounded-full ring-1 ring-black/10">
      <clipPath id={id}>
        <circle cx="15" cy="10" r="10" />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </svg>
  );
}

const Bars = ({ top, bottom }: { top: string; bottom: string }) => (
  <>
    <rect width="30" height="10" fill={top} />
    <rect y="10" width="30" height="10" fill={bottom} />
  </>
);

export const FlagID = () => (
  <Round>
    <Bars top="#CE1126" bottom="#FFFFFF" />
  </Round>
);

export const FlagSG = () => (
  <Round>
    <Bars top="#EF3340" bottom="#FFFFFF" />
    <circle cx="8.5" cy="5.2" r="3.6" fill="#FFFFFF" />
    <circle cx="9.8" cy="5.2" r="3.2" fill="#EF3340" />
    {[
      [13, 2.6],
      [15.4, 4.4],
      [14.5, 7.2],
      [11.5, 7.2],
      [10.6, 4.4],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="0.7" fill="#FFFFFF" />
    ))}
  </Round>
);

export const FlagMY = () => (
  <Round>
    <rect width="30" height="20" fill="#FFFFFF" />
    {Array.from({ length: 7 }, (_, i) => (
      <rect key={i} y={(i * 2 * 20) / 14} width="30" height={20 / 14} fill="#CC0001" />
    ))}
    <rect width="15" height="11.43" fill="#010066" />
    <circle cx="6.2" cy="5.7" r="3.2" fill="#FFCC00" />
    <circle cx="7.2" cy="5.7" r="2.6" fill="#010066" />
    <circle cx="10" cy="5.7" r="1.3" fill="#FFCC00" />
  </Round>
);

export const FlagAU = () => (
  <Round>
    <rect width="30" height="20" fill="#00008B" />
    <path d="M0 0 15 10M15 0 0 10" stroke="#FFFFFF" strokeWidth="2" />
    <path d="M7.5 0v10M0 5h15" stroke="#FFFFFF" strokeWidth="3.4" />
    <path d="M7.5 0v10M0 5h15" stroke="#CC0001" strokeWidth="1.8" />
    <circle cx="7.5" cy="15.2" r="2.6" fill="#FFFFFF" />
    {[
      [22, 4],
      [18, 9],
      [26, 8],
      [22, 16],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" fill="#FFFFFF" />
    ))}
  </Round>
);
