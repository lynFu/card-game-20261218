// Lantern Tide Duel — a lane card battler on a moonlit river-lantern festival table.
// Original game: you, the Lantern Keeper, duel The Ferryman across three river channels.
import { DEFS, DEF, SUITS, buildDeck, cardTexture, cardBackTexture, cnv, rr, grad, glow, ell, poly, lantern, waves, suitIcon } from './cards.js';

const W = 1280, H = 800;
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let seed = (parseInt(params.get('seed') || '7', 10) >>> 0) || 7;
function rng() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
let gseed = (seed ^ 0x9E3779B9) >>> 0;
function gameRng() { gseed |= 0; gseed = gseed + 0x6D2B79F5 | 0; let t = Math.imul(gseed ^ gseed >>> 15, 1 | gseed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

const app = new PIXI.Application({ width: W, height: H, background: 0x0a1226, antialias: true, resolution: Math.min(devicePixelRatio || 1, 2), autoDensity: true });
document.getElementById('stage').appendChild(app.view);
const stage = new PIXI.Container(); app.stage.addChild(stage);

// ---------------- background & portraits (procedural paintings) ----------------
function backgroundTexture() {
  const [c, g] = cnv(W, H);
  g.fillStyle = grad(g, 0, 0, 0, H, [[0, '#0a1430'], [.34, '#14264f'], [.58, '#173a5e'], [.78, '#0e2c42'], [1, '#081a2a']]);
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 220; i++) { const x = rng() * W, y = rng() * 330; g.globalAlpha = .25 + rng() * .75; g.fillStyle = rng() < .15 ? '#ffe9b0' : '#eaf2ff'; const r = rng() < .08 ? 2.2 : 1.2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  glow(g, 1120, 92, 190, 'rgba(255,240,190,.5)');
  g.fillStyle = '#fdf3cf'; g.beginPath(); g.arc(1120, 92, 52, 0, 7); g.fill();
  g.fillStyle = 'rgba(230,210,160,.55)';
  for (const [x, y, r] of [[1102, 74, 10], [1140, 108, 8], [1124, 64, 6], [1096, 112, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  // distant hills + pagoda silhouette
  g.fillStyle = '#0d1d38';
  g.beginPath(); g.moveTo(0, 330); g.quadraticCurveTo(180, 238, 380, 306); g.quadraticCurveTo(560, 356, 760, 292); g.quadraticCurveTo(980, 226, 1280, 318); g.lineTo(1280, 420); g.lineTo(0, 420); g.fill();
  g.fillStyle = '#081426';
  const px = 150; g.fillRect(px - 26, 252, 52, 92);
  for (let i = 0; i < 3; i++) { const y = 258 - i * 34, wdt = 84 - i * 16; poly(g, [[px - wdt / 2, y], [px + wdt / 2, y], [px + wdt / 4, y - 16], [px - wdt / 4, y - 16]]); g.fillRect(px - (30 - i * 6), y - 34, (30 - i * 6) * 2, 20); }
  g.fillStyle = '#ffd98a'; for (const [x, y] of [[px - 12, 276], [px + 10, 300], [px - 6, 326]]) { glow(g, x, y, 16, 'rgba(255,190,90,.7)'); g.fillRect(x - 3, y - 4, 6, 8); }
  // river band with reflections
  g.fillStyle = grad(g, 0, 340, 0, 560, [[0, 'rgba(23,58,94,.0)'], [.25, 'rgba(20,66,102,.85)'], [1, 'rgba(10,40,66,.95)']]);
  g.fillRect(0, 340, W, 230);
  waves(g, W, H, 372, '#7fe6f2', .16); waves(g, W, H, 452, '#a8e8f8', .12);
  for (let i = 0; i < 90; i++) { const x = rng() * W, y = 356 + rng() * 190; g.globalAlpha = .1 + rng() * .3; g.fillStyle = rng() < .5 ? '#ffd98a' : '#bfeaff'; g.fillRect(x, y, 14 + rng() * 44, 2.4); }
  g.globalAlpha = 1;
  // moon reflection column
  for (let i = 0; i < 26; i++) { const y = 356 + i * 8, wdt = 26 + rng() * 70; g.globalAlpha = .34 - i * .01; g.fillStyle = '#fdf3cf'; g.fillRect(1120 - wdt / 2 + (rng() - .5) * 26, y, wdt, 3); }
  g.globalAlpha = 1;
  // floating festival lanterns on the river
  for (const [x, y, s, hue] of [[96, 420, 15, '#ffb347'], [238, 486, 11, '#ff8a5c'], [1058, 452, 13, '#ffb347'], [1196, 512, 10, '#a8e063'], [64, 528, 9, '#7fe6f2'], [1150, 392, 9, '#ff8a5c']]) {
    lantern(g, x, y, s, hue);
    g.globalAlpha = .35; g.fillStyle = hue; g.fillRect(x - s * .6, y + s + 20, s * 1.2, 3); g.fillRect(x - s * .4, y + s + 30, s * .8, 3); g.globalAlpha = 1;
  }
  // wooden festival table (foreground)
  const ty = 118;
  g.fillStyle = grad(g, 0, ty, 0, H, [[0, 'rgba(74,44,20,.88)'], [.12, 'rgba(92,56,26,.94)'], [1, 'rgba(52,30,14,.98)']]);
  rr(g, 238, ty, 804, H - ty + 30, 26); g.fill();
  g.strokeStyle = 'rgba(255,217,138,.5)'; g.lineWidth = 3; rr(g, 238, ty, 804, H - ty + 30, 26); g.stroke();
  g.strokeStyle = 'rgba(30,16,6,.55)'; g.lineWidth = 2;
  for (let i = 1; i < 9; i++) { const y = ty + i * 76; g.beginPath(); g.moveTo(246, y); g.lineTo(1034, y); g.stroke(); }
  for (let i = 0; i < 130; i++) { const x = 250 + rng() * 780, y = ty + 8 + rng() * (H - ty); g.globalAlpha = .12 + rng() * .2; g.strokeStyle = rng() < .5 ? '#c8862e' : '#2c1a0a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30 + rng() * 60, y + (rng() - .5) * 6, x + 70 + rng() * 90, y); g.stroke(); }
  g.globalAlpha = 1;
  // string lanterns across the top corners
  for (const [x0, sag] of [[-20, 66], [900, 60]]) {
    g.strokeStyle = 'rgba(20,12,6,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, -6);
    g.quadraticCurveTo(x0 + 200, sag, x0 + 400, -6); g.stroke();
    const hues = ['#ffb347', '#ff8a5c', '#a8e063', '#7fe6f2', '#ff8ab0'];
    for (let i = 0; i < 5; i++) { const t = .12 + i * .19, x = x0 + 400 * t, y = 2 * (1 - t) * t * sag - 6; lantern(g, x, y + 26, 17 - Math.abs(i - 2) * 2, hues[i]); }
  }
  // vignette
  const vg = g.createRadialGradient(W / 2, H / 2, 320, W / 2, H / 2, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,6,16,.55)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  return PIXI.Texture.from(c);
}

function portraitTexture(who) {
  const [c, g] = cnv(220, 220);
  g.fillStyle = grad(g, 0, 0, 0, 220, who === 'ferryman' ? [[0, '#2a1c4e'], [1, '#120a2a']] : [[0, '#5c2c10'], [1, '#2a1408']]);
  g.beginPath(); g.arc(110, 110, 106, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(110, 110, 106, 0, 7); g.clip();
  for (let i = 0; i < 40; i++) { g.globalAlpha = .3 + rng() * .6; g.fillStyle = '#ffe9b0'; g.fillRect(rng() * 220, rng() * 130, 2, 2); }
  g.globalAlpha = 1;
  if (who === 'ferryman') {
    glow(g, 110, 96, 110, 'rgba(150,120,255,.4)');
    g.fillStyle = grad(g, 0, 60, 0, 220, [[0, '#3d2a63'], [1, '#17102e']]);
    g.beginPath(); g.moveTo(110, 78); g.bezierCurveTo(160, 96, 176, 160, 182, 220); g.lineTo(38, 220); g.bezierCurveTo(44, 160, 60, 96, 110, 78); g.fill(); // cloak
    g.fillStyle = '#d8b98f'; ell(g, 110, 92, 28, 35); // weathered face
    g.fillStyle = '#241a3d'; g.beginPath(); g.arc(110, 66, 44, Math.PI, 0); g.fill(); // hood
    poly(g, [[64, 74], [156, 74], [138, 44], [82, 44]]);
    g.fillStyle = '#0d0820'; ell(g, 97, 92, 6, 8); ell(g, 123, 92, 6, 8);
    g.fillStyle = '#c9a6ff'; g.beginPath(); g.arc(97, 92, 2.6, 0, 7); g.arc(123, 92, 2.6, 0, 7); g.fill();
    g.strokeStyle = '#8a7a63'; g.lineWidth = 3; g.beginPath(); g.arc(110, 112, 12, .3, Math.PI - .3); g.stroke();
    g.fillStyle = '#cfc4ae'; g.beginPath(); g.moveTo(88, 108); g.quadraticCurveTo(110, 168, 132, 108); g.quadraticCurveTo(110, 126, 88, 108); g.fill(); // beard
    g.strokeStyle = '#6a4a26'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(168, 220); g.lineTo(150, 84); g.stroke(); // pole
    lantern(g, 146, 66, 17, '#c9a6ff');
  } else {
    glow(g, 110, 96, 110, 'rgba(255,170,70,.45)');
    g.fillStyle = grad(g, 0, 90, 0, 220, [[0, '#a83a2a'], [1, '#5c1a12']]);
    g.beginPath(); g.moveTo(110, 96); g.bezierCurveTo(156, 112, 172, 166, 178, 220); g.lineTo(42, 220); g.bezierCurveTo(48, 166, 64, 112, 110, 96); g.fill();
    g.fillStyle = '#ffd98a'; poly(g, [[92, 104], [128, 104], [110, 140]]);
    g.fillStyle = '#f2c49b'; ell(g, 110, 82, 31, 36);
    g.fillStyle = '#2c1a12'; g.beginPath(); g.arc(110, 62, 34, Math.PI * .95, Math.PI * 2.05); g.fill();
    ell(g, 110, 40, 15, 13); // bun
    g.strokeStyle = '#ffb347'; g.lineWidth = 4; g.beginPath(); g.moveTo(96, 34); g.lineTo(128, 48); g.stroke();
    lantern(g, 130, 52, 7);
    g.fillStyle = '#241105'; ell(g, 98, 84, 3.4, 5); ell(g, 122, 84, 3.4, 5);
    g.strokeStyle = '#a85a3a'; g.lineWidth = 3; g.beginPath(); g.arc(110, 96, 10, .35, Math.PI - .35); g.stroke();
    g.fillStyle = 'rgba(255,140,120,.55)'; ell(g, 88, 96, 8, 5); ell(g, 132, 96, 8, 5);
    lantern(g, 168, 150, 20);
    g.strokeStyle = '#7a3a10'; g.lineWidth = 4; g.beginPath(); g.moveTo(150, 128); g.quadraticCurveTo(164, 122, 168, 128); g.stroke();
  }
  g.restore();
  g.strokeStyle = grad(g, 0, 0, 220, 220, [[0, '#ffe9b0'], [.5, '#c8862e'], [1, '#8a5a1e']]); g.lineWidth = 7;
  g.beginPath(); g.arc(110, 110, 103, 0, 7); g.stroke();
  return PIXI.Texture.from(c);
}

// ---------------- audio (procedural WebAudio) ----------------
let AC = null, muted = false;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f0, f1, dur, type = 'sine', vol = .16, delay = 0) {
  if (muted || !audio()) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(), gn = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
  gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(gn).connect(AC.destination); o.start(t); o.stop(t + dur + .02);
}
const sfx = {
  play: () => { tone(420, 880, .16, 'triangle', .14); tone(840, 1320, .12, 'sine', .07, .05); },
  draw: () => tone(660, 990, .1, 'sine', .08),
  clash: () => { tone(160, 55, .22, 'square', .13); tone(920, 300, .1, 'sawtooth', .05); },
  hurt: () => tone(300, 120, .25, 'sawtooth', .1),
  heal: () => { tone(880, 880, .18, 'sine', .1); tone(1174, 1174, .22, 'sine', .1, .12); },
  spell: () => tone(1200, 300, .3, 'triangle', .12),
  select: () => tone(740, 740, .06, 'sine', .06),
  error: () => tone(200, 150, .15, 'square', .07),
  turn: () => { tone(523, 523, .14, 'triangle', .1); tone(784, 784, .18, 'triangle', .1, .12); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .34, 'triangle', .14, i * .16)),
  loss: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * .94, .4, 'triangle', .13, i * .2)),
};

// ---------------- textures & layers ----------------
const cardTex = {}; for (const d of DEFS) cardTex[d.id] = cardTexture(PIXI, d);
const backTex = cardBackTexture(PIXI);
const bg = new PIXI.Sprite(backgroundTexture()); stage.addChild(bg);
const laneLayer = new PIXI.Container(), creatureLayer = new PIXI.Container(), handLayer = new PIXI.Container(),
      oppLayer = new PIXI.Container(), hudLayer = new PIXI.Container(), fxLayer = new PIXI.Container(), overlayLayer = new PIXI.Container();
stage.addChild(laneLayer, creatureLayer, oppLayer, handLayer, hudLayer, overlayLayer, fxLayer);

const LANE_X = [400, 640, 880], ENEMY_Y = 252, PLAYER_Y = 452;
const txt = (s, size, fill = '#fff7e0', bold = true) => new PIXI.Text(s, { fontFamily: 'Georgia, serif', fontSize: size, fill, fontWeight: bold ? 'bold' : 'normal', stroke: 'rgba(10,6,2,.85)', strokeThickness: Math.max(2, size / 9), align: 'center' });

// ---------------- particles, floats, tweens ----------------
const particles = [], floats = [], tweens = [];
let shake = 0, elapsed = 0;
function burst(x, y, color, n = 22, speed = 190) {
  for (let i = 0; i < n; i++) {
    const g = new PIXI.Graphics(); const r = 2.6 + rng() * 4.6;
    g.beginFill(color, .95); g.drawCircle(0, 0, r); g.endFill();
    g.x = x; g.y = y; g.blendMode = PIXI.BLEND_MODES.ADD; fxLayer.addChild(g);
    const a = rng() * Math.PI * 2, v = speed * (.3 + rng());
    particles.push({ g, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: .55 + rng() * .6, t: 0, grav: 260 });
  }
}
function ambientEmber() {
  const g = new PIXI.Graphics(); const r = 1.8 + rng() * 3.2;
  g.beginFill(rng() < .7 ? 0xffc46b : 0xa8ffc8, .8); g.drawCircle(0, 0, r); g.endFill();
  g.x = rng() * W; g.y = H + 6; g.blendMode = PIXI.BLEND_MODES.ADD; fxLayer.addChild(g);
  particles.push({ g, vx: (rng() - .5) * 26, vy: -(26 + rng() * 46), life: 5 + rng() * 5, t: 0, grav: -6, sway: rng() * 7 });
}
function floatText(x, y, s, color = '#ffd98a', size = 34) {
  const t = txt(s, size, color); t.anchor.set(.5); t.x = x; t.y = y; fxLayer.addChild(t);
  floats.push({ t, life: 1.25, t0: 0 });
  return t;
}
function wait(ms) { return new Promise(r => setTimeout(r, SHOT ? Math.min(ms, 30) : ms)); }
function tween(dur, fn) {
  return new Promise(res => {
    const tw = { dur: SHOT ? Math.min(dur, .05) : dur, t: 0, fn, res, timer: null };
    // fallback: if rAF is throttled (background/headless), still finish the animation
    tw.timer = setTimeout(() => { const i = tweens.indexOf(tw); if (i >= 0) { tweens.splice(i, 1); fn(1); res(); } }, tw.dur * 1000 + 700);
    tweens.push(tw);
  });
}
app.ticker.add(tk => {
  const dt = Math.min(tk.deltaMS / 1000, .05); elapsed += dt;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; tw.t += dt; const k = Math.min(tw.t / tw.dur, 1); tw.fn(1 - Math.pow(1 - k, 3)); if (k >= 1) { tweens.splice(i, 1); clearTimeout(tw.timer); tw.res(); } }
  if (!SHOT && rng() < .35) ambientEmber();
  for (let i = particles.length - 1; i >= 0; i--) {
    if (SHOT) break; // staged screenshots freeze particles mid-burst
    const p = particles[i]; p.t += dt;
    p.vy += p.grav * dt; p.g.x += (p.vx + (p.sway ? Math.sin(elapsed * 2 + p.sway) * 18 : 0)) * dt; p.g.y += p.vy * dt;
    p.g.alpha = Math.max(0, 1 - p.t / p.life);
    if (p.t >= p.life) { p.g.destroy(); particles.splice(i, 1); }
  }
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i]; f.t0 += dt; if (!SHOT) f.t.y -= 44 * dt;
    f.t.alpha = SHOT ? 1 : Math.max(0, 1 - f.t0 / f.life);
    if (!SHOT && f.t0 >= f.life) { f.t.destroy(); floats.splice(i, 1); }
  }
  if (shake > 0) { shake = Math.max(0, shake - dt * 26); stage.x = (rng() - .5) * shake; stage.y = (rng() - .5) * shake; }
  else { stage.x = 0; stage.y = 0; }
});

