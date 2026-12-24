import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  KeyRound,
  Lock,
  Moon,
  PencilLine,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORY_LABELS, Channel, CHANNEL_THEMES } from '../types/tv';
import { getStreamTypeLabel } from '../utils/stream';

type PanelTab = 'channels' | 'sleep' | 'pin';

interface ParentalPanelModalProps {
  isOpen: boolean;
  channels: Channel[];
  sleepMinutesLeft: number | null;
  onAddChannel: () => void;
  onEditChannel: (channel: Channel) => void;
  onDeleteChannel: (channelId: string) => void;
  onMoveChannel: (index: number, direction: -1 | 1) => void;
  onResetDefaults: () => void;
  onSetSleepTimer: (minutes: number | null) => void;
  onChangePin: (newPin: string) => void;
  onLockNow: () => void;
  onClose: () => void;
}

export function ParentalPanelModal({
  isOpen,
  channels,
  sleepMinutesLeft,
  onAddChannel,
  onEditChannel,
  onDeleteChannel,
  onMoveChannel,
  onResetDefaults,
  onSetSleepTimer,
  onChangePin,
  onLockNow,
  onClose,
}: ParentalPanelModalProps) {
  const [tab, setTab] = useState<PanelTab>('channels');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinFeedback, setPinFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab('channels');
      setNewPin('');
      setConfirmPin('');
      setPinFeedback(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      setPinFeedback({ kind: 'error', text: 'Yeni şifre 4 rakamdan oluşmalıdır.' });
      return;
    }
    if (newPin !== confirmPin) {
      setPinFeedback({ kind: 'error', text: 'İki şifre birbiriyle eşleşmiyor.' });
      return;
    }
    onChangePin(newPin);
    setNewPin('');
    setConfirmPin('');
    setPinFeedback({ kind: 'success', text: 'Ebeveyn şifresi güncellendi.' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1424]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parental-panel-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[30px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
          <div>
            <h2
              id="parental-panel-title"
              className="font-display text-2xl font-bold text-[#16233b]"
            >
              Ebeveyn Kontrolü
            </h2>
            <p className="text-sm font-medium text-[#5b6b86]">
              Kanalları düzenleyin, uyku zamanlayıcısını veya şifreyi ayarlayın.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onLockNow}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-amber-100 px-3.5 py-2 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-200 whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" />
              Şimdi Kilitle
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#f4f8ff] text-[#5b6b86] transition-colors hover:bg-blue-100 hover:text-[#16233b]"
              aria-label="Kapat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Segmented Tabs */}
        <div className="flex gap-1.5 border-b border-slate-100 bg-[#f8fbff] px-6 py-3">
          <button
            type="button"
            onClick={() => setTab('channels')}
            className={`min-h-[40px] cursor-pointer rounded-xl px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
              tab === 'channels'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-[#5b6b86] hover:bg-white hover:text-[#16233b]'
            }`}
          >
            Kanallar ({channels.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('sleep')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
              tab === 'sleep'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-[#5b6b86] hover:bg-white hover:text-[#16233b]'
            }`}
          >
            <Moon className="h-4 w-4" />
            Uyku Zamanlayıcı
          </button>
          <button
            type="button"
            onClick={() => setTab('pin')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
              tab === 'pin'
                ? 'bg-[#16233b] text-white shadow-xs'
                : 'text-[#5b6b86] hover:bg-white hover:text-[#16233b]'
            }`}
          >
            <KeyRound className="h-4 w-4" />
            PIN Şifresi
          </button>
        </div>

        {/* Body */}
        <div className="custom-scroll flex-1 overflow-y-auto p-6">
          {tab === 'channels' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onAddChannel}
                  className="tactile-btn inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2 font-display text-base font-bold text-white hover:bg-blue-500 whitespace-nowrap"
                >
                  <Plus className="h-5 w-5" />
                  Yeni Kanal Ekle
                </button>
                <button
                  type="button"
                  onClick={onResetDefaults}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl bg-slate-100 px-4 py-2 text-sm font-bold text-[#5b6b86] transition-colors hover:bg-slate-200 whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  Varsayılan Kanallara Dön
                </button>
              </div>

              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-[#f8fbff]">
                {channels.map((ch, idx) => {
                  const theme = CHANNEL_THEMES[ch.color];
                  return (
                    <div
                      key={ch.id}
                      className="flex flex-wrap items-center gap-3 p-3.5"
                    >
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold ${theme.bg} ${
                          ch.color === 'sunshine' ? 'text-[#16233b]' : 'text-white'
                        }`}
                      >
                        {ch.shortName}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-base font-bold text-[#16233b]">
                          {ch.name}
                        </p>
                        <p className="truncate text-xs font-medium text-[#5b6b86]">
                          <span className="tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {' · '}
                          {ch.category
                            ? CATEGORY_LABELS[ch.category]
                            : getStreamTypeLabel(ch.streamType)}
                          {' · '}
                          {getStreamTypeLabel(ch.streamType)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onMoveChannel(idx, -1)}
                          disabled={idx === 0}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white text-[#5b6b86] shadow-xs transition-colors hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-35"
                          aria-label={`${ch.name} yukarı taşı`}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveChannel(idx, 1)}
                          disabled={idx === channels.length - 1}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white text-[#5b6b86] shadow-xs transition-colors hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-35"
                          aria-label={`${ch.name} aşağı taşı`}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditChannel(ch)}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors hover:bg-blue-100"
                          aria-label={`${ch.name} düzenle`}
                        >
                          <PencilLine className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteChannel(ch.id)}
                          disabled={channels.length <= 1}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-35"
                          aria-label={`${ch.name} sil`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'sleep' && (
            <div className="space-y-4">
              <p className="text-sm font-medium text-[#5b6b86]">
                Seçilen süre dolduğunda televizyon otomatik olarak duraklar ve gece uyku ekranına geçer.
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[15, 30, 45, 60].map((minutes) => {
                  const active = sleepMinutesLeft === minutes;
                  return (
                    <button
                      key={minutes}
                      type="button"
                      onClick={() => onSetSleepTimer(minutes)}
                      className={`tactile-btn flex min-h-[72px] cursor-pointer flex-col items-center justify-center rounded-2xl font-display font-bold transition-colors ${
                        active
                          ? 'bg-indigo-600 text-white'
                          : 'bg-[#f4f8ff] text-[#16233b] hover:bg-indigo-50'
                      }`}
                    >
                      <span className="text-2xl tabular-nums">{minutes}</span>
                      <span className="text-xs font-semibold opacity-80">
                        dakika
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-[#f8fbff] p-4">
                <div>
                  <p className="text-sm font-bold text-[#16233b]">
                    {sleepMinutesLeft !== null && sleepMinutesLeft > 0
                      ? `Uyku zamanlayıcısı açık (${sleepMinutesLeft} dakika kaldı)`
                      : 'Uyku zamanlayıcısı şu an kapalı'}
                  </p>
                </div>
                {sleepMinutesLeft !== null && sleepMinutesLeft > 0 && (
                  <button
                    type="button"
                    onClick={() => onSetSleepTimer(null)}
                    className="cursor-pointer rounded-xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap"
                  >
                    Zamanlayıcıyı Kapat
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'pin' && (
            <form onSubmit={handlePinSubmit} className="max-w-sm space-y-4">
              <p className="text-sm font-medium text-[#5b6b86]">
                Kanal ekleme ve silme ayarlarını korumak için 4 haneli yeni bir ebeveyn şifresi belirleyin.
              </p>

              <div>
                <label
                  htmlFor="new-pin"
                  className="block text-sm font-bold text-[#16233b]"
                >
                  Yeni Şifre (4 rakam)
                </label>
                <input
                  id="new-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border-2 border-slate-200 bg-[#f8fbff] px-4 text-center font-display text-2xl font-bold tracking-[0.4em] text-[#16233b] focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-pin"
                  className="block text-sm font-bold text-[#16233b]"
                >
                  Yeni Şifre Tekrar
                </label>
                <input
                  id="confirm-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border-2 border-slate-200 bg-[#f8fbff] px-4 text-center font-display text-2xl font-bold tracking-[0.4em] text-[#16233b] focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              {pinFeedback && (
                <p
                  className={`rounded-2xl px-4 py-2.5 text-sm font-bold ${
                    pinFeedback.kind === 'success'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {pinFeedback.text}
                </p>
              )}

              <button
                type="submit"
                className="tactile-btn inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-2xl bg-[#16233b] px-6 py-2.5 font-display text-base font-bold text-white hover:bg-[#233457] whitespace-nowrap"
              >
                Şifreyi Güncelle
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
