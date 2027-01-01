import { Layer } from './Layer';
import './scenes.css';

const LEAVES = 'M0 0Q-40-46-104-26-52-20-8 4zM0 0Q-58-14-98 34-46 10-4 8zM0 0Q-16-62-66-84-36-40-6 2zM0 0Q40-46 104-26 52-20 8 4zM0 0Q58-14 98 34 46 10 4 8zM0 0Q16-62 66-84 36-40 6 2zM0 0Q-34 14-46 74-14 40 2 6zM0 0Q34 14 46 74 14 40-2 6z';
const SPACE_INVADER = ['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'];

/** The invader's pixels as one path, `s` px each. */
function pixels(s: number) {
  return SPACE_INVADER.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? `M${x * s} ${y * s}h${s}v${s}h-${s}z` : ''))).join('');
}

/** Behind the table: the eighties as they never were. A striped sun, neon mountains, a grid that rolls on, an arcade cabinet. */
export function Retro() {
  return (
    <div aria-hidden="true" className="scene scene-retro">
      <i className="scene-stars" />
      <Layer>
        <defs>
          <linearGradient id="re-sun" x2="0" y2="1"><stop offset="0" stopColor="#FFE45C" /><stop offset=".55" stopColor="#FF7A59" /><stop offset="1" stopColor="#FF2E93" /></linearGradient>
          <radialGradient id="re-halo"><stop offset=".5" stopColor="#FF4FA0" stopOpacity=".5" /><stop offset="1" stopColor="#FF4FA0" stopOpacity="0" /></radialGradient>
          <mask id="re-bands"><path d="M900 200h520v500H900z" fill="#FFF" /><path d="M900 420h520v7H900zM900 446h520v11H900zM900 476h520v15H900zM900 510h520v19H900zM900 548h520v23H900z" fill="#000" /></mask>
        </defs>
        <circle cx="1270" cy="430" r="270" fill="url(#re-halo)" />
        <circle cx="1270" cy="430" r="160" fill="url(#re-sun)" mask="url(#re-bands)" />
        {/* Mountains drawn in light */}
        <path d="M0 640 90 520l70 60 100-150 110 140 80-70 120 140zM860 640l110-120 70 60 90-90 100 110 90-80 120 120z" fill="#1A0B3D" />
        <g fill="none" stroke="#36E6F0" strokeWidth="2.5" strokeLinejoin="round"><path d="M0 640 90 520l70 60 100-150 110 140 80-70 120 140M860 640l110-120 70 60 90-90 100 110 90-80 120 120" /><path d="M90 520 70 640M90 520l40 120M160 580l30 60M260 430l-50 210M260 430l40 210M260 430l110 210M370 570l-20 70M450 500l-40 140M450 500l50 140M970 520l-30 120M970 520l50 120M1040 580l40 60M1130 490l-30 150M1130 490l60 150M1230 600l10 40M1320 520l-30 120M1320 520l50 120" strokeWidth="1" opacity=".55" /></g>
        <path d="M0 640H1440" stroke="#FF4FA0" strokeWidth="4" />
      </Layer>
      <div className="scene-grid"><i /></div>
      <Layer side>
        <g fill="#12062E" stroke="#FF4FA0" strokeWidth="1.5"><path d="M1352 850q22-220-26-400h14q56 190 40 400z" /><path d={LEAVES} transform="translate(1332 446) scale(1.35)" /><path d="M1424 860q0-140-30-250h11q40 130 40 250z" /><path d={LEAVES} transform="translate(1398 606) scale(.9)" /></g>
        {/* The arcade cabinet */}
        <g transform="translate(44 470)">
          <path d="M8 0h172l14 74-22 26v96l26 40v174H-10V236l26-40V100L-6 74z" fill="#2A1168" /><path d="M8 0h172l14 74-22 26v96l26 40v174H-10V236l26-40V100L-6 74z" fill="none" stroke="#36E6F0" strokeWidth="3" />
          <path d="M12 8h164l10 58H2z" fill="#FF4FA0" /><text x="94" y="50" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontWeight="800" fontSize="34" letterSpacing="2" fill="#FFF7D6">POKER</text>
          <rect x="24" y="98" width="140" height="104" rx="8" fill="#050316" stroke="#7A5CE0" strokeWidth="3" /><path d={pixels(5)} fill="#6BFF8E" transform="translate(66 118)" className="scene-step" /><path d="M86 188h16M94 180v8" stroke="#FFE45C" strokeWidth="5" /><path d="M94 172v-8" stroke="#FF4FA0" strokeWidth="3" />
          <path d="M14 206h160l20 32H-6z" fill="#3E1C8E" /><path d="M42 226v-22" stroke="#C9BFF0" strokeWidth="5" /><circle cx="42" cy="202" r="9" fill="#FF3B5C" /><circle cx="106" cy="222" r="7" fill="#FFE45C" /><circle cx="128" cy="222" r="7" fill="#36E6F0" /><circle cx="150" cy="222" r="7" fill="#6BFF8E" />
          <rect x="60" y="280" width="68" height="78" rx="5" fill="#1A0B3D" stroke="#7A5CE0" strokeWidth="2" /><path d="M80 300v20M108 300v20" stroke="#FFE45C" strokeWidth="5" strokeLinecap="round" />
        </g>
      </Layer>
    </div>
  );
}
