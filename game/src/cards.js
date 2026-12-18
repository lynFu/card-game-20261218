// Lantern Tide Duel — card definitions and procedural card art (all original, painted on canvas).
export const SUITS = {
  Ember: { main: '#ff8a3d', deep: '#8a2c12', soft: '#ffd9a0', glow: 'rgba(255,150,60,.55)' },
  Tide:  { main: '#3fc7d8', deep: '#0d4a63', soft: '#c8f4f8', glow: 'rgba(70,200,220,.5)' },
  Leaf:  { main: '#7ed957', deep: '#1e5c2e', soft: '#dcffc4', glow: 'rgba(130,230,110,.45)' },
  Stone: { main: '#c9a6ff', deep: '#3d2a63', soft: '#eadfff', glow: 'rgba(180,150,255,.5)' },
};

export const DEFS = [
  { id:'koi',      name:'Tide Koi',          suit:'Tide',  kind:'creature', cost:1, atk:1, hp:3, art:'koi',      text:'A patient fish. Blocks a channel and endures.' },
  { id:'sprite',   name:'Leaf Sprite',       suit:'Leaf',  kind:'creature', cost:1, atk:2, hp:1, art:'sprite',   text:'Quick as a spark on the evening breeze.' },
  { id:'fox',      name:'Ember Fox',         suit:'Ember', kind:'creature', cost:2, atk:3, hp:2, art:'fox',      text:'Its tail lights the way — and the fight.' },
  { id:'moth',     name:'Lantern Moth',      suit:'Ember', kind:'creature', cost:2, atk:2, hp:3, art:'moth',     text:'Drawn to every flame on the river.' },
  { id:'crab',     name:'Stone Crab',        suit:'Stone', kind:'creature', cost:2, atk:2, hp:4, art:'crab',     text:'Old shell, older grudge.' },
  { id:'stag',     name:'Willow Stag',       suit:'Leaf',  kind:'creature', cost:3, atk:3, hp:4, art:'stag',     text:'Antlers hung with festival ribbons.' },
  { id:'owl',      name:'Moon Owl',          suit:'Stone', kind:'creature', cost:3, atk:4, hp:3, art:'owl',      text:'It has watched a thousand crossings.' },
  { id:'turtle',   name:'Riverstone Turtle', suit:'Stone', kind:'creature', cost:3, atk:1, hp:6, art:'turtle',   text:'A small island that refuses to move.' },
  { id:'crane',    name:'Cinder Crane',      suit:'Ember', kind:'creature', cost:4, atk:5, hp:3, art:'crane',    text:'Wings of ash, heart of coals.' },
  { id:'serpent',  name:'Tide Serpent',      suit:'Tide',  kind:'creature', cost:4, atk:4, hp:5, art:'serpent',  text:'The current itself, given teeth.' },
  { id:'guardian', name:'Festival Guardian', suit:'Leaf',  kind:'creature', cost:5, atk:4, hp:7, art:'guardian', text:'Carved for the first lantern night.' },
  { id:'bolt',     name:'Flare Bolt',        suit:'Ember', kind:'spell', spell:'bolt', cost:2, art:'bolt',  text:'Deal 3 damage in a channel — to its creature, or the Ferryman if empty.' },
  { id:'wave',     name:'Rising Wave',       suit:'Tide',  kind:'spell', spell:'wave', cost:3, art:'wave',  text:'Deal 2 damage to every enemy creature.' },
  { id:'mend',     name:'Mend Lanterns',     suit:'Leaf',  kind:'spell', spell:'mend', cost:2, art:'mend',  text:'Restore 4 lanterns to you, or heal a friendly creature for 4.' },
  { id:'kindle',   name:'Kindle Spirit',     suit:'Ember', kind:'spell', spell:'kindle', cost:1, art:'kindle', text:'Give a friendly creature +2 attack and +2 health.' },
  { id:'drift',    name:'Driftwood Draw',    suit:'Tide',  kind:'spell', spell:'drift', cost:1, art:'drift', text:'Draw 2 cards from the river.' },
];
export const DEF = Object.fromEntries(DEFS.map(d => [d.id, d]));