// ---------------- game state ----------------
const G = {
  mode: 'title', // title | play | win | loss
  turn: 1, busy: false, selected: -1, hover: -1,
  player: null, enemy: null, message: '', log: [],
};
function newSide() { return { hp: 20, maxHp: 20, energy: 1, maxEnergy: 1, deck: buildDeck(gameRng), hand: [], lanes: [null, null, null] }; }
function drawCards(side, n) { for (let i = 0; i < n && side.deck.length && side.hand.length < 7; i++) side.hand.push(side.deck.pop()); }
function say(msg) { G.message = msg; G.log.unshift(msg); G.log = G.log.slice(0, 4); }

let GEN = 0; // bumped on restart so in-flight turn animations abort
function startGame() {
  GEN++;
  G.player = newSide(); G.enemy = newSide();
  G.turn = 1; G.selected = -1; G.busy = false; G.mode = 'play'; G.log = [];
  drawCards(G.player, 4); drawCards(G.enemy, 4);
  say('Your turn — play cards into the channels, then End Turn to clash.');
  overlayLayer.removeChildren(); refresh();
}

// ---------------- rendering ----------------
let creatureSprites = { player: [null, null, null], enemy: [null, null, null] };
let handSprites = [], endBtn = null, bannerText = null;

function panel(x, y, w, h, alpha = .72) {
  const g = new PIXI.Graphics();
  g.lineStyle(2, 0xc8862e, .8); g.beginFill(0x120c06, alpha); g.drawRoundedRect(x, y, w, h, 16); g.endFill();
  return g;
}
function hpPips(x, y, hp, maxHp, color) {
  const c = new PIXI.Container();
  for (let i = 0; i < maxHp; i++) {
    const col = i % 10, row = Math.floor(i / 10);
    const g = new PIXI.Graphics();
    const lit = i < hp;
    g.lineStyle(1.2, lit ? 0xffe9b0 : 0x554433, 1); g.beginFill(lit ? color : 0x2a2118, lit ? 1 : .8);
    g.drawEllipse(0, 0, 6.5, 8.5); g.endFill();
    g.x = x + col * 17; g.y = y + row * 20;
    c.addChild(g);
  }
  return c;
}
function energyPips(x, y, energy, maxEnergy) {
  const c = new PIXI.Container();
  for (let i = 0; i < 5; i++) {
    const g = new PIXI.Graphics(); const lit = i < energy, cap = i < maxEnergy;
    g.lineStyle(1.4, lit ? 0xffe9b0 : 0x775522, 1); g.beginFill(lit ? 0xffb347 : cap ? 0x5c3a14 : 0x241a10, 1);
    g.drawPolygon([0, -11, 8, 4, 3, 11, -3, 11, -8, 4]); g.endFill();
    g.x = x + i * 24; g.y = y; c.addChild(g);
  }
  return c;
}

