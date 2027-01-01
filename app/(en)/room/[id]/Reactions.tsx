/**
 * Emoji reactions and things to throw: the menu to pick one, and the layer they rise in.
 */

import { useEffect, useImperativeHandle, useRef, useState, type RefObject } from 'react';
import type { Participant } from '@/lib/store';
import { REACTIONS, THROWS, isThrow, type Throw } from '@/lib/limits';
import { useLanguage } from '@/app/LanguageProvider';
import { onMenuKeyDown } from '@/app/useFocusTrap';

// On screen at once; older ones make room.
export const MAX_REACTIONS = 6;

export const REACTION_MS = 2000;

/** What flies across the room and its sounds: a file of their own, loaded when first needed. */
export async function loadFun() {
  const [fun, sounds] = await Promise.all([import('./fun'), import('./funSounds')]);
  return { fun, sounds };
}

/** Whether this person asked their system for less motion. */
export const stillness = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Someone's seat at the table, while they have one. */
export const seatOf = (id: string) => document.querySelector(`[data-participant-id="${CSS.escape(id)}"]`);

// A throw without its flight (reduced motion, or its file didn't arrive): shown over the seat like a reaction.
const THROW_EMOJI: Record<Throw, string> = { snowball: '❄️', plane: '✈️', confetti: '🎊' };

/** The picture on a throw's button. */
function ThrowIcon({ kind }: { kind: Throw }) {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true" focusable="false">
      {kind === 'snowball' ? (
        <><circle cx="12" cy="12" r="9" fill="#FFF" stroke="#8FA9DC" strokeWidth="1.4" /><path d="M4.6 15.5a8.4 8.4 0 0 0 15.6-3.6 9.6 9.6 0 0 1-15.6 3.6z" fill="#C5D4F2" /><circle cx="9" cy="8.6" r="1.1" fill="#C5D4F2" /><circle cx="14" cy="11.4" r="1.3" fill="#C5D4F2" /></>
      ) : kind === 'plane' ? (
        <g stroke="#6E83B4" strokeWidth="1.1" strokeLinejoin="round"><path d="M22 3 2 11l5.5 2.6z" fill="#FFF" /><path d="M22 3 7.5 13.6 9 21l3.2-5.2z" fill="#B9C8E6" /><path d="M22 3 9.6 14.8 17 19z" fill="#E9EFFA" /></g>
      ) : (
        <><path d="m3 21 4.6-12.4 7.8 7.8z" fill="#F5C24B" stroke="#B9802A" strokeWidth="1" strokeLinejoin="round" /><path d="m5.6 14 4.4 4.4M7 10.4l6.6 6.6" stroke="#E8453C" strokeWidth="1.6" /><g fill="none" strokeWidth="1.8" strokeLinecap="round"><path d="M12.4 9.4c.2-2.6 2-3 1.4-5.6" stroke="#4C93EE" /><path d="M15 12c2.6-.4 3-2.4 6-1.6" stroke="#3FA66B" /><path d="m17.4 6.8.1-.1M20.4 3.6l.1-.1M20.8 15.4l.1-.1M9.4 4.6l.1-.1" stroke="#E8453C" strokeWidth="2.6" /></g></>
      )}
    </svg>
  );
}

/** A reaction rising from where it was thrown (a ref callback: it runs once, when it appears). */
export function flyUp(el: HTMLElement | null) {
  if (!el || typeof el.animate !== 'function') return;
  // Reduced motion: no flight, the emoji just shows for a moment.
  if (stillness()) return;
  el.animate([
    { transform: 'translateY(0) scale(0.6)', opacity: 0 },
    { transform: 'translateY(-12px) scale(1.15)', opacity: 1, offset: 0.15 },
    { transform: 'translateY(-56px) scale(1)', opacity: 0 },
  ], { duration: REACTION_MS, easing: 'ease-out', fill: 'forwards' });
}

/**
 * A reaction thrown at someone: placed over their seat (found by its
 * data-participant-id next to the reaction layer), then rising. A ref
 * callback like flyUp, so it measures once, before the first paint.
 */
export function flyUpAtSeat(el: HTMLElement | null) {
  const layer = el?.parentElement;
  if (!el || !layer) return;
  const seat = layer.parentElement?.querySelector(`[data-participant-id="${CSS.escape(el.dataset.seat ?? '')}"]`);
  if (!seat) { el.hidden = true; return; } // they left meanwhile
  const box = layer.getBoundingClientRect();
  const at = seat.getBoundingClientRect();
  // Up to three side by side over the avatar.
  const slot = Number(el.dataset.slot ?? 0) - 1;
  // The presentation view is zoomed (room.css): what is measured is on screen, what is set is before the zoom.
  const zoom = layer.offsetWidth ? box.width / layer.offsetWidth : 1;
  el.style.left = `${(at.left - box.left + at.width / 2) / zoom - 12 + slot * 16}px`;
  el.style.top = `${(at.top - box.top) / zoom + 20}px`;
  flyUp(el);
}

