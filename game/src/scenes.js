// scenes.js — the six Twin Lanterns pictures and their hidden differences.
// Each level paints one detailed harbor-town scene twice. The right-hand
// panel repaints with a set of "variant" flags switched on; every flag is
// one spot-the-difference target with a position, a forgiving radius and
// a plain-English label shown when it is found.

import {
  seededRandom, verticalGradient, circle, ring, roundRect, polygon, line,
  cloud, bird, tree, lampPost, person, cat, boat, bunting, star, text,
} from './paint.js';

export const PANEL_W = 600;
export const PANEL_H = 540;

// Every difference the painter knows how to flip, in panel coordinates.
export const DIFFERENCES = {
  sun:      { x: 92,  y: 78,  r: 44, label: 'The sun turned into a moon' },
  cloud:    { x: 318, y: 64,  r: 46, label: 'An extra cloud drifted in' },
  birds:    { x: 438, y: 92,  r: 44, label: 'Two more birds joined the flock' },
  balloon:  { x: 168, y: 148, r: 38, label: 'A balloon appeared' },
  flag:     { x: 205, y: 118, r: 36, label: 'The tower flag changed colour' },
  bunting:  { x: 352, y: 158, r: 44, label: 'The bunting changed colours' },
  beam:     { x: 500, y: 168, r: 46, label: 'The lighthouse beam switched on' },
  stripes:  { x: 528, y: 262, r: 42, label: 'The lighthouse stripes changed' },
  clock:    { x: 205, y: 216, r: 40, label: 'The clock shows a different time' },
  smoke:    { x: 138, y: 238, r: 42, label: 'Chimney smoke appeared' },
  window:   { x: 332, y: 350, r: 40, label: 'A window went dark' },
  sign:     { x: 398, y: 396, r: 42, label: 'The shop sign changed' },
  apples:   { x: 478, y: 352, r: 46, label: 'The tree grew red apples' },
  lamp:     { x: 66,  y: 372, r: 42, label: 'The street lamp went out' },
  coat:     { x: 262, y: 452, r: 42, label: 'Her coat changed colour' },
  cat:      { x: 452, y: 464, r: 40, label: 'The cat wandered off' },
  barrels:  { x: 548, y: 452, r: 40, label: 'A barrel is missing' },
  sail:     { x: 112, y: 470, r: 48, label: 'The boat sail changed colour' },
  flowers:  { x: 330, y: 506, r: 46, label: 'The flower bed changed colour' },
  fountain: { x: 352, y: 452, r: 42, label: 'The fountain stopped' },
};

const THEMES = [
  { name: 'Harbour Dawn', sky: ['#ffd9a0', '#ffb37e', '#ff8f6b'], hill: '#7a5c7e', sea: '#3e7ea6',
    ground: '#8a6a52', roofs: ['#a63d40', '#8c4a56', '#b3563e', '#7d4a63'], walls: ['#f2d8b3', '#eec9a3', '#f6e3c2', '#e8b98d'],
    leaf: '#4e7a4a', dark: false, season: 'spring' },
  { name: 'Market Morning', sky: ['#aee3ff', '#cdeffd', '#eaf9ff'], hill: '#6f9a72', sea: '#2f8fb8',
    ground: '#9a7d5c', roofs: ['#c2504a', '#d97b4f', '#a63d40', '#c96a4a'], walls: ['#fdf0d5', '#f7e3ba', '#fff6e0', '#f2d8b3'],
    leaf: '#3f8a4c', dark: false, season: 'summer' },
  { name: 'Blossom Lane', sky: ['#ffe3ee', '#ffd3e2', '#fff0e6'], hill: '#8a7a9e', sea: '#5a9ec4',
    ground: '#8f7460', roofs: ['#9e4a63', '#b3566e', '#8c4a56', '#a63d5e'], walls: ['#fff1e6', '#ffe4d6', '#fdf0d5', '#f7e3ba'],
    leaf: '#e58bb1', dark: false, season: 'blossom' },
  { name: 'Lantern Dusk', sky: ['#3b3f6e', '#6e4a7e', '#c96a6e'], hill: '#33355c', sea: '#2c4a72',
    ground: '#5c4a52', roofs: ['#5e3448', '#6e3a4a', '#54304a', '#63384a'], walls: ['#c9a98a', '#bfa07e', '#d6b48f', '#c2a181'],
    leaf: '#33503e', dark: true, season: 'dusk' },
  { name: 'Festival Night', sky: ['#141a38', '#232a52', '#3a3468'], hill: '#1e2444', sea: '#1c3358',
    ground: '#463e52', roofs: ['#46304e', '#52384e', '#3e2c4a', '#4c3450'], walls: ['#a98a6e', '#9e7f66', '#b39472', '#a3866a'],
    leaf: '#274434', dark: true, season: 'night' },
  { name: 'Snowfall Quay', sky: ['#b8cfe8', '#d6e6f5', '#f2f7fc'], hill: '#8fa8c4', sea: '#4a7ea6',
    ground: '#e8eef4', roofs: ['#7a4a56', '#8c5a5e', '#6e4250', '#84525a'], walls: ['#f2e8da', '#ecdfcc', '#f6eee0', '#e8d8c2'],
    leaf: '#4a6e5e', dark: false, season: 'snow' },
];

