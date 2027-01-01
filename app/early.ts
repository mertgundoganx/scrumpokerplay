import { useCallback, useSyncExternalStore } from 'react';

/*
 * The pages are HTML first: on a slow connection people type and press buttons before our code
 * has loaded. React keeps what they typed on screen but doesn't tell the state about it.
 */

const never = () => () => {};

/** False in the server's HTML, true once the page's code runs. */
export const useAwake = () => useSyncExternalStore(never, () => true, () => false);

/** A ref for a controlled field: what it already holds when the page wakes up goes to `set`. */
export function useTypedEarly(set: (value: string) => void, initial = '') {
  return useCallback((field: HTMLInputElement | HTMLSelectElement | null) => {
    if (field && field.value !== initial) set(field.value);
  }, [set, initial]);
}