// A reaction as the stream sends it: at someone's seat, or (targetId null) over the table; `emoji` may be one of THROWS.
export interface Reaction { emoji: string; targetId: string | null; fromId: string }

export interface ShownReaction extends Reaction { id: number }

export interface ReactionLayerHandle { add: (reaction: Reaction) => void }

/**
 * The six emoji to send, to someone or to the whole room. Three by two, so
 * it fits over a seat at every width; `placement` can make it one row (the
 * room's picker, from 480px). At someone (`throws`) there are also three things to throw.
 */
export function ReactionMenu({ ref, label, placement, throws = false, onPick }: {
  ref: React.Ref<HTMLDivElement>; label: string; placement: string; throws?: boolean; onPick: (emoji: string) => void;
}) {
  const { t } = useLanguage();
  const names: Record<Throw, string> = { snowball: t.throwSnowball, plane: t.throwPlane, confetti: t.throwConfetti };
  // Whoever opens this is about to need them.
  useEffect(() => { if (throws && !stillness()) loadFun().catch(() => { /* shown as an emoji then */ }); }, [throws]);
  return (
    <div ref={ref} role="menu" aria-label={label} onKeyDown={onMenuKeyDown} onClick={e => e.stopPropagation()}
      className={`absolute z-50 w-fit glass-strong rounded-xl animate-pop-in p-1 grid grid-cols-3 gap-0.5 ${placement}`}>
      {REACTIONS.map(emoji => (
        <button key={emoji} type="button" role="menuitem" onClick={() => onPick(emoji)} aria-label={emoji}
          className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg text-xl leading-none flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 -outline-offset-2!">{emoji}</button>
      ))}
      {throws && THROWS.map(kind => (
        <button key={kind} type="button" role="menuitem" onClick={() => onPick(kind)} aria-label={names[kind]} title={names[kind]}
          className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center bg-accent-50 dark:bg-slate-800 hover:bg-accent-100 dark:hover:bg-slate-700 -outline-offset-2!"><ThrowIcon kind={kind} /></button>
      ))}
    </div>
  );
}

/**
 * Reactions flying over the participants card: over a seat, or over the
 * table with the sender's name. The stream hands them over through `ref`;
 * they live in this component's state, so one renders this layer, not the room.
 */
export function ReactionLayer({ ref, participants, meId, soundOnRef }: {
  ref: React.Ref<ReactionLayerHandle>; participants: Record<string, Participant>; meId: string; soundOnRef: RefObject<boolean>;
}) {
  const [shown, setShown] = useState<ShownReaction[]>([]);
  const nextId = useRef(0);
  useImperativeHandle(ref, () => {
    function show(reaction: Reaction) {
      const id = ++nextId.current;
      setShown(prev => [...prev, { ...reaction, id }].slice(-MAX_REACTIONS));
      setTimeout(() => setShown(prev => prev.filter(x => x.id !== id)), REACTION_MS);
    }
    async function fly(kind: Throw, fromId: string, targetId: string) {
      const drawings = stillness() ? null : await loadFun().catch(() => null);
      const from = seatOf(fromId), to = seatOf(targetId);
      if (!to) return; // they left meanwhile
      if (!drawings) { show({ emoji: THROW_EMOJI[kind], fromId, targetId }); return; }
      // Heard by the two of them: a room of twenty throwing at once would be noise.
      drawings.fun.throwAt(kind, from ?? to, to, targetId === meId, soundOnRef.current && (fromId === meId || targetId === meId));
    }
    return {
      add(reaction: Reaction) {
        if (!isThrow(reaction.emoji)) show(reaction);
        else if (reaction.targetId !== null) void fly(reaction.emoji, reaction.fromId, reaction.targetId);
      },
    };
  }, [meId, soundOnRef]);
  if (!shown.length) return null;
  const atTable = shown.filter(r => r.targetId === null);
  // Side by side when several reach one seat at once.
  const atSeats = shown.filter(r => r.targetId !== null).map((r, i, all) => ({
    ...r, slot: all.slice(0, i).filter(x => x.targetId === r.targetId).length % 3,
  }));
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
      {atSeats.map(r => (
        <span key={r.id} ref={flyUpAtSeat} data-seat={r.targetId} data-slot={r.slot} className="select-none absolute text-2xl leading-none">{r.emoji}</span>
      ))}
      {atTable.length > 0 && (
        <div className="absolute inset-x-0 bottom-6 flex justify-center gap-4">
          {atTable.map(r => (
            <span key={r.id} ref={flyUp} className="flex flex-col items-center gap-0.5 select-none">
              <span className="text-3xl leading-none">{r.emoji}</span>
              <span dir="auto" className="max-w-24 truncate px-1.5 rounded-md text-[11px] font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">{participants[r.fromId]?.name ?? ''}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
