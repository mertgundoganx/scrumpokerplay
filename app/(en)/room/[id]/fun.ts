/**
 * What flies across the room: a snowball, a paper plane or confetti from one seat to another, and
 * a reveal's outcome (confetti, lightning, question marks). Drawn on one canvas over the page that
 * takes no clicks and is gone when nothing is in the air. Loaded when first needed; not used, nor
 * loaded, under reduced motion (see Reactions.tsx).
 */

import type { Throw } from '@/lib/limits';
import { playThrow } from './funSounds';

/** Draws itself `ms` after it began; false once it is over. */
type Actor = (g: CanvasRenderingContext2D, ms: number) => boolean;
interface Point { x: number; y: number }

// In the air at once; a room throwing more than this loses the newest, not the frame rate.
const MAX_ACTORS = 24;
const COLOURS = ['#E8453C', '#F5C24B', '#3FA66B', '#4C93EE', '#B46BE0', '#FF8A3D'];

let canvas: HTMLCanvasElement | null = null;
let actors: { draw: Actor; since: number | null }[] = [];
// How many are being drawn while one that lands adds another.
let drawing = 0;

/** `always`: what a reveal shows, however much is in the air. */
function play(draw: Actor, always = false) {
  if (document.hidden || (!always && actors.length + drawing >= MAX_ACTORS)) return;
  actors.push({ draw, since: null });
  if (canvas) return;
  canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.fun = '';
  // Over the table and its menus, under the room's bar.
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:54';
  // Beside the room's bar, not after it all: a table theme stacks the room as one.
  (document.querySelector('[data-room]') ?? document.body).append(canvas);
  requestAnimationFrame(frame);
}

function frame(now: number) {
  const g = canvas?.getContext('2d');
  if (!canvas || !g) { canvas?.remove(); canvas = null; actors = []; return; }
  const { clientWidth: w, clientHeight: h } = canvas;
  // Sharp on a phone, affordable on a large screen.
  const scale = Math.min(window.devicePixelRatio, w * h > 2_000_000 ? 1 : 2);
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
  }
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.clearRect(0, 0, w, h);
  // One that lands adds what comes of it (snow, confetti) to the new list while this one is drawn.
  const drawn = actors;
  actors = [];
  drawing = drawn.length;
  const alive = drawn.filter(actor => {
    actor.since ??= now;
    g.save();
    const goesOn = actor.draw(g, now - actor.since);
    g.restore();
    return goesOn;
  });
  drawing = 0;
  actors = [...alive, ...actors];
  if (actors.length > 0) requestAnimationFrame(frame);
  else { canvas.remove(); canvas = null; }
}

/* ── Helpers ── */

const random = (from: number, to: number) => from + Math.random() * (to - from);
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** The middle of someone's avatar, wherever the page has scrolled to; null once they left. */
function avatarOf(seat: Element): Point | null {
  if (!seat.isConnected) return null;
  const { left, top, width, height } = (seat.firstElementChild ?? seat).getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}
/** The middle of the card on a seat. */
function cardOf(seat: Element): Point | null {
  if (!seat.isConnected) return null;
  const { left, top, width, height } = (seat.querySelector('.pc-flip') ?? seat).getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}

function wobble(seat: Element, turn: number, ms: number) {
  seat.animate([
    { rotate: '0deg', translate: '0' }, { rotate: `${turn}deg`, translate: `${turn}px 2px`, offset: 0.18 },
    { rotate: `${-turn * 0.7}deg`, translate: `${-turn * 0.6}px 0`, offset: 0.42 }, { rotate: `${turn * 0.35}deg`, offset: 0.68 }, { rotate: '0deg', translate: '0' },
  ], { duration: ms, easing: 'ease-out' });
}

