import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock, LockOpen, Plus } from 'lucide-react';
import { TvMascotLogo } from './components/BrandMark';
import { ChannelDock } from './components/ChannelDock';
import { ChannelFormModal } from './components/ChannelFormModal';
import { ParentalPanelModal } from './components/ParentalPanelModal';
import { ParentalPinModal } from './components/ParentalPinModal';
import { RemoteControls } from './components/RemoteControls';
import { VideoPlayer } from './components/VideoPlayer';
import { DEFAULT_CHANNELS } from './data/defaultChannels';
import { Channel } from './types/tv';
import {
  loadActiveChannelId,
  loadChannels,
  loadPin,
  loadVolume,
  saveActiveChannelId,
  saveChannels,
  savePin,
  saveVolume,
} from './utils/storage';

type PendingParentAction =
  | { type: 'add' }
  | { type: 'manage' }
  | { type: 'edit'; channel: Channel }
  | null;

export default function App() {
  const [channels, setChannels] = useState<Channel[]>(() => loadChannels());
  const [activeChannelId, setActiveChannelId] = useState<string>(() =>
    loadActiveChannelId(loadChannels())
  );
  const [pin, setPin] = useState<string>(() => loadPin());
  const [isParentUnlocked, setIsParentUnlocked] = useState(false);

  const [volume, setVolume] = useState<number>(() => loadVolume());
  const [isMuted, setIsMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [sleepEndsAt, setSleepEndsAt] = useState<number | null>(null);
  const [sleepMinutesLeft, setSleepMinutesLeft] = useState<number | null>(null);
  const [isSleepMode, setIsSleepMode] = useState(false);

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingParentAction>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);

  const playerContainerRef = useRef<HTMLDivElement | null>(null);

  const activeIndex = useMemo(() => {
    const idx = channels.findIndex((c) => c.id === activeChannelId);
    return idx >= 0 ? idx : 0;
  }, [channels, activeChannelId]);

  const activeChannel = channels[activeIndex] ?? DEFAULT_CHANNELS[0];

  const showToast = useCallback((message: string) => {
    setToastText(message);
  }, []);

  useEffect(() => {
    if (!toastText) return;
    const timer = window.setTimeout(() => setToastText(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastText]);

  // Persist channels, active channel, pin, volume
  useEffect(() => {
    saveChannels(channels);
  }, [channels]);

  useEffect(() => {
    saveActiveChannelId(activeChannelId);
  }, [activeChannelId]);

  useEffect(() => {
    savePin(pin);
  }, [pin]);

  useEffect(() => {
    saveVolume(volume);
  }, [volume]);

  // Sleep timer countdown
  useEffect(() => {
    if (!sleepEndsAt) {
      setSleepMinutesLeft(null);
      return;
    }

    const tick = () => {
      const remainingMs = sleepEndsAt - Date.now();
      if (remainingMs <= 0) {
        setSleepEndsAt(null);
        setSleepMinutesLeft(0);
        setIsSleepMode(true);
        setIsPaused(true);
      } else {
        setSleepMinutesLeft(Math.ceil(remainingMs / 60000));
      }
    };

    tick();
    const interval = window.setInterval(tick, 10000);
    return () => window.clearInterval(interval);
  }, [sleepEndsAt]);

  // Track browser fullscreen state
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const selectChannel = useCallback((id: string) => {
    setActiveChannelId(id);
    setIsSleepMode(false);
    setIsPaused(false);
  }, []);

  const goPrevChannel = useCallback(() => {
    if (channels.length === 0) return;
    const nextIndex = (activeIndex - 1 + channels.length) % channels.length;
    selectChannel(channels[nextIndex].id);
  }, [channels, activeIndex, selectChannel]);

  const goNextChannel = useCallback(() => {
    if (channels.length === 0) return;
    const nextIndex = (activeIndex + 1) % channels.length;
    selectChannel(channels[nextIndex].id);
  }, [channels, activeIndex, selectChannel]);

  const toggleFullscreen = useCallback(async () => {
    const el = playerContainerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      showToast('Tam ekran bu cihazda desteklenmiyor.');
    }
  }, [showToast]);

  // Keyboard TV remote shortcuts (ignored while typing inside modals/inputs)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isPinModalOpen || isFormModalOpen || isManageModalOpen) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrevChannel();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        goNextChannel();
      } else if (event.key === ' ') {
        if (activeChannel.streamType !== 'youtube') {
          event.preventDefault();
          setIsPaused((prev) => !prev);
        }
      } else if (event.key.toLowerCase() === 'm') {
        setIsMuted((prev) => !prev);
      } else if (event.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (/^[1-9]$/.test(event.key)) {
        const idx = Number(event.key) - 1;
        if (channels[idx]) {
          selectChannel(channels[idx].id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isPinModalOpen,
    isFormModalOpen,
    isManageModalOpen,
    goPrevChannel,
    goNextChannel,
    activeChannel.streamType,
    toggleFullscreen,
    channels,
    selectChannel,
  ]);

  const executeParentAction = useCallback((action: PendingParentAction) => {
    if (!action) return;
    if (action.type === 'add') {
      setEditingChannel(null);
      setIsFormModalOpen(true);
    } else if (action.type === 'edit') {
      setEditingChannel(action.channel);
      setIsFormModalOpen(true);
    } else if (action.type === 'manage') {
      setIsManageModalOpen(true);
    }
  }, []);

  const requestParentAction = useCallback(
    (action: PendingParentAction) => {
      if (isParentUnlocked) {
        executeParentAction(action);
      } else {
        setPendingAction(action);
        setIsPinModalOpen(true);
      }
    },
    [isParentUnlocked, executeParentAction]
  );

  const handlePinSuccess = () => {
    setIsParentUnlocked(true);
    setIsPinModalOpen(false);
    const nextAction = pendingAction;
    setPendingAction(null);
    if (nextAction) {
      executeParentAction(nextAction);
    } else {
      setIsManageModalOpen(true);
    }
  };

  const handleLockButtonClick = () => {
    if (isParentUnlocked) {
      setIsManageModalOpen(true);
    } else {
      setPendingAction({ type: 'manage' });
      setIsPinModalOpen(true);
    }
  };

  const handleLockNow = () => {
    setIsParentUnlocked(false);
    setIsManageModalOpen(false);
    setIsFormModalOpen(false);
    showToast('Ebeveyn kilidi etkinleştirildi.');
  };

  const handleSaveChannel = (saved: Channel) => {
    setChannels((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      if (exists) {
        return prev.map((c) => (c.id === saved.id ? saved : c));
      }
      return [...prev, saved];
    });
    setActiveChannelId(saved.id);
    setIsSleepMode(false);
    setIsPaused(false);
    setIsFormModalOpen(false);
    setEditingChannel(null);
    showToast(`${saved.name} kaydedildi.`);
  };

  const handleDeleteChannel = (channelId: string) => {
    setChannels((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((c) => c.id !== channelId);
      if (activeChannelId === channelId && next[0]) {
        setActiveChannelId(next[0].id);
      }
      return next;
    });
    showToast('Kanal kaldırıldı.');
  };

  const handleMoveChannel = (index: number, direction: -1 | 1) => {
    setChannels((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const handleResetDefaults = () => {
    setChannels(DEFAULT_CHANNELS);
    setActiveChannelId(DEFAULT_CHANNELS[0].id);
    setIsSleepMode(false);
    showToast('Varsayılan çocuk kanalları geri yüklendi.');
  };

  const handleSetSleepTimer = (minutes: number | null) => {
    if (minutes === null) {
      setSleepEndsAt(null);
      setSleepMinutesLeft(null);
      showToast('Uyku zamanlayıcısı kapatıldı.');
    } else {
      setIsSleepMode(false);
      setSleepEndsAt(Date.now() + minutes * 60000);
      setSleepMinutesLeft(minutes);
      showToast(`Televizyon ${minutes} dakika sonra dinlenmeye geçecek.`);
    }
  };

  const handleVolumeChange = (nextVolume: number) => {
    setVolume(nextVolume);
    if (nextVolume > 0 && isMuted) {
      setIsMuted(false);
    } else if (nextVolume === 0 && !isMuted) {
      setIsMuted(true);
    }
  };

  return (
    <div className="tv-backdrop flex min-h-screen flex-col text-[#16233b]">
      {/* Compact Friendly Top Bar */}
      <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 shrink-0">
          <TvMascotLogo className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
          <span className="font-display text-2xl font-bold tracking-tight text-[#16233b] whitespace-nowrap sm:text-[26px]">
            Neşeli TV
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => requestParentAction({ type: 'add' })}
            className="tactile-btn inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 font-display text-sm font-bold text-white hover:bg-blue-500 whitespace-nowrap sm:px-5 sm:text-base"
          >
            <Plus className="h-5 w-5" />
            <span>Kanal Ekle</span>
          </button>

          <button
            type="button"
            onClick={handleLockButtonClick}
            className={`tactile-btn inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl px-4 py-2 font-display text-sm font-bold whitespace-nowrap sm:px-5 sm:text-base ${
              isParentUnlocked
                ? 'bg-emerald-500 text-white hover:bg-emerald-400'
                : 'bg-amber-400 text-[#16233b] hover:bg-amber-300'
            }`}
            aria-label={
              isParentUnlocked
                ? 'Ebeveyn ayarlarını aç'
                : 'Ebeveyn kilidini aç'
            }
          >
            {isParentUnlocked ? (
              <>
                <LockOpen className="h-4.5 w-4.5" />
                <span>Ebeveyn Açık</span>
              </>
            ) : (
              <>
                <Lock className="h-4.5 w-4.5" />
                <span>Ebeveyn Kilidi</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main TV Workspace */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-4 pb-6 sm:px-6 lg:flex-row lg:items-start lg:gap-6 lg:px-8 lg:pb-8">
        {/* Channel Dock: left sidebar on desktop, bottom thumb rail on mobile */}
        <div className="order-2 w-full lg:order-1 lg:w-[324px] lg:shrink-0">
          <ChannelDock
            channels={channels}
            activeChannelId={activeChannel.id}
            isParentUnlocked={isParentUnlocked}
            onSelectChannel={selectChannel}
            onOpenAddChannel={() => requestParentAction({ type: 'add' })}
            onOpenManageChannels={() => requestParentAction({ type: 'manage' })}
          />
        </div>

        {/* Center Wide TV Stage & Big Remote */}
        <div className="order-1 flex min-w-0 flex-1 flex-col gap-5 lg:order-2">
          <VideoPlayer
            channel={activeChannel}
            volume={volume}
            isMuted={isMuted}
            isPaused={isPaused}
            isSleepMode={isSleepMode}
            onWakeUp={() => {
              setIsSleepMode(false);
              setIsPaused(false);
            }}
            onToggleMute={() => setIsMuted((prev) => !prev)}
            onPausedChange={setIsPaused}
            onEditChannel={(ch) => requestParentAction({ type: 'edit', channel: ch })}
            containerRef={playerContainerRef}
          />

          <RemoteControls
            channel={activeChannel}
            channelNumber={activeIndex + 1}
            totalChannels={channels.length}
            volume={volume}
            isMuted={isMuted}
            isPaused={isPaused}
            isFullscreen={isFullscreen}
            sleepMinutesLeft={sleepMinutesLeft}
            onPrevChannel={goPrevChannel}
            onNextChannel={goNextChannel}
            onTogglePlayPause={() => setIsPaused((prev) => !prev)}
            onToggleMute={() => setIsMuted((prev) => !prev)}
            onVolumeChange={handleVolumeChange}
            onToggleFullscreen={toggleFullscreen}
          />
        </div>
      </main>

      {/* Modals */}
      <ParentalPinModal
        isOpen={isPinModalOpen}
        expectedPin={pin}
        onSuccess={handlePinSuccess}
        onClose={() => {
          setIsPinModalOpen(false);
          setPendingAction(null);
        }}
      />

      <ChannelFormModal
        isOpen={isFormModalOpen}
        editingChannel={editingChannel}
        onSave={handleSaveChannel}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingChannel(null);
        }}
      />

      <ParentalPanelModal
        isOpen={isManageModalOpen}
        channels={channels}
        sleepMinutesLeft={sleepMinutesLeft}
        onAddChannel={() => {
          setIsManageModalOpen(false);
          setEditingChannel(null);
          setIsFormModalOpen(true);
        }}
        onEditChannel={(ch) => {
          setIsManageModalOpen(false);
          setEditingChannel(ch);
          setIsFormModalOpen(true);
        }}
        onDeleteChannel={handleDeleteChannel}
        onMoveChannel={handleMoveChannel}
        onResetDefaults={handleResetDefaults}
        onSetSleepTimer={handleSetSleepTimer}
        onChangePin={(nextPin) => {
          setPin(nextPin);
          showToast('Yeni ebeveyn şifresi kaydedildi.');
        }}
        onLockNow={handleLockNow}
        onClose={() => setIsManageModalOpen(false)}
      />

      {/* Quiet Floating Feedback Toast */}
      {toastText && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-[#16233b] px-5 py-3 font-display text-sm font-bold text-white shadow-xl whitespace-nowrap"
        >
          {toastText}
        </div>
      )}
    </div>
  );
}