function refresh() {
  laneLayer.removeChildren(); creatureLayer.removeChildren(); handLayer.removeChildren(); oppLayer.removeChildren(); hudLayer.removeChildren();
  creatureSprites = { player: [null, null, null], enemy: [null, null, null] }; handSprites = [];
  const P = G.player, E = G.enemy; if (!P) return;
  if (G.mode === 'title') return;

  // lane slots
  const names = ['CHANNEL I', 'CHANNEL II', 'CHANNEL III'];
  for (let i = 0; i < 3; i++) {
    for (const [side, y] of [['enemy', ENEMY_Y], ['player', PLAYER_Y]]) {
      const g = new PIXI.Graphics();
      const sel = G.selected >= 0 && G.mode === 'play' && !G.busy;
      const targetable = sel && canTargetLane(P.hand[G.selected], i);
      g.lineStyle(targetable ? 4 : 2, targetable ? 0xffd98a : 0x9a7434, targetable ? .95 : .65);
      g.beginFill(side === 'enemy' ? 0x1b1440 : 0x2a1608, .55);
      g.drawRoundedRect(LANE_X[i] - 104, y - 92, 208, 184, 18); g.endFill();
      // water shimmer lines inside slot
      g.lineStyle(2, 0x7fe6f2, .16);
      for (let r = 0; r < 4; r++) {
        g.moveTo(LANE_X[i] - 84, y - 58 + r * 38);
        for (let x = -84; x <= 84; x += 14) g.lineTo(LANE_X[i] + x, y - 58 + r * 38 + Math.sin(x / 20 + r * 2 + i) * 4);
      }
      g.eventMode = 'static'; g.cursor = targetable ? 'pointer' : 'default';
      g.on('pointerdown', () => { audio(); onLane(i); });
      laneLayer.addChild(g);
    }
    const lab = txt(names[i], 15, '#ffd98a'); lab.anchor.set(.5); lab.x = LANE_X[i]; lab.y = 352; laneLayer.addChild(lab);
  }

  // creatures in lanes
  for (const side of ['enemy', 'player']) {
    const S = side === 'enemy' ? E : P, y = side === 'enemy' ? ENEMY_Y : PLAYER_Y;
    for (let i = 0; i < 3; i++) {
      const card = S.lanes[i]; if (!card) continue;
      const sp = new PIXI.Sprite(cardTex[card.def.id]);
      sp.anchor.set(.5); sp.width = 118; sp.height = 165; sp.x = LANE_X[i]; sp.y = y;
      sp.eventMode = 'static'; sp.cursor = 'pointer';
      sp.on('pointerdown', () => { audio(); onLane(i); });
      creatureLayer.addChild(sp); creatureSprites[side][i] = sp;
      // live atk/hp badges over printed ones
      const badge = (bx, val, base, col) => {
        const g = new PIXI.Graphics();
        g.lineStyle(2.4, 0xffe9b0, 1); g.beginFill(col, 1); g.drawCircle(bx, y + 66, 17); g.endFill();
        creatureLayer.addChild(g);
        const t = txt(String(val), 21, val > base ? '#a8ffc8' : val < base ? '#ffb0b0' : '#ffffff');
        t.anchor.set(.5); t.x = bx; t.y = y + 67; creatureLayer.addChild(t);
      };
      badge(LANE_X[i] - 44, card.atk, card.def.atk, 0xc73a10);
      badge(LANE_X[i] + 44, card.hp, card.def.hp, 0xa1122a);
    }
  }

  // opponent hand (backs)
  const nE = E.hand.length;
  for (let i = 0; i < nE; i++) {
    const sp = new PIXI.Sprite(backTex); sp.anchor.set(.5);
    sp.width = 66; sp.height = 92;
    sp.x = 640 + (i - (nE - 1) / 2) * 56; sp.y = 62; sp.rotation = (i - (nE - 1) / 2) * .07;
    oppLayer.addChild(sp);
  }
  const oppLab = txt(`Ferryman's hand · ${nE}`, 14, '#cdb4ff'); oppLab.anchor.set(.5); oppLab.x = 640; oppLab.y = 122; oppLayer.addChild(oppLab);

  // player hand
  const n = P.hand.length;
  for (let i = 0; i < n; i++) {
    const card = P.hand[i];
    const sp = new PIXI.Sprite(cardTex[card.def.id]); sp.anchor.set(.5, .5);
    const sel = i === G.selected, hov = i === G.hover;
    const scale = sel || hov ? 1.14 : 1;
    sp.width = 126 * scale; sp.height = 176 * scale;
    sp.x = 640 + (i - (n - 1) / 2) * 122;
    sp.y = sel ? 668 : hov ? 682 : 706;
    sp.rotation = sel || hov ? 0 : (i - (n - 1) / 2) * .045;
    sp.alpha = card.def.cost > P.energy && G.mode === 'play' ? .62 : 1;
    sp.eventMode = 'static'; sp.cursor = 'pointer'; sp.zIndex = sel ? 10 : i;
    sp.on('pointerover', () => { if (G.hover !== i) { G.hover = i; refresh(); } });
    sp.on('pointerout', () => { if (G.hover === i) { G.hover = -1; refresh(); } });
    sp.on('pointerdown', () => { audio(); onCard(i); });
    handLayer.addChild(sp); handSprites.push(sp);
    const kb = new PIXI.Graphics();
    kb.lineStyle(1.6, 0xffd98a, .9); kb.beginFill(0x120c06, .88);
    kb.drawCircle(sp.x - sp.width / 2 + 13, sp.y - sp.height / 2 + 13, 11); kb.endFill();
    handLayer.addChild(kb);
    const key = txt(String(i + 1), 14, '#ffe9b0'); key.anchor.set(.5);
    key.x = sp.x - sp.width / 2 + 13; key.y = sp.y - sp.height / 2 + 14; key.zIndex = 11; handLayer.addChild(key);
  }
  handLayer.sortableChildren = true;

  // tooltip for hovered/selected card
  const tipIdx = G.selected >= 0 ? G.selected : G.hover;
  if (tipIdx >= 0 && P.hand[tipIdx] && G.mode === 'play') {
    const d = P.hand[tipIdx].def;
    const tx = 1062, ty = 470;
    hudLayer.addChild(panel(tx, ty, 204, 132, .88));
    const t1 = txt(d.name, 19, '#ffe9b0'); t1.anchor.set(.5, 0); t1.x = tx + 102; t1.y = ty + 8; hudLayer.addChild(t1);
    const t2 = new PIXI.Text(`${d.suit} ${d.kind === 'spell' ? 'Spell' : 'Creature'} · Cost ${d.cost}` + (d.kind === 'creature' ? ` · ${d.atk}⚔ ${d.hp}♥` : ''),
      { fontFamily: 'Georgia, serif', fontSize: 14.5, fill: SUITS[d.suit].soft, align: 'center', wordWrap: true, wordWrapWidth: 188 });
    t2.anchor.set(.5, 0); t2.x = tx + 102; t2.y = ty + 36; hudLayer.addChild(t2);
    const t3 = new PIXI.Text(d.text, { fontFamily: 'Georgia, serif', fontSize: 14.5, fill: '#f4e8cc', align: 'center', wordWrap: true, wordWrapWidth: 188, lineHeight: 19 });
    t3.anchor.set(.5, 0); t3.x = tx + 102; t3.y = ty + 60; hudLayer.addChild(t3);
  }

  // ---- HUD panels ----
  // Ferryman (top-left)
  hudLayer.addChild(panel(16, 14, 214, 196));
  const fp = new PIXI.Sprite(portraitTextureCache.ferryman); fp.anchor.set(.5); fp.width = 92; fp.height = 92; fp.x = 70; fp.y = 66; hudLayer.addChild(fp);
  const fn = txt('THE FERRYMAN', 19, '#cdb4ff'); fn.x = 122; fn.y = 30; hudLayer.addChild(fn);
  const fh = txt(`${E.hp} ♥`, 30, '#ffb0b0'); fh.x = 126; fh.y = 58; hudLayer.addChild(fh);
  hudLayer.addChild(hpPips(34, 128, Math.max(E.hp, 0), E.maxHp, 0xc9a6ff));
  const fe = txt(`Ember ${E.energy}/${E.maxEnergy} · Deck ${E.deck.length}`, 14.5, '#cdb4ff', false); fe.x = 30; fe.y = 178; hudLayer.addChild(fe);

  // Player (bottom-left)
  hudLayer.addChild(panel(16, 566, 214, 220));
  const pp = new PIXI.Sprite(portraitTextureCache.player); pp.anchor.set(.5); pp.width = 92; pp.height = 92; pp.x = 70; pp.y = 624; hudLayer.addChild(pp);
  const pn = txt('LANTERN KEEPER', 17, '#ffd98a'); pn.x = 120; pn.y = 588; hudLayer.addChild(pn);
  const ph = txt(`${P.hp} ♥`, 30, '#ffb0b0'); ph.x = 124; ph.y = 614; hudLayer.addChild(ph);
  hudLayer.addChild(hpPips(34, 684, Math.max(P.hp, 0), P.maxHp, 0xffb347));
  const pe = txt('Ember', 15, '#ffd98a'); pe.x = 30; pe.y = 730; hudLayer.addChild(pe);
  hudLayer.addChild(energyPips(104, 740, P.energy, P.maxEnergy));
  const pd = txt(`Deck ${P.deck.length} · Hand ${P.hand.length}`, 14.5, '#f4e8cc', false); pd.x = 30; pd.y = 758; hudLayer.addChild(pd);

  // turn banner + message (top centre, under opponent hand)
  const bn = txt(G.mode === 'play' ? `— Night ${G.turn} · ${G.busy ? "Ferryman's crossing…" : 'Your turn'} —` : '', 20, '#ffe9b0');
  bn.anchor.set(.5); bn.x = 640; bn.y = 146; hudLayer.addChild(bn); bannerText = bn;
  const msg = new PIXI.Text(G.message, { fontFamily: 'Georgia, serif', fontSize: 16.5, fill: '#f4e8cc', align: 'center', wordWrap: true, wordWrapWidth: 560, stroke: 'rgba(10,6,2,.9)', strokeThickness: 3 });
  msg.anchor.set(.5, 0); msg.x = 640; msg.y = 550; hudLayer.addChild(msg);

  // right column: end turn, log, help, mute
  const canEnd = G.mode === 'play' && !G.busy;
  const btn = new PIXI.Graphics();
  btn.lineStyle(3, canEnd ? 0xffd98a : 0x775522, 1); btn.beginFill(canEnd ? 0xa83a10 : 0x3a2a1a, .96);
  btn.drawRoundedRect(1062, 250, 204, 64, 16); btn.endFill();
  btn.eventMode = 'static'; btn.cursor = canEnd ? 'pointer' : 'default';
  btn.on('pointerdown', () => { audio(); endTurn(); });
  hudLayer.addChild(btn); endBtn = btn;
  const bt = txt('END TURN ⚔', 23, canEnd ? '#fff7e0' : '#9a8a72'); bt.anchor.set(.5); bt.x = 1164; bt.y = 274; hudLayer.addChild(bt);
  const bs = txt('clash, then the Ferryman plays', 13, '#f4e8cc', false); bs.anchor.set(.5); bs.x = 1164; bs.y = 300; hudLayer.addChild(bs);

  hudLayer.addChild(panel(1062, 330, 204, 122, .6));
  const lt = txt('River log', 15, '#ffd98a'); lt.x = 1076; lt.y = 338; hudLayer.addChild(lt);
  G.log.slice(0, 3).forEach((line, i) => {
    const t = new PIXI.Text('· ' + line, { fontFamily: 'Georgia, serif', fontSize: 13, fill: '#e8dcc0', wordWrap: true, wordWrapWidth: 182, lineHeight: 16 });
    t.x = 1076; t.y = 362 + i * 33; hudLayer.addChild(t);
  });

  const help = new PIXI.Text('Click a card, then a channel.\nKeys 1–5 select · Q W E channel\nSpace end turn · R restart · M ' + (muted ? 'unmute' : 'mute'),
    { fontFamily: 'Georgia, serif', fontSize: 13.5, fill: 'rgba(244,232,204,.85)', lineHeight: 19, stroke: 'rgba(10,6,2,.8)', strokeThickness: 2 });
  help.x = 1062; help.y = 622; hudLayer.addChild(help);
  const mb = txt(muted ? '🔇 sound off (M)' : '🔊 sound on (M)', 15, '#ffd98a');
  mb.x = 1062; mb.y = 700; mb.eventMode = 'static'; mb.cursor = 'pointer';
  mb.on('pointerdown', () => { muted = !muted; refresh(); });
  hudLayer.addChild(mb);
  const rb = txt('↻ restart (R)', 15, '#ffd98a');
  rb.x = 1062; rb.y = 728; rb.eventMode = 'static'; rb.cursor = 'pointer';
  rb.on('pointerdown', () => { audio(); startGame(); });
  hudLayer.addChild(rb);
}
const portraitTextureCache = { ferryman: portraitTexture('ferryman'), player: portraitTexture('player') };