export function buildDeck(rng) {
  const recipe = ['koi','koi','sprite','sprite','fox','fox','moth','crab','crab','stag','stag','owl','turtle','crane','serpent','guardian','bolt','bolt','wave','mend','kindle','kindle','drift','drift'];
  const deck = recipe.map(id => ({ def: DEF[id], atk: DEF[id].atk || 0, hp: DEF[id].hp || 0, maxHp: DEF[id].hp || 0, uid: Math.floor(rng() * 1e9) }));
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
}

// ---------- canvas painting helpers ----------
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function grad(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; }
function glow(g, x, y, r, color) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); }
function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); }
function lantern(g, x, y, s, hue = '#ffb347') {
  glow(g, x, y, s * 2.6, 'rgba(255,170,70,.5)');
  g.fillStyle = grad(g, x, y - s, x, y + s, [[0, '#ffe9b0'], [.5, hue], [1, '#e06a1e']]);
  ell(g, x, y, s * .78, s);
  g.strokeStyle = 'rgba(140,60,10,.55)'; g.lineWidth = 1.4;
  for (const f of [-.5, -.25, 0, .25, .5]) { g.beginPath(); g.ellipse(x, y, Math.abs(f) * s * 1.5 + 2, s, 0, 0, 7); g.stroke(); }
  g.fillStyle = '#7a3a10'; g.fillRect(x - s * .34, y - s - 4, s * .68, 6); g.fillRect(x - s * .34, y + s - 2, s * .68, 6);
  g.strokeStyle = '#ffd98a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + s + 4); g.lineTo(x, y + s + 16); g.stroke();
}
function waves(g, w, h, base, color, alpha = .5) {
  g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = 3; g.lineCap = 'round';
  for (let row = 0; row < 4; row++) {
    g.beginPath();
    for (let x = 0; x <= w; x += 8) { const y = base + row * 16 + Math.sin(x / 26 + row * 1.7) * 5; x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke();
  }
  g.globalAlpha = 1;
}
function suitIcon(g, suit, x, y, s) {
  const c = SUITS[suit]; g.save(); g.translate(x, y);
  glow(g, 0, 0, s * 1.7, c.glow);
  g.fillStyle = grad(g, 0, -s, 0, s, [[0, c.soft], [.55, c.main], [1, c.deep]]);
  if (suit === 'Ember') { g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * .8, -s * .2, s * .65, s * .55, 0, s); g.bezierCurveTo(-s * .65, s * .55, -s * .8, -s * .2, 0, -s); g.fill();
    g.fillStyle = '#fff3c4'; g.beginPath(); g.moveTo(0, -s * .25); g.bezierCurveTo(s * .38, s * .25, s * .3, s * .7, 0, s * .85); g.bezierCurveTo(-s * .3, s * .7, -s * .38, s * .25, 0, -s * .25); g.fill(); }
  else if (suit === 'Tide') { g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * .75, s * .1, s * .7, s * .7, 0, s); g.bezierCurveTo(-s * .7, s * .7, -s * .75, s * .1, 0, -s); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, -s * .25, s * .25, s * .16, s * .3, .4); }
  else if (suit === 'Leaf') { g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * .9, -s * .5, s * .7, s * .7, 0, s); g.bezierCurveTo(-s * .7, s * .7, -s * .9, -s * .5, 0, -s); g.fill();
    g.strokeStyle = 'rgba(20,70,30,.7)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -s * .85); g.quadraticCurveTo(s * .12, 0, 0, s * .9); g.stroke(); }
  else { poly(g, [[0, -s], [s * .75, -s * .2], [s * .45, s], [-s * .45, s], [-s * .75, -s * .2]]);
    g.fillStyle = 'rgba(255,255,255,.45)'; poly(g, [[0, -s], [s * .75, -s * .2], [0, s * .1]]); }
  g.restore();
}

