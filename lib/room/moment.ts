/**
 * What a reveal turned out to be, when it is worth a moment: everyone agreed, two people are far
 * apart, or nobody knows. Pure; what is shown for it is up to the page.
 */

import { cardValue } from '@/lib/deck';
import { TSHIRT_ORDER, type RoundView } from './stats';

export type Moment =
  | { kind: 'agreed' }
  | { kind: 'lost' }
  /** Who played the lowest and the highest card (keys of the vote record: nobody's seat in an anonymous round). */
  | { kind: 'apart'; low: string[]; high: string[] };

// "Far apart" is a real disagreement, not a step or two: 2 and 5 is an ordinary round, 1 and 21 is not.
const FAR_CARDS = 4;
const FAR_TIMES = 3;
const FAR_SIZES = 3;

export function revealMoment({ stats, isConsensus, voteRecord, cards, deckType }: Pick<RoundView, 'stats' | 'isConsensus' | 'voteRecord' | 'cards' | 'deckType'>): Moment | null {
  const votes = Object.entries(voteRecord);
  if (!stats || votes.length < 2) return null;
  if (isConsensus) return { kind: 'agreed' };
  if (votes.every(([, card]) => card === '?')) return { kind: 'lost' };

  const shirts = deckType === 'tshirt';
  if (!shirts && stats.type !== 'numeric') return null;
  const size = (card: string) => (shirts ? TSHIRT_ORDER[card] ?? NaN : cardValue(card));
  const sized = votes.filter(([, card]) => !isNaN(size(card)));
  if (sized.length < 2) return null;
  const min = Math.min(...sized.map(([, card]) => size(card)));
  const max = Math.max(...sized.map(([, card]) => size(card)));
  const at = (value: number) => cards.findIndex(card => size(card) === value);
  const far = shirts ? max - min >= FAR_SIZES : at(max) - at(min) >= FAR_CARDS && max >= min * FAR_TIMES;
  if (!far) return null;
  const who = (value: number) => sized.filter(([, card]) => size(card) === value).map(([id]) => id);
  return { kind: 'apart', low: who(min), high: who(max) };
}
