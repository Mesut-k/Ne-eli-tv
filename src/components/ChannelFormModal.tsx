import { useEffect, useState } from 'react';
import { Check, Plus, Save, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  Channel,
  ChannelCategory,
  ChannelColorId,
  CHANNEL_THEME_LIST,
} from '../types/tv';
import {
  detectStreamType,
  extractYouTubeEmbedUrl,
  getStreamTypeLabel,
  isSafeHttpUrl,
  makeShortName,
} from '../utils/stream';

interface ChannelFormModalProps {
  isOpen: boolean;
  editingChannel: Channel | null;
  onSave: (channel: Channel) => void;
  onClose: () => void;
}

export function ChannelFormModal({
  isOpen,
  editingChannel,
  onSave,
  onClose,
}: ChannelFormModalProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [backupUrl, setBackupUrl] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ChannelCategory>('dubbed');
  const [color, setColor] = useState<ChannelColorId>('orange');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingChannel) {
      setName(editingChannel.name);
      setUrl(editingChannel.url);
      setBackupUrl(editingChannel.backupUrl ?? '');
      setDescription(editingChannel.description);
      setCategory(editingChannel.category ?? 'live');
      setColor(editingChannel.color);
    } else {
      setName('');
      setUrl('');
      setBackupUrl('');
      setDescription('');
      setCategory('dubbed');
      setColor('orange');
    }
    setError('');
  }, [isOpen, editingChannel]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmedUrl = url.trim();
  const detectedType = trimmedUrl ? detectStreamType(trimmedUrl) : null;
  const hasValidYouTube = trimmedUrl ? Boolean(extractYouTubeEmbedUrl(trimmedUrl)) : false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanUrl = url.trim();
    const cleanBackup = backupUrl.trim();

    if (!cleanName) {
      setError('Lütfen kanal adını yazın.');
      return;
    }
    if (!isSafeHttpUrl(cleanUrl)) {
      setError('Lütfen http:// veya https:// ile başlayan geçerli bir M3U8 ya da YouTube linki girin.');
      return;
    }
    if (cleanBackup && !isSafeHttpUrl(cleanBackup)) {
      setError('Yedek yayın linki http:// veya https:// ile başlamalıdır.');
      return;
    }

    const streamType = detectStreamType(cleanUrl);
    const saved: Channel = {
      id: editingChannel?.id ?? `custom-${Date.now()}`,
      name: cleanName,
      shortName: makeShortName(cleanName),
      description:
        description.trim() ||
        (streamType === 'youtube'
          ? 'Özel YouTube çocuk yayını'
          : 'Özel M3U8 canlı yayın kanalı'),
      url: cleanUrl,
      backupUrl: cleanBackup || undefined,
      streamType,
      category,
      color,
      isDefault: editingChannel?.isDefault ?? false,
    };

    onSave(saved);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1424]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="channel-form-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-[30px] bg-white p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="channel-form-title"
              className="font-display text-2xl font-bold text-[#16233b]"
            >
              {editingChannel ? 'Kanalı Düzenle' : 'Yeni Kanal Ekle'}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#5b6b86]">
              HLS (.m3u8), MP4 veya YouTube bağlantısı ekleyebilirsiniz.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#f4f8ff] text-[#5b6b86] transition-colors hover:bg-blue-100 hover:text-[#16233b]"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="ch-name"
              className="block text-sm font-bold text-[#16233b]"
            >
              Kanal Adı
            </label>
            <input
              id="ch-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn: Masal TV"
              maxLength={40}
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border-2 border-slate-200 bg-[#f8fbff] px-4 text-base font-semibold text-[#16233b] transition-colors focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ch-url"
                className="block text-sm font-bold text-[#16233b]"
              >
                Yayın Linki (M3U8 veya YouTube)
              </label>
              {detectedType && isSafeHttpUrl(trimmedUrl) && (
                <span className="text-xs font-bold text-blue-700">
                  Algılanan: {getStreamTypeLabel(detectedType)}
                  {hasValidYouTube ? ' (Gömülebilir)' : ''}
                </span>
              )}
            </div>
            <input
              id="ch-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://ornek.com/yayin.m3u8 veya https://youtube.com/watch?v=..."
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border-2 border-slate-200 bg-[#f8fbff] px-4 text-sm font-medium text-[#16233b] transition-colors focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="ch-backup"
              className="block text-sm font-bold text-[#16233b]"
            >
              Yedek Yayın Linki (İsteğe Bağlı)
            </label>
            <input
              id="ch-backup"
              type="url"
              value={backupUrl}
              onChange={(e) => setBackupUrl(e.target.value)}
              placeholder="https://ornek.com/yedek.m3u8"
              className="mt-1.5 min-h-[46px] w-full rounded-2xl border-2 border-slate-200 bg-[#f8fbff] px-4 text-sm font-medium text-[#16233b] transition-colors focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="ch-desc"
              className="block text-sm font-bold text-[#16233b]"
            >
              Kısa Açıklama (İsteğe Bağlı)
            </label>
            <input
              id="ch-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Örn: Eğlenceli çizgi filmler ve şarkılar"
              maxLength={80}
              className="mt-1.5 min-h-[46px] w-full rounded-2xl border-2 border-slate-200 bg-[#f8fbff] px-4 text-sm font-medium text-[#16233b] transition-colors focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-sm font-bold text-[#16233b]">
              Kategori
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {(['live', 'dubbed', 'yerli'] as ChannelCategory[]).map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={selected}
                    className={`min-h-[40px] cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-[#16233b] text-white'
                        : 'bg-[#eef5ff] text-[#455673] hover:bg-blue-100'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-bold text-[#16233b]">
              Buton Rengi
            </span>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {CHANNEL_THEME_LIST.map((theme) => {
                const selected = color === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setColor(theme.id)}
                    aria-label={theme.label}
                    aria-pressed={selected}
                    className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl ${theme.bg} transition-transform ${
                      selected
                        ? 'scale-110 ring-3 ring-[#16233b] ring-offset-2'
                        : 'hover:scale-105'
                    }`}
                  >
                    {selected && (
                      <Check
                        className={`h-5 w-5 ${
                          theme.id === 'sunshine' ? 'text-[#16233b]' : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="rounded-2xl bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] cursor-pointer rounded-2xl bg-slate-100 px-5 py-2.5 font-display text-base font-bold text-[#5b6b86] transition-colors hover:bg-slate-200 whitespace-nowrap"
            >
              İptal
            </button>
            <button
              type="submit"
              className="tactile-btn inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-2xl bg-blue-600 px-6 py-2.5 font-display text-base font-bold text-white hover:bg-blue-500 whitespace-nowrap"
            >
              {editingChannel ? (
                <>
                  <Save className="h-4 w-4" />
                  <span>Kaydet</span>
                </>
              ) : (
                <>
                  <Plus className="h-5 w-5" />
                  <span>Kanalı Ekle</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
