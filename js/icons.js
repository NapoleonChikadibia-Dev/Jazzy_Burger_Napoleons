/* One icon set for the whole site: 24px grid, 1.8 stroke, round caps and joins.
   icon('burger') returns inline SVG that takes the colour of the text around it. */
const P = {
  // food categories
  combo:   '<path d="M2.5 13.5c0-2.8 2.2-4.5 5-4.5s5 1.7 5 4.5h-10Z"/><path d="M2.5 16h10"/><path d="M3 18.5h9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M15 9h6l-1.1 11.5h-3.8L15 9Z"/><path d="M18 9l1.2-4.5H21"/>',
  sharing: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17.2" cy="9" r="2.6"/><path d="M15.6 14.3A5 5 0 0 1 21.5 19"/>',
  burger:  '<path d="M4 11c0-3.9 3.6-6.5 8-6.5s8 2.6 8 6.5H4Z"/><path d="M3 14.5c1.5-1.1 3-1.1 4.5 0s3 1.1 4.5 0 3-1.1 4.5 0 3 1.1 4.5 0"/><path d="M4.5 17.5h15v.3a2.2 2.2 0 0 1-2.2 2.2H6.7a2.2 2.2 0 0 1-2.2-2.2v-.3Z"/>',
  side:    '<path d="M5.5 10.5h13L17 20.5H7L5.5 10.5Z"/><path d="M8.5 10.5 8 4.5M11.5 10.5V3.5M14.5 10.5 15 4.5M17.4 10.5l.8-4.2M6.6 10.5l-.8-4.2"/>',
  drink:   '<path d="M6.5 8.5h11l-1.3 12H7.8L6.5 8.5Z"/><path d="M5.5 8.5h13"/><path d="M12 8.5 14 3h3"/>',
  // interface
  arrowR:  '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowL:  '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chevR:   '<path d="m9 6 6 6-6 6"/>',
  chevD:   '<path d="m6 9 6 6 6-6"/>',
  close:   '<path d="M6 6l12 12M18 6 6 18"/>',
  check:   '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  lock:    '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/>',
  shield:  '<path d="M12 3 19 6v5.2c0 4.4-2.9 8-7 9.8-4.1-1.8-7-5.4-7-9.8V6l7-3Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  headset: '<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13.5" width="4" height="6" rx="1.6"/><rect x="16.5" y="13.5" width="4" height="6" rx="1.6"/><path d="M18.5 19.5c0 1-1.5 1.8-4 1.8"/>',
  pin:     '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  user:    '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c0-3.9 3.4-6 7.5-6s7.5 2.1 7.5 6"/>',
  cart:    '<path d="M3 4h2.2l2.3 10.6a1.4 1.4 0 0 0 1.4 1.1h8.5a1.4 1.4 0 0 0 1.4-1.1L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
  heart:   '<path d="M12 20s-7-4.4-9.2-8.6C1.2 8.3 3 4.5 6.6 4.5c2.2 0 3.6 1.4 4.4 2.6.8-1.2 2.2-2.6 4.4-2.6 3.6 0 5.4 3.8 3.8 6.9C19 15.6 12 20 12 20Z"/>',
  search:  '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  clock:   '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  grid:    '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  bag:     '<path d="M6 7.5h12l1 13H5l1-13Z"/><path d="M9 7.5a3 3 0 0 1 6 0"/>',
  trophy:  '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5a3 3 0 0 0 3.6 4M16 6h3.5a3 3 0 0 1-3.6 4M12 13v4M8.5 20.5h7"/>',
  logout:  '<path d="M15 4h4v16h-4"/><path d="m10 8-4 4 4 4M6 12h10"/>',
  eye:     '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  minus:   '<path d="M6 12h12"/>',
  plus:    '<path d="M12 6v12M6 12h12"/>',
};
// filled shapes (a stroke would look thin at small sizes)
const F = {
  star: '<path d="M12 3.4l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.8l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.4Z"/>',
};
export function icon(name, size = 18, cls = ''){
  if (F[name]) return `<svg class="ic ${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${F[name]}</svg>`;
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}
export const ICON_PATHS = P;
