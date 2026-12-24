import { DEFAULT_CHANNELS, DEFAULT_PIN } from '../data/defaultChannels';
import { Channel } from '../types/tv';
import { isSafeHttpUrl } from './stream';

const CHANNELS_KEY = 'neseli_tv_channels_v1';
const PIN_KEY = 'neseli_tv_pin_v1';
const ACTIVE_CHANNEL_KEY = 'neseli_tv_active_channel_v1';
const VOLUME_KEY = 'neseli_tv_volume_v1';

export function loadChannels(): Channel[] {
  try {
    const raw = window.localStorage.getItem(CHANNELS_KEY);
    if (!raw) return DEFAULT_CHANNELS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_CHANNELS;

    const defaultById = new Map(DEFAULT_CHANNELS.map((c) => [c.id, c]));
    const deprecatedUrls = new Set([
      'https://trkvz-live.daioncdn.net/minikago/minikago.m3u8',
      'https://trkvz-live.daioncdn.net/minikago_cocuk/minikago_cocuk.m3u8',
    ]);

    const valid = parsed
      .filter(
        (item): item is Channel =>
          item &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.url === 'string' &&
          isSafeHttpUrl(item.url)
      )
      .map((item) => {
        const def = defaultById.get(item.id);
        const withCategory = item.category
          ? item
          : { ...item, category: def?.category ?? 'dubbed' };
        if (def && deprecatedUrls.has(withCategory.url)) {
          return {
            ...withCategory,
            url: def.url,
            backupUrl: def.backupUrl,
          };
        }
        return withCategory;
      });

    if (valid.length === 0) return DEFAULT_CHANNELS;

    // Append any newly introduced default channels that the user does not have yet
    const existingIds = new Set(valid.map((c) => c.id));
    const missingDefaults = DEFAULT_CHANNELS.filter((c) => !existingIds.has(c.id));
    return missingDefaults.length > 0 ? [...valid, ...missingDefaults] : valid;
  } catch {
    return DEFAULT_CHANNELS;
  }
}

export function saveChannels(channels: Channel[]): void {
  try {
    window.localStorage.setItem(CHANNELS_KEY, JSON.stringify(channels));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadPin(): string {
  try {
    const raw = window.localStorage.getItem(PIN_KEY);
    if (raw && /^\d{4}$/.test(raw)) return raw;
    return DEFAULT_PIN;
  } catch {
    return DEFAULT_PIN;
  }
}

export function savePin(pin: string): void {
  try {
    if (/^\d{4}$/.test(pin)) {
      window.localStorage.setItem(PIN_KEY, pin);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadActiveChannelId(channels: Channel[]): string {
  try {
    const raw = window.localStorage.getItem(ACTIVE_CHANNEL_KEY);
    if (raw && channels.some((c) => c.id === raw)) {
      return raw;
    }
  } catch {
    // Ignore
  }
  return channels[0]?.id ?? DEFAULT_CHANNELS[0].id;
}

export function saveActiveChannelId(id: string): void {
  try {
    window.localStorage.setItem(ACTIVE_CHANNEL_KEY, id);
  } catch {
    // Ignore
  }
}

export function loadVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_KEY);
    if (raw !== null) {
      const val = Number(raw);
      if (Number.isFinite(val) && val >= 0 && val <= 1) {
        return val;
      }
    }
  } catch {
    // Ignore
  }
  return 0.8;
}

export function saveVolume(volume: number): void {
  try {
    window.localStorage.setItem(VOLUME_KEY, String(Math.max(0, Math.min(1, volume))));
  } catch {
    // Ignore
  }
}