// ---------------- rules ----------------
function canTargetLane(card, lane) {
  if (!card) return false;
  const d = card.def, P = G.player, E = G.enemy;
  if (d.cost > P.energy) return false;
  if (d.kind === 'creature') return !P.lanes[lane];
  if (d.spell === 'bolt') return true;
  if (d.spell === 'kindle') return !!P.lanes[lane];
  if (d.spell === 'mend') return true;
  return false; // wave / drift are instant
}
function onCard(i) {
  if (G.mode !== 'play' || G.busy) return;
  const card = G.player.hand[i]; if (!card) return;
  if (card.def.cost > G.player.energy) { sfx.error(); say(`Not enough ember for ${card.def.name} (cost ${card.def.cost}).`); refresh(); return; }
  if (card.def.kind === 'spell' && (card.def.spell === 'wave' || card.def.spell === 'drift')) { castInstant(i); return; }
  G.selected = G.selected === i ? -1 : i; sfx.select();
  say(G.selected >= 0 ? `${card.def.name} chosen — now pick a channel (Q / W / E).` : 'Your turn.');
  refresh();
}
async function onLane(lane) {
  if (G.mode !== 'play' || G.busy || G.selected < 0) return;
  const i = G.selected, card = G.player.hand[i];
  if (!canTargetLane(card, lane)) { sfx.error(); say(card.def.kind === 'creature' ? 'That channel is already held — pick an empty one.' : 'That spell needs a different target.'); refresh(); return; }
  G.selected = -1; G.busy = true;
  await playCard(G.player, i, lane, true);
  G.busy = false; refresh(); checkEnd();
}
async function castInstant(i) {
  G.busy = true; G.selected = -1;
  await playCard(G.player, i, -1, true);
  G.busy = false; refresh(); checkEnd();
}

