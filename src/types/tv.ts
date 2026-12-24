export type StreamKind = 'hls' | 'youtube' | 'video';

export type ChannelCategory = 'live' | 'dubbed' | 'yerli';

export type ChannelColorId =
  | 'coral'
  | 'sunshine'
  | 'emerald'
  | 'sky'
  | 'violet'
  | 'orange'
  | 'teal';

export interface ChannelTheme {
  id: ChannelColorId;
  label: string;
  bg: string;
  activeBg: string;
  accentText: string;
  badgeBg: string;
  border: string;
  hex: string;
}

export interface Channel {
  id: string;
  name: string;
  shortName: string;
  description: string;
  url: string;
  backupUrl?: string;
  streamType: StreamKind;
  category?: ChannelCategory;
  color: ChannelColorId;
  isDefault?: boolean;
}

export const CATEGORY_LABELS: Record<ChannelCategory, string> = {
  live: 'Canlı TV',
  dubbed: 'Türkçe Dublaj',
  yerli: 'Yerli Çizgi',
};

export interface ParentalSettings {
  pin: string;
  isLocked: boolean;
  sleepMinutesLeft: number | null;
}

export const CHANNEL_THEMES: Record<ChannelColorId, ChannelTheme> = {
  coral: {
    id: 'coral',
    label: 'Mercan',
    bg: 'bg-rose-500',
    activeBg: 'bg-rose-600',
    accentText: 'text-rose-700',
    badgeBg: 'bg-rose-50',
    border: 'border-rose-200',
    hex: '#f43f5e',
  },
  sunshine: {
    id: 'sunshine',
    label: 'Güneş',
    bg: 'bg-amber-400',
    activeBg: 'bg-amber-500',
    accentText: 'text-amber-800',
    badgeBg: 'bg-amber-50',
    border: 'border-amber-200',
    hex: '#fbbf24',
  },
  emerald: {
    id: 'emerald',
    label: 'Zümrüt',
    bg: 'bg-emerald-500',
    activeBg: 'bg-emerald-600',
    accentText: 'text-emerald-800',
    badgeBg: 'bg-emerald-50',
    border: 'border-emerald-200',
    hex: '#10b981',
  },
  sky: {
    id: 'sky',
    label: 'Gökyüzü',
    bg: 'bg-sky-500',
    activeBg: 'bg-sky-600',
    accentText: 'text-sky-800',
    badgeBg: 'bg-sky-50',
    border: 'border-sky-200',
    hex: '#0ea5e9',
  },
  violet: {
    id: 'violet',
    label: 'Mor',
    bg: 'bg-violet-500',
    activeBg: 'bg-violet-600',
    accentText: 'text-violet-800',
    badgeBg: 'bg-violet-50',
    border: 'border-violet-200',
    hex: '#8b5cf6',
  },
  orange: {
    id: 'orange',
    label: 'Turuncu',
    bg: 'bg-orange-500',
    activeBg: 'bg-orange-600',
    accentText: 'text-orange-800',
    badgeBg: 'bg-orange-50',
    border: 'border-orange-200',
    hex: '#f97316',
  },
  teal: {
    id: 'teal',
    label: 'Turkuaz',
    bg: 'bg-teal-500',
    activeBg: 'bg-teal-600',
    accentText: 'text-teal-800',
    badgeBg: 'bg-teal-50',
    border: 'border-teal-200',
    hex: '#14b8a6',
  },
};

export const CHANNEL_THEME_LIST: ChannelTheme[] = Object.values(CHANNEL_THEMES);
