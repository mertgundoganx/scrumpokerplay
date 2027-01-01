import { react, isValidUserId, REACTIONS } from '@/lib/store';
import { THROWS, isThrow } from '@/lib/limits';
import { jsonBody, roomActor, roomError, roomRoute } from '@/lib/roomRequest';
import { rateLimit, rateLimitResponse } from '@/lib/rateLimit';

/**
 * React: { emoji, targetId? } (no target: to the whole room). At a person, `emoji` may also be one
 * of THROWS: a snowball, a paper plane or confetti.
 */
export const POST = roomRoute('react', async (
  request: Request,
  props: { params: Promise<{ id: string }> }
) => {
  const actor = await roomActor(props, { name: 'react', perMinute: 40 });
  if (actor instanceof Response) return actor;
  const { roomId, userId } = actor;
  // Bursts too: a reaction flies across every screen in the room.
  const rl = await rateLimit(`react-burst:${roomId}:${userId}`, 10, 10_000);
  if (!rl.allowed) return rateLimitResponse(rl);

  const body = await jsonBody(request);
  if (body instanceof Response) return body;
  const { emoji, targetId } = body;
  if (typeof emoji !== 'string' || !((REACTIONS as readonly string[]).includes(emoji) || (targetId != null && isThrow(emoji)))) {
    return roomError('invalid', `emoji must be one of ${REACTIONS.join(' ')}, or with a targetId one of ${THROWS.join(' ')}`, 400);
  }
  if (targetId != null && !isValidUserId(targetId)) return roomError('invalid', 'targetId must be a participant id', 400);

  if (!react(roomId, userId, emoji, isValidUserId(targetId) ? targetId : null)) {
    return roomError('rejected', 'Cannot react', 409);
  }
  return Response.json({ ok: true });
});
