import React, { useEffect, useState } from 'react';

export type BrandServiceKey = 'brand' | 'chat' | 'cinema';

interface InteractiveBrandHeaderProps {
  onSelectService?: (service: BrandServiceKey) => void;
}

const SEQUENCE: { key: BrandServiceKey; suffix: string; label: string }[] = [
  { key: 'brand', suffix: '', label: 'العودة للأعلى' },
  { key: 'chat', suffix: 'CHAT', label: 'الانتقال إلى I CHAT' },
  { key: 'cinema', suffix: 'CINEMA', label: 'الانتقال إلى I CINEMA' },
];

export const SlantedDottedI: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const dimensions =
    size === 'sm'
      ? 'w-5 h-7'
      : size === 'lg'
        ? 'w-9 h-12'
        : 'w-6 h-8';

  return (
    <svg
      viewBox="0 0 36 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dimensions} shrink-0 select-none`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="slantedIGrad" x1="6" y1="2" x2="30" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="28%" stopColor="#FB923C" />
          <stop offset="68%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id="slantedIDotGrad" x1="16" y1="2" x2="28" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#FDBA74" />
          <stop offset="100%" stopColor="#EF4444" />
        </linearGradient>
      </defs>
      {/* Distinctive tilted dot above the letter I */}
      <path
        d="M21.5 3.5H29.5L27.2 11.2H19.2L21.5 3.5Z"
        fill="url(#slantedIDotGrad)"
      />
      {/* Slanted futuristic I stem matching Ethnocentric italic geometry */}
      <path
        d="M17.2 15.2H25.4L17.4 44.5H9.2L17.2 15.2Z"
        fill="url(#slantedIGrad)"
      />
    </svg>
  );
};

export const InteractiveBrandHeader: React.FC<InteractiveBrandHeaderProps> = ({
  onSelectService,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SEQUENCE.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = SEQUENCE[activeIndex];

  return (
    <button
      type="button"
      dir="ltr"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={() => onSelectService?.(current.key)}
      aria-label={current.label}
      className="group relative flex items-center justify-start w-[188px] sm:w-[216px] h-11 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70 rounded-lg cursor-pointer"
    >
      {/* Anchored slanted I with dot — stays completely stationary */}
      <span className="relative z-10 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
        <SlantedDottedI size="md" />
      </span>

      {/* Product suffix emerging smoothly from behind the stationary I */}
      <span className="relative overflow-hidden h-8 flex items-center pl-1.5 min-w-[136px]">
        {SEQUENCE.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <span
              key={item.key}
              className={`font-brand text-sm sm:text-base font-bold tracking-wider whitespace-nowrap transition-all duration-500 ease-out absolute left-1.5 ${
                item.suffix === ''
                  ? 'opacity-0 -translate-x-5 pointer-events-none'
                  : isActive
                    ? 'opacity-100 translate-x-0 text-white'
                    : 'opacity-0 -translate-x-6 pointer-events-none'
              }`}
              style={
                isActive && item.suffix
                  ? {
                      backgroundImage:
                        item.key === 'cinema'
                          ? 'linear-gradient(90deg, #FFFFFF 0%, #FDBA74 55%, #EF4444 100%)'
                          : 'linear-gradient(90deg, #FFFFFF 0%, #C7D2FE 60%, #818CF8 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }
                  : undefined
              }
            >
              {item.suffix}
            </span>
          );
        })}
      </span>
    </button>
  );
};

export const ICMonogramEmblem: React.FC = () => {
  return (
    <div
      dir="ltr"
      className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center bg-[#0C1022] border border-white/15 shadow-[0_18px_50px_-15px_rgba(79,70,229,0.45)] select-none"
    >
      {/* Subtle architectural concentric ring */}
      <div className="absolute inset-2 rounded-full border border-indigo-400/20" />
      <div
        className="absolute inset-0 rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(circle at 30% 25%, rgba(239,68,68,0.18), transparent 55%), radial-gradient(circle at 75% 80%, rgba(79,70,229,0.22), transparent 60%)',
        }}
      />
      <div className="relative z-10 flex items-center gap-0.5 -skew-x-10">
        <span
          className="font-brand text-3xl sm:text-4xl font-extrabold tracking-tight"
          style={{
            backgroundImage: 'linear-gradient(160deg, #FFFFFF 10%, #FB923C 55%, #EF4444 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          I
        </span>
        <span
          className="font-brand text-3xl sm:text-4xl font-extrabold tracking-tight"
          style={{
            backgroundImage: 'linear-gradient(160deg, #FFFFFF 15%, #E2E8F0 65%, #818CF8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          C
        </span>
      </div>
    </div>
  );
};