async function playCard(side, handIdx, lane, isPlayer) {
  const gen = GEN;
  const card = side.hand[handIdx], d = card.def;
  side.energy -= d.cost; side.hand.splice(handIdx, 1);
  const foe = isPlayer ? G.enemy : G.player;
  const foeY = isPlayer ? ENEMY_Y : PLAYER_Y, ownY = isPlayer ? PLAYER_Y : ENEMY_Y;
  if (!isPlayer) { // show the Ferryman's card face-up briefly
    const sp = new PIXI.Sprite(cardTex[d.id]); sp.anchor.set(.5); sp.width = 150; sp.height = 210;
    sp.x = 640; sp.y = 110; sp.alpha = 0; fxLayer.addChild(sp);
    await tween(.22, k => { sp.alpha = k; sp.y = 110 + k * 60; });
    say(`The Ferryman plays ${d.name}.`); refresh();
    await wait(620);
    await tween(.2, k => { sp.alpha = 1 - k; });
    sp.destroy();
    if (gen !== GEN) return;
  }
  if (d.kind === 'creature') {
    side.lanes[lane] = card; sfx.play(); refresh();
    const sp = creatureSprites[isPlayer ? 'player' : 'enemy'][lane];
    if (sp) { const y0 = sp.y; sp.y = y0 + (isPlayer ? 90 : -90); sp.alpha = 0;
      await tween(.34, k => { sp.y = y0 + (isPlayer ? 90 : -90) * (1 - k); sp.alpha = k; const s = .7 + .3 * k; sp.scale.set(s * 118 / 240, s * 165 / 336); });
      sp.scale.set(118 / 240, 165 / 336); }
    burst(LANE_X[lane], ownY, 0xffc46b, 18, 140);
    say(`${isPlayer ? 'You summon' : 'Ferryman summons'} ${d.name} in channel ${['I', 'II', 'III'][lane]}.`);
  } else {
    sfx.spell();
    if (d.spell === 'bolt') {
      const target = foe.lanes[lane];
      burst(LANE_X[lane], target ? foeY : (isPlayer ? 66 : 624), 0xff8a3d, 34, 260); shake = Math.max(shake, 7);
      if (target) { target.hp -= 3; floatText(LANE_X[lane], foeY - 70, '-3', '#ffb0a0', 40); say(`Flare Bolt scorches ${target.def.name} for 3.`); }
      else { foe.hp -= 3; floatText(70, isPlayer ? 40 : 592, '-3', '#ffb0a0', 40); sfx.hurt(); say(`Flare Bolt strikes ${isPlayer ? 'the Ferryman' : 'you'} for 3!`); }
      cleanupDead();
    } else if (d.spell === 'wave') {
      for (let l = 0; l < 3; l++) { const t = foe.lanes[l]; burst(LANE_X[l], foeY, 0x7fe6f2, 20, 200); if (t) { t.hp -= 2; floatText(LANE_X[l], foeY - 70, '-2', '#a8e8f8', 36); } }
      shake = Math.max(shake, 6); say('Rising Wave crashes over every enemy creature for 2.'); cleanupDead();
    } else if (d.spell === 'mend') {
      const own = side.lanes[lane];
      if (own && own.hp < own.maxHp) { own.hp = Math.min(own.maxHp, own.hp + 4); floatText(LANE_X[lane], ownY - 70, '+4', '#a8ffc8', 38); burst(LANE_X[lane], ownY, 0xa8ffc8, 24, 150); say(`Mend Lanterns restores ${own.def.name}.`); }
      else { side.hp = Math.min(side.maxHp, side.hp + 4); floatText(70, isPlayer ? 592 : 40, '+4', '#a8ffc8', 38); burst(70, isPlayer ? 624 : 66, 0xa8ffc8, 24, 150); say(`Mend Lanterns relights ${isPlayer ? 'your' : "the Ferryman's"} lanterns (+4).`); }
      sfx.heal();
    } else if (d.spell === 'kindle') {
      const own = side.lanes[lane];
      if (own) { own.atk += 2; own.hp += 2; own.maxHp += 2; floatText(LANE_X[lane], ownY - 70, '+2/+2', '#ffd98a', 36); burst(LANE_X[lane], ownY, 0xffb347, 28, 180); say(`Kindle Spirit sets ${own.def.name} ablaze (+2/+2).`); }
    } else if (d.spell === 'drift') {
      drawCards(side, 2); sfx.draw(); floatText(isPlayer ? 640 : 640, isPlayer ? 600 : 140, '+2 cards', '#a8e8f8', 30);
      say(`${isPlayer ? 'You draw' : 'The Ferryman draws'} 2 cards from the river.`);
    }
    await wait(420);
  }
  refresh();
}
function cleanupDead() {
  for (const S of [G.player, G.enemy]) for (let l = 0; l < 3; l++)
    if (S.lanes[l] && S.lanes[l].hp <= 0) { burst(LANE_X[l], S === G.player ? PLAYER_Y : ENEMY_Y, 0xffd98a, 30, 220); S.lanes[l] = null; }
}

