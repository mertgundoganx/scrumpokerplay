import { correctRound, newSession, removeRound, roomForActor } from '@/lib/store';
import { syncKeptRoom } from '@/lib/keptRooms';
import { MAX_CARD, MAX_ROOM_NAME } from '@/lib/limits';
import { jsonBody, optional, refused, roomActor, roomError, roomRoute, textField } from '@/lib/roomRequest';

type Props = { params: Promise<{ id: string }> };

/** The host starts a new session: the results are cleared, and the room renamed when `name` is given. */
export const POST = roomRoute('history', async (request: Request, props: Props) => {
  const actor = await roomActor(props, { name: 'history', perMinute: 30 });
  if (actor instanceof Response) return actor;
  const { roomId, userId } = actor;
  const body = await jsonBody(request);
  if (body instanceof Response) return body;
  if (!optional(body.name, 'string')) return roomError('invalid', 'name must be a string', 400);
  const room = newSession(roomId, userId, textField(body.name, MAX_ROOM_NAME) ?? undefined);
  if (typeof room === 'string') return refused(room, 'Cannot start a new session');
  syncKeptRoom(room, userId);
  return Response.json(roomForActor(room, userId, true));
});

/** Correct the estimate of the finished round of time `ts`: { ts, final }. */
export const PATCH = roomRoute('history', async (request: Request, props: Props) => {
  const actor = await roomActor(props, { name: 'history', perMinute: 30 });
  if (actor instanceof Response) return actor;
  const { roomId, userId } = actor;
  const body = await jsonBody(request);
  if (body instanceof Response) return body;
  const final = textField(body.final, MAX_CARD);
  if (typeof body.ts !== 'number' || !final) return roomError('invalid', 'ts (number) and final (a card) are required', 400);
  const room = correctRound(roomId, userId, body.ts, final);
  if (typeof room === 'string') return refused(room, 'That is not a card of the deck');
  syncKeptRoom(room, userId);
  return Response.json(roomForActor(room, userId, true));
});

/** Take the finished round of time `ts` out of the results. */
export const DELETE = roomRoute('history', async (request: Request, props: Props) => {
  const actor = await roomActor(props, { name: 'history', perMinute: 30 });
  if (actor instanceof Response) return actor;
  const { roomId, userId } = actor;
  const body = await jsonBody(request);
  if (body instanceof Response) return body;
  if (typeof body.ts !== 'number') return roomError('invalid', 'ts (number) is required', 400);
  const room = removeRound(roomId, userId, body.ts);
  if (typeof room === 'string') return refused(room, 'Cannot remove that round');
  syncKeptRoom(room, userId);
  return Response.json(roomForActor(room, userId, true));
});
