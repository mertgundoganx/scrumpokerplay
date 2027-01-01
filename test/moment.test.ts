import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { getCards, type DeckType } from '@/lib/deck';
import { revealMoment } from '@/lib/room/moment';
import { roundView } from '@/lib/room/stats';
import type { Room } from '@/lib/store';

/** What a round of these cards turned out to be; the voters are a, b, c… */
function moment(cards: string[], changes: Partial<Room> = {}) {
  const ids = cards.map((_, i) => String.fromCharCode(97 + i));
  const room = {
    id: 'ABCD2345', name: 'Sprint', creatorId: 'a', deckType: 'scrum', customCards: null, maxParticipants: 50,
    participants: Object.fromEntries(ids.map(id => [id, { id, name: id, avatar: '' }])),
    currentItem: '', votes: Object.fromEntries(cards.map((card, i) => [ids[i], card])), revealed: true, locked: true, createdAt: 0,
    history: [], queue: [], timerStartedAt: null, timerAccumMs: 0, banned: [], version: 1, ...changes,
  } as unknown as Room;
  return revealMoment(roundView(room, 'a'));
}

describe('revealMoment', () => {
  test('nothing before the reveal, and nothing for a single card', () => {
    assert.equal(moment(['5', '5'], { revealed: false }), null);
    assert.equal(moment(['5']), null);
    assert.equal(moment(['?']), null);
    assert.equal(moment([]), null);
  });

  test('everyone the same is agreed; a ? among them is not', () => {
    assert.deepEqual(moment(['5', '5', '5']), { kind: 'agreed' });
    assert.equal(moment(['5', '5', '?']), null);
    assert.deepEqual(moment(['M', 'M'], { deckType: 'tshirt' as DeckType }), { kind: 'agreed' });
  });

  test('nobody knows: every card is a ?; coffee is only coffee', () => {
    assert.deepEqual(moment(['?', '?']), { kind: 'lost' });
    assert.equal(moment(['☕', '☕']), null);
    assert.equal(moment(['?', '☕']), null);
  });

  test('far apart names everyone at either end, by a real distance', () => {
    assert.deepEqual(moment(['1', '20', '1', '5']), { kind: 'apart', low: ['a', 'c'], high: ['b'] });
    assert.deepEqual(moment(['1', '21'], { deckType: 'fibonacci' as DeckType }), { kind: 'apart', low: ['a'], high: ['b'] });
    assert.equal(moment(['2', '5', '3']), null);
    // Four cards apart, but nearly the same number.
    assert.equal(moment(['16', '20'], { deckType: 'custom' as DeckType, customCards: ['16', '17', '18', '19', '20'] }), null);
    // Unsure people don't change who is far apart.
    assert.deepEqual(moment(['1', '?', '40']), { kind: 'apart', low: ['a'], high: ['c'] });
  });

  test('sizes: three apart; words without an order never are', () => {
    assert.deepEqual(moment(['S', 'XL'], { deckType: 'tshirt' as DeckType }), { kind: 'apart', low: ['a'], high: ['b'] });
    assert.equal(moment(['S', 'M'], { deckType: 'tshirt' as DeckType }), null);
    assert.equal(moment(['Low', 'High'], { deckType: 'custom' as DeckType, customCards: ['Low', 'Mid', 'High'] }), null);
  });

  test('an anonymous round knows it is far apart, but not who', () => {
    const found = moment(['1', '1'], { votes: {}, anonymousVotes: ['1', '40'] });
    assert.equal(found?.kind, 'apart');
    assert.ok(found.kind === 'apart' && ![...found.low, ...found.high].some(id => id === 'a' || id === 'b'));
  });

  test('every offered deck can be judged', () => {
    for (const deckType of ['scrum', 'fibonacci', 'powers', 'tshirt'] as DeckType[]) {
      const cards = getCards({ deckType, customCards: null }).filter(c => c !== '?' && c !== '☕');
      assert.equal(moment([cards[0], cards.at(-1) ?? ''], { deckType })?.kind, 'apart', deckType);
    }
  });
});
