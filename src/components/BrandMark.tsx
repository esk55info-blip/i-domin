import React, { useEffect, useState } from 'react';

export type BrandServiceKey = 'brand' | 'chat' | 'cinema';

interface InteractiveBrandHeaderProps {
  onSelectService?: (service: BrandServiceKey) => void;
}

type SequenceStep = {
  id: string;
  key: BrandServiceKey;
  enText: string;
  arText: string;
  durationMs: number;
  visible: boolean;
  iColor: 'red' | 'yellow';
  label: string;
};

// Exact user timing: 5s stationary pause (red #C6140B) + 4s CHAT (I turns yellow) + 5s stationary pause (red #C6140B) + 4s CINEMA (I stays red)
const SEQUENCE: SequenceStep[] = [
  {
    id: 'pause-1',
    key: 'brand',
    enText: '',
    arText: '',
    durationMs: 5000,
    visible: false,
    iColor: 'red',
    label: 'العودة إلى الأعلى',
  },
  {
    id: 'chat',
    key: 'chat',
    enText: 'CHAT',
    arText: 'الشات',
    durationMs: 4000,
    visible: true,
    iColor: 'yellow',
    label: 'الانتقال إلى قسم الشات',
  },
  {
    id: 'pause-2',
    key: 'brand',
    enText: '',
    arText: '',
    durationMs: 5000,
    visible: false,
    iColor: 'red',
    label: 'العودة إلى الأعلى',
  },
  {
    id: 'cinema',
    key: 'cinema',
    enText: 'CINEMA',
    arText: 'السينما',
    durationMs: 4000,
    visible: true,
    iColor: 'red',
    label: 'الانتقال إلى قسم السينما',
  },
];

// Tall straight glassy bar I (#C6140B red or #FACC15 yellow during CHAT, zero serifs, zero neon)
export const StraightRedI: React.FC<{
  size?: 'sm' | 'md' | 'xl';
  colorMode?: 'red' | 'yellow';
}> = ({ size = 'md', colorMode = 'red' }) => {
  const sizeClass =
    size === 'sm'
      ? 'w-[5px] h-7'
      : size === 'xl'
        ? 'w-[12px] sm:w-[14px] h-20 sm:h-24'
        : 'w-[6px] sm:w-[7px] h-9 sm:h-10';

  const baseColor = colorMode === 'yellow' ? '#FACC15' : '#C6140B';

  return (
    <span
      className={`relative block ${sizeClass} shrink-0 select-none transition-colors duration-500 border border-white/30 backdrop-blur-md overflow-hidden`}
      style={{
        backgroundColor: baseColor,
        boxShadow: 'inset 1px 1px 0 rgba(255,255,255,0.45)',
      }}
      aria-hidden="true"
    >
      {/* Subtle internal glass reflection sheen */}
      <span
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(155deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 45%, rgba(0,0,0,0.12) 100%)',
        }}
      />
    </span>
  );
};

export const InteractiveBrandHeader: React.FC<InteractiveBrandHeaderProps> = ({
  onSelectService,
}) => {
  const [stepIndex, setStepIndex] = useState(1);
  const [paused, setPaused] = useState(false);

  const current = SEQUENCE[stepIndex];

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => (prev + 1) % SEQUENCE.length);
    }, current.durationMs);
    return () => window.clearTimeout(timer);
  }, [stepIndex, paused, current.durationMs]);

  return (
    <button
      type="button"
      dir="rtl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={() => onSelectService?.(current.key)}
      aria-label={current.label}
      className="group relative flex items-center justify-start h-10 sm:h-11 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 cursor-pointer shrink-0"
    >
      {/* Edge-pinned tall straight glassy I bar switching between #C6140B (red) and #FACC15 (yellow during CHAT) */}
      <span className="relative z-10 flex items-center justify-center">
        <StraightRedI size="md" colorMode={current.iColor} />
      </span>

      {/* Compact, tightly stacked, bold Almarai + English glassy names emerging inward from inside the edge bar */}
      <span className="relative overflow-hidden h-9 sm:h-10 w-[86px] sm:w-[98px] mr-2 flex items-center">
        {SEQUENCE.filter((s) => s.visible).map((item) => {
          const isActive = current.id === item.id;
          const textGlassClass =
            item.key === 'chat' ? 'text-glass-yellow' : 'text-glass-white';

          return (
            <span
              key={item.id}
              className={`absolute right-0 inset-y-0 flex flex-col justify-center gap-[2px] whitespace-nowrap transition-all duration-500 ease-out ${
                isActive
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 translate-x-7 pointer-events-none'
              }`}
            >
              <span
                dir="ltr"
                className={`font-logo-wide text-[11px] sm:text-xs font-extrabold leading-[1.05] uppercase tracking-wider text-right ${textGlassClass}`}
              >
                {item.enText}
              </span>
              <span
                dir="rtl"
                className={`font-almarai text-[11px] sm:text-xs font-extrabold leading-[1.05] text-right ${textGlassClass}`}
              >
                {item.arText}
              </span>
            </span>
          );
        })}
      </span>
    </button>
  );
};

export const AnimatedYellowWhiteChatEmblem: React.FC = () => {
  return (
    <div className="relative flex items-center justify-center select-none">
      <div className="glass-box relative w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center border-yellow-300/35">
        <div
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center animate-yellow-white-flow"
          style={{
            background:
              'linear-gradient(135deg, #FACC15 0%, #FEF08A 38%, #FFFFFF 52%, #FACC15 78%, #F59E0B 100%)',
          }}
        >
          <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-13 h-13 sm:w-14 sm:h-14"
            aria-hidden="true"
          >
            <path
              d="M14 20C14 15.5817 17.5817 12 22 12H42C46.4183 12 50 15.5817 50 20V34C50 38.4183 46.4183 42 42 42H29L18 51V42C15.7909 42 14 40.2091 14 38V20Z"
              fill="#020F17"
            />
            <circle cx="25" cy="27" r="3" fill="#FACC15" />
            <circle cx="32" cy="27" r="3" fill="#FFFFFF" />
            <circle cx="39" cy="27" r="3" fill="#FACC15" />
          </svg>
        </div>
      </div>
    </div>
  );
};