async function clash() {
  const gen = GEN;
  say('⚔ The channels clash!'); refresh(); await wait(480);
  if (gen !== GEN) return;
  for (let l = 0; l < 3; l++) {
    const a = G.player.lanes[l], b = G.enemy.lanes[l];
    if (!a && !b) continue;
    const as = creatureSprites.player[l], bs = creatureSprites.enemy[l];
    // lunge toward each other / toward the hero
    await tween(.22, k => {
      if (as) as.y = PLAYER_Y - k * (b ? 56 : 150);
      if (bs) bs.y = ENEMY_Y + k * (a ? 56 : 150);
    });
    sfx.clash(); shake = Math.max(shake, 8);
    burst(LANE_X[l], 352, 0xffe9b0, 30, 280);
    if (a && b) {
      a.hp -= b.atk; b.hp -= a.atk;
      floatText(LANE_X[l] - 40, PLAYER_Y - 78, `-${b.atk}`, '#ffb0a0', 38);
      floatText(LANE_X[l] + 40, ENEMY_Y - 78, `-${a.atk}`, '#ffb0a0', 38);
    } else if (a) {
      G.enemy.hp -= a.atk; sfx.hurt();
      floatText(70, 40, `-${a.atk}`, '#ffb0a0', 42); burst(70, 66, 0xff8a5c, 26, 220);
      say(`${a.def.name} crosses unblocked — Ferryman loses ${a.atk} lanterns!`);
    } else if (b) {
      G.player.hp -= b.atk; sfx.hurt();
      floatText(70, 592, `-${b.atk}`, '#ffb0a0', 42); burst(70, 624, 0xff8a5c, 26, 220);
      say(`${b.def.name} crosses unblocked — you lose ${b.atk} lanterns!`);
    }
    await tween(.24, k => {
      if (as) as.y = PLAYER_Y - (b ? 56 : 150) * (1 - k);
      if (bs) bs.y = ENEMY_Y + (a ? 56 : 150) * (1 - k);
    });
    cleanupDead(); refresh();
    if (checkEnd() || gen !== GEN) return;
    await wait(300);
    if (gen !== GEN) return;
  }
}

