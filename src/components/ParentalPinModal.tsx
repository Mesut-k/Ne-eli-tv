import { useEffect, useState } from 'react';
import { Delete, Lock, X } from 'lucide-react';
import { DEFAULT_PIN } from '../data/defaultChannels';

interface ParentalPinModalProps {
  isOpen: boolean;
  expectedPin: string;
  title?: string;
  subtitle?: string;
  onSuccess: () => void;
  onClose: () => void;
}

export function ParentalPinModal({
  isOpen,
  expectedPin,
  title = 'Ebeveyn Kilidi',
  subtitle = 'Devam etmek için 4 haneli şifreyi girin.',
  onSuccess,
  onClose,
}: ParentalPinModalProps) {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDigits('');
      setError('');
    }
  }, [isOpen]);

  const submitDigit = (digit: string) => {
    if (digits.length >= 4) return;
    const next = digits + digit;
    setDigits(next);
    setError('');

    if (next.length === 4) {
      if (next === expectedPin) {
        onSuccess();
      } else {
        setError('Şifre yanlış. Lütfen tekrar deneyin.');
        window.setTimeout(() => setDigits(''), 320);
      }
    }
  };

  const handleBackspace = () => {
    setDigits((prev) => prev.slice(0, -1));
    setError('');
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (/^\d$/.test(event.key)) {
        submitDigit(event.key);
      } else if (event.key === 'Backspace') {
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  const isDefaultPin = expectedPin === DEFAULT_PIN;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1424]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-[30px] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h2
                id="pin-modal-title"
                className="font-display text-2xl font-bold text-[#16233b]"
              >
                {title}
              </h2>
              <p className="text-xs font-medium text-[#5b6b86]">{subtitle}</p>
            </div>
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

        {/* 4-Digit Display */}
        <div className="mt-6 flex items-center justify-center gap-3">
          {[0, 1, 2, 3].map((slot) => {
            const filled = slot < digits.length;
            return (
              <div
                key={slot}
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 font-display text-2xl font-bold transition-colors ${
                  error
                    ? 'border-rose-400 bg-rose-50 text-rose-600'
                    : filled
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-[#f4f8ff] text-slate-400'
                }`}
              >
                {filled ? '●' : ''}
              </div>
            );
          })}
        </div>

        {error ? (
          <p className="mt-3 text-center text-sm font-bold text-rose-600">
            {error}
          </p>
        ) : isDefaultPin ? (
          <p className="mt-3 text-center text-xs font-semibold text-[#5b6b86]">
            Varsayılan ebeveyn şifresi: <span className="tabular-nums text-[#16233b]">1234</span>
          </p>
        ) : (
          <div className="mt-3 h-5" />
        )}

        {/* Big Touch-Friendly Keypad */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => submitDigit(num)}
              className="tactile-btn flex h-14 cursor-pointer items-center justify-center rounded-2xl bg-[#f4f8ff] font-display text-2xl font-bold text-[#16233b] hover:bg-blue-100"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={onClose}
            className="flex h-14 cursor-pointer items-center justify-center rounded-2xl bg-slate-100 text-sm font-bold text-[#5b6b86] transition-colors hover:bg-slate-200"
          >
            Vazgeç
          </button>
          <button
            type="button"
            onClick={() => submitDigit('0')}
            className="tactile-btn flex h-14 cursor-pointer items-center justify-center rounded-2xl bg-[#f4f8ff] font-display text-2xl font-bold text-[#16233b] hover:bg-blue-100"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="flex h-14 cursor-pointer items-center justify-center rounded-2xl bg-rose-50 text-rose-600 transition-colors hover:bg-rose-100"
            aria-label="Son rakamı sil"
          >
            <Delete className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
