const STORAGE_KEY = 'scrumPoker_userId';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// With storage blocked or full: the id for as long as this page is open.
let unstored: string | null = null;

/**
 * This browser's participant id: a random UUID made once and kept in local
 * storage. Anything else stored there (an account id from before accounts
 * were removed) is replaced.
 */
export function browserId(): string {
  if (unstored) return unstored;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && UUID.test(stored)) return stored;
  } catch { /* storage blocked: a new id, kept in memory */ }
  return newBrowserId();
}

/** A fresh id, when the room says the current one is taken. */
export function newBrowserId(): string {
  const id = crypto.randomUUID();
  try {
    localStorage.setItem(STORAGE_KEY, id);
    unstored = null;
  } catch {
    unstored = id;
  }
  return id;
}
