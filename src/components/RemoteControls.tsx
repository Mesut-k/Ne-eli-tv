import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATEGORY_LABELS, Channel, CHANNEL_THEMES } from '../types/tv';
import { getStreamTypeLabel } from '../utils/stream';

interface RemoteControlsProps {
  channel: Channel;
  channelNumber: number;
  totalChannels: number;
  volume: number;
  isMuted: boolean;
  isPaused: boolean;
  isFullscreen: boolean;
  sleepMinutesLeft: number | null;
  onPrevChannel: () => void;
  onNextChannel: () => void;
  onTogglePlayPause: () => void;
  onToggleMute: () => void;
  onVolumeChange: (value: number) => void;
  onToggleFullscreen: () => void;
}

export function RemoteControls({
  channel,
  channelNumber,
  totalChannels,
  volume,
  isMuted,
  isPaused,
  isFullscreen,
  sleepMinutesLeft,
  onPrevChannel,
  onNextChannel,
  onTogglePlayPause,
  onToggleMute,
  onVolumeChange,
  onToggleFullscreen,
}: RemoteControlsProps) {
  const theme = CHANNEL_THEMES[channel.color];
  const isYouTube = channel.streamType === 'youtube';

  return (
    <section
      aria-label="Televizyon kumandası"
      className="flex flex-col gap-4 rounded-[28px] bg-white/90 p-4 shadow-[0_12px_32px_-18px_rgba(16,25,43,0.22)] ring-1 ring-[#16233b]/8 backdrop-blur-sm sm:p-5"
    >
      {/* Active Channel Info Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[#5b6b86]">
            <span className="tabular-nums">
              Kanal {String(channelNumber).padStart(2, '0')} /{' '}
              {String(totalChannels).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {channel.category
                ? CATEGORY_LABELS[channel.category]
                : getStreamTypeLabel(channel.streamType)}
            </span>
            {sleepMinutesLeft !== null && sleepMinutesLeft > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-indigo-700">
                  Uyku: {sleepMinutesLeft} dk
                </span>
              </>
            )}
          </div>
          <h1 className="mt-0.5 truncate font-display text-2xl font-bold text-[#16233b] sm:text-3xl">
            {channel.name}
          </h1>
          <p className="mt-0.5 truncate text-sm font-medium text-[#5b6b86]">
            {channel.description}
          </p>
        </div>

        {/* Prev / Next Big Channel Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onPrevChannel}
            className="tactile-btn inline-flex min-h-[54px] cursor-pointer items-center gap-1.5 rounded-2xl bg-[#eef5ff] px-4 py-2.5 font-display text-base font-bold text-[#16233b] hover:bg-blue-100 whitespace-nowrap"
            aria-label="Önceki kanal"
          >
            <ChevronLeft className="h-5 w-5" />
            <span>Önceki</span>
          </button>

          <button
            type="button"
            onClick={onNextChannel}
            className={`tactile-btn inline-flex min-h-[54px] cursor-pointer items-center gap-1.5 rounded-2xl px-4 py-2.5 font-display text-base font-bold whitespace-nowrap ${
              channel.color === 'sunshine'
                ? 'bg-amber-400 text-[#16233b] hover:bg-amber-300'
                : `${theme.bg} text-white hover:opacity-95`
            }`}
            aria-label="Sonraki kanal"
          >
            <span>Sonraki</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Bottom Playback & Audio Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#16233b]/8 pt-4">
        <div className="flex flex-wrap items-center gap-3">
          {!isYouTube && (
            <button
              type="button"
              onClick={onTogglePlayPause}
              className="tactile-btn inline-flex min-h-[50px] min-w-[124px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#16233b] px-5 py-2.5 font-display text-base font-bold text-white hover:bg-[#233457] whitespace-nowrap"
              aria-label={isPaused ? 'Yayını oynat' : 'Yayını duraklat'}
            >
              {isPaused ? (
                <>
                  <Play className="h-5 w-5 fill-current" />
                  <span>Oynat</span>
                </>
              ) : (
                <>
                  <Pause className="h-5 w-5 fill-current" />
                  <span>Duraklat</span>
                </>
              )}
            </button>
          )}

          {/* Mute + Chunky Volume Slider */}
          <div className="flex min-h-[50px] items-center gap-3 rounded-2xl bg-[#f4f8ff] px-3.5 py-2">
            <button
              type="button"
              onClick={onToggleMute}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white text-[#16233b] shadow-xs transition-colors hover:bg-blue-50"
              aria-label={isMuted ? 'Sesi aç' : 'Sesi kapat'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-5 w-5 text-rose-600" />
              ) : (
                <Volume2 className="h-5 w-5 text-blue-600" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Ses düzeyi"
              className="volume-slider w-28 sm:w-36"
            />
            <span className="w-9 text-right text-xs font-bold tabular-nums text-[#5b6b86]">
              {isMuted ? '%0' : `%${Math.round(volume * 100)}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs font-semibold text-[#6b7b96] sm:inline">
            Klavye 1-{Math.min(9, totalChannels)} ile hızlı geçiş
          </span>
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="tactile-btn inline-flex min-h-[50px] cursor-pointer items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 font-display text-base font-bold text-white hover:bg-blue-500 whitespace-nowrap"
            aria-label={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran yap'}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-5 w-5" />
                <span>Küçült</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-5 w-5" />
                <span>Tam Ekran</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
