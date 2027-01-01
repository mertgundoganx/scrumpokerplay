'use client';

import { useEffect, useState, type ComponentType } from 'react';

/** A part of the page in a file of its own; `preload` fetches it before it is shown. */
export type LazyPart<P extends object> = ComponentType<P> & { preload: () => void };

const RETRY_MS = 3000;

/**
 * A component whose code loads when it is first shown, kept from then on. One whose file does not
 * arrive (a tab open since before a deploy, a dropped connection) is left out and asked for again
 * every few seconds, where next/dynamic would take the page around it down to the error screen.
 */
export function lazyPart<P extends object>(load: () => Promise<ComponentType<P>>): LazyPart<P> {
  const part: { code: ComponentType<P> | null } = { code: null };
  const fetchPart = () => load().then(code => { part.code = code; return code; });
  function Part(props: P) {
    const [Code, setCode] = useState<ComponentType<P> | null>(() => part.code);
    useEffect(() => {
      if (part.code) return;
      let here = true;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const ask = () => {
        fetchPart().then(code => { if (here) setCode(() => code); }, () => { if (here) timer = setTimeout(ask, RETRY_MS); });
      };
      ask();
      return () => { here = false; clearTimeout(timer); };
    }, []);
    return Code && <Code {...props} />;
  }
  return Object.assign(Part, { preload: () => { if (!part.code) fetchPart().catch(() => { /* asked for again when shown */ }); } });
}