/** Paper falling: `count` pieces thrown from `from()` at `angle` ± `spread`, `power` px a second. */
function paper(count: number, from: () => Point | null, angle: number, spread: number, power: number, colours: string[], lasts = 2200): Actor {
  const start = from();
  const pieces = Array.from({ length: count }, (_, i) => {
    const a = angle + random(-spread, spread), v = power * random(0.35, 1);
    return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: random(5, 10), turn: random(0, 7), spin: random(-9, 9), flutter: random(4, 11), colour: colours[i % colours.length], round: i % 5 === 0 };
  });
  return (g, ms) => {
    if (!start || ms > lasts) return false;
    const t = ms / 1000, drag = 2.1;
    // Thrown hard, stopped by the air, then falling slowly.
    const reach = (1 - Math.exp(-drag * t)) / drag;
    g.globalAlpha = clamp((lasts - ms) / 500);
    for (const p of pieces) {
      g.save();
      g.translate(start.x + p.vx * reach + Math.sin(t * p.flutter + p.turn) * 6 * t, start.y + p.vy * reach + 120 * t * t);
      g.rotate(p.turn + p.spin * t);
      g.scale(1, Math.cos(t * p.flutter + p.turn));
      g.fillStyle = p.colour;
      if (p.round) { g.beginPath(); g.arc(0, 0, p.size / 2, 0, 7); g.fill(); } else g.fillRect(-p.size / 2, -p.size / 3.4, p.size, p.size / 1.7);
      g.restore();
    }
    return true;
  };
}

/* ── Snow ── */

function ball(g: CanvasRenderingContext2D, r: number, turn: number) {
  g.beginPath();
  g.arc(0, 0, r, 0, 7);
  g.fillStyle = '#C3D3F2';
  g.fill();
  // An edge all the way round: snow is white, and so is the paper behind it.
  g.lineWidth = 1.6;
  g.strokeStyle = '#7E9AD6';
  g.stroke();
  g.beginPath();
  g.arc(-r * 0.12, -r * 0.14, r * 0.8, 0, 7);
  g.fillStyle = '#FFFFFF';
  g.fill();
  g.rotate(turn);
  g.fillStyle = '#BCCDEF';
  for (const [x, y, s] of [[0.3, 0.1, 0.16], [-0.35, 0.25, 0.12], [0.05, -0.45, 0.1]]) { g.beginPath(); g.arc(x * r, y * r, s * r, 0, 7); g.fill(); }
}

/** Snow that hit something at `at()`: it sticks, then slides down and melts. */
function splat(at: () => Point | null, r: number, lasts: number): Actor {
  const lumps = Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * Math.PI * 2 + random(-0.2, 0.2), d = random(0.5, 1.02);
    return { x: Math.cos(a) * d * r, y: Math.sin(a) * d * r, r: random(0.2, 0.44) * r };
  });
  lumps.push({ x: 0, y: 0, r: r * 0.74 });
  const crumbs = Array.from({ length: 14 }, () => ({ a: random(0, 7), v: random(90, 260), r: random(1.5, 4.2) }));
  return (g, ms) => {
    const p = at();
    if (!p || ms > lasts) return false;
    const t = ms / 1000, slide = Math.max(0, ms - lasts * 0.35) / lasts;
    if (t < 0.7) {
      g.globalAlpha = clamp((0.7 - t) * 3);
      for (const c of crumbs) {
        g.beginPath();
        g.arc(p.x + Math.cos(c.a) * c.v * t, p.y + Math.sin(c.a) * c.v * t + 420 * t * t, c.r, 0, 7);
        g.fillStyle = '#FFFFFF';
        g.fill();
        g.lineWidth = 0.8;
        g.strokeStyle = '#A9BFE8';
        g.stroke();
      }
    }
    g.globalAlpha = clamp((lasts - ms) / (lasts * 0.4)) * 0.96;
    g.translate(p.x, p.y + slide * slide * r * 2.4);
    const grow = 0.6 + 0.4 * clamp(ms / 90);
    g.scale(grow, grow * (1 + slide * 0.7));
    // A cold rim under the snow, so it shows on white paper too.
    for (const [colour, dx, dy, more] of [['#8FAAE0', 0.5, 2, 2], ['#FFFFFF', 0, 0, 0]] as const) {
      g.fillStyle = colour;
      g.beginPath();
      for (const l of lumps) { g.moveTo(l.x + dx + l.r, l.y + dy); g.arc(l.x + dx, l.y + dy, l.r + more, 0, 7); }
      g.fill();
    }
    g.fillStyle = '#E3EBFA';
    for (const l of lumps.slice(0, 4)) { g.beginPath(); g.arc(l.x * 0.5, l.y * 0.5, l.r * 0.35, 0, 7); g.fill(); }
    return true;
  };
}

/* ── Throwing ── */

