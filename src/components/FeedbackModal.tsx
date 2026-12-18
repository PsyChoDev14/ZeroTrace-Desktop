import React, { useEffect, useState } from 'react';
import { Star, X } from 'lucide-react';
import { openExternalUrl } from '../utils/tauriBridge';
import { CURRENT_APP_VERSION } from '../utils/updater';
import { finishRating } from '../utils/ratePrompt';
import { t } from '../i18n';

const MAX_TEXT = 800;

export type FeedbackKind = 'rating' | 'feature';

interface FeedbackModalProps {
  kind: FeedbackKind | null;
  /** The app raised this itself, so offer "Don't ask again". */
  prompted?: boolean;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ kind, prompted = false, onClose }) => {
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!kind) return;
    setStars(0);
    setText('');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // Reset only when a dialog opens, not when the parent re-renders with a new onClose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  if (!kind) return null;
  const rating = kind === 'rating';
  const canSend = rating ? stars > 0 : text.trim() !== '';

  const send = () => {
    const os = /Mac/i.test(navigator.userAgent) ? 'macOS' : /Windows/i.test(navigator.userAgent) ? 'Windows' : 'Linux';
    const title = rating
      ? `ZeroTrace rating: ${'★'.repeat(stars)}${'☆'.repeat(5 - stars)} (${stars}/5)`
      : 'ZeroTrace feature request';
    const message = [title, text.trim(), `Desktop app v${CURRENT_APP_VERSION} · ${os}`].filter(Boolean).join('\n\n');
    openExternalUrl(`https://wa.me/94788385465?text=${encodeURIComponent(message)}`);
    if (rating) finishRating();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md cursor-pointer animate-backdrop-enter"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-sm rounded-3xl bg-zt-surface border border-zt-border p-5 shadow-2xl cursor-default animate-modal-enter"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-sm font-bold text-zt-text">
            {rating ? t('How is ZeroTrace working for you?') : t('Request a feature')}
          </h2>
          <button
            onClick={onClose}
            aria-label={t('Close')}
            className="w-7 h-7 -mt-1 rounded-full flex items-center justify-center shrink-0 text-zt-text-muted hover:text-zt-text hover:bg-zt-surface-2"
          >
            <X size={15} />
          </button>
        </div>

        {rating ? (
          <div className="flex justify-center gap-1.5 my-4">
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} onClick={() => setStars(n)} aria-label={`${n}/5`} aria-pressed={n <= stars} className="p-1">
                <Star size={30} className={n <= stars ? 'text-zt-warn fill-current' : 'text-zt-text-faint'} />
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-zt-text-muted mt-1 mb-3">{t("What should ZeroTrace do that it doesn't do today?")}</p>
        )}

        {(!rating || stars > 0) && (
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={MAX_TEXT}
            rows={4}
            autoFocus
            placeholder={!rating ? t('Describe your idea') : stars <= 3 ? t('What should we fix?') : t('Anything to add? (optional)')}
            className="w-full rounded-2xl bg-zt-surface-2 border border-zt-border px-3 py-2.5 text-xs text-zt-text placeholder-zt-text-faint focus:outline-none focus:border-zt-accent resize-none"
          />
        )}

        <p className="text-[11px] text-zt-text-faint mt-2">{t('Opens WhatsApp with your message ready to send to our team.')}</p>

        <div className="flex items-center gap-1 mt-4 text-xs">
          {prompted && (
            <>
              <button onClick={onClose} className="px-2.5 py-2 rounded-xl text-zt-text-muted hover:text-zt-text">{t('Later')}</button>
              <button onClick={() => { finishRating(); onClose(); }} className="px-2.5 py-2 rounded-xl text-zt-text-muted hover:text-zt-text">
                {t("Don't ask again")}
              </button>
            </>
          )}
          <button
            onClick={send}
            disabled={!canSend}
            className="ml-auto px-5 py-2 rounded-xl font-semibold bg-zt-accent text-white hover:bg-zt-accent-hover disabled:opacity-50"
          >
            {t('Send')}
          </button>
        </div>
      </div>
    </div>
  );
};
