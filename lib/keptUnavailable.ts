/**
 * Kept rooms can't be read or written right now (Redis is restarting). Not the same as "there is
 * no such room" or "that is not its key": a browser told that would forget its owner key for good.
 */
export class KeptUnavailable extends Error {
  constructor() { super('Kept rooms are unavailable'); }
}
