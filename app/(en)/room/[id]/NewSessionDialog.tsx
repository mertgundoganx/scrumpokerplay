/**
 * The host starts a new session in the same room: a kept room's next sprint.
 */

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MAX_ROOM_NAME } from '@/lib/limits';
import { useLanguage } from '@/app/LanguageProvider';
import { useFocusTrap } from '@/app/useFocusTrap';
import { FIELD, FIELD_EDGE } from './styles';
import { pasteOneLine } from './browser';

export function NewSessionDialog({ roomName, onStart, onCancel }: {
  roomName: string;
  onStart: (name: string) => void;
  onCancel: () => void;
}) {
  const { t } = useLanguage();
  const titleId = useId();
  const textId = useId();
  const [name, setName] = useState(roomName);
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- portal target exists only after mount
  useEffect(() => { setMounted(true); }, []);
  useFocusTrap(dialogRef, mounted);
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onCancel(); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  if (!mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/30 dark:bg-black/60" onClick={onCancel} />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={textId}
        className="relative glass-strong rounded-xl w-full max-w-sm max-h-full overflow-y-auto overscroll-contain animate-pop-in">
        <form className="p-5" onSubmit={e => { e.preventDefault(); onStart(name.trim()); }}>
          <h2 id={titleId} className="font-bold text-slate-900 dark:text-slate-100 text-base">{t.newSession}</h2>
          <p id={textId} className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{t.newSessionText}</p>
          <label className="mt-4 block text-sm font-medium text-slate-700 dark:text-slate-200">
            {t.newSessionName}
            <input type="text" value={name} onChange={e => setName(e.target.value)} onPaste={e => pasteOneLine(e)} maxLength={MAX_ROOM_NAME} dir="auto" autoComplete="off"
              className={`${FIELD} ${FIELD_EDGE} mt-1.5 w-full h-10 px-3 rounded-lg text-base sm:text-sm`} />
          </label>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            {/* Focused first: Enter right away cancels, as in the other questions. */}
            <button type="button" onClick={onCancel} data-autofocus className="btn-secondary min-h-10 px-4 py-2 rounded-lg text-sm font-semibold">{t.btnCancel}</button>
            <button type="submit" className="min-h-10 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-sm font-semibold text-white transition-colors">{t.newSessionStart}</button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
