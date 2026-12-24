import { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  Moon,
  PencilLine,
  Play,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { POSTER_IMAGE_URL, SLEEP_IMAGE_URL } from '../data/defaultChannels';
import { Channel, CHANNEL_THEMES } from '../types/tv';
import { extractYouTubeEmbedUrl, isSafeHttpUrl } from '../utils/stream';

interface VideoPlayerProps {
  channel: Channel;
  volume: number;
  isMuted: boolean;
  isPaused: boolean;
  isSleepMode: boolean;
  onWakeUp: () => void;
  onToggleMute: () => void;
  onPausedChange: (paused: boolean) => void;
  onEditChannel: (channel: Channel) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

type PlayerStatus = 'loading' | 'playing' | 'paused' | 'error';

export function VideoPlayer({
  channel,
  volume,
  isMuted,
  isPaused,
  isSleepMode,
  onWakeUp,
  onToggleMute,
  onPausedChange,
  onEditChannel,
  containerRef,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [status, setStatus] = useState<PlayerStatus>('loading');
  const [errorDetail, setErrorDetail] = useState<string>('');
  const [attemptIndex, setAttemptIndex] = useState(0);
  const [retryToken, setRetryToken] = useState(0);
  const [autoplayMutedHint, setAutoplayMutedHint] = useState(false);

  const streamUrls = useMemo(() => {
    const list = [channel.url];
    if (channel.backupUrl && isSafeHttpUrl(channel.backupUrl)) {
      list.push(channel.backupUrl);
    }
    return list;
  }, [channel.url, channel.backupUrl]);

  const activeUrl = streamUrls[attemptIndex] ?? channel.url;
  const youtubeEmbedUrl = useMemo(() => {
    if (channel.streamType === 'youtube') {
      return extractYouTubeEmbedUrl(activeUrl);
    }
    return extractYouTubeEmbedUrl(activeUrl);
  }, [channel.streamType, activeUrl]);

  const theme = CHANNEL_THEMES[channel.color];

  // Reset attempt state when channel changes
  useEffect(() => {
    setAttemptIndex(0);
    setStatus(youtubeEmbedUrl ? 'playing' : 'loading');
    setErrorDetail('');
    setAutoplayMutedHint(false);
    onPausedChange(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel.id, channel.url, channel.backupUrl]);

  // Keep video volume and mute synchronized
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = Math.max(0, Math.min(1, volume));
    video.muted = isMuted || isSleepMode;
    if (!isMuted) {
      setAutoplayMutedHint(false);
    }
  }, [volume, isMuted, isSleepMode]);

  // Keep play/pause state synchronized for HLS & direct video
  useEffect(() => {
    const video = videoRef.current;
    if (!video || youtubeEmbedUrl) return;
    if (isSleepMode || isPaused) {
      video.pause();
      if (isPaused && status !== 'error' && status !== 'loading') {
        setStatus('paused');
      }
    } else if (status !== 'error') {
      video
        .play()
        .then(() => setStatus('playing'))
        .catch(() => {
          // Ignore browser autoplay interruption
        });
    }
  }, [isPaused, isSleepMode, youtubeEmbedUrl, status]);

  // Main HLS / native video initialization
  useEffect(() => {
    if (youtubeEmbedUrl || isSleepMode) {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    if (!isSafeHttpUrl(activeUrl)) {
      setStatus('error');
      setErrorDetail('Geçersiz yayın adresi. Lütfen http:// veya https:// ile başlayan bir link girin.');
      return;
    }

    let cancelled = false;
    setStatus('loading');
    setErrorDetail('');

    const tryFallbackOrError = (reason: string) => {
      if (cancelled) return;
      if (attemptIndex + 1 < streamUrls.length) {
        setAttemptIndex((prev) => prev + 1);
      } else {
        setStatus('error');
        setErrorDetail(reason);
      }
    };

    const startPlayback = async () => {
      if (cancelled || isPaused) return;
      try {
        video.muted = isMuted;
        await video.play();
        if (!cancelled) {
          setStatus('playing');
          setAutoplayMutedHint(false);
        }
      } catch {
        // Fallback to muted autoplay so kids immediately see moving video
        try {
          video.muted = true;
          await video.play();
          if (!cancelled) {
            setStatus('playing');
            if (!isMuted) {
              setAutoplayMutedHint(true);
            }
          }
        } catch {
          if (!cancelled) {
            setStatus('paused');
            onPausedChange(true);
          }
        }
      }
    };

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const isLikelyHls =
      channel.streamType === 'hls' ||
      activeUrl.toLowerCase().includes('.m3u8');

    const handlePlaying = () => {
      if (!cancelled) setStatus('playing');
    };
    const handleWaiting = () => {
      if (!cancelled && !isPaused) setStatus('loading');
    };
    const handleVideoError = () => {
      tryFallbackOrError(
        'Yayın sunucusu şu anda yanıt vermiyor veya tarayıcı erişimine izin vermiyor.'
      );
    };

    video.addEventListener('playing', handlePlaying);
    video.addEventListener('waiting', handleWaiting);

    if (isLikelyHls && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 60,
        manifestLoadingTimeOut: 12000,
        levelLoadingTimeOut: 12000,
        fragLoadingTimeOut: 15000,
      });
      hlsRef.current = hls;

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (!cancelled) {
          startPlayback();
        }
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal || cancelled) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          tryFallbackOrError(
            'Canlı yayın bağlantısı kurulamadı. Bu yayın bölgesel kısıtlamalı veya CORS korumalı olabilir.'
          );
        } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError();
        } else {
          tryFallbackOrError(
            'Video akışı oynatılırken beklenmeyen bir sorun oluştu.'
          );
        }
      });

      hls.loadSource(activeUrl);
      hls.attachMedia(video);
    } else if (isLikelyHls && video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = activeUrl;
      video.addEventListener('loadedmetadata', startPlayback, { once: true });
      video.addEventListener('error', handleVideoError);
    } else {
      video.src = activeUrl;
      video.addEventListener('loadedmetadata', startPlayback, { once: true });
      video.addEventListener('error', handleVideoError);
    }

    return () => {
      cancelled = true;
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('error', handleVideoError);
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUrl, channel.streamType, youtubeEmbedUrl, retryToken, isSleepMode]);

  const handleRetry = () => {
    setAttemptIndex(0);
    setRetryToken((prev) => prev + 1);
  };

  const handleSwitchBackup = () => {
    if (streamUrls.length > 1) {
      setAttemptIndex((prev) => (prev + 1) % streamUrls.length);
      setRetryToken((prev) => prev + 1);
    }
  };

  const handleUnmuteFromHint = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = false;
      video.volume = volume > 0 ? volume : 0.8;
      video.play().catch(() => {});
    }
    setAutoplayMutedHint(false);
    if (isMuted) {
      onToggleMute();
    }
  };

  return (
    <div
      ref={containerRef}
      className="tv-bezel relative w-full overflow-hidden rounded-[28px] p-2.5 sm:p-3.5"
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-[20px] bg-[#0c1424]">
        {/* Sleep Timer Bedtime Screen */}
        {isSleepMode ? (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
            <img
              src={SLEEP_IMAGE_URL}
              alt="Uyku zamanı gece gökyüzü"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-[#0b122e]/45" />
            <div className="relative z-10 flex max-w-md flex-col items-center px-6 text-center text-white">
              <Moon className="mb-3 h-14 w-14 text-amber-300" />
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                İyi Geceler!
              </h2>
              <p className="mt-2 text-base font-medium text-indigo-100">
                Uyku zamanlayıcısı dolduğu için televizyon dinlenmeye geçti.
              </p>
              <button
                type="button"
                onClick={onWakeUp}
                className="tactile-btn mt-6 inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 font-display text-lg font-bold text-[#16233b] hover:bg-amber-300 whitespace-nowrap"
              >
                <Play className="h-5 w-5 fill-current" />
                Tekrar Aç
              </button>
            </div>
          </div>
        ) : youtubeEmbedUrl ? (
          <iframe
            key={`${channel.id}-${retryToken}-${isMuted ? 'm' : 'u'}`}
            src={
              isMuted
                ? `${youtubeEmbedUrl}&mute=1`
                : youtubeEmbedUrl
            }
            title={`${channel.name} video oynatıcı`}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <>
            <video
              ref={videoRef}
              className="h-full w-full bg-black object-contain"
              playsInline
              poster={POSTER_IMAGE_URL}
              onClick={() => {
                if (status === 'error') return;
                onPausedChange(!isPaused);
              }}
            />

            {/* Loading Overlay */}
            {status === 'loading' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden">
                <img
                  src={POSTER_IMAGE_URL}
                  alt="Neşeli TV gökyüzü arka planı"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-[#10192b]/50 backdrop-blur-[2px]" />
                <div className="relative z-10 flex flex-col items-center px-6 text-center text-white">
                  <div
                    className={`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl ${theme.bg} shadow-lg`}
                  >
                    <Loader2 className="h-9 w-9 animate-spin text-white" />
                  </div>
                  <p className="font-display text-2xl font-bold sm:text-3xl">
                    {channel.name} açılıyor...
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-sky-100">
                    Canlı yayın bağlantısı kuruluyor
                  </p>
                </div>
              </div>
            )}

            {/* Paused Overlay */}
            {status === 'paused' && isPaused && (
              <button
                type="button"
                onClick={() => onPausedChange(false)}
                className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center bg-[#0c1424]/55 text-white transition-colors hover:bg-[#0c1424]/45"
                aria-label="Yayını devam ettir"
              >
                <span
                  className={`flex h-20 w-20 items-center justify-center rounded-full ${theme.bg} shadow-xl transition-transform hover:scale-105`}
                >
                  <Play className="ml-1 h-10 w-10 fill-current text-white" />
                </span>
                <span className="mt-4 font-display text-2xl font-bold">
                  Devam Etmek İçin Dokun
                </span>
              </button>
            )}

            {/* Muted Autoplay Hint Button */}
            {status === 'playing' && autoplayMutedHint && (
              <button
                type="button"
                onClick={handleUnmuteFromHint}
                className="tactile-btn absolute bottom-4 right-4 z-20 inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-2xl bg-amber-400 px-5 py-2.5 font-display text-base font-bold text-[#16233b] hover:bg-amber-300"
              >
                <VolumeX className="h-5 w-5" />
                <span>Sesi Aç</span>
                <Volume2 className="h-4 w-4 opacity-75" />
              </button>
            )}

            {/* Friendly Error Overlay */}
            {status === 'error' && (
              <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                <img
                  src={POSTER_IMAGE_URL}
                  alt="Neşeli TV arka planı"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-[#10192b]/75 backdrop-blur-xs" />
                <div className="relative z-10 flex max-w-lg flex-col items-center px-6 py-6 text-center text-white">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-lg">
                    <AlertCircle className="h-8 w-8" />
                  </div>
                  <h3 className="font-display text-2xl font-bold sm:text-3xl">
                    {channel.name} şu an açılamadı
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-100 sm:text-base">
                    {errorDetail ||
                      'Yayın kaynağına ulaşılamadı. Ebeveyn panelinden güncel bir M3U8 veya YouTube linki ekleyebilirsiniz.'}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="tactile-btn inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 font-display text-base font-bold text-[#16233b] hover:bg-amber-300 whitespace-nowrap"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Tekrar Dene
                    </button>

                    {streamUrls.length > 1 && (
                      <button
                        type="button"
                        onClick={handleSwitchBackup}
                        className="tactile-btn inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 font-display text-base font-bold text-white hover:bg-sky-400 whitespace-nowrap"
                      >
                        Alternatif Yayın
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onEditChannel(channel)}
                      className="tactile-btn inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-display text-base font-bold text-[#16233b] hover:bg-slate-100 whitespace-nowrap"
                    >
                      <PencilLine className="h-4 w-4" />
                      Linki Düzenle
                    </button>

                    {isSafeHttpUrl(activeUrl) && (
                      <a
                        href={activeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/25 whitespace-nowrap"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Linki Aç
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
