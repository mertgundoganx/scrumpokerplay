import { Layer } from './Layer';
import './scenes.css';

// The stars that twinkle: x and y in percent, size, group.
const TWINKLING = [[4, 34, 4, 0], [9, 14, 3, 1], [14, 44, 5, 2], [17, 8, 4, 1], [31, 9, 4, 0], [47, 7, 3, 2], [66, 10, 4, 1], [81, 38, 3, 0], [84, 10, 5, 2], [87, 52, 4, 1], [93, 44, 3, 0], [97, 12, 4, 2], [2, 78, 4, 1], [98, 74, 4, 0]] as const;

/** Behind the table: deep space, seen from a moon. A ringed planet, an astronaut on a line, a rocket. */
export function Space() {
  return (
    <div aria-hidden="true" className="scene scene-space">
      <i className="scene-stars" /><i className="scene-stars scene-stars-2" /><i className="scene-stars scene-stars-3" />
      {TWINKLING.map(([x, y, size, g]) => <i key={x} className={`scene-twinkle scene-twinkle-${g}`} style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }} />)}
      <i className="scene-comet" />
      <Layer>
        <defs>
          <radialGradient id="sp-planet" cx=".35" cy=".3" r=".85"><stop offset="0" stopColor="#FFD9A0" /><stop offset=".5" stopColor="#F08A5D" /><stop offset="1" stopColor="#7A2A52" /></radialGradient>
          <radialGradient id="sp-blue" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#9BE7F5" /><stop offset=".6" stopColor="#3A7BD0" /><stop offset="1" stopColor="#1B2C6B" /></radialGradient>
          <linearGradient id="sp-moon" x2="0" y2="1"><stop offset="0" stopColor="#B9BED8" /><stop offset="1" stopColor="#585E86" /></linearGradient>
          <linearGradient id="sp-ring"><stop offset="0" stopColor="#FFE3B3" stopOpacity=".2" /><stop offset=".5" stopColor="#FFE3B3" /><stop offset="1" stopColor="#D98CC0" stopOpacity=".3" /></linearGradient>
          <clipPath id="sp-globe"><circle cx="1318" cy="250" r="84" /></clipPath>
        </defs>
        {/* The ringed planet: the far half of the ring, the globe, the near half */}
        <g transform="rotate(-18 1318 250)">
          <path d="M1168 250a150 38 0 0 1 300 0" fill="none" stroke="url(#sp-ring)" strokeWidth="15" />
          <circle cx="1318" cy="250" r="84" fill="url(#sp-planet)" />
          <g clipPath="url(#sp-globe)" fill="none" stroke="#FFF" strokeOpacity=".2"><path d="M1230 215q90 26 180 0" strokeWidth="13" /><path d="M1230 262q90 28 180 0" strokeWidth="8" /><path d="M1230 296q90 24 180 0" strokeWidth="16" stroke="#7A2A52" strokeOpacity=".35" /></g>
          <path d="M1168 250a150 38 0 0 0 300 0" fill="none" stroke="url(#sp-ring)" strokeWidth="15" />
        </g>
        <g><circle cx="108" cy="196" r="46" fill="url(#sp-blue)" /><path d="M72 178q22-20 40-8t34-6q8 14 6 26-22 14-38 2t-42 6q-3-12 0-20zM92 226q20-10 40 2-16 14-32 11z" fill="#8FE3B0" opacity=".75" /></g>
        {/* The moon we stand on */}
        <path d="M0 806Q360 744 760 772T1440 750V901H0Z" fill="url(#sp-moon)" />
        <g fill="#6A7099"><ellipse cx="180" cy="838" rx="64" ry="15" /><ellipse cx="420" cy="804" rx="34" ry="8" /><ellipse cx="700" cy="850" rx="82" ry="17" /><ellipse cx="1010" cy="806" rx="40" ry="9" /><ellipse cx="1240" cy="852" rx="76" ry="17" /></g>
        <g fill="none" stroke="#DDE1F2" strokeWidth="3" strokeOpacity=".6"><path d="M118 843q62 18 124 0M622 855q78 20 156 0M1168 857q72 20 144 0M388 807q32 9 64 0M972 809q38 10 76 0" /></g>
      </Layer>
      <Layer side className="scene-bob">
          <g transform="translate(1330 640) rotate(14)">
            <path d="M-15 80Q-20 118 0 150 20 118 15 80z" fill="#FFB13B" /><path d="M-8 80Q-10 104 0 124 10 104 8 80z" fill="#FFF0B0" />
            <path d="M-30 40Q-56 58-54 92L-26 74zM30 40Q56 58 54 92L26 74z" fill="#D6453D" />
            <path d="M0-92Q40-46 32 34L22 80H-22L-32 34Q-40-46 0-92Z" fill="#F2F4FB" /><path d="M0-92Q40-46 32 34L22 80H6Q24-20 0-92Z" fill="#C6CBE2" />
            <path d="M0-92Q18-72 25-46H-25Q-18-72 0-92Z" fill="#D6453D" /><path d="M-29 50H29L22 80H-22Z" fill="#D6453D" />
            <circle cy="-8" r="17" fill="#D6453D" /><circle cy="-8" r="12" fill="#7FD6F2" /><path d="M-8-13q6-8 14-4" stroke="#FFF" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
      </Layer>
      <Layer side className="scene-drift">
          <path d="M150 560C210 640 40 690 96 790" fill="none" stroke="#E4E7F5" strokeWidth="3" strokeOpacity=".7" />
          <g transform="translate(122 500) rotate(-12)">
            <rect x="-40" y="-12" width="80" height="74" rx="14" fill="#9AA1C2" />
            <path d="M-30 40q-34 4-46 34M30 40q30-14 40-46" fill="none" stroke="#E9ECF8" strokeWidth="23" strokeLinecap="round" /><circle cx="-76" cy="76" r="12" fill="#D6453D" /><circle cx="71" cy="-8" r="12" fill="#D6453D" />
            <path d="M-16 88q-4 26-20 44M16 88q8 24 4 48" fill="none" stroke="#E9ECF8" strokeWidth="26" strokeLinecap="round" /><path d="M-52 134h26v14h-32zM8 138h26v14H4z" fill="#9AA1C2" />
            <rect x="-34" y="14" width="68" height="82" rx="24" fill="#FFF" /><rect x="-17" y="46" width="34" height="22" rx="5" fill="#C6CBE2" /><circle cx="-8" cy="57" r="4" fill="#D6453D" /><circle cx="4" cy="57" r="4" fill="#F5C24B" />
            <circle cy="-18" r="44" fill="#FFF" /><rect x="-32" y="-42" width="64" height="46" rx="22" fill="#1B2452" /><path d="M-22-30q14-12 32-6" stroke="#8FD8F2" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="17" cy="-12" r="4" fill="#F5C24B" opacity=".8" />
          </g>
      </Layer>
    </div>
  );
}
