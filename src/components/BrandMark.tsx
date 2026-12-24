import { Channel, CHANNEL_THEMES } from '../types/tv';

export function TvMascotLogo({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M17 6L24 13L31 6"
        stroke="#2563EB"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="4" y="12" width="40" height="30" rx="10" fill="#2563EB" />
      <rect x="9" y="17" width="30" height="20" rx="6" fill="#FDE047" />
      <circle cx="18.5" cy="25.5" r="2.6" fill="#16233B" />
      <circle cx="29.5" cy="25.5" r="2.6" fill="#16233B" />
      <path
        d="M19 30.5C20.5 32.8 27.5 32.8 29 30.5"
        stroke="#16233B"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="14.5" cy="29.5" r="1.8" fill="#FB7185" opacity="0.8" />
      <circle cx="33.5" cy="29.5" r="1.8" fill="#FB7185" opacity="0.8" />
    </svg>
  );
}

export function ChannelEmblem({
  channel,
  isActive,
}: {
  channel: Channel;
  isActive: boolean;
}) {
  const theme = CHANNEL_THEMES[channel.color];

  return (
    <div
      className={`relative flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-bold tracking-tight transition-transform duration-150 ${
        isActive
          ? 'bg-white text-[#16233b] scale-105 shadow-sm'
          : `${theme.bg} text-white`
      }`}
    >
      {channel.id === 'trt-cocuk' ? (
        <svg viewBox="0 0 36 36" className="h-9 w-9" aria-hidden="true">
          <circle
            cx="18"
            cy="18"
            r="14"
            fill={isActive ? '#f43f5e' : 'rgba(255,255,255,0.22)'}
          />
          <text
            x="18"
            y="16.5"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="8.5"
            fontWeight="800"
            fontFamily="Fredoka, sans-serif"
          >
            TRT
          </text>
          <text
            x="18"
            y="25.5"
            textAnchor="middle"
            fill="#fef08a"
            fontSize="7"
            fontWeight="700"
            fontFamily="Fredoka, sans-serif"
          >
            Çocuk
          </text>
        </svg>
      ) : channel.id === 'cartoon-network' ? (
        <div className="flex items-center gap-0.5 leading-none font-display font-bold">
          <span
            className={`inline-flex h-6 w-5 items-center justify-center rounded-sm text-sm ${
              isActive ? 'bg-[#16233b] text-white' : 'bg-[#16233b] text-white'
            }`}
          >
            C
          </span>
          <span
            className={`inline-flex h-6 w-5 items-center justify-center rounded-sm text-sm ${
              isActive ? 'bg-sky-500 text-white' : 'bg-white text-[#16233b]'
            }`}
          >
            N
          </span>
        </div>
      ) : channel.id === 'trt-diyanet-cocuk' ? (
        <svg viewBox="0 0 36 36" className="h-9 w-9" aria-hidden="true">
          <path
            d="M21.5 9.5a8.5 8.5 0 1 0 6.2 14.3A7 7 0 1 1 21.5 9.5Z"
            fill={isActive ? '#7c3aed' : '#fef08a'}
          />
          <path
            d="M24 12.5l1.2 2.4 2.6.4-1.9 1.8.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.8 2.6-.4L24 12.5Z"
            fill={isActive ? '#f59e0b' : '#ffffff'}
          />
        </svg>
      ) : (
        <span
          className={
            isActive && channel.color === 'sunshine'
              ? 'text-amber-700'
              : isActive
                ? theme.accentText
                : 'text-white'
          }
        >
          {channel.shortName}
        </span>
      )}
    </div>
  );
}