// Creature / spell illustrations, painted inside a 196x150 window at (0,0).
function paintArt(g, def) {
  const W = 196, H = 150, c = SUITS[def.suit];
  g.fillStyle = grad(g, 0, 0, 0, H, [[0, '#101d3d'], [.55, c.deep], [1, '#0a1226']]); g.fillRect(0, 0, W, H);
  // stars + moon
  g.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 26; i++) { const x = (i * 53) % W, y = (i * 31) % 80; g.globalAlpha = .3 + (i % 5) / 7; g.fillRect(x, y, 2, 2); }
  g.globalAlpha = 1; glow(g, 162, 30, 46, 'rgba(255,240,190,.65)');
  g.fillStyle = '#fdf3cf'; g.beginPath(); g.arc(162, 30, 17, 0, 7); g.fill();
  g.fillStyle = 'rgba(230,210,160,.6)'; g.beginPath(); g.arc(156, 25, 4, 0, 7); g.arc(168, 36, 3, 0, 7); g.fill();
  const cx = 92, cy = 84;
  g.save(); g.translate(cx, cy);
  const body = (stops) => grad(g, 0, -60, 0, 60, stops);
  switch (def.art) {
    case 'koi': {
      waves(g, W, H, 118 - cy, '#7fe6f2', .55); g.translate(-cx, 0);
      g.fillStyle = body([[0, '#ffb27a'], [.6, '#ff7a45'], [1, '#d94f2a']]);
      g.beginPath(); g.moveTo(-58, 6); g.bezierCurveTo(-30, -30, 34, -34, 58, -2); g.bezierCurveTo(34, 26, -30, 30, -58, 6); g.fill();
      g.fillStyle = '#ff9a5c'; poly(g, [[-54, 4], [-84, -24], [-78, 4], [-84, 30]]);
      g.fillStyle = 'rgba(255,255,255,.85)'; ell(g, -6, -14, 20, 11, -.3); ell(g, 24, 8, 14, 9, .3);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(42, -8, 7, 0, 7); g.fill(); g.fillStyle = '#14202e'; g.beginPath(); g.arc(44, -8, 3.6, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,220,180,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(56, 2); g.quadraticCurveTo(72, 8, 80, 2); g.stroke();
      break; }
    case 'sprite': {
      glow(g, 0, 0, 66, 'rgba(150,255,140,.5)');
      g.fillStyle = 'rgba(200,255,190,.75)';
      ell(g, -34, -22, 30, 13, -.7); ell(g, 34, -22, 30, 13, .7); ell(g, -30, 6, 24, 10, -.4); ell(g, 30, 6, 24, 10, .4);
      g.fillStyle = body([[0, '#c8ffb0'], [1, '#3f9e4d']]); ell(g, 0, 8, 17, 26);
      g.fillStyle = '#eaffd8'; g.beginPath(); g.arc(0, -26, 15, 0, 7); g.fill();
      g.fillStyle = '#173d22'; g.beginPath(); g.arc(-5, -27, 2.6, 0, 7); g.arc(5, -27, 2.6, 0, 7); g.fill();
      g.strokeStyle = '#2e7d3c'; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-30, 14, -24, 30); g.moveTo(14, 0); g.quadraticCurveTo(30, 14, 24, 30); g.stroke();
      lantern(g, 30, 34, 11); break; }
    case 'fox': {
      glow(g, 0, 0, 70, 'rgba(255,140,50,.45)');
      g.fillStyle = body([[0, '#ffb066'], [1, '#c74e16']]);
      g.beginPath(); g.moveTo(18, 22); g.bezierCurveTo(64, 30, 78, -16, 52, -42); g.bezierCurveTo(66, -2, 44, 12, 18, 6); g.fill(); // tail
      g.fillStyle = '#ffe3c2'; ell(g, 56, -34, 13, 17, .6);
      g.fillStyle = body([[0, '#ffa257'], [1, '#d95f1e']]); ell(g, -6, 16, 36, 24);
      g.beginPath(); g.arc(-38, -14, 24, 0, 7); g.fill();
      poly(g, [[-56, -28], [-52, -56], [-36, -34]]); poly(g, [[-30, -34], [-16, -58], [-12, -30]]);
      g.fillStyle = '#5a2408'; poly(g, [[-52, -34], [-50, -48], [-41, -35]]); poly(g, [[-25, -37], [-18, -50], [-16, -34]]);
      g.fillStyle = '#fff0dc'; g.beginPath(); g.moveTo(-60, -6); g.quadraticCurveTo(-44, 8, -28, -4); g.quadraticCurveTo(-44, -16, -60, -6); g.fill();
      g.fillStyle = '#241105'; g.beginPath(); g.arc(-59, -8, 4, 0, 7); g.arc(-40, -20, 3.4, 0, 7); g.fill();
      g.strokeStyle = '#b34a14'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-28, 34); g.lineTo(-30, 54); g.moveTo(14, 34); g.lineTo(16, 54); g.stroke();
      break; }
    case 'moth': {
      glow(g, 0, -4, 72, 'rgba(255,190,90,.5)');
      for (const s of [-1, 1]) {
        g.fillStyle = grad(g, 0, -50, s * 80, 40, [[0, '#ffe0a8'], [.6, '#f59a4e'], [1, '#b5501c']]);
        g.beginPath(); g.moveTo(0, -18); g.bezierCurveTo(s * 62, -58, s * 86, -18, s * 58, 2); g.bezierCurveTo(s * 80, 22, s * 44, 48, 0, 26); g.fill();
        g.fillStyle = 'rgba(90,35,10,.75)'; g.beginPath(); g.arc(s * 48, -20, 9, 0, 7); g.fill();
        g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(s * 48, -20, 4, 0, 7); g.fill();
      }
      g.fillStyle = body([[0, '#8a5a30'], [1, '#4a2c12']]); ell(g, 0, 2, 11, 34);
      g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-4, -30); g.quadraticCurveTo(-24, -52, -36, -50); g.moveTo(4, -30); g.quadraticCurveTo(24, -52, 36, -50); g.stroke();
      lantern(g, 0, 48, 13); break; }
    case 'crab': {
      waves(g, W, H, 122 - cy, '#b9a6ff', .4);
      g.strokeStyle = '#6a4fa3'; g.lineWidth = 7; g.lineCap = 'round';
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(s * 30, 18 + i * 6); g.quadraticCurveTo(s * 62, 26 + i * 10, s * 74, 48 + i * 6); g.stroke(); }
      g.fillStyle = body([[0, '#cdb4ff'], [.6, '#8a6fd6'], [1, '#4c3485']]); ell(g, 0, 6, 46, 30);
      g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -14, -8, 24, 12, -.3);
      for (const s of [-1, 1]) {
        g.fillStyle = body([[0, '#d9c6ff'], [1, '#6a4fa3']]);
        g.beginPath(); g.arc(s * 58, -26, 20, 0, 7); g.fill();
        g.fillStyle = '#2c1c52'; poly(g, [[s * 58, -46], [s * 76, -34], [s * 56, -24]]);
        g.strokeStyle = '#4c3485'; g.lineWidth = 6; g.beginPath(); g.moveTo(s * 14, -18); g.lineTo(s * 18, -38); g.stroke();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 18, -42, 7, 0, 7); g.fill();
        g.fillStyle = '#1c1233'; g.beginPath(); g.arc(s * 18, -42, 3.4, 0, 7); g.fill();
      }
      break; }
    case 'stag': {
      glow(g, -10, -10, 66, 'rgba(140,255,150,.35)');
      g.strokeStyle = '#d9c9a0'; g.lineWidth = 5; g.lineCap = 'round';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-34 + s * 6, -40); g.quadraticCurveTo(-34 + s * 30, -66, -34 + s * 40, -52); g.moveTo(-34 + s * 18, -54); g.lineTo(-34 + s * 24, -72); g.moveTo(-34 + s * 30, -60); g.lineTo(-34 + s * 44, -70); g.stroke(); }
      g.fillStyle = body([[0, '#a8d88a'], [1, '#3d7a44']]); ell(g, 8, 14, 42, 25);
      g.beginPath(); g.moveTo(-22, 2); g.quadraticCurveTo(-40, -26, -34, -38); g.quadraticCurveTo(-18, -34, -10, -6); g.fill();
      g.beginPath(); g.arc(-34, -34, 15, 0, 7); g.fill();
      g.fillStyle = '#eaffd8'; ell(g, -46, -26, 10, 7, .4);
      g.fillStyle = '#173d22'; g.beginPath(); g.arc(-38, -38, 3, 0, 7); g.arc(-54, -28, 3.4, 0, 7); g.fill();
      g.strokeStyle = '#2e6b38'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(-18, 32); g.lineTo(-20, 56); g.moveTo(30, 32); g.lineTo(34, 56); g.stroke();
      g.fillStyle = '#ff8a5c'; poly(g, [[-6, -6], [4, 12], [-14, 10]]); poly(g, [[16, -8], [26, 8], [8, 8]]);
      lantern(g, 44, -34, 10, '#a8e063'); break; }
    case 'owl': {
      glow(g, 0, 0, 68, 'rgba(190,160,255,.45)');
      g.fillStyle = body([[0, '#b79af0'], [.6, '#6a4fa3'], [1, '#35215e']]); ell(g, 0, 6, 38, 48);
      g.fillStyle = 'rgba(255,255,255,.28)'; ell(g, 0, 24, 24, 30);
      poly(g, [[-34, -34], [-22, -58], [-10, -38]]); poly(g, [[34, -34], [22, -58], [10, -38]]);
      for (const s of [-1, 1]) {
        g.fillStyle = '#fdf3cf'; g.beginPath(); g.arc(s * 16, -22, 13, 0, 7); g.fill();
        g.fillStyle = '#1c1233'; g.beginPath(); g.arc(s * 16, -22, 6.5, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 14, -25, 2.2, 0, 7); g.fill();
        g.fillStyle = 'rgba(60,35,110,.8)'; ell(g, s * 38, 14, 12, 30, s * .25);
      }
      g.fillStyle = '#ffb347'; poly(g, [[-6, -10], [6, -10], [0, 0]]);
      g.strokeStyle = '#4a2c12'; g.lineWidth = 6; g.beginPath(); g.moveTo(-44, 56); g.quadraticCurveTo(0, 46, 48, 54); g.stroke();
      break; }
    case 'turtle': {
      waves(g, W, H, 124 - cy, '#b9a6ff', .45);
      g.fillStyle = body([[0, '#9adbc8'], [1, '#2e7d6b']]);
      ell(g, 52, -6, 16, 12); // head
      g.fillStyle = '#12332b'; g.beginPath(); g.arc(58, -10, 3.2, 0, 7); g.fill();
      g.fillStyle = body([[0, '#cdb4ff'], [.55, '#7a5fc0'], [1, '#3d2a63']]);
      g.beginPath(); g.moveTo(-62, 26); g.bezierCurveTo(-58, -34, 40, -44, 52, 4); g.bezierCurveTo(54, 20, 40, 28, 20, 28); g.lineTo(-62, 26); g.fill();
      g.strokeStyle = 'rgba(30,18,60,.65)'; g.lineWidth = 3;
      for (const [x, y, r] of [[-34, -6, 16], [-2, -16, 18], [28, -4, 14], [-16, 14, 14], [16, 16, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.3)'; ell(g, -22, -26, 26, 10, -.35);
      lantern(g, -6, -52, 12, '#c9a6ff');
      g.fillStyle = '#2e7d6b'; ell(g, -44, 34, 16, 8, .5); ell(g, 36, 36, 16, 8, -.5);
      break; }
    case 'crane': {
      glow(g, 0, -6, 74, 'rgba(255,130,50,.5)');
      for (const s of [-1, 1]) {
        g.fillStyle = grad(g, 0, 0, s * 84, -50, [[0, '#ffd9a0'], [.55, '#ff8a3d'], [1, '#a83a10']]);
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 40, -52, s * 78, -58, s * 88, -34); g.bezierCurveTo(s * 58, -22, s * 62, 2, s * 40, 10); g.bezierCurveTo(s * 22, 16, s * 8, 10, 0, 0); g.fill();
      }
      g.fillStyle = body([[0, '#fff0dc'], [1, '#e08a4e']]); ell(g, 0, 14, 20, 30, .15);
      g.strokeStyle = '#f4c48a'; g.lineWidth = 9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(6, -12); g.quadraticCurveTo(26, -34, 34, -48); g.stroke();
      g.fillStyle = '#fff0dc'; g.beginPath(); g.arc(36, -50, 11, 0, 7); g.fill();
      g.fillStyle = '#ff5a3d'; g.beginPath(); g.arc(36, -58, 6, 0, 7); g.fill();
      g.fillStyle = '#ffb347'; poly(g, [[44, -52], [68, -46], [45, -42]]);
      g.fillStyle = '#241105'; g.beginPath(); g.arc(38, -52, 3, 0, 7); g.fill();
      g.strokeStyle = '#a83a10'; g.lineWidth = 4; g.beginPath(); g.moveTo(-4, 42); g.lineTo(-10, 62); g.moveTo(8, 42); g.lineTo(14, 62); g.stroke();
      break; }
    case 'serpent': {
      waves(g, W, H, 120 - cy, '#7fe6f2', .6);
      g.strokeStyle = grad(g, -70, 40, 50, -50, [[0, '#0d6a8a'], [.6, '#1fa8c8'], [1, '#7fe6f2']]);
      g.lineWidth = 26; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-72, 44); g.bezierCurveTo(-30, 44, -44, -6, -6, -14); g.bezierCurveTo(28, -20, 26, -44, 44, -50); g.stroke();
      g.strokeStyle = 'rgba(200,250,255,.75)'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(-66, 36); g.bezierCurveTo(-30, 36, -40, -12, -6, -20); g.stroke();
      g.fillStyle = '#2fc4dc'; ell(g, 52, -50, 22, 15, -.25);
      g.fillStyle = '#bff6ff'; poly(g, [[38, -62], [30, -82], [48, -66]]); poly(g, [[52, -64], [52, -86], [64, -66]]);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(58, -54, 6, 0, 7); g.fill();
      g.fillStyle = '#0a2a3d'; g.beginPath(); g.arc(60, -54, 3, 0, 7); g.fill();
      g.fillStyle = '#fff'; poly(g, [[66, -42], [72, -42], [68, -34]]); poly(g, [[56, -40], [61, -40], [58, -33]]);
      break; }
    case 'guardian': {
      glow(g, 0, -8, 74, 'rgba(150,255,150,.4)');
      g.fillStyle = body([[0, '#8a6a42'], [1, '#4a3418']]); rr(g, -30, -18, 60, 76, 14); g.fill();
      g.fillStyle = body([[0, '#a8825a'], [1, '#5c4220']]); g.beginPath(); g.arc(0, -34, 26, 0, 7); g.fill();
      g.fillStyle = '#3d7a44'; ell(g, 0, -56, 34, 13); // moss hat
      g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(-10, -36, 4.5, 0, 7); g.arc(10, -36, 4.5, 0, 7); g.fill();
      g.strokeStyle = '#2c1c0a'; g.lineWidth = 4; g.beginPath(); g.arc(0, -24, 10, .25, Math.PI - .25); g.stroke();
      g.fillStyle = 'rgba(126,217,87,.8)'; ell(g, -20, 6, 13, 20, .4); ell(g, 22, 22, 11, 17, -.4);
      g.strokeStyle = '#5c4220'; g.lineWidth = 13; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-28, -4); g.quadraticCurveTo(-52, 16, -46, 40); g.moveTo(28, -4); g.quadraticCurveTo(52, -16, 58, -34); g.stroke();
      lantern(g, 60, -14, 15, '#a8e063');
      g.fillStyle = '#ff8a5c'; g.beginPath(); g.arc(0, 16, 8, 0, 7); g.fill();
      break; }
    case 'bolt': {
      glow(g, 0, 0, 78, 'rgba(255,140,50,.6)');
      lantern(g, -34, 30, 17);
      g.fillStyle = grad(g, 30, -64, -10, 40, [[0, '#fff3c4'], [.5, '#ffb347'], [1, '#ff5a1e']]);
      poly(g, [[34, -66], [-16, 6], [8, 6], [-26, 58], [40, -16], [14, -16]]);
      g.fillStyle = 'rgba(255,255,255,.85)';
      for (const [x, y, r] of [[-52, -40, 4], [58, 22, 5], [-60, 6, 3], [48, -52, 3]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      break; }
    case 'wave': {
      g.fillStyle = grad(g, 0, -60, 0, 60, [[0, '#7fe6f2'], [.55, '#1fa8c8'], [1, '#0d4a63']]);
      g.beginPath(); g.moveTo(-84, 58); g.bezierCurveTo(-80, -30, -20, -66, 34, -52); g.bezierCurveTo(6, -40, 2, -16, 26, -4); g.bezierCurveTo(52, 10, 78, 4, 84, 58); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-70, -6); g.bezierCurveTo(-52, -44, -6, -60, 30, -50); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.9)';
      for (const [x, y, r] of [[44, -44, 6], [60, -28, 5], [-58, -30, 5], [18, -62, 4], [72, -8, 4]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      lantern(g, -38, 34, 13, '#7fe6f2'); break; }
    case 'mend': {
      glow(g, 0, -6, 80, 'rgba(160,255,150,.5)');
      lantern(g, 0, -8, 34, '#a8e063');
      g.strokeStyle = '#dcffc4'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, -62); g.lineTo(0, -46); g.stroke();
      g.fillStyle = 'rgba(220,255,196,.95)';
      for (const [x, y] of [[-58, -34], [58, -40], [-64, 18], [64, 12], [-38, 48], [42, 50]]) {
        g.beginPath(); g.moveTo(x, y - 9); g.quadraticCurveTo(x + 3, y - 2, x + 9, y); g.quadraticCurveTo(x + 3, y + 2, x, y + 9); g.quadraticCurveTo(x - 3, y + 2, x - 9, y); g.quadraticCurveTo(x - 3, y - 2, x, y - 9); g.fill();
      }
      break; }
    case 'kindle': {
      glow(g, 0, 0, 78, 'rgba(255,150,60,.55)');
      g.fillStyle = grad(g, 0, -52, 0, 52, [[0, '#ffd9a0'], [.55, '#ff7a45'], [1, '#c73a10']]);
      g.beginPath(); g.moveTo(0, 48); g.bezierCurveTo(-52, 8, -44, -34, -18, -34); g.bezierCurveTo(-6, -34, 0, -22, 0, -14); g.bezierCurveTo(0, -22, 6, -34, 18, -34); g.bezierCurveTo(44, -34, 52, 8, 0, 48); g.fill();
      g.fillStyle = '#fff3c4'; g.beginPath(); g.moveTo(0, -52); g.bezierCurveTo(20, -18, 16, 16, 0, 30); g.bezierCurveTo(-16, 16, -20, -18, 0, -52); g.fill();
      break; }
    case 'drift': {
      waves(g, W, H, 116 - cy, '#7fe6f2', .55);
      for (const [x, y, r] of [[-40, 6, -.35], [0, -14, .06], [40, 6, .35]]) {
        g.save(); g.translate(x, y); g.rotate(r);
        g.fillStyle = grad(g, 0, -44, 0, 44, [[0, '#fdf6e0'], [1, '#e8d5a8']]); rr(g, -26, -42, 52, 84, 7); g.fill();
        g.strokeStyle = '#b8862e'; g.lineWidth = 3; rr(g, -26, -42, 52, 84, 7); g.stroke();
        suitIcon(g, 'Tide', 0, -12, 13);
        g.fillStyle = 'rgba(90,70,40,.6)'; g.fillRect(-16, 14, 32, 4); g.fillRect(-16, 24, 24, 4);
        g.restore();
      }
      break; }
    default: lantern(g, 0, 0, 30);
  }
  g.restore();
  // vignette
  const vg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 130);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
}

