'use client';

import { useEffect, useEffectEvent, useState, type RefObject } from 'react';
import type { Room } from '@/lib/store';
import type { RoundView } from '@/lib/room/stats';
import { revealMoment } from '@/lib/room/moment';
import { playReveal, playTurn } from '@/lib/sounds';
import { loadFun, seatOf, stillness } from './Reactions';

// Drawn out, the cards take at most this long; a round with none to turn (an anonymous one) holds its breath this long.
const ALL_TURNED_MS = 1800;
const NONE_TURN_MS = 800;
/** A card's turn, from its start until it lies face up. */
const TURN_MS = 380;

interface Seen {
  revealed: boolean | undefined;
  locked: boolean;
  /** The reveal on screen is drawn out: whose cards turn, one after another. Fixed at the reveal, whoever comes or goes. */
  order: string[] | null;
  /** The last of them lies face up. */
  settled: boolean;
}

/**
 * The drama of a reveal, when the room wants it: the cards turn one by one, and only then does
 * anything on the page say what came of it. Only for a reveal seen as it happens, out of its
 * countdown: joining a revealed round, or finding one after the connection was lost, shows the
 * result at once.
 */
export function useReveal(room: Room | null, view: RoundView | null, soundOnRef: RefObject<boolean>) {
  const wanted = room?.settings?.drama !== false;
  const revealed = room?.revealed;
  const locked = Boolean(room?.locked);
  const [seen, setSeen] = useState<Seen>({ revealed: undefined, locked: false, order: null, settled: false });
  if (seen.revealed !== revealed || seen.locked !== locked) {
    const live = seen.revealed === false && seen.locked && revealed === true && wanted && !stillness() && !document.hidden;
    const order = live && room && view
      // An anonymous round's cards stay face down on the seats.
      ? (view.anonymous ? [] : view.participants.filter(p => !p.spectator && room.votes[p.id]).map(p => p.id))
      : seen.revealed === revealed ? seen.order : null;
    setSeen({ revealed, locked, order, settled: seen.revealed === revealed && seen.settled });
  }
  const order = revealed ? seen.order : null;
  const drawnOut = order !== null;
  const turning = drawnOut && !seen.settled;
  const moment = wanted && view ? revealMoment(view) : null;

  // The countdown is on: have the drawings here by its end.
  useEffect(() => { if (locked && wanted && !stillness()) loadFun().catch(() => { /* the result goes without them */ }); }, [locked, wanted]);

  const cards = order?.length ?? 0;
  const step = cards > 1 ? Math.min(450, ALL_TURNED_MS / (cards - 1)) : 0;
  useEffect(() => {
    if (!turning) return;
    const timers = Array.from({ length: cards }, (_, i) => setTimeout(() => { if (soundOnRef.current) playTurn(i / cards); }, i * step + 100));
    timers.push(setTimeout(() => setSeen(now => ({ ...now, settled: true })), cards ? (cards - 1) * step + TURN_MS : NONE_TURN_MS));
    return () => timers.forEach(clearTimeout);
  }, [turning, cards, step, soundOnRef]);

  const outcome = useEffectEvent(async (still: () => boolean) => {
    const drawings = moment ? await loadFun().catch(() => null) : null;
    // The next round began, or the page was left, while they loaded.
    if (!still()) return;
    const loud = soundOnRef.current;
    if (!drawings || !moment) { if (loud) playReveal(); return; }
    const { fun, sounds } = drawings;
    if (moment.kind === 'agreed') {
      if (loud) playReveal();
      const table = document.querySelector('[data-seats]');
      if (table) fun.celebrate(table);
    } else if (moment.kind === 'lost') {
      if (loud) sounds.playPuzzled();
      fun.puzzle([...document.querySelectorAll('[data-participant-id]:has(.pc-flip)')]);
    } else {
      if (loud) sounds.playThunder();
      // Anonymous, or cast ahead by someone who isn't here: no seat to strike.
      const lows = moment.low.map(seatOf).filter(seat => seat !== null);
      const highs = moment.high.map(seatOf).filter(seat => seat !== null);
      const pairs = lows.length && highs.length ? Math.min(3, Math.max(lows.length, highs.length)) : 0;
      for (let i = 0; i < pairs; i++) fun.strike(lows[i % lows.length], highs[i % highs.length]);
    }
  });
  const over = drawnOut && seen.settled;
  useEffect(() => {
    if (!over) return;
    let here = true;
    void outcome(() => here);
    return () => { here = false; };
  }, [over]);

  /** When the card of the person at this seat (the `seat`th of `seats`) turns over, in ms after the reveal. */
  function flipDelay(id: string, seat: number, seats: number): number {
    if (!order) return seats > 1 ? Math.round(seat * Math.min(40, 200 / (seats - 1))) : 0;
    return Math.round(Math.max(0, order.indexOf(id)) * step);
  }
  return { moment, drawnOut, turning, flipDelay };
}