/** From seat to seat in an arc; `draw` at each point (0–1 of the way, and the heading), `land` at the end. */
function flight(from: Element, to: Element, ms: number, loop: number, draw: (g: CanvasRenderingContext2D, way: number, heading: number, side: number) => void, land: () => void): Actor {
  return (g, now) => {
    const a = avatarOf(from) ?? avatarOf(to), b = avatarOf(to);
    if (!a || !b) return false;
    if (now >= ms) { land(); return false; }
    const side = b.x < a.x ? -1 : 1;
    const high = Math.min(150, 50 + Math.hypot(b.x - a.x, b.y - a.y) * 0.22);
    const place = (way: number): Point => {
      const turn = clamp((way - 0.32) / 0.36);
      const round = turn * turn * (3 - 2 * turn) * Math.PI * 2;
      return {
        x: a.x + (b.x - a.x) * way + Math.sin(round) * loop * side,
        y: a.y + (b.y - a.y) * way - Math.sin(way * Math.PI) * high - (1 - Math.cos(round)) * loop,
      };
    };
    const way = now / ms, p = place(way), next = place(way + 0.01);
    g.translate(p.x, p.y);
    draw(g, way, Math.atan2(next.y - p.y, next.x - p.x), side);
    return true;
  };
}

function planeShape(g: CanvasRenderingContext2D) {
  const part = (points: number[], fill: string) => {
    g.beginPath();
    g.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    g.stroke();
  };
  g.lineJoin = 'round';
  g.lineWidth = 1;
  g.strokeStyle = '#7C8FB8';
  part([20, 0, -16, -13, -9, -2], '#FFFFFF');
  part([20, 0, -9, -2, -11, 9], '#B9C8E6');
  part([20, 0, -9, -2, -18, 5], '#E9EFFA');
}

const FLIGHT_MS: Record<Throw, number> = { snowball: 640, plane: 1350, confetti: 560 };

/**
 * `kind` from one seat to another. `atMe`: it is our seat it lands on, so snow hits our screen too.
 * `loud`: with its sounds.
 */
export function throwAt(kind: Throw, from: Element, to: Element, atMe: boolean, loud: boolean) {
  const ms = FLIGHT_MS[kind];
  if (loud) playThrow(kind, ms / 1000);
  wobble(from, 1.5, 300);
  if (kind === 'snowball') {
    play(flight(from, to, ms, 0, (g, way) => {
      // It comes towards us and away again.
      const near = 0.85 + Math.sin(way * Math.PI) * 0.7;
      ball(g, 13 * near, way * 9);
    }, () => {
      wobble(to, 5, 520);
      play(splat(() => avatarOf(to), 27, 3200));
      if (!atMe) return;
      const w = window.innerWidth, h = window.innerHeight, size = Math.min(w, h) * 0.13;
      for (const [x, y, r] of [[0.16, 0.3, 1], [0.84, 0.24, 0.8], [0.76, 0.72, 1.15], [0.22, 0.78, 0.7]]) {
        const spot = { x: w * (x + random(-0.05, 0.05)), y: h * (y + random(-0.06, 0.06)) };
        play(splat(() => spot, size * r, 1900));
      }
    }));
  } else if (kind === 'plane') {
    play(flight(from, to, ms, 30, (g, _way, heading, side) => {
      g.rotate(heading);
      g.scale(1.15, 1.15 * side);
      planeShape(g);
    }, () => {
      wobble(to, 2.5, 420);
      // It landed: it lies on the seat a moment.
      const side = Math.random() < 0.5 ? -1 : 1;
      play((g, now) => {
        const p = avatarOf(to);
        if (!p || now > 1700) return false;
        const down = clamp(now / 380);
        g.globalAlpha = clamp((1700 - now) / 400);
        g.translate(p.x + 22 * side * down, p.y + 12 * down * down);
        g.rotate(0.5 * side * down);
        g.scale(1.15 * side, 1.15);
        planeShape(g);
        return true;
      });
    }));
  } else {
    play(flight(from, to, ms, 0, (g, way) => {
      g.rotate(way * 11);
      g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fillStyle = '#E8453C'; g.fill();
      g.save(); g.clip();
      g.fillStyle = '#F5C24B'; g.fillRect(-11, -8, 22, 5); g.fillRect(-11, 3, 22, 5);
      g.restore();
    }, () => {
      wobble(to, 3, 460);
      play(paper(52, () => avatarOf(to), -Math.PI / 2, 1.5, 420, COLOURS));
    }));
  }
}

/* ── The reveal ── */

