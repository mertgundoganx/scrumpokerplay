import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';
import type { Redis } from 'ioredis';

/** The parts of Redis a kept room's record needs; while `away`, commands wait and then fail together. */
class FakeRedis {
  records = new Map<string, string>();
  away = false;
  waiting: ((err: Error) => void)[] = [];

  private run<T>(command: () => T): Promise<T> {
    if (!this.away) return Promise.resolve(command());
    return new Promise((_, reject) => this.waiting.push(reject));
  }
  on() { return this; }
  get(key: string) { return this.run(() => this.records.get(key) ?? null); }
  set(key: string, value: string) { return this.run(() => { this.records.set(key, value); return 'OK'; }); }
  del(key: string) { return this.run(() => Number(this.records.delete(key))); }
  eval(_script: string, _keys: number, key: string, _index: string, record: string) {
    return this.run(() => { this.records.set(key, record); return 'ok'; });
  }
  failWaiting() {
    for (const reject of this.waiting.splice(0)) reject(new Error('Redis is away'));
  }
}

const fake = new FakeRedis();
// Before anything that connects is loaded.
global.__redis = fake as unknown as Redis;
const { keepRoom, syncKeptRoom } = await import('@/lib/keptRooms');
const { createRoom, joinRoom, requeueStory, resetRound, revealVotes, reviveRoom, setItem, submitVote, liveRoom } = await import('@/lib/store');

const settle = () => new Promise<void>(resolve => { setImmediate(resolve); });
const stored = (id: string) => JSON.parse(fake.records.get(`kept:${id}`) ?? 'null');

async function keptRoom() {
  const host = crypto.randomUUID();
  const { id } = createRoom('Sprint 1', host, 'Host', '', 'scrum');
  const room = liveRoom(id)!;
  assert.ok(typeof await keepRoom(room) === 'object');
  room.kept = true;
  room.owners = [host];
  return { id, host, room };
}

describe('kept rooms in Redis', () => {
  beforeEach(() => { mock.timers.enable({ apis: ['setTimeout'] }); });
  afterEach(() => { mock.timers.reset(); });

  test('two changes that fail in one outage: the newer one is stored afterwards', async () => {
    const { id, host, room } = await keptRoom();
    fake.away = true;
    for (const name of ['Sprint 2', 'Sprint 3']) {
      room.name = name;
      syncKeptRoom(room, host);
      mock.timers.tick(1000);
      await settle();
    }
    fake.failWaiting();
    await settle();
    fake.failWaiting();
    await settle();
    fake.away = false;
    mock.timers.tick(5000);
    await settle();
    assert.equal(stored(id).name, 'Sprint 3');
  });

  test('a story put up again still replaces its result after the room was closed in between', async () => {
    const { id, host, room } = await keptRoom();
    const play = (r: string, card: string) => {
      assert.equal(typeof submitVote(r, host, card), 'object');
      assert.equal(typeof revealVotes(r, host), 'object');
      assert.equal(typeof resetRound(r, host, undefined, card), 'object');
    };
    setItem(id, host, 'Login');
    play(id, '5');
    assert.equal(typeof requeueStory(id, host, 'Login', room.history[0].ts), 'object');
    syncKeptRoom(room, host);
    mock.timers.tick(1000);
    await settle();
    const { again, queue, finals } = stored(id);
    assert.equal(again.length, 1);
    assert.deepEqual(queue, ['Login']);

    const later = 'KEPT2345';
    assert.ok(reviveRoom({ ...stored(id), id: later, finals }));
    const revived = liveRoom(later)!;
    assert.deepEqual(revived.again, again);
    assert.equal(typeof joinRoom(later, { id: host, name: 'Host', avatar: '' }, true), 'object');
    setItem(later, host, 'Login');
    play(later, '8');
    assert.deepEqual(revived.history.map(h => h.final), ['8']);
  });
});
