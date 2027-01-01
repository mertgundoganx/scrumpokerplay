import { Layer } from './Layer';
import './scenes.css';

/** A pine: x, its foot's y, its height. */
function pine([x, y, h]: readonly [number, number, number]) {
  const w = h * 0.27;
  return `M${x - h * 0.03} ${y}v-${h * 0.12}H${x - w}l${w * 0.6}-${h * 0.26}h-${w * 0.28}l${w * 0.5}-${h * 0.26}h-${w * 0.22}L${x} ${y - h}l${w * 0.4} ${h * 0.36}h-${w * 0.22}l${w * 0.5} ${h * 0.26}h-${w * 0.28}l${w * 0.6} ${h * 0.26}H${x + h * 0.03}V${y}z`;
}
const FAR = [[30, 600, 220], [110, 590, 270], [190, 600, 200], [270, 590, 250], [360, 580, 210], [450, 590, 260], [560, 580, 200], [660, 590, 250], [760, 585, 210], [860, 590, 260], [960, 580, 210], [1060, 590, 250], [1150, 585, 220], [1240, 595, 280], [1330, 590, 220], [1410, 600, 260]] as const;
const MID = [[10, 730, 360], [150, 720, 300], [255, 735, 340], [400, 725, 270], [540, 735, 300], [700, 728, 260], [850, 735, 310], [1010, 728, 280], [1160, 735, 350], [1290, 722, 310], [1425, 735, 380]] as const;
const FLIES = [[6, 62, 0], [13, 48, 1], [18, 70, 2], [27, 82, 0], [38, 88, 1], [55, 84, 2], [68, 90, 0], [78, 80, 1], [84, 58, 2], [90, 72, 0], [95, 50, 1], [3, 80, 2]] as const;

