import { useMemo, useState } from 'react';
import { Plus, Search, Settings2, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  Channel,
  ChannelCategory,
  CHANNEL_THEMES,
} from '../types/tv';
import { getStreamTypeLabel } from '../utils/stream';
import { ChannelEmblem } from './BrandMark';

type FilterValue = 'all' | ChannelCategory;

interface ChannelDockProps {
  channels: Channel[];
  activeChannelId: string;
  isParentUnlocked: boolean;
  onSelectChannel: (channelId: string) => void;
  onOpenAddChannel: () => void;
  onOpenManageChannels: () => void;
}

const FILTERS: { id: FilterValue; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'live', label: 'Canlı TV' },
  { id: 'dubbed', label: 'Türkçe Dublaj' },
  { id: 'yerli', label: 'Yerli' },
];

export function ChannelDock({
  channels,
  activeChannelId,
  isParentUnlocked,
  onSelectChannel,
  onOpenAddChannel,
  onOpenManageChannels,
}: ChannelDockProps) {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [query, setQuery] = useState('');

  const indexedChannels = useMemo(
    () => channels.map((channel, index) => ({ channel, number: index + 1 })),
    [channels]
  );

  const visibleChannels = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('tr-TR');
    return indexedChannels.filter(({ channel }) => {
      const matchesCategory =
        filter === 'all' || (channel.category ?? 'live') === filter;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        channel.name.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
        channel.description.toLocaleLowerCase('tr-TR').includes(normalizedQuery)
      );
    });
  }, [indexedChannels, filter, query]);

  return (
    <aside
      aria-label="Kanal listesi"
      className="flex w-full shrink-0 flex-col gap-3 rounded-[28px] bg-white/85 p-4 shadow-[0_12px_32px_-18px_rgba(16,25,43,0.22)] ring-1 ring-[#16233b]/8 backdrop-blur-sm lg:max-h-[calc(100vh-112px)] lg:w-[324px] lg:p-5"
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-baseline gap-2">
          <h2 className="font-display text-xl font-bold text-[#16233b]">
            Kanallar
          </h2>
          <span className="text-sm font-semibold tabular-nums text-[#5b6b86]">
            {visibleChannels.length}
          </span>
        </div>

        {isParentUnlocked && (
          <button
            type="button"
            onClick={onOpenManageChannels}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 transition-colors hover:bg-blue-100 whitespace-nowrap shrink-0"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Düzenle
          </button>
        )}
      </div>

      {/* Quick Search Box */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6b7b96]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Kanal ara..."
          aria-label="Kanal ara"
          className="min-h-[42px] w-full rounded-2xl border border-slate-200 bg-[#f4f8ff] pr-9 pl-10 text-sm font-semibold text-[#16233b] placeholder-[#73839e] transition-colors focus:border-blue-500 focus:bg-white focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Aramayı temizle"
            className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#6b7b96] hover:bg-slate-200/70 hover:text-[#16233b]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Buttons */}
      <div
        className="custom-scroll flex gap-1.5 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-x-visible"
        role="tablist"
        aria-label="Kanal kategorileri"
      >
        {FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(item.id)}
              className={`min-h-[36px] shrink-0 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#16233b] text-white shadow-xs'
                  : 'bg-[#eef5ff] text-[#455673] hover:bg-blue-100 hover:text-[#16233b]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Responsive rail: horizontal scroll on mobile/tablet, vertical scroll on desktop */}
      <nav
        className="custom-scroll flex gap-3 overflow-x-auto pb-2 lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-x-visible lg:overflow-y-auto lg:pr-1 lg:pb-1"
        aria-label="Çocuk TV kanalları"
      >
        {visibleChannels.map(({ channel, number }) => {
          const isActive = channel.id === activeChannelId;
          const theme = CHANNEL_THEMES[channel.color];
          const numberText = String(number).padStart(2, '0');
          const subLabel = channel.category
            ? CATEGORY_LABELS[channel.category]
            : getStreamTypeLabel(channel.streamType);

          return (
            <button
              key={channel.id}
              type="button"
              onClick={() => onSelectChannel(channel.id)}
              aria-pressed={isActive}
              className={`group flex min-h-[76px] min-w-[216px] shrink-0 cursor-pointer items-center gap-3.5 rounded-[22px] p-2.5 text-left transition-all duration-150 focus-visible:outline-3 focus-visible:outline-blue-600 lg:min-w-0 lg:w-full ${
                isActive
                  ? `${theme.bg} channel-card-active text-white`
                  : 'bg-[#f4f8ff] channel-card-shadow text-[#16233b] hover:bg-white'
              }`}
            >
              <ChannelEmblem channel={channel} isActive={isActive} />

              <div className="min-w-0 flex-1">
                <span
                  className={`block truncate font-display text-[16.5px] font-bold leading-snug ${
                    isActive && channel.color === 'sunshine'
                      ? 'text-[#16233b]'
                      : isActive
                        ? 'text-white'
                        : 'text-[#16233b]'
                  }`}
                >
                  {channel.name}
                </span>

                <div
                  className={`mt-0.5 flex items-center gap-1.5 text-xs font-semibold ${
                    isActive && channel.color === 'sunshine'
                      ? 'text-[#16233b]/75'
                      : isActive
                        ? 'text-white/85'
                        : 'text-[#5b6b86]'
                  }`}
                >
                  <span className="tabular-nums">{numberText}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{subLabel}</span>
                </div>
              </div>
            </button>
          );
        })}

        {visibleChannels.length === 0 && (
          <div className="flex min-h-[96px] w-full flex-col items-center justify-center rounded-[22px] bg-[#f4f8ff] px-4 py-5 text-center">
            <p className="text-sm font-semibold text-[#5b6b86]">
              Aradığınız kanal bulunamadı.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="mt-2 cursor-pointer text-xs font-bold text-blue-700 hover:underline"
            >
              Tüm kanalları göster
            </button>
          </div>
        )}

        {/* Tactile Add Channel Slot */}
        <button
          type="button"
          onClick={onOpenAddChannel}
          className="flex min-h-[64px] min-w-[192px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[22px] border-2 border-dashed border-blue-300 bg-blue-50/70 px-4 py-3 font-display text-base font-bold text-blue-700 transition-colors hover:border-blue-500 hover:bg-blue-100/70 lg:min-w-0 lg:w-full"
        >
          <Plus className="h-5 w-5" />
          <span className="whitespace-nowrap">Kanal Ekle</span>
        </button>
      </nav>
    </aside>
  );
}