export const LEVELS = [
  { theme: 0, time: 150, hints: 3, diffs: ['sun', 'flag', 'window', 'cat', 'sail', 'lamp', 'birds'] },
  { theme: 1, time: 150, hints: 3, diffs: ['cloud', 'clock', 'sign', 'coat', 'barrels', 'apples', 'bunting', 'flowers'] },
  { theme: 2, time: 140, hints: 3, diffs: ['balloon', 'smoke', 'stripes', 'fountain', 'cat', 'window', 'flag', 'sail', 'birds'] },
  { theme: 3, time: 140, hints: 2, diffs: ['beam', 'lamp', 'sign', 'clock', 'coat', 'barrels', 'cloud', 'apples', 'bunting', 'flowers'] },
  { theme: 4, time: 130, hints: 2, diffs: ['sun', 'beam', 'stripes', 'balloon', 'fountain', 'cat', 'window', 'smoke', 'flag', 'sail', 'birds'] },
  { theme: 5, time: 130, hints: 2, diffs: ['cloud', 'clock', 'sign', 'coat', 'barrels', 'apples', 'lamp', 'bunting', 'flowers', 'cat', 'window', 'birds'] },
];

export function levelName(index) {
  return THEMES[LEVELS[index].theme].name;
}

function paintSky(ctx, theme, variant, rand) {
  verticalGradient(ctx, 0, 0, PANEL_W, 400, [[0, theme.sky[0]], [0.6, theme.sky[1]], [1, theme.sky[2]]]);
  if (theme.dark) {
    for (let i = 0; i < 70; i++) {
      const x = rand() * PANEL_W;
      const y = rand() * 260;
      circle(ctx, x, y, 1 + rand() * 1.6, 'rgba(255,244,214,0.85)');
    }
  }
  // Sun, or a crescent moon when the variant flips it.
  if (variant.has('sun')) {
    circle(ctx, 92, 78, 30, '#f4ecd8');
    circle(ctx, 106, 68, 26, theme.sky[0]);
    star(ctx, 140, 52, 7, '#ffe9a8');
    star(ctx, 58, 128, 6, '#ffe9a8');
  } else {
    const glow = ctx.createRadialGradient(92, 78, 6, 92, 78, 84);
    glow.addColorStop(0, theme.dark ? 'rgba(244,236,216,0.9)' : 'rgba(255,214,120,0.95)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 190, 190);
    circle(ctx, 92, 78, theme.dark ? 27 : 32, theme.dark ? '#f4ecd8' : '#ffd166');
    if (theme.dark) { circle(ctx, 84, 70, 5, '#ddd2b8'); circle(ctx, 102, 88, 4, '#ddd2b8'); }
  }
  const cloudColor = theme.dark ? 'rgba(70,76,120,0.8)' : 'rgba(255,255,255,0.88)';
  cloud(ctx, 250, 58, 0.9, cloudColor);
  cloud(ctx, 478, 44, 0.7, cloudColor);
  cloud(ctx, 130, 150, 0.55, cloudColor);
  if (variant.has('cloud')) cloud(ctx, 318, 64, 1.05, cloudColor);
  const birdColor = theme.dark ? '#c9d2ee' : '#3a445e';
  bird(ctx, 408, 96, 1, birdColor);
  bird(ctx, 446, 78, 0.8, birdColor);
  bird(ctx, 472, 108, 0.7, birdColor);
  if (variant.has('birds')) {
    bird(ctx, 428, 122, 0.9, birdColor);
    bird(ctx, 492, 84, 0.75, birdColor);
  }
  if (variant.has('balloon')) {
    circle(ctx, 168, 138, 24, '#e4572e');
    polygon(ctx, [[152, 120], [184, 120], [168, 162]], 'rgba(255,255,255,0.35)');
    line(ctx, 168, 162, 168, 188, '#3a445e', 1.6);
    roundRect(ctx, 160, 188, 16, 12, 2, '#8a5a3b');
  }
}

function paintHillsAndSea(ctx, theme, rand) {
  ctx.fillStyle = theme.hill;
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(120, 258, 260, 318);
  ctx.quadraticCurveTo(400, 368, 600, 300);
  ctx.lineTo(600, 430);
  ctx.lineTo(0, 430);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = rand() * PANEL_W;
    const y = 300 + rand() * 70;
    polygon(ctx, [[x - 7, y], [x + 7, y], [x, y - 22 - rand() * 14]], theme.leaf);
  }
}

