'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { TableTheme } from '@/lib/store';
import { lazyPart } from '@/app/lazyPart';

type Scene = Exclude<TableTheme, 'plain'>;

// One file each: a room loads the theme its host chose and no other.
const SCENES: Record<Scene, React.ComponentType> = {
  space: lazyPart(() => import('./scenes/Space').then(m => m.Space)),
  forest: lazyPart(() => import('./scenes/Forest').then(m => m.Forest)),
  casino: lazyPart(() => import('./scenes/Casino').then(m => m.Casino)),
  retro: lazyPart(() => import('./scenes/Retro').then(m => m.Retro)),
};

const SetTheme = createContext<(theme: TableTheme) => void>(() => {});

/** Puts the room's table where its host wants it, for as long as the room is on screen. */
export function useTableTheme(theme: TableTheme) {
  const set = useContext(SetTheme);
  useEffect(() => { set(theme); }, [set, theme]);
  useEffect(() => () => set('plain'), [set]);
}

/** Behind the room: the theme its host chose, if any. */
export function RoomBackdrop({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<TableTheme>('plain');
  // A theme this page doesn't know (the server is newer than the open tab) is no theme.
  const scene = theme !== 'plain' && theme in SCENES ? theme : null;
  const Scene = scene && SCENES[scene];
  return (
    <SetTheme value={setTheme}>
      <div data-room data-table={scene ?? undefined}>
        {Scene && <Scene />}
        {children}
      </div>
    </SetTheme>
  );
}