function wrapText(g, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = t;
  }
  if (line) g.fillText(line, x, yy);
}

export function cardTexture(PIXI, def) {
  const [c, g] = cnv(240, 336); const s = SUITS[def.suit];
  // frame
  g.fillStyle = grad(g, 0, 0, 240, 336, [[0, '#3a2a18'], [.5, '#241809'], [1, '#17100a']]);
  rr(g, 2, 2, 236, 332, 20); g.fill();
  g.strokeStyle = grad(g, 0, 0, 240, 336, [[0, '#ffe9b0'], [.5, s.main], [1, '#8a5a1e']]); g.lineWidth = 5;
  rr(g, 6, 6, 228, 324, 17); g.stroke();
  g.strokeStyle = 'rgba(255,233,176,.4)'; g.lineWidth = 1.6; rr(g, 14, 14, 212, 308, 13); g.stroke();
  // corner studs
  g.fillStyle = '#ffe9b0';
  for (const [x, y] of [[20, 20], [220, 20], [20, 316], [220, 316]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  // name banner
  g.fillStyle = grad(g, 0, 16, 0, 58, [[0, s.deep], [1, 'rgba(10,8,20,.92)']]);
  rr(g, 20, 17, 200, 40, 10); g.fill();
  g.strokeStyle = s.main; g.lineWidth = 2; rr(g, 20, 17, 200, 40, 10); g.stroke();
  g.fillStyle = '#fff7e0'; g.font = `bold ${def.name.length > 14 ? 16.5 : 20}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 4;
  g.fillText(def.name, 136, 38, 152); g.shadowBlur = 0;
  // art window
  g.save(); rr(g, 22, 64, 196, 150, 10); g.clip(); g.translate(22, 64); paintArt(g, def); g.restore();
  g.strokeStyle = 'rgba(255,233,176,.75)'; g.lineWidth = 2.4; rr(g, 22, 64, 196, 150, 10); g.stroke();
  // suit ribbon
  g.fillStyle = grad(g, 0, 218, 0, 242, [[0, s.main], [1, s.deep]]); rr(g, 66, 219, 108, 23, 11); g.fill();
  suitIcon(g, def.suit, 88, 230, 8);
  g.fillStyle = '#fff7e0'; g.font = 'bold 14px Georgia, serif'; g.textAlign = 'left';
  g.fillText(def.suit + (def.kind === 'spell' ? ' Spell' : ''), 100, 231);
  // text box
  g.fillStyle = grad(g, 0, 248, 0, 322, [[0, 'rgba(253,246,224,.97)'], [1, 'rgba(232,213,168,.97)']]);
  rr(g, 20, 248, 200, 72, 9); g.fill();
  g.strokeStyle = 'rgba(138,90,30,.7)'; g.lineWidth = 1.6; rr(g, 20, 248, 200, 72, 9); g.stroke();
  g.fillStyle = '#3a2a14'; g.font = '15px Georgia, serif'; g.textAlign = 'center';
  wrapText(g, def.text, 120, 268, 182, 19);
  // cost gem (top-left, overlapping)
  glow(g, 34, 34, 34, s.glow);
  g.fillStyle = grad(g, 34, 12, 34, 56, [[0, '#fff3c4'], [.45, '#ffb347'], [1, '#c75a10']]);
  g.beginPath(); g.arc(34, 34, 21, 0, 7); g.fill();
  g.strokeStyle = '#7a3a10'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 26px Georgia, serif'; g.textAlign = 'center';
  g.shadowColor = 'rgba(90,30,0,.9)'; g.shadowBlur = 3; g.fillText(String(def.cost), 34, 36); g.shadowBlur = 0;
  if (def.kind === 'creature') {
    // attack badge bottom-left, health bottom-right
    for (const [x, val, colA, colB, sym] of [[34, def.atk, '#ffd98a', '#c73a10', '⚔'], [206, def.hp, '#ffb0b0', '#a1122a', '♥']]) {
      glow(g, x, 306, 32, 'rgba(255,170,70,.4)');
      g.fillStyle = grad(g, x, 284, x, 328, [[0, colA], [1, colB]]);
      g.beginPath(); g.arc(x, 306, 21, 0, 7); g.fill();
      g.strokeStyle = 'rgba(60,20,0,.8)'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#fff'; g.font = 'bold 24px Georgia, serif';
      g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 3; g.fillText(String(val), x, 307); g.shadowBlur = 0;
    }
  } else {
    g.fillStyle = s.deep; g.font = 'bold 13px Georgia, serif'; g.textAlign = 'center';
    g.fillText('✦ SPELL ✦', 120, 330 - 8);
  }
  return PIXI.Texture.from(c);
}

export function cardBackTexture(PIXI) {
  const [c, g] = cnv(240, 336);
  g.fillStyle = grad(g, 0, 0, 240, 336, [[0, '#1b2a52'], [.55, '#101d3d'], [1, '#0a1226']]);
  rr(g, 2, 2, 236, 332, 20); g.fill();
  g.strokeStyle = grad(g, 0, 0, 240, 336, [[0, '#ffe9b0'], [.5, '#c8862e'], [1, '#8a5a1e']]); g.lineWidth = 5;
  rr(g, 6, 6, 228, 324, 17); g.stroke();
  g.strokeStyle = 'rgba(255,233,176,.35)'; g.lineWidth = 1.6; rr(g, 15, 15, 210, 306, 13); g.stroke();
  // wave pattern
  g.strokeStyle = 'rgba(127,230,242,.28)'; g.lineWidth = 3;
  for (let row = 0; row < 9; row++) { g.beginPath(); for (let x = 22; x <= 218; x += 8) { const y = 40 + row * 32 + Math.sin(x / 22 + row) * 6; x === 22 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  glow(g, 120, 158, 96, 'rgba(255,170,70,.55)');
  lantern(g, 120, 150, 52);
  g.fillStyle = '#ffe9b0'; g.font = 'bold 19px Georgia, serif'; g.textAlign = 'center';
  g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 5;
  g.fillText('LANTERN TIDE', 120, 252); g.font = '15px Georgia, serif'; g.fillText('· D U E L ·', 120, 276); g.shadowBlur = 0;
  return PIXI.Texture.from(c);
}

export { cnv, rr, grad, glow, ell, poly, lantern, waves, suitIcon };