/** Behind the table: a clearing. Morning mist and sunbeams, or with the dark theme a moonlit night with fireflies. */
export function Forest() {
  return (
    <div aria-hidden="true" className="scene scene-forest">
      <Layer>
        <defs>
          <radialGradient id="fo-sun"><stop offset="0" stopColor="#FFF9DC" /><stop offset=".3" stopColor="#FFF3BE" stopOpacity=".75" /><stop offset="1" stopColor="#FFF3BE" stopOpacity="0" /></radialGradient>
          <linearGradient id="fo-mist" x2="0" y2="1"><stop offset="0" stopColor="#FFF" stopOpacity="0" /><stop offset="1" stopColor="#FFF" stopOpacity=".55" /></linearGradient>
        </defs>
        <circle cx="1210" cy="150" r="260" fill="url(#fo-sun)" className="fo-day" />
        <g className="fo-night"><circle cx="1240" cy="170" r="150" fill="#DCE8FF" opacity=".1" /><circle cx="1240" cy="170" r="52" fill="#F3F5E4" /><circle cx="1222" cy="156" r="10" fill="#D5DAC6" /><circle cx="1256" cy="186" r="14" fill="#D5DAC6" /></g>
        <path d="M0 470Q200 400 420 450T860 430T1240 420T1440 450V900H0Z" className="fo-hill" />
        <path d={FAR.map(pine).join('')} className="fo-far" />
        <path d="M0 590H1440V700H0z" fill="url(#fo-mist)" className="fo-mist" />
        <path d={MID.map(pine).join('')} className="fo-mid" />
        <path d="M0 720Q300 680 700 716T1440 700V901H0Z" className="fo-moss" />
      </Layer>
      <Layer className="fo-day scene-beams">
        <defs><linearGradient id="fo-beam" x2="0" y2="1"><stop offset="0" stopColor="#FFF6C8" stopOpacity=".65" /><stop offset="1" stopColor="#FFF6C8" stopOpacity="0" /></linearGradient></defs>
        <path d="M1190 100 640 760h180zM1210 100 900 800h180zM1230 100l-60 700h150z" fill="url(#fo-beam)" />
      </Layer>
      <Layer side>
        {/* A birch, with an owl on its branch */}
        <g>
          <path d="M1338 760q10-300-8-770h62q-14 380 8 770z" fill="#EFEBDD" /><path d="M1376-10h16q-14 380 8 770h-20q-12-380-4-770z" fill="#C9C2AE" />
          <g fill="#4A4438"><path d="M1334 90q22-6 36 4l-36 5zM1396 190q-24-4-34 6l33 3zM1337 300q20-8 34 2l-33 8zM1392 420q-20-6-30 5l31 4zM1340 520q18-6 30 3l-30 7zM1396 620q-26-6-36 5l37 5zM1338 690q18-6 26 2l-26 6z" /></g>
          <path d="M1346 372Q1260 352 1200 372" fill="none" stroke="#B4AB94" strokeWidth="13" strokeLinecap="round" />
          <g transform="translate(1250 318)">
            <path d="M-30 12q0-52 30-52t30 52q0 38-30 38t-30-38z" fill="#7A5232" /><path d="M-18 18q0-26 18-26t18 26q0 28-18 28t-18-28z" fill="#D9B98A" /><path d="M-28-24q-4-18-2-24 12 4 18 12h24q6-8 18-12 2 6-2 24z" fill="#7A5232" />
            <circle cx="-12" cy="-14" r="13" fill="#FFF3D6" /><circle cx="12" cy="-14" r="13" fill="#FFF3D6" /><g className="scene-wink"><circle cx="-12" cy="-14" r="7" fill="#2A1D12" /><circle cx="12" cy="-14" r="7" fill="#2A1D12" /></g><path d="m-5-4 5 10 5-10z" fill="#F0A030" />
            <path d="M-10 16h6M4 16h6M-3 26h6M-12 34h6M6 34h6" stroke="#7A5232" strokeWidth="3" strokeLinecap="round" /><path d="M-12 50v7M-6 50v7M6 50v7M12 50v7" stroke="#F0A030" strokeWidth="4" strokeLinecap="round" />
          </g>
        </g>
        {/* A fox, sitting */}
        <g transform="translate(150 742)">
          <path d="M44 22Q104 26 106-24 92-14 74-12 50-8 40 8z" fill="#E0702B" /><path d="M106-24q-12 8-24 11 2 14 12 19 12-12 12-30z" fill="#FFF6E8" />
          <path d="M-22 30Q-30-40 2-62 40-50 48 30Z" fill="#E0702B" /><path d="M-12 30q-6-50 8-70 16 26 12 70z" fill="#FFF6E8" />
          <path d="M-38-112-30-76-4-88zM38-112 30-76 4-88z" fill="#C2581C" /><path d="M-32-100-26-80-14-86zM32-100 26-80 14-86z" fill="#4A2A18" />
          <path d="M-38-78Q-30-98 0-98T38-78Q30-50 0-36-30-50-38-78Z" fill="#E0702B" /><path d="M-38-78Q-22-76-10-60L0-36Q-30-50-38-78ZM38-78Q22-76 10-60L0-36Q30-50 38-78Z" fill="#FFF6E8" />
          <g className="scene-wink"><circle cx="-14" cy="-72" r="4.5" fill="#2A1D12" /><circle cx="14" cy="-72" r="4.5" fill="#2A1D12" /></g><circle cy="-38" r="5.5" fill="#2A1D12" /><path d="M-20 30h14M2 30h14" stroke="#4A2A18" strokeWidth="9" strokeLinecap="round" />
        </g>
      </Layer>
      <Layer>
        {/* Mushrooms and ferns in front */}
        <g transform="translate(300 838)"><path d="M-9 0q3-26 0-40h18q-3 14 0 40z" fill="#F4EAD4" /><path d="M-36-36Q-30-76 0-76T36-36Q0-24-36-36Z" fill="#CF3A2F" /><g fill="#FFF"><circle cx="-16" cy="-50" r="6" /><circle cx="6" cy="-62" r="7" /><circle cx="22" cy="-46" r="5" /></g><path d="M46 6q2-16 0-24h12q-2 8 0 24z" fill="#F4EAD4" /><path d="M30-14q4-24 22-24t22 24q-22 8-44 0z" fill="#CF3A2F" /><g fill="#FFF"><circle cx="44" cy="-24" r="4" /><circle cx="58" cy="-28" r="4" /></g></g>
        <path d="M0 860Q240 820 520 852T1040 846T1440 838V901H0Z" className="fo-near" />
        <g className="fo-fern" fill="none" strokeLinecap="round" strokeWidth="6"><path d="M60 880Q40 800-20 780M60 880Q64 790 40 740M62 880Q90 800 140 790M64 880Q110 840 170 850M1180 880Q1160 810 1110 800M1182 880Q1180 800 1160 760M1184 880Q1210 800 1260 780M1186 880Q1230 840 1290 850" /></g>
      </Layer>
      <span className="fo-night">{FLIES.map(([x, y, g]) => <i key={x} className={`scene-fly scene-fly-${g}`} style={{ left: `${x}%`, top: `${y}%` }} />)}</span>
    </div>
  );
}
