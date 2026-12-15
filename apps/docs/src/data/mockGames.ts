export interface MockGame {
  id: string;
  title: string;
  device: 'BDM' | 'ETH' | 'HDD' | 'APPS';
  cover: string;
  bg: string;
  disc: string;
  logo?: string;
  scr?: string;
  scr2?: string;
  attrs: Record<string, string>;
}

export interface MockDevice {
  id: 'BDM' | 'ETH' | 'HDD' | 'APPS';
  name: string;
  icon: string;
  enabled: boolean;
  recognized: boolean;
}

function makeCoverSvg(title: string, code: string, c1: string, c2: string): string {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="200" viewBox="0 0 140 200">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
    <rect width="140" height="200" fill="url(#g)"/>
    <rect width="140" height="24" fill="#0b1020" opacity="0.88"/>
    <text x="10" y="16" fill="#38d6ff" font-family="sans-serif" font-size="10" font-weight="700">PS2 · OPL-UI</text>
    <circle cx="70" cy="96" r="42" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
    <text x="70" y="102" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="13" font-weight="700">${safeTitle.slice(0, 15)}</text>
    <rect y="166" width="140" height="34" fill="rgba(0,0,0,0.55)"/>
    <text x="70" y="187" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="10">${code}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeBgSvg(c1: string, c2: string, label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
    <defs><radialGradient id="rg" cx="72%" cy="35%" r="75%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></radialGradient></defs>
    <rect width="640" height="480" fill="url(#rg)"/>
    <circle cx="480" cy="180" r="170" fill="rgba(255,255,255,0.06)"/>
    <circle cx="140" cy="360" r="140" fill="rgba(56,214,255,0.05)"/>
    <text x="615" y="460" text-anchor="end" fill="rgba(255,255,255,0.18)" font-family="sans-serif" font-size="22" font-weight="700">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeDiscSvg(c1: string, c2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
    <defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
    <circle cx="64" cy="64" r="60" fill="url(#dg)" stroke="#ffffff" stroke-opacity="0.35" stroke-width="3"/>
    <circle cx="64" cy="64" r="18" fill="#0d1117" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Sample games used across all interactive documentation demos.
 * To use your own modded game covers / AI art, place PNGs in `public/sample-games/`
 * and set `cover: './sample-games/my_cover.png'`, `bg: './sample-games/my_bg.png'`, etc.
 */
export const MOCK_GAMES: MockGame[] = [
  {
    id: 'SCUS_974.81',
    title: 'God of War II',
    device: 'BDM',
    cover: makeCoverSvg('God of War II', 'SCUS_974.81', '#b91c1c', '#1c1917'),
    bg: makeBgSvg('#991b1b', '#0d090a', 'GOD OF WAR II'),
    disc: makeDiscSvg('#ef4444', '#450a0a'),
    scr: makeBgSvg('#7f1d1d', '#111827', 'GAMEPLAY 1'),
    scr2: makeBgSvg('#b45309', '#090d1a', 'GAMEPLAY 2'),
    attrs: {
      Genre: 'Action / Adventure',
      Developer: 'Santa Monica Studio',
      Release: '2007',
      Size: '7.94 GB',
      Rating: '5',
      Vmode: 'NTSC',
      Aspect: '16:9',
      Scan: '480p',
    },
  },
  {
    id: 'SCUS_974.72',
    title: 'Shadow of the Colossus',
    device: 'BDM',
    cover: makeCoverSvg('Shadow Colossus', 'SCUS_974.72', '#0f766e', '#0f172a'),
    bg: makeBgSvg('#115e59', '#090d16', 'SHADOW OF THE COLOSSUS'),
    disc: makeDiscSvg('#2dd4bf', '#134e4a'),
    scr: makeBgSvg('#0f766e', '#0f172a', 'GAMEPLAY 1'),
    scr2: makeBgSvg('#1e3a8a', '#090d1a', 'GAMEPLAY 2'),
    attrs: {
      Genre: 'Action / Adventure',
      Developer: 'Team Ico',
      Release: '2005',
      Size: '2.56 GB',
      Rating: '5',
      Vmode: 'NTSC',
      Aspect: '16:9',
      Scan: '480p',
    },
  },
  {
    id: 'SLUS_209.46',
    title: 'GTA: San Andreas',
    device: 'BDM',
    cover: makeCoverSvg('GTA San Andreas', 'SLUS_209.46', '#d97706', '#18181b'),
    bg: makeBgSvg('#b45309', '#120f0b', 'GTA: SAN ANDREAS'),
    disc: makeDiscSvg('#fbbf24', '#78350f'),
    scr: makeBgSvg('#ca8a04', '#1c1917', 'GAMEPLAY 1'),
    scr2: makeBgSvg('#ea580c', '#18181b', 'GAMEPLAY 2'),
    attrs: {
      Genre: 'Open World',
      Developer: 'Rockstar North',
      Release: '2004',
      Size: '4.19 GB',
      Rating: '5',
      Vmode: 'NTSC',
      Aspect: '16:9',
      Scan: '480i',
    },
  },
  {
    id: 'SCUS_973.28',
    title: 'Gran Turismo 4',
    device: 'ETH',
    cover: makeCoverSvg('Gran Turismo 4', 'SCUS_973.28', '#0284c7', '#0c1938'),
    bg: makeBgSvg('#0369a1', '#070f24', 'GRAN TURISMO 4'),
    disc: makeDiscSvg('#38bdf8', '#1e3a8a'),
    scr: makeBgSvg('#0284c7', '#0f172a', 'GAMEPLAY 1'),
    scr2: makeBgSvg('#2563eb', '#090d1a', 'GAMEPLAY 2'),
    attrs: {
      Genre: 'Racing Simulation',
      Developer: 'Polyphony Digital',
      Release: '2004',
      Size: '5.35 GB',
      Rating: '5',
      Vmode: 'NTSC',
      Aspect: '16:9',
      Scan: '1080i',
    },
  },
  {
    id: 'SLUS_209.15',
    title: 'Metal Gear Solid 3',
    device: 'ETH',
    cover: makeCoverSvg('MGS 3: Snake', 'SLUS_209.15', '#15803d', '#052e16'),
    bg: makeBgSvg('#166534', '#06150b', 'METAL GEAR SOLID 3'),
    disc: makeDiscSvg('#4ade80', '#14532d'),
    scr: makeBgSvg('#15803d', '#090d1a', 'GAMEPLAY 1'),
    scr2: makeBgSvg('#3f6212', '#09090b', 'GAMEPLAY 2'),
    attrs: {
      Genre: 'Stealth Action',
      Developer: 'Konami',
      Release: '2004',
      Size: '4.31 GB',
      Rating: '5',
      Vmode: 'NTSC',
      Aspect: '4:3',
      Scan: '480i',
    },
  },
  {
    id: 'APP_WLE',
    title: 'wLaunchELF 4.43x',
    device: 'APPS',
    cover: makeCoverSvg('wLaunchELF', 'ELF APP', '#3b82f6', '#172554'),
    bg: makeBgSvg('#1d4ed8', '#0a1128', 'WLAUNCHELF'),
    disc: makeDiscSvg('#60a5fa', '#1e3a8a'),
    attrs: {
      Genre: 'Homebrew Utility',
      Developer: 'PS2 Scene',
      Release: '2024',
      Size: '1.2 MB',
      Rating: '5',
    },
  },
  {
    id: 'APP_SMS',
    title: 'SMS Media Player',
    device: 'APPS',
    cover: makeCoverSvg('SMS Player', 'ELF APP', '#06b6d4', '#164e63'),
    bg: makeBgSvg('#0e7490', '#082f49', 'SMS MEDIA PLAYER'),
    disc: makeDiscSvg('#22d3ee', '#155e75'),
    attrs: {
      Genre: 'Media Player',
      Developer: 'PS2 Scene',
      Release: '2023',
      Size: '0.9 MB',
      Rating: '4',
    },
  },
];

export const MOCK_DEVICES: MockDevice[] = [
  { id: 'BDM', name: 'USB Games', icon: 'usb', enabled: true, recognized: true },
  { id: 'ETH', name: 'ETH Games', icon: 'eth', enabled: true, recognized: true },
  { id: 'HDD', name: 'HDD Games', icon: 'hdd', enabled: true, recognized: false },
  { id: 'APPS', name: 'Apps', icon: 'app', enabled: true, recognized: true },
];