async function aiTurn() {
  const gen = GEN;
  const E = G.enemy, P = G.player;
  say("The Ferryman considers the river…"); refresh(); await wait(650);
  let guard = 0;
  while (guard++ < 8 && gen === GEN) {
    // heal if desperate
    let idx = E.hand.findIndex(c => c.def.spell === 'mend' && c.def.cost <= E.energy);
    if (idx >= 0 && E.hp <= 8) { await playCard(E, idx, 0, false); if (checkEnd()) return; continue; }
    // bolt a killable / threatening creature, else face if lethal-ish
    idx = E.hand.findIndex(c => c.def.spell === 'bolt' && c.def.cost <= E.energy);
    if (idx >= 0) {
      let lane = P.lanes.findIndex(c => c && c.hp <= 3 && c.atk >= 3);
      if (lane < 0 && P.hp <= 6) lane = P.lanes.findIndex(c => !c);
      if (lane >= 0) { await playCard(E, idx, lane, false); if (checkEnd()) return; continue; }
    }
    idx = E.hand.findIndex(c => c.def.spell === 'wave' && c.def.cost <= E.energy);
    if (idx >= 0 && P.lanes.filter(c => c).length >= 2) { await playCard(E, idx, -1, false); if (checkEnd()) return; continue; }
    // play the biggest affordable creature into the weakest channel
    const creatures = E.hand.map((c, i) => [c, i]).filter(([c]) => c.def.kind === 'creature' && c.def.cost <= E.energy)
      .sort((a, b) => (b[0].def.cost - a[0].def.cost) || (b[0].atk - a[0].atk));
    const empty = [0, 1, 2].filter(l => !E.lanes[l]);
    if (creatures.length && empty.length) {
      empty.sort((x, y) => ((P.lanes[x]?.atk || 0) - (P.lanes[y]?.atk || 0)));
      // prefer a channel where we out-trade, else block the biggest threat
      let lane = empty.find(l => P.lanes[l] && creatures[0][0].atk >= P.lanes[l].hp) ?? empty[empty.length - 1];
      await playCard(E, creatures[0][1], lane, false); if (checkEnd()) return; continue;
    }
    idx = E.hand.findIndex(c => c.def.spell === 'kindle' && c.def.cost <= E.energy);
    const ownLanes = [0, 1, 2].filter(l => E.lanes[l]);
    if (idx >= 0 && ownLanes.length) { ownLanes.sort((x, y) => E.lanes[y].atk - E.lanes[x].atk); await playCard(E, idx, ownLanes[0], false); continue; }
    idx = E.hand.findIndex(c => c.def.spell === 'drift' && c.def.cost <= E.energy);
    if (idx >= 0) { await playCard(E, idx, -1, false); continue; }
    idx = E.hand.findIndex(c => c.def.spell === 'bolt' && c.def.cost <= E.energy);
    if (idx >= 0) { const lane = P.lanes.findIndex(c => c); await playCard(E, idx, lane >= 0 ? lane : 0, false); if (checkEnd()) return; continue; }
    break;
  }
}

async function endTurn() {
  if (G.mode !== 'play' || G.busy) return;
  G.busy = true; G.selected = -1; refresh();
  const gen = GEN;
  await clash();
  if (G.mode !== 'play' || gen !== GEN) return;
  // Ferryman's turn: grow ember, draw, play
  G.enemy.maxEnergy = Math.min(5, G.turn + 1); G.enemy.energy = G.enemy.maxEnergy;
  drawCards(G.enemy, 1); sfx.turn(); refresh();
  await aiTurn();
  if (G.mode !== 'play' || gen !== GEN) return;
  // new night for the player
  G.turn++;
  G.player.maxEnergy = Math.min(5, G.turn); G.player.energy = G.player.maxEnergy;
  drawCards(G.player, 1); sfx.draw();
  G.busy = false;
  say(`Night ${G.turn} — your ember grows to ${G.player.maxEnergy}. Your turn.`);
  refresh();
}

function checkEnd() {
  if (G.mode !== 'play') return true;
  if (G.enemy.hp <= 0 || G.player.hp <= 0) {
    const win = G.enemy.hp <= 0 && G.player.hp > 0;
    G.mode = win ? 'win' : 'loss'; G.busy = false; G.message = '';
    if (win) { sfx.win(); for (let i = 0; i < 6; i++) burst(200 + rng() * 880, 140 + rng() * 380, [0xffc46b, 0xa8ffc8, 0x7fe6f2, 0xff8ab0][i % 4], 36, 300); }
    else sfx.loss();
    refresh(); showEnd(win);
    return true;
  }
  return false;
}

