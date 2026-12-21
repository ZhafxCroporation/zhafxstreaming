import React, { useEffect, useState } from 'react';

interface FlakeConfig {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  drift: 'a' | 'b';
  desktopOnly?: boolean;
  isStar?: boolean;
}

// Deterministic, balanced distribution — pure CSS compositor animation (0 JS per frame)
const SNOWFLAKES: FlakeConfig[] = [
  { id: 1, left: '3%', size: 5, duration: '13s', delay: '-2s', opacity: 0.55, drift: 'a' },
  { id: 2, left: '8%', size: 10, duration: '18s', delay: '-9s', opacity: 0.42, drift: 'b', isStar: true, desktopOnly: true },
  { id: 3, left: '14%', size: 4, duration: '15s', delay: '-5s', opacity: 0.45, drift: 'a' },
  { id: 4, left: '20%', size: 6, duration: '12s', delay: '-1s', opacity: 0.6, drift: 'b' },
  { id: 5, left: '27%', size: 3.5, duration: '19s', delay: '-11s', opacity: 0.35, drift: 'a', desktopOnly: true },
  { id: 6, left: '33%', size: 11, duration: '17s', delay: '-4s', opacity: 0.4, drift: 'b', isStar: true },
  { id: 7, left: '39%', size: 5, duration: '14s', delay: '-8s', opacity: 0.5, drift: 'a', desktopOnly: true },
  { id: 8, left: '45%', size: 4, duration: '16s', delay: '-3s', opacity: 0.42, drift: 'b' },
  { id: 9, left: '51%', size: 6, duration: '11.5s', delay: '-7s', opacity: 0.55, drift: 'a', desktopOnly: true },
  { id: 10, left: '57%', size: 3.5, duration: '20s', delay: '-12s', opacity: 0.38, drift: 'b' },
  { id: 11, left: '63%', size: 10, duration: '16.5s', delay: '-6s', opacity: 0.45, drift: 'a', isStar: true, desktopOnly: true },
  { id: 12, left: '69%', size: 5, duration: '13.5s', delay: '-10s', opacity: 0.52, drift: 'b' },
  { id: 13, left: '75%', size: 4, duration: '18.5s', delay: '-2.5s', opacity: 0.4, drift: 'a', desktopOnly: true },
  { id: 14, left: '81%', size: 6, duration: '12.5s', delay: '-8.5s', opacity: 0.58, drift: 'b' },
  { id: 15, left: '87%', size: 11, duration: '17.5s', delay: '-4.5s', opacity: 0.4, drift: 'a', isStar: true },
  { id: 16, left: '92%', size: 4.5, duration: '14.5s', delay: '-1.5s', opacity: 0.48, drift: 'b', desktopOnly: true },
  { id: 17, left: '96%', size: 5.5, duration: '15.5s', delay: '-9.5s', opacity: 0.5, drift: 'a' },
  { id: 18, left: '23%', size: 4, duration: '21s', delay: '-14s', opacity: 0.32, drift: 'b', desktopOnly: true },
];

export const ChristmasSnowfall: React.FC = () => {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVisibility, { passive: true });
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="christmas-snow-layer fixed inset-0 pointer-events-none z-[15] overflow-hidden"
      style={{ contain: 'strict' }}
    >
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className={`christmas-flake ${flake.drift === 'a' ? 'flake-drift-a' : 'flake-drift-b'} ${
            flake.desktopOnly ? 'hidden sm:block' : 'block'
          }`}
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          {flake.isStar ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-full h-full text-white"
              aria-hidden="true"
            >
              <path
                d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : null}
        </span>
      ))}
    </div>
  );
};

// Lightweight twinkling fairy-lights strand tucked under the floating pill Navbar
const BULB_COLORS = ['#FDE68A', '#EF4444', '#10B981', '#E0F2FE', '#F59E0B', '#EF4444', '#10B981', '#FDE68A'];

export const ChristmasFairyLights: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex items-start justify-around px-6 sm:px-10 -mt-[1px] h-3.5 overflow-hidden select-none"
    >
      {Array.from({ length: 14 }).map((_, idx) => {
        const color = BULB_COLORS[idx % BULB_COLORS.length];
        const isDesktopExtra = idx > 7;
        return (
          <div
            key={idx}
            className={`relative flex flex-col items-center ${isDesktopExtra ? 'hidden sm:flex' : 'flex'}`}
          >
            {/* Tiny wire drop */}
            <span className="w-[1px] h-1 bg-white/25" />
            {/* Twinkling bulb */}
            <span
              className="christmas-bulb w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 6px ${color}`,
                animationDelay: `${(idx % 5) * 0.45}s`,
                animationDuration: `${2.4 + (idx % 3) * 0.6}s`,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

// Compact inline SVG holly berry sprig for Footer or subtle seasonal accents
export const ChristmasHollySprig: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 40 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none shrink-0 ${className}`}
    aria-hidden="true"
  >
    <path
      d="M20 12C15 5 6 4 2 8C7 10 8 15 11 18C14 15 18 15 20 12Z"
      fill="#15803D"
      stroke="#22C55E"
      strokeWidth="0.7"
    />
    <path
      d="M20 12C25 5 34 4 38 8C33 10 32 15 29 18C26 15 22 15 20 12Z"
      fill="#166534"
      stroke="#22C55E"
      strokeWidth="0.7"
    />
    <circle cx="20" cy="11" r="2.7" fill="#DC2626" />
    <circle cx="17.2" cy="14" r="2.4" fill="#EF4444" />
    <circle cx="22.8" cy="14" r="2.4" fill="#B91C1C" />
    <circle cx="19.3" cy="10.2" r="0.7" fill="#FCA5A5" />
  </svg>
);

// Tiny crisp Santa hat perched on top-right of logo
export const ChristmasSantaHat: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 36 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    {/* Red conical body */}
    <path
      d="M4 21C6 9 16 3 27 5C29 5.4 31 8 31 11C28 9 25 8.5 23 10C22 13 24 18 25 21H4Z"
      fill="#DC2626"
    />
    {/* Subtle highlight */}
    <path
      d="M8 19C10 10.5 16.5 6.5 23.5 6.5"
      stroke="#FCA5A5"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.65"
    />
    {/* Pom-pom */}
    <circle cx="31.5" cy="12" r="3.4" fill="#F8FAFC" />
    {/* Fluffy white brim */}
    <rect x="2" y="19" width="24.5" height="6" rx="3" fill="#F8FAFC" />
  </svg>
);
