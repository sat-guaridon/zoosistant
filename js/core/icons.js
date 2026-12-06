const P = {
  home: '<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9.5 21v-6h5v6"/>',
  video: '<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 10.5 21 7v10l-6-3.5"/>',
  chart: '<path d="M4 20V11M10 20V4M16 20v-6M2 20h20"/>',
  wand: '<path d="M4 20 15 9"/><path d="M17 3v4M15 5h4M19 11v3M17.5 12.5h3M6 4v3M4.5 5.5h3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c1.4-4 4.2-6 7.5-6s6.1 2 7.5 6"/>',
  bell: '<path d="M6 9a6 6 0 1 1 12 0c0 4.5 2 5.5 2 5.5H4S6 13.5 6 9"/><path d="M10 19a2 2 0 0 0 4 0"/>',
  paw: '<ellipse cx="12" cy="16" rx="5" ry="4"/><ellipse cx="6" cy="10" rx="2.2" ry="2.8"/><ellipse cx="10" cy="7" rx="2.2" ry="2.8"/><ellipse cx="14" cy="7" rx="2.2" ry="2.8"/><ellipse cx="18" cy="10" rx="2.2" ry="2.8"/>',
  pulse: '<path d="M2 12h4l2-5 4 10 3-7 2 2h5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  treat: '<path d="M7 9a3 3 0 1 1 3-3h4a3 3 0 1 1 3 3 3 3 0 1 1-3 3h-4a3 3 0 1 1-3-3Z"/>',
  cam: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  wifi: '<path d="M2.5 9a15 15 0 0 1 19 0M6 12.5a10 10 0 0 1 12 0M9.5 16a5 5 0 0 1 5 0"/><circle cx="12" cy="19.5" r="1"/>',
  battery: '<rect x="2" y="7" width="17" height="10" rx="3"/><path d="M21 10v4"/><rect x="4.5" y="9.5" width="9" height="5" rx="1.5" fill="currentColor" stroke="none"/>',
  collar: '<circle cx="12" cy="11" r="7"/><path d="M9 18h6l-1 3h-4z"/>',
  dispenser: '<path d="M6 3h12l-1.5 9h-9z"/><path d="M9 12v4a3 3 0 0 0 6 0v-4M8 21h8"/>',
  station: '<rect x="7" y="3" width="10" height="18" rx="5"/><circle cx="12" cy="9" r="2.5"/><path d="M9.5 17h5"/>',
  spark: '<path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z"/><path d="M18 15l.9 2.3 2.3.9-2.3.9L18 21.4l-.9-2.3-2.3-.9 2.3-.9z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  cart: '<path d="M3 4h2l2.5 11h10L20 7H6"/><circle cx="9" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',
  crown: '<path d="M4 18h16M4 18 3 7l5 4 4-6 4 6 5-4-1 11"/>',
  book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4z"/><path d="M20 4h-6v13h6z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v5M8 21h8"/>',
  chat: '<path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  plug: '<path d="M9 3v6M15 3v6M6 9h12v3a6 6 0 0 1-12 0z"/><path d="M12 18v3"/>',
  moon: '<path d="M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9 6.3 6.3M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  volume: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 10l4 4M21 10l-4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
  share: '<path d="M12 3v13M8 7l4-4 4 4"/><path d="M4 14v6h16v-6"/>',
  download: '<path d="M12 3v13M8 12l4 4 4-4M4 20h16"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  warn: '<path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17v.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  drag: '<path d="M8 7h8M8 12h8M8 17h8"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  heart: '<path d="M12 20S3 14 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14 12 20 12 20"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><path d="M14 14h3v3h-3zM19 19h2v2h-2z"/>'
};

export const icon = (name, size = 22, cls = '') =>
  `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.info}</svg>`;

export const CORGI_SVG = `<svg class="corgi" viewBox="0 0 100 100" aria-hidden="true">
<ellipse cx="50" cy="88" rx="24" ry="5" fill="rgba(16,28,38,.08)"/>
<path d="M23 42 14 15l24 15z" fill="#E08A34"/><path d="M77 42 86 15 62 30z" fill="#E08A34"/>
<path d="M26 38 21 24l12 8z" fill="#F7B8C0"/><path d="M74 38 79 24l-12 8z" fill="#F7B8C0"/>
<ellipse cx="50" cy="55" rx="30" ry="27" fill="#F2A94E"/>
<path d="M50 31c11 0 17 10 18 22-3 15-10 22-18 22s-15-7-18-22c1-12 7-22 18-22" fill="#FFF7EE"/>
<ellipse cx="38" cy="52" rx="4.2" ry="4.8" fill="#2B2118"/><ellipse cx="62" cy="52" rx="4.2" ry="4.8" fill="#2B2118"/>
<circle cx="39.4" cy="50.4" r="1.4" fill="#fff"/><circle cx="63.4" cy="50.4" r="1.4" fill="#fff"/>
<ellipse cx="50" cy="65" rx="5" ry="3.6" fill="#2B2118"/>
<path d="M50 68v3M50 71c-3 3-7 2-8-1M50 71c3 3 7 2 8-1" stroke="#2B2118" stroke-width="2" fill="none" stroke-linecap="round"/>
<ellipse cx="27" cy="62" rx="5" ry="3" fill="#F7B8C0" opacity=".5"/><ellipse cx="73" cy="62" rx="5" ry="3" fill="#F7B8C0" opacity=".5"/>
</svg>`;