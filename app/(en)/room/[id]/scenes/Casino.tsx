import { Layer } from './Layer';
import './scenes.css';

/** A stack of chips: x, the foot's y, how many, and the colour. */
function Stack({ x, y, n, colour }: { x: number; y: number; n: number; colour: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${(i * 7) % 5 - 2} ${-i * 13})`}>
          <path d="M-42-6v12a42 15 0 0 0 84 0V-6z" fill={colour} /><path d="M-42-6v12a42 15 0 0 0 84 0V-6z" fill="#000" opacity=".22" />
          <path d="M-24 6v12M0 10v11M24 6v12" stroke="#FFF" strokeWidth="9" /><ellipse cy="-6" rx="42" ry="15" fill={colour} />
        </g>
      ))}
      <g transform={`translate(${((n - 1) * 7) % 5 - 2} ${-(n - 1) * 13 - 6})`}><ellipse rx="33" ry="11" fill="none" stroke="#FFF" strokeWidth="5" strokeDasharray="13 12" /><ellipse rx="20" ry="6.5" fill="#FFF" opacity=".9" /></g>
    </g>
  );
}

function Card({ turn, suit, value, red = false }: { turn: number; suit: string; value: string; red?: boolean }) {
  return (
    <g transform={`rotate(${turn} 0 90)`}>
      <rect x="-42" y="-60" width="84" height="120" rx="9" fill="#FFF" stroke="#CFC7B4" strokeWidth="1.5" />
      <g fill={red ? '#C22F28' : '#23262D'} fontFamily="Georgia, serif" fontWeight="700" textAnchor="middle"><text x="-28" y="-34" fontSize="24">{value}</text><text y="22" fontSize="60">{suit}</text></g>
    </g>
  );
}

const LAMP = 'M-86 0Q-80-58 0-66 80-58 86 0Z';

/** Behind the table: a casino at night. Red velvet, brass lamps, and the big table with its chips, cards and dice. */
export function Casino() {
  return (
    <div aria-hidden="true" className="scene scene-casino">
      <Layer>
        <defs>
          <linearGradient id="ca-fold"><stop offset="0" stopColor="#4E0B14" /><stop offset=".35" stopColor="#A81E2B" /><stop offset=".6" stopColor="#7C131F" /><stop offset="1" stopColor="#3E0810" /></linearGradient>
          <pattern id="ca-velvet" width="58" height="900" patternUnits="userSpaceOnUse"><rect width="58" height="900" fill="url(#ca-fold)" /></pattern>
          <radialGradient id="ca-felt" cx=".5" cy=".1" r=".9"><stop offset="0" stopColor="#25A067" /><stop offset="1" stopColor="#0A4A2D" /></radialGradient>
          <linearGradient id="ca-gold" x2="0" y2="1"><stop offset="0" stopColor="#FFE9AE" /><stop offset=".5" stopColor="#D9A441" /><stop offset="1" stopColor="#8A5E1C" /></linearGradient>
        </defs>
        {/* The wall's gold fans */}
        <g fill="none" stroke="#E3B65C" strokeWidth="2" opacity=".28">
          {[360, 540, 720, 900, 1080].flatMap(x => [150, 330, 510].map(y => <path key={`${x}:${y}`} d={`M${x - 90} ${y}a90 90 0 0 1 180 0M${x - 62} ${y}a62 62 0 0 1 124 0M${x - 34} ${y}a34 34 0 0 1 68 0M${x} ${y}v-90M${x} ${y}l-64-64M${x} ${y}l64-64`} />))}
        </g>
        {/* Curtains, held back by a gold cord */}
        <path d="M0 0H330Q300 330 150 500 214 640 196 900H0Z" fill="url(#ca-velvet)" /><path d="M1440 0H1110Q1140 330 1290 500 1226 640 1244 900H1440Z" fill="url(#ca-velvet)" />
        <path d="M0 520Q90 540 158 492M1440 520Q1350 540 1282 492" fill="none" stroke="url(#ca-gold)" strokeWidth="16" strokeLinecap="round" />
        <g fill="url(#ca-gold)"><path d="M150 500l-16 74h40zM1290 500l16 74h-40z" /><circle cx="154" cy="498" r="15" /><circle cx="1286" cy="498" r="15" /></g>
        <path d="M0 0H1440V44Q1380 96 1320 44 1260 96 1200 44 1140 96 1080 44 1020 96 960 44 900 96 840 44 780 96 720 44 660 96 600 44 540 96 480 44 420 96 360 44 300 96 240 44 180 96 120 44 60 96 0 44Z" fill="url(#ca-velvet)" /><path d="M0 44Q60 96 120 44 180 96 240 44 300 96 360 44 420 96 480 44 540 96 600 44 660 96 720 44 780 96 840 44 900 96 960 44 1020 96 1080 44 1140 96 1200 44 1260 96 1320 44 1380 96 1440 44" fill="none" stroke="url(#ca-gold)" strokeWidth="7" />
        {[250, 1190].map(x => (
          <g key={x} transform={`translate(${x} 250)`}>
            <path d="M0-250V-64" stroke="#C08F3A" strokeWidth="5" />
            <path d={LAMP} fill="#0F6B41" /><path d={LAMP} fill="none" stroke="url(#ca-gold)" strokeWidth="6" /><ellipse rx="86" ry="11" fill="#FFF1C4" /><path d="M-12-66h24v-12h-24z" fill="url(#ca-gold)" />
          </g>
        ))}
        {/* The big table */}
        <ellipse cx="720" cy="1010" rx="1010" ry="300" fill="#2E1509" /><ellipse cx="720" cy="1006" rx="990" ry="286" fill="#6B3618" /><ellipse cx="720" cy="1012" rx="952" ry="264" fill="url(#ca-gold)" /><ellipse cx="720" cy="1016" rx="944" ry="260" fill="url(#ca-felt)" />
        <ellipse cx="720" cy="1040" rx="840" ry="226" fill="none" stroke="#F4DC9A" strokeWidth="3" opacity=".6" />
        <Stack x={92} y={846} n={9} colour="#C22F28" /><Stack x={186} y={868} n={5} colour="#23262D" /><Stack x={36} y={880} n={4} colour="#2B4590" />
        <g transform="translate(1262 806) scale(.98)"><Card turn={-22} suit="♠" value="A" /><Card turn={-2} suit="♥" value="K" red /><Card turn={18} suit="♣" value="Q" /></g>
        <Stack x={1384} y={872} n={6} colour="#D9A441" />
        {/* Two dice */}
        <g transform="translate(300 846) rotate(-12)"><rect x="-27" y="-27" width="54" height="54" rx="10" fill="#FFF" stroke="#D5CDBB" strokeWidth="2" /><g fill="#C22F28"><circle cx="-13" cy="-13" r="5" /><circle cx="13" cy="-13" r="5" /><circle r="5" /><circle cx="-13" cy="13" r="5" /><circle cx="13" cy="13" r="5" /></g></g>
        <g transform="translate(366 866) rotate(20)"><rect x="-25" y="-25" width="50" height="50" rx="9" fill="#FFF" stroke="#D5CDBB" strokeWidth="2" /><g fill="#C22F28"><circle cx="-11" cy="-11" r="5" /><circle r="5" /><circle cx="11" cy="11" r="5" /></g></g>
      </Layer>
      <Layer side className="scene-glow">
        <defs><linearGradient id="ca-light" x2="0" y2="1"><stop offset="0" stopColor="#FFE6A6" stopOpacity=".55" /><stop offset="1" stopColor="#FFE6A6" stopOpacity="0" /></linearGradient></defs>
        <path d="M166 254 20 770H480L334 254zM1106 254 960 770h460L1274 254z" fill="url(#ca-light)" />
      </Layer>
    </div>
  );
}