/** Everyone agreed: two cannons of confetti from the table's lower corners. */
export function celebrate(table: Element) {
  const { left, right, bottom } = table.getBoundingClientRect();
  const y = Math.min(bottom, window.innerHeight) - 8;
  const count = window.innerWidth < 640 ? 55 : 95, power = Math.min(1500, 700 + window.innerWidth * 0.55);
  play(paper(count, () => ({ x: left + 12, y }), -Math.PI * 0.36, 0.34, power, COLOURS, 3000), true);
  play(paper(count, () => ({ x: right - 12, y }), -Math.PI * 0.64, 0.34, power, COLOURS, 3000), true);
}

/** A jagged way between two points: halved again and again, each middle pushed aside. */
function jagged(a: Point, b: Point): Point[] {
  let points = [a, b];
  for (let push = Math.hypot(b.x - a.x, b.y - a.y) * 0.16; push > 4 && points.length < 65; push /= 2) {
    points = points.flatMap((p, i) => {
      const next = points[i + 1];
      if (!next) return [p];
      const long = Math.hypot(next.x - p.x, next.y - p.y) || 1, off = random(-push, push);
      return [p, { x: (p.x + next.x) / 2 - ((next.y - p.y) / long) * off, y: (p.y + next.y) / 2 + ((next.x - p.x) / long) * off }];
    });
  }
  return points;
}

/** Far apart: lightning between the lowest and the highest card. Two strikes, no flash of the page (WCAG 2.3.1). */
export function strike(low: Element, high: Element) {
  let ways: Point[][] = [], drawnAt = -1000;
  for (const seat of [low, high]) wobble(seat, 3, 900);
  play((g, ms) => {
    const a = cardOf(low), b = cardOf(high);
    if (!a || !b || ms > 1500) return false;
    if (ms - drawnAt > 110) {
      drawnAt = ms;
      const main = jagged(a, b);
      // Two small branches that end in the air.
      const branch = (at: number) => {
        const p = main[Math.floor(main.length * at)], reach = Math.min(70, Math.hypot(b.x - a.x, b.y - a.y) * 0.3);
        return jagged(p, { x: p.x + random(-reach, reach), y: p.y + random(-reach, reach) });
      };
      ways = [main, branch(0.35), branch(0.65)];
    }
    // It strikes, fades, and strikes once more for longer.
    g.globalAlpha = ms < 500 ? clamp(1.2 - ms / 460) : clamp((1500 - ms) / 520);
    g.lineCap = g.lineJoin = 'round';
    for (const [width, colour] of [[20, 'rgba(110, 100, 255, 0.2)'], [9, 'rgba(74, 62, 214, 0.85)'], [4, '#FFD633'], [1.4, '#FFFBE0']] as const) {
      ways.forEach((points, i) => {
        g.beginPath();
        points.forEach((p, n) => (n ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
        g.lineWidth = i ? width * 0.55 : width;
        g.strokeStyle = colour;
        g.stroke();
      });
    }
    return true;
  }, true);
}

/** Nobody knows: question marks drift up from the cards. */
export function puzzle(seats: Element[]) {
  const some = seats.slice(0, 12);
  const marks = some.flatMap(seat => Array.from({ length: 3 }, (_, i) => ({ seat, wait: i * 260 + random(0, 200), x: (i - 1) * 34 + random(-6, 6), size: random(26, 46), sway: random(0, 7), colour: COLOURS[Math.floor(random(0, COLOURS.length))] })));
  for (const seat of some) wobble(seat, 2.5, 700);
  play((g, ms) => {
    if (ms > 2600) return false;
    g.textAlign = 'center';
    g.lineJoin = 'round';
    for (const m of marks) {
      const t = (ms - m.wait) / 1700;
      const p = t > 0 && t < 1 ? cardOf(m.seat) : null;
      if (!p) continue;
      g.save();
      g.globalAlpha = Math.min(1, t * 6, (1 - t) * 2.5);
      g.translate(p.x + m.x + Math.sin(t * 6 + m.sway) * 12, p.y - 8 - t * 95);
      g.rotate(Math.sin(t * 7 + m.sway) * 0.4);
      g.font = `800 ${m.size}px system-ui, sans-serif`;
      g.lineWidth = 4;
      g.strokeStyle = '#FFFFFF';
      g.strokeText('?', 0, 0);
      g.fillStyle = m.colour;
      g.fillText('?', 0, 0);
      g.restore();
    }
    return true;
  }, true);
}
