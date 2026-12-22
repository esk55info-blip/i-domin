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
  label: string;
};

// Exact 3s display + 2s I-only interactive pause cadence
const SEQUENCE: SequenceStep[] = [
  {
    id: 'pause-1',
    key: 'brand',
    enText: '',
    arText: '',
    durationMs: 2000,
    visible: false,
    label: 'العودة إلى الأعلى',
  },
  {
    id: 'chat',
    key: 'chat',
    enText: 'CHAT',
    arText: 'آي شات',
    durationMs: 3000,
    visible: true,
    label: 'الانتقال إلى قسم I CHAT',
  },
  {
    id: 'pause-2',
    key: 'brand',
    enText: '',
    arText: '',
    durationMs: 2000,
    visible: false,
    label: 'العودة إلى الأعلى',
  },
  {
    id: 'cinema',
    key: 'cinema',
    enText: 'CINEMA',
    arText: 'آي سينما',
    durationMs: 3000,
    visible: true,
    label: 'الانتقال إلى قسم I CINEMA',
  },
];

// Pure straight vertical bar I (#C6140B solid uniform red, no serifs, no neon)
export const StraightRedI: React.FC<{ size?: 'sm' | 'md' | 'xl' }> = ({
  size = 'md',
}) => {
  const sizeClass =
    size === 'sm'
      ? 'w-[4px] h-7'
      : size === 'xl'
        ? 'w-[10px] sm:w-[12px] h-20 sm:h-24'
        : 'w-[5px] sm:w-[6px] h-11 sm:h-12';

  return (
    <span
      className={`block ${sizeClass} bg-[#C6140B] shrink-0 select-none`}
      aria-hidden="true"
    />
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
      dir="ltr"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={() => onSelectService?.(current.key)}
      aria-label={current.label}
      className="group relative flex items-center justify-start h-12 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-md cursor-pointer shrink-0"
    >
      {/* Stationary tall straight solid #C6140B I spanning full height of both lines */}
      <span className="relative z-10 flex items-center justify-center">
        <StraightRedI size="md" />
      </span>

      {/* Two-line reveal emerging from behind the stationary I (3s active, 2s I-only pause) */}
      <span className="relative overflow-hidden h-11 sm:h-12 w-[112px] sm:w-[132px] ml-2.5 flex items-center">
        {SEQUENCE.filter((s) => s.visible).map((item) => {
          const isActive = current.id === item.id;
          const solidColorClass =
            item.key === 'chat' ? 'text-[#FACC15]' : 'text-[#FFFFFF]';

          return (
            <span
              key={item.id}
              className={`absolute left-0 inset-y-0 flex flex-col justify-between py-0.5 whitespace-nowrap transition-all duration-500 ease-out ${solidColorClass} ${
                isActive
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-8 pointer-events-none'
              }`}
            >
              <span className="font-logo-wide text-sm sm:text-base leading-none uppercase tracking-wider">
                {item.enText}
              </span>
              <span
                dir="rtl"
                className="font-arabic-display text-xs sm:text-sm font-bold leading-none text-right"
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
      {/* Enlarged standalone animated yellow + white circular emblem (no text label) */}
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