function house(ctx, theme, x, baseY, w, h, roof, wall, litWindows, variant, isWindowHouse) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, baseY - h, w, h);
  polygon(ctx, [[x - 8, baseY - h], [x + w + 8, baseY - h], [x + w / 2, baseY - h - 42]], roof);
  if (theme.season === 'snow') {
    polygon(ctx, [[x - 8, baseY - h], [x + w + 8, baseY - h], [x + w / 2, baseY - h - 42]], 'rgba(255,255,255,0.0)');
    line(ctx, x - 6, baseY - h - 2, x + w / 2, baseY - h - 42, '#ffffff', 6);
    line(ctx, x + w + 6, baseY - h - 2, x + w / 2, baseY - h - 42, '#ffffff', 6);
  }
  // Door and windows; one named window can go dark as a difference.
  roundRect(ctx, x + w / 2 - 11, baseY - 44, 22, 44, 9, '#5e4030');
  circle(ctx, x + w / 2 + 6, baseY - 22, 2.4, '#ffd98a');
  const cols = Math.max(2, Math.floor(w / 34));
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < cols; col++) {
      const wx = x + 14 + col * ((w - 28) / Math.max(1, cols - 1 || 1));
      const wy = baseY - h + 26 + row * 44;
      if (row === 1 && Math.abs(wx - (x + w / 2)) < 20) continue;
      let lit = litWindows;
      if (isWindowHouse && variant.has('window') && row === 0 && col === cols - 1) lit = false;
      roundRect(ctx, wx - 9, wy - 12, 18, 24, 3, lit ? '#ffd98a' : '#46506e');
      line(ctx, wx, wy - 12, wx, wy + 12, 'rgba(60,44,30,0.6)', 2);
      line(ctx, wx - 9, wy, wx + 9, wy, 'rgba(60,44,30,0.6)', 2);
    }
  }
}

function clockTower(ctx, theme, variant) {
  const x = 178;
  const baseY = 438;
  ctx.fillStyle = theme.walls[1];
  ctx.fillRect(x, 168, 54, baseY - 168);
  polygon(ctx, [[x - 8, 168], [x + 62, 168], [x + 27, 116]], theme.roofs[0]);
  line(ctx, x + 27, 116, x + 27, 96, '#2c2f3a', 3);
  polygon(ctx, [[x + 27, 96], [x + 27, 114], [x + 52, 105]], variant.has('flag') ? '#2a9d8f' : '#e4572e');
  circle(ctx, 205, 216, 27, '#fdf6e3');
  ring(ctx, 205, 216, 27, '#5e4030', 4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 205 + Math.cos(a) * 21, 216 + Math.sin(a) * 21, 1.8, '#5e4030');
  }
  const hourAngle = variant.has('clock') ? -0.4 : 2.25;
  const minuteAngle = variant.has('clock') ? 2.9 : -1.2;
  line(ctx, 205, 216, 205 + Math.cos(hourAngle) * 14, 216 + Math.sin(hourAngle) * 14, '#2c2f3a', 4);
  line(ctx, 205, 216, 205 + Math.cos(minuteAngle) * 20, 216 + Math.sin(minuteAngle) * 20, '#2c2f3a', 3);
  roundRect(ctx, 194, 356, 22, 82, 10, '#5e4030');
  roundRect(ctx, 196, 286, 18, 26, 8, theme.dark ? '#ffd98a' : '#46506e');
}