// ---------------- overlays ----------------
function dim(alpha = .62) { const g = new PIXI.Graphics(); g.beginFill(0x050a18, alpha); g.drawRect(0, 0, W, H); g.endFill(); g.eventMode = 'static'; return g; }
function bigButton(x, y, label, fn) {
  const c = new PIXI.Container();
  const g = new PIXI.Graphics();
  g.lineStyle(3, 0xffd98a, 1); g.beginFill(0xa83a10, .97); g.drawRoundedRect(-150, -34, 300, 68, 18); g.endFill();
  const t = txt(label, 27, '#fff7e0'); t.anchor.set(.5);
  c.addChild(g, t); c.x = x; c.y = y; c.eventMode = 'static'; c.cursor = 'pointer';
  c.on('pointerover', () => c.scale.set(1.05)); c.on('pointerout', () => c.scale.set(1));
  c.on('pointerdown', () => { audio(); fn(); });
  return c;
}
function showTitle() {
  overlayLayer.removeChildren();
  overlayLayer.addChild(dim(.45));
  const title = txt('LANTERN TIDE DUEL', 74, '#ffe9b0'); title.anchor.set(.5); title.x = 640; title.y = 150; overlayLayer.addChild(title);
  const sub = txt('a lane card battler on the festival river', 24, '#a8e8f8', false); sub.anchor.set(.5); sub.x = 640; sub.y = 202; overlayLayer.addChild(sub);
  // fanned showcase cards
  ['crane', 'fox', 'guardian', 'serpent', 'owl'].forEach((id, i) => {
    const sp = new PIXI.Sprite(cardTex[id]); sp.anchor.set(.5);
    sp.width = 150; sp.height = 210; sp.x = 640 + (i - 2) * 138; sp.y = 372 + Math.abs(i - 2) * 16; sp.rotation = (i - 2) * .09;
    overlayLayer.addChild(sp);
  });
  const how = new PIXI.Text(
    'You are the Lantern Keeper. The Ferryman guards the far bank — both of you hold 20 lanterns.\n' +
    'Play creatures into the three channels and cast Ember · Tide · Leaf · Stone spells.\n' +
    'End your turn and the channels clash: creatures trade blows, the unblocked strike lanterns.\n' +
    'Ember grows each night, 1 → 5. First to snuff out all 20 lanterns wins the crossing.',
    { fontFamily: 'Georgia, serif', fontSize: 19, fill: '#f4e8cc', align: 'center', lineHeight: 28, stroke: 'rgba(10,6,2,.9)', strokeThickness: 3 });
  how.anchor.set(.5, 0); how.x = 640; how.y = 512; overlayLayer.addChild(how);
  overlayLayer.addChild(bigButton(640, 690, '🏮  BEGIN THE DUEL', () => startGame()));
  const keys = txt('mouse or keys 1–5 + Q/W/E · Space end turn · R restart · M mute', 15, '#cdb4ff', false);
  keys.anchor.set(.5); keys.x = 640; keys.y = 748; overlayLayer.addChild(keys);
}
function showEnd(win) {
  overlayLayer.removeChildren();
  overlayLayer.addChild(dim(.66));
  const title = txt(win ? '🏮 THE RIVER IS YOURS' : '🌑 THE LANTERNS GO OUT', 58, win ? '#ffe9b0' : '#cdb4ff');
  title.anchor.set(.5); title.x = 640; title.y = 250; overlayLayer.addChild(title);
  const line = txt(win
    ? `The Ferryman bows and poles away into the mist. Your lanterns still burn: ${Math.max(G.player.hp, 0)} of 20, after ${G.turn} nights.`
    : `The Ferryman collects the last of your light. He keeps ${Math.max(G.enemy.hp, 0)} lanterns after ${G.turn} nights.`,
    21, '#f4e8cc', false);
  line.anchor.set(.5); line.x = 640; line.y = 322; overlayLayer.addChild(line);
  const pp = new PIXI.Sprite(portraitTextureCache[win ? 'player' : 'ferryman']);
  pp.anchor.set(.5); pp.width = 190; pp.height = 190; pp.x = 640; pp.y = 452; overlayLayer.addChild(pp);
  overlayLayer.addChild(bigButton(640, 620, '↻  DUEL AGAIN (R)', () => startGame()));
}

// ---------------- keyboard ----------------
addEventListener('keydown', e => {
  audio();
  const k = e.key.toLowerCase();
  if (k === 'm') { muted = !muted; refresh(); return; }
  if (k === 'r') { startGame(); return; }
  if (G.mode === 'title' && (k === 'enter' || k === ' ')) { startGame(); return; }
  if (G.mode !== 'play') return;
  if (k >= '1' && k <= '5') onCard(parseInt(k, 10) - 1);
  else if (k === 'q') onLane(0); else if (k === 'w') onLane(1); else if (k === 'e') onLane(2);
  else if (k === ' ') { e.preventDefault(); endTurn(); }
  else if (k === 'escape') { G.selected = -1; refresh(); }
});

// ---------------- staged screenshots ----------------
function inst(id, atk, hp) { const d = DEF[id]; return { def: d, atk: atk ?? d.atk ?? 0, hp: hp ?? d.hp ?? 0, maxHp: d.hp ?? 0, uid: 1 }; }
function stageShot(kind) {
  G.player = newSide(); G.enemy = newSide();
  G.player.deck = G.player.deck.slice(0, 13); G.enemy.deck = G.enemy.deck.slice(0, 12);
  if (kind === 'start') {
    G.mode = 'title'; G.player.hand = []; G.enemy.hand = [];
    say(''); refresh(); showTitle();
    for (let i = 0; i < 46; i++) { ambientEmber(); const p = particles[particles.length - 1]; p.g.y = rng() * H; p.g.x = rng() * W; }
    return;
  }
  G.mode = 'play'; G.turn = 6; G.busy = false;
  G.player.hp = kind === 'loss' ? 0 : 14; G.enemy.hp = kind === 'win' ? 0 : 11;
  G.player.energy = 3; G.player.maxEnergy = 5; G.enemy.energy = 2; G.enemy.maxEnergy = 5;
  G.player.lanes = [inst('fox', 5, 2), inst('stag'), inst('koi', 1, 2)];
  G.enemy.lanes = [inst('crab', 2, 1), inst('owl'), inst('moth')];
  G.player.hand = [inst('crane'), inst('bolt'), inst('kindle'), inst('serpent'), inst('mend')];
  G.enemy.hand = [inst('fox'), inst('wave'), inst('turtle'), inst('drift')];
  G.selected = kind === 'play' ? 1 : -1;
  say(kind === 'play' ? 'Flare Bolt chosen — now pick a channel (Q / W / E).' : '');
  G.log = ['Ember Fox crosses unblocked — Ferryman loses 5 lanterns!', 'The Ferryman plays Moon Owl.', 'Kindle Spirit sets Ember Fox ablaze (+2/+2).'];
  refresh();
  for (let i = 0; i < 60; i++) { ambientEmber(); const p = particles[particles.length - 1]; p.g.y = rng() * H; p.g.x = rng() * W; }
  if (kind === 'play') {
    burst(LANE_X[0], 352, 0xffe9b0, 26, 240); burst(LANE_X[1], 352, 0x7fe6f2, 18, 200); burst(LANE_X[2], ENEMY_Y, 0xff8a3d, 16, 180);
    floatText(LANE_X[0] + 46, ENEMY_Y - 84, '-5', '#ffb0a0', 42);
    floatText(LANE_X[1] - 46, PLAYER_Y - 84, '-4', '#ffb0a0', 38);
    floatText(70, 40, '-5', '#ffb0a0', 40);
    floatText(LANE_X[2], PLAYER_Y - 84, '+4', '#a8ffc8', 34);
  }
  if (kind === 'win') { G.mode = 'win'; for (let i = 0; i < 6; i++) burst(220 + rng() * 840, 150 + rng() * 360, [0xffc46b, 0xa8ffc8, 0x7fe6f2, 0xff8ab0][i % 4], 34, 280); refresh(); showEnd(true); }
  if (kind === 'loss') { G.mode = 'loss'; refresh(); showEnd(false); }
}

if (SHOT) stageShot(SHOT);
else { G.player = newSide(); G.enemy = newSide(); drawCards(G.player, 4); drawCards(G.enemy, 4); say(''); refresh(); showTitle(); }
document.getElementById('status').textContent = 'Lantern Tide Duel loaded.';

window.__ltd = G; // state handle for automated checks