function lighthouse(ctx, theme, variant) {
  const x = 528;
  if (variant.has('beam')) {
    const beam = ctx.createLinearGradient(x, 168, x - 240, 120);
    beam.addColorStop(0, 'rgba(255,236,170,0.75)');
    beam.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = beam;
    polygon(ctx, [[x - 6, 158], [x - 6, 182], [x - 250, 96]], 'rgba(255,236,170,0.35)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 6, 158); ctx.lineTo(x - 6, 182); ctx.lineTo(x - 250, 96); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 5; i++) {
    const y = 196 + i * 48;
    const wTop = 34 - i * 1.5;
    const wBot = 38 - i * 1.5;
    const stripe = i % 2 === 0
      ? (variant.has('stripes') ? '#2a9d8f' : '#c73e3a')
      : '#fdf6e3';
    polygon(ctx, [[x - wTop / 2, y], [x + wTop / 2, y], [x + wBot / 2, y + 48], [x - wBot / 2, y + 48]], stripe);
  }
  roundRect(ctx, x - 15, 158, 30, 30, 4, theme.dark || variant.has('beam') ? '#ffe9a8' : '#aebdd4');
  polygon(ctx, [[x - 20, 158], [x + 20, 158], [x, 132]], '#2c2f3a');
  roundRect(ctx, x - 9, 396, 18, 40, 8, '#5e4030');
}

function marketStall(ctx, x, baseY, awning, signWord) {
  ctx.fillStyle = '#7a5238';
  ctx.fillRect(x, baseY - 52, 92, 52);
  for (let i = 0; i < 6; i++) {
    polygon(ctx, [[x - 6 + i * 18, baseY - 52], [x + 12 + i * 18, baseY - 52], [x + 3 + i * 18, baseY - 84]],
      i % 2 === 0 ? awning : '#fdf6e3');
  }
  roundRect(ctx, x + 16, baseY - 44, 60, 24, 4, '#fdf6e3');
  text(ctx, signWord, x + 46, baseY - 31, 17, '#5e4030');
  for (let i = 0; i < 5; i++) circle(ctx, x + 12 + i * 17, baseY - 8, 6.5, ['#e4572e', '#f2b134', '#7fb069', '#c73e3a', '#f6d860'][i]);
}

function paintGround(ctx, theme, variant, rand) {
  verticalGradient(ctx, 0, 430, PANEL_W, 62, [[0, theme.ground], [1, theme.ground]]);
  ctx.fillStyle = theme.ground;
  ctx.fillRect(0, 430, PANEL_W, 62);
  if (theme.season === 'snow') {
    ctx.fillStyle = '#f4f8fc';
    ctx.fillRect(0, 430, PANEL_W, 62);
    for (let i = 0; i < 90; i++) circle(ctx, rand() * PANEL_W, rand() * PANEL_H, 1.6 + rand() * 2.2, 'rgba(255,255,255,0.9)');
  }
  for (let i = 0; i < 12; i++) {
    line(ctx, i * 54, 492, i * 54 + 30, 430, 'rgba(40,30,24,0.16)', 2);
  }
  // Water foreground with the little boat.
  verticalGradient(ctx, 0, 492, PANEL_W, 48, [[0, theme.sea], [1, theme.sea]]);
  ctx.fillStyle = theme.sea;
  ctx.fillRect(0, 492, PANEL_W, 48);
  for (let i = 0; i < 22; i++) {
    const x = rand() * PANEL_W;
    const y = 500 + rand() * 34;
    line(ctx, x, y, x + 16 + rand() * 22, y, 'rgba(255,255,255,0.35)', 2);
  }
  boat(ctx, 112, 512, 0.62, '#7a4030', variant.has('sail') ? '#2a9d8f' : '#e4572e');
  boat(ctx, 492, 520, 0.42, '#5e4030', '#fdf6e3');
  // Flower bed along the quay edge.
  const petal = variant.has('flowers') ? '#7b5ea7' : '#e4572e';
  for (let i = 0; i < 16; i++) {
    const x = 258 + i * 10;
    line(ctx, x, 520, x, 508, '#3f7a44', 2);
    circle(ctx, x, 505, 4.6, petal);
    circle(ctx, x, 505, 1.8, '#ffe9a8');
  }
}

function paintFountain(ctx, variant) {
  const x = 352;
  const baseY = 478;
  ctx.fillStyle = '#8b93a7';
  ctx.beginPath();
  ctx.ellipse(x, baseY, 44, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a9ec4';
  ctx.beginPath();
  ctx.ellipse(x, baseY - 3, 38, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9aa3b8';
  ctx.fillRect(x - 5, baseY - 42, 10, 40);
  circle(ctx, x, baseY - 46, 9, '#9aa3b8');
  if (!variant.has('fountain')) {
    ctx.strokeStyle = 'rgba(190,228,255,0.9)';
    ctx.lineWidth = 2.6;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x, baseY - 52);
      ctx.quadraticCurveTo(x + dir * 30, baseY - 66, x + dir * 38, baseY - 6);
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) circle(ctx, x - 34 + i * 10, baseY - 14 - (i % 3) * 5, 2, 'rgba(220,242,255,0.95)');
  }
}

function paintBarrels(ctx, variant) {
  const spots = variant.has('barrels') ? [[532, 478], [566, 478]] : [[516, 478], [542, 478], [566, 478]];
  for (const [x, baseY] of spots) {
    roundRect(ctx, x - 13, baseY - 34, 26, 34, 7, '#8a5a3b');
    line(ctx, x - 13, baseY - 24, x + 13, baseY - 24, '#5e4030', 3);
    line(ctx, x - 13, baseY - 10, x + 13, baseY - 10, '#5e4030', 3);
  }
}

// Paint one panel. `variant` is a Set of difference ids flipped on this side.
export function paintScene(ctx, levelIndex, variant) {
  const theme = THEMES[LEVELS[levelIndex].theme];
  const rand = seededRandom(1234 + levelIndex * 777);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  paintSky(ctx, theme, variant, rand);
  paintHillsAndSea(ctx, theme, rand);
  // Bunting strung from the tower toward the lighthouse.
  const buntColors = variant.has('bunting')
    ? ['#2a9d8f', '#7b5ea7', '#2a9d8f', '#7b5ea7']
    : ['#e4572e', '#f2b134', '#c73e3a', '#f6d860'];
  bunting(ctx, 232, 132, 500, 150, 44, buntColors, 11);
  bunting(ctx, 20, 190, 178, 160, 34, buntColors, 8);
  // Chimney with optional smoke, behind the first house.
  ctx.fillStyle = '#8a5a52';
  ctx.fillRect(128, 252, 20, 44);
  if (variant.has('smoke')) {
    for (let i = 0; i < 5; i++) {
      circle(ctx, 138 + i * 7, 240 - i * 15, 8 + i * 3.4, 'rgba(240,240,245,0.78)');
    }
  }
  house(ctx, theme, 24, 438, 104, 128, theme.roofs[0], theme.walls[0], theme.dark, variant, false);
  house(ctx, theme, 244, 438, 118, 142, theme.roofs[1], theme.walls[2], true, variant, true);
  house(ctx, theme, 404, 438, 96, 118, theme.roofs[2], theme.walls[3], theme.dark, variant, false);
  clockTower(ctx, theme, variant);
  lighthouse(ctx, theme, variant);
  marketStall(ctx, 352, 438, '#c73e3a', variant.has('sign') ? 'PIES' : 'TEA');
  // Trees; the right-hand one can fruit with red apples.
  tree(ctx, 478, 448, 128, theme.leaf, '#5e4030', seededRandom(42));
  if (variant.has('apples')) {
    const appleRand = seededRandom(99);
    for (let i = 0; i < 14; i++) {
      circle(ctx, 478 + (appleRand() - 0.5) * 84, 352 + (appleRand() - 0.5) * 74, 5, '#d62828');
    }
  }
  tree(ctx, 146, 452, 96, theme.leaf, '#5e4030', seededRandom(7));
  lampPost(ctx, 48, 486, 104, !variant.has('lamp'), 'rgba(255,205,110,0.55)');
  lampPost(ctx, 300, 486, 96, true, 'rgba(255,205,110,0.4)');
  paintGround(ctx, theme, variant, rand);
  paintFountain(ctx, variant);
  paintBarrels(ctx, variant);
  // Townsfolk on the promenade.
  person(ctx, 262, 486, 74, variant.has('coat') ? '#2a9d8f' : '#c73e3a', '#e8b98d', '#f2b134');
  person(ctx, 196, 490, 68, '#3a5a8c', '#c98a5e', null);
  person(ctx, 424, 488, 70, '#7b5ea7', '#e8b98d', '#2c2f3a');
  if (!variant.has('cat')) cat(ctx, 452, 482, '#3a3f52');
  ctx.restore();
}
