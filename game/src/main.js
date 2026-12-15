// main.js — Twin Lanterns, a spot-the-difference game.
// Two near-identical harbour pictures sit side by side. Click (or aim the
// keyboard crosshair and press Enter) on either panel where they differ:
// found differences are ringed on both pictures, a counter tracks how many
// remain, the clock is always ticking, wrong clicks cost time, and hints
// are precious. Six scenes raise the count from 7 differences to 12.

import { LEVELS, DIFFERENCES, PANEL_W, PANEL_H, paintScene, levelName } from './scenes.js';
import { circle, ring, roundRect, line, text, star } from './paint.js';
import { playFound, playMiss, playHint, playTick, playWin, playLose, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280;
const H = 800;
const PANEL_Y = 118;
const LEFT_X = 24;
const RIGHT_X = 656;
const MISS_PENALTY = 8;

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const game = {
  state: 'title',
  level: 0,
  found: new Set(),
  timeLeft: 0,
  score: 0,
  levelScore: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 0,
  hintId: null,
  hintUntil: 0,
  toast: '',
  toastUntil: 0,
  flashes: [],
  particles: [],
  crosshair: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, active: false },
  hover: null,
  magnifier: false,
  comboUntil: 0,
  stars: [],
  lastTickSecond: -1,
  startedAt: 0,
};

function levelDiffs() {
  return LEVELS[game.level].diffs;
}

function remaining() {
  return levelDiffs().length - game.found.size;
}

function startLevel(index, keepScore = true) {
  game.level = Math.max(0, Math.min(LEVELS.length - 1, index));
  game.found = new Set();
  game.timeLeft = LEVELS[game.level].time;
  game.hintsLeft = LEVELS[game.level].hints;
  game.hintId = null;
  game.streak = 0;
  game.mistakes = 0;
  game.levelScore = 0;
  game.flashes = [];
  game.particles = [];
  game.lastTickSecond = -1;
  game.state = 'playing';
  game.startedAt = performance.now();
  if (!keepScore) game.score = 0;
  showToast(`Level ${game.level + 1}: ${levelName(game.level)} — find ${levelDiffs().length} differences`);
}

function showToast(message, seconds = 2.6) {
  game.toast = message;
  game.toastUntil = performance.now() + seconds * 1000;
}

function panelOrigin(panel) {
  return panel === 0 ? LEFT_X : RIGHT_X;
}

function toPanelCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * W;
  const y = ((clientY - rect.top) / rect.height) * H;
  for (let panel = 0; panel < 2; panel++) {
    const px = x - panelOrigin(panel);
    const py = y - PANEL_Y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) return { panel, x: px, y: py };
  }
  return null;
}

function burst(panel, x, y, color) {
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2;
    const speed = 40 + Math.random() * 90;
    game.particles.push({
      panel, x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      life: 0.75, maxLife: 0.75, color,
    });
  }
}

function markAt(panel, x, y) {
  if (game.state !== 'playing') return;
  for (const id of levelDiffs()) {
    if (game.found.has(id)) continue;
    const diff = DIFFERENCES[id];
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= diff.r) {
      game.found.add(id);
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      const gained = 100 + (game.streak - 1) * 25;
      game.score += gained;
      game.levelScore += gained;
      if (game.hintId === id) game.hintId = null;
      burst(0, diff.x, diff.y, '#7be495');
      burst(1, diff.x, diff.y, '#ffd166');
      if (game.streak >= 3) game.comboUntil = performance.now() + 1500;
      showToast(`Found! ${diff.label}  (+${gained})`);
      playFound(game.streak);
      if (remaining() === 0) finishLevel();
      return;
    }
  }
  // A miss: time penalty, streak reset, red cross where you clicked.
  game.mistakes += 1;
  game.streak = 0;
  game.timeLeft = Math.max(0, game.timeLeft - MISS_PENALTY);
  game.flashes.push({ panel, x, y, until: performance.now() + 650 });
  showToast(`Not there — minus ${MISS_PENALTY} seconds`, 1.6);
  playMiss();
  if (game.timeLeft <= 0) loseLevel();
}

function useHint() {
  if (game.state !== 'playing') return;
  if (game.hintsLeft <= 0) {
    showToast('No hints left on this level', 1.6);
    return;
  }
  const unfound = levelDiffs().filter((id) => !game.found.has(id));
  if (unfound.length === 0) return;
  game.hintsLeft -= 1;
  game.hintId = unfound[Math.floor(Math.random() * unfound.length)];
  game.hintUntil = performance.now() + 2400;
  game.score = Math.max(0, game.score - 40);
  showToast('Hint: watch the pulsing ring (−40)', 2);
  playHint();
}

function finishLevel() {
  const timeBonus = Math.round(game.timeLeft) * 5;
  game.score += timeBonus;
  game.levelScore += timeBonus;
  const clean = game.mistakes === 0;
  const stars = clean && game.hintsLeft === LEVELS[game.level].hints ? 3 : game.mistakes <= 2 ? 2 : 1;
  game.stars[game.level] = Math.max(game.stars[game.level] || 0, stars);
  game.state = game.level === LEVELS.length - 1 ? 'campaignComplete' : 'levelComplete';
  game.timeBonus = timeBonus;
  game.earnedStars = stars;
  playWin();
}

function loseLevel() {
  game.state = 'gameOver';
  playLose();
}

function update(dt, now) {
  if (game.state === 'playing' && !shotMode) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      playTick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      loseLevel();
    }
  }
  game.flashes = game.flashes.filter((flash) => flash.until > now);
  for (const particle of game.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 190 * dt;
  }
  game.particles = game.particles.filter((particle) => particle.life > 0);
}

function drawPanel(panel, now) {
  const x = panelOrigin(panel);
  ctx.save();
  ctx.translate(x, PANEL_Y);
  const variant = panel === 1 ? new Set(levelDiffs()) : new Set();
  paintScene(ctx, game.level, variant);
  // Found markers ring the difference on BOTH pictures.
  for (const id of game.found) {
    const diff = DIFFERENCES[id];
    const pulse = 1 + Math.sin(now / 320) * 0.045;
    ring(ctx, diff.x, diff.y, (diff.r * 0.72 + 6) * pulse, 'rgba(20,60,34,0.55)', 7);
    ring(ctx, diff.x, diff.y, (diff.r * 0.72 + 6) * pulse, '#3ddc84', 3.6);
    circle(ctx, diff.x + diff.r * 0.55, diff.y - diff.r * 0.55, 11, '#1d7a4a');
    line(ctx, diff.x + diff.r * 0.55 - 5, diff.y - diff.r * 0.55, diff.x + diff.r * 0.55 - 1.5, diff.y - diff.r * 0.55 + 4, '#ffffff', 2.6);
    line(ctx, diff.x + diff.r * 0.55 - 1.5, diff.y - diff.r * 0.55 + 4, diff.x + diff.r * 0.55 + 5.5, diff.y - diff.r * 0.55 - 4.5, '#ffffff', 2.6);
  }
  // Hint pulse.
  if (game.hintId && now < game.hintUntil && !game.found.has(game.hintId)) {
    const diff = DIFFERENCES[game.hintId];
    const t = (now % 800) / 800;
    ring(ctx, diff.x, diff.y, 20 + t * 54, `rgba(255,170,40,${1 - t * 0.7})`, 5);
    ring(ctx, diff.x, diff.y, 17, 'rgba(60,36,0,0.55)', 7);
    ring(ctx, diff.x, diff.y, 17, '#ffb020', 4);
    circle(ctx, diff.x, diff.y, 3.4, '#ffb020');
  }
  // Miss flashes.
  for (const flash of game.flashes) {
    if (flash.panel !== panel) continue;
    line(ctx, flash.x - 13, flash.y - 13, flash.x + 13, flash.y + 13, '#ff5964', 5);
    line(ctx, flash.x - 13, flash.y + 13, flash.x + 13, flash.y - 13, '#ff5964', 5);
  }
  // Particles.
  for (const particle of game.particles) {
    if (particle.panel !== panel) continue;
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    circle(ctx, particle.x, particle.y, 3.4, particle.color);
  }
  ctx.globalAlpha = 1;
  // Hover ring / keyboard crosshair.
  if (game.state === 'playing' && game.hover && game.hover.panel === panel) {
    ring(ctx, game.hover.x, game.hover.y, 24, 'rgba(255,255,255,0.85)', 2.2);
    circle(ctx, game.hover.x, game.hover.y, 2.2, 'rgba(255,255,255,0.9)');
  }
  if (game.state === 'playing' && game.crosshair.active && game.crosshair.panel === panel) {
    const { x: cx, y: cy } = game.crosshair;
    ring(ctx, cx, cy, 26, '#ffd166', 2.6);
    line(ctx, cx - 34, cy, cx - 14, cy, '#ffd166', 2.6);
    line(ctx, cx + 14, cy, cx + 34, cy, '#ffd166', 2.6);
    line(ctx, cx, cy - 34, cx, cy - 14, '#ffd166', 2.6);
    line(ctx, cx, cy + 14, cx, cy + 34, '#ffd166', 2.6);
  }
  ctx.restore();
  // Panel frame and label.
  ctx.strokeStyle = 'rgba(255,214,150,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x - 2, PANEL_Y - 2, PANEL_W + 4, PANEL_H + 4, 10);
  ctx.stroke();
  roundRect(ctx, x + 14, PANEL_Y + 12, 118, 30, 15, 'rgba(16,19,31,0.72)');
  text(ctx, panel === 0 ? 'ORIGINAL' : 'TWIN', x + 73, PANEL_Y + 28, 16, '#ffe9c4');
}

function drawHeader(now) {
  text(ctx, 'TWIN LANTERNS', 24, 34, 30, '#ffd98a', 'left');
  text(ctx, 'spot the difference', 26, 62, 17, '#aeb6d8', 'left', 'normal');
  text(ctx, `Level ${game.level + 1}/${LEVELS.length} · ${levelName(game.level)}`, 322, 34, 19, '#f2ead8', 'left');
  // Progress dots for every difference in this level.
  levelDiffs().forEach((id, i) => {
    const x = 336 + i * 26;
    if (game.found.has(id)) {
      circle(ctx, x, 64, 8, '#3ddc84');
      line(ctx, x - 3.5, 64, x - 1, 67, '#0e2e1c', 2.2);
      line(ctx, x - 1, 67, x + 4, 60.5, '#0e2e1c', 2.2);
    } else {
      ring(ctx, x, 64, 8, 'rgba(255,233,196,0.65)', 2);
    }
  });
  // The big remaining counter the whole hunt revolves around.
  const left = remaining();
  roundRect(ctx, 560, 16, 168, 72, 16, left === 0 ? '#1d7a4a' : '#26305a');
  text(ctx, String(left), 604, 52, 46, '#ffffff');
  text(ctx, left === 1 ? 'DIFFERENCE' : 'DIFFERENCES', 672, 40, 15, '#ffe9c4');
  text(ctx, 'LEFT TO FIND', 672, 62, 15, '#ffe9c4');
  if (game.streak >= 3 && now < game.comboUntil) {
    roundRect(ctx, 560, 92, 168, 26, 13, '#e4572e');
    text(ctx, `${game.streak} IN A ROW!`, 644, 106, 16, '#ffffff');
  }
  // Timer bar.
  const total = LEVELS[game.level].time;
  const frac = Math.max(0, game.timeLeft / total);
  roundRect(ctx, 748, 24, 240, 20, 10, '#232946');
  roundRect(ctx, 748, 24, Math.max(20, 240 * frac), 20, 10, game.timeLeft <= 15 ? '#ff5964' : '#f2b134');
  const secs = Math.max(0, Math.ceil(game.timeLeft));
  text(ctx, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 868, 64, 24, game.timeLeft <= 15 ? '#ff8a94' : '#f2ead8');
  text(ctx, `Score ${game.score}`, 1012, 34, 22, '#f2ead8', 'left');
  text(ctx, `Hints ${'●'.repeat(game.hintsLeft)}${'○'.repeat(Math.max(0, LEVELS[game.level].hints - game.hintsLeft))}   Streak ${game.streak}`, 1012, 64, 17, '#aeb6d8', 'left', 'normal');
  if (game.state === 'playing' && now < game.toastUntil) {
    text(ctx, game.toast, W / 2, 100, 19, '#ffe9c4');
  }
}

function drawFooter() {
  text(ctx,
    'Click a difference on either picture   ·   Arrows + Enter aim   ·   Tab switch picture   ·   H hint   ·   Z magnifier   ·   P pause   ·   R restart   ·   M mute',
    W / 2, 692, 17, '#8f97b8', 'center', 'normal');
  // Level select pips with earned stars.
  LEVELS.forEach((level, i) => {
    const x = W / 2 + (i - (LEVELS.length - 1) / 2) * 118;
    roundRect(ctx, x - 54, 714, 108, 56, 12, i === game.level ? '#33407a' : '#1c2242');
    text(ctx, `${i + 1} · ${levelName(i).split(' ')[0]}`, x, 734, 15, i === game.level ? '#ffffff' : '#aeb6d8');
    const earned = game.stars[i] || 0;
    for (let s = 0; s < 3; s++) star(ctx, x - 22 + s * 22, 756, 8, s < earned ? '#ffd166' : 'rgba(255,255,255,0.18)');
  });
}

function drawOverlay(now) {
  if (game.state === 'playing') return;
  ctx.fillStyle = 'rgba(10,12,24,0.62)';
  ctx.fillRect(0, PANEL_Y, W, PANEL_H);
  const cx = W / 2;
  if (game.state === 'title') {
    roundRect(ctx, cx - 380, 196, 760, 420, 22, 'rgba(22,27,52,0.96)');
    text(ctx, 'TWIN LANTERNS', cx, 262, 54, '#ffd98a');
    text(ctx, 'Two harbour pictures. A handful of quiet lies.', cx, 306, 21, '#c9d2ee', 'center', 'normal');
    const lines = [
      'Find every difference between the ORIGINAL and its TWIN.',
      'Click either picture where they disagree — found spots ring in green.',
      'Wrong clicks cost 8 seconds. Hints (H) pulse a ring, for 40 points.',
      'Six scenes, dawn to snowfall, 7 differences growing to 12.',
      'Keyboard: arrows aim, Enter marks, Tab switches picture.',
    ];
    lines.forEach((lineText, i) => text(ctx, lineText, cx, 352 + i * 34, 19, '#f2ead8', 'center', 'normal'));
    const pulse = 0.75 + Math.sin(now / 280) * 0.25;
    ctx.globalAlpha = pulse;
    text(ctx, 'Click anywhere — or press Enter — to begin', cx, 562, 23, '#ffd166');
    ctx.globalAlpha = 1;
  } else if (game.state === 'paused') {
    text(ctx, 'PAUSED', cx, 380, 56, '#ffd98a');
    text(ctx, 'Press P or click to keep hunting', cx, 430, 21, '#f2ead8', 'center', 'normal');
  } else if (game.state === 'levelComplete' || game.state === 'campaignComplete') {
    roundRect(ctx, cx - 330, 226, 660, 360, 22, 'rgba(22,27,52,0.96)');
    text(ctx, game.state === 'campaignComplete' ? 'EVERY LANTERN LIT!' : 'SCENE COMPLETE!', cx, 292, 44, '#ffd98a');
    for (let s = 0; s < 3; s++) {
      star(ctx, cx - 56 + s * 56, 352, 26, s < (game.earnedStars || 0) ? '#ffd166' : 'rgba(255,255,255,0.16)');
    }
    text(ctx, `All ${levelDiffs().length} differences found · time bonus +${game.timeBonus || 0}`, cx, 408, 21, '#f2ead8', 'center', 'normal');
    text(ctx, `Mistakes ${game.mistakes} · best streak ${game.bestStreak} · score ${game.score}`, cx, 442, 19, '#c9d2ee', 'center', 'normal');
    text(ctx, game.state === 'campaignComplete'
      ? 'You spotted them all. Press R to play the harbour again.'
      : 'Press N or click for the next scene', cx, 512, 22, '#ffd166');
  } else if (game.state === 'gameOver') {
    roundRect(ctx, cx - 330, 246, 660, 320, 22, 'rgba(22,27,52,0.96)');
    text(ctx, 'THE LANTERNS DIM…', cx, 322, 44, '#ff8a94');
    text(ctx, `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in ${levelName(game.level)}.`, cx, 382, 21, '#f2ead8', 'center', 'normal');
    text(ctx, `Score ${game.score} · mistakes ${game.mistakes}`, cx, 420, 19, '#c9d2ee', 'center', 'normal');
    text(ctx, 'Press R or click to try this scene again', cx, 492, 22, '#ffd166');
  }
}

// Magnifier lens (Z): repaints the hovered panel off-screen and shows a
// 2x circular crop under the cursor, for hunting the sneakiest spots.
const lensCanvas = document.createElement('canvas');
lensCanvas.width = PANEL_W;
lensCanvas.height = PANEL_H;

function drawMagnifier() {
  if (!game.magnifier || !game.hover || game.state !== 'playing') return;
  const lensCtx = lensCanvas.getContext('2d');
  const variant = game.hover.panel === 1 ? new Set(levelDiffs()) : new Set();
  paintScene(lensCtx, game.level, variant);
  for (const id of game.found) {
    const diff = DIFFERENCES[id];
    ring(lensCtx, diff.x, diff.y, diff.r * 0.72 + 6, '#3ddc84', 3.6);
  }
  const cx = panelOrigin(game.hover.panel) + game.hover.x;
  const cy = PANEL_Y + game.hover.y;
  const radius = 92;
  const zoom = 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    lensCanvas,
    game.hover.x - radius / zoom, game.hover.y - radius / zoom,
    (radius * 2) / zoom, (radius * 2) / zoom,
    cx - radius, cy - radius, radius * 2, radius * 2,
  );
  ctx.restore();
  ring(ctx, cx, cy, radius, '#ffd98a', 3.4);
  ring(ctx, cx, cy, radius + 5, 'rgba(16,19,31,0.55)', 2);
  line(ctx, cx + radius * 0.72, cy + radius * 0.72, cx + radius + 26, cy + radius + 26, '#8a5a3b', 9);
}

function draw(now) {
  verticalBackground();
  drawHeader(now);
  drawPanel(0, now);
  drawPanel(1, now);
  drawMagnifier();
  drawFooter();
  drawOverlay(now);
}

function verticalBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#171c36');
  grad.addColorStop(1, '#0d1020');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt, now);
  draw(now);
  requestAnimationFrame(frame);
}

// ---- Input ---------------------------------------------------------------
canvas.addEventListener('mousemove', (event) => {
  game.hover = toPanelCoords(event.clientX, event.clientY);
});
canvas.addEventListener('mouseleave', () => { game.hover = null; });
canvas.addEventListener('click', (event) => {
  if (game.state === 'title') { startLevel(0, false); return; }
  if (game.state === 'paused') { game.state = 'playing'; return; }
  if (game.state === 'levelComplete') { startLevel(game.level + 1); return; }
  if (game.state === 'campaignComplete') { startLevel(0, false); return; }
  if (game.state === 'gameOver') { startLevel(game.level); return; }
  const spot = toPanelCoords(event.clientX, event.clientY);
  if (spot) markAt(spot.panel, spot.x, spot.y);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { setMuted(!isMuted()); showToast(isMuted() ? 'Sound off' : 'Sound on', 1.2); return; }
  if (game.state === 'title' && (key === 'enter' || key === ' ')) { startLevel(0, false); return; }
  if (key === 'p' && (game.state === 'playing' || game.state === 'paused')) {
    game.state = game.state === 'playing' ? 'paused' : 'playing';
    return;
  }
  if (key === 'r') { startLevel(game.state === 'campaignComplete' ? 0 : game.level, game.state !== 'campaignComplete'); return; }
  if (key === 'n' && game.state === 'levelComplete') { startLevel(game.level + 1); return; }
  if (key >= '1' && key <= '6') { startLevel(Number(key) - 1); return; }
  if (game.state !== 'playing') return;
  if (key === 'h') { useHint(); return; }
  if (key === 'z') {
    game.magnifier = !game.magnifier;
    showToast(game.magnifier ? 'Magnifier on — hover to inspect' : 'Magnifier off', 1.4);
    return;
  }
  if (key === 'tab') {
    event.preventDefault();
    game.crosshair.panel = 1 - game.crosshair.panel;
    game.crosshair.active = true;
    return;
  }
  const step = event.shiftKey ? 42 : 14;
  if (key === 'arrowleft') { game.crosshair.x = Math.max(8, game.crosshair.x - step); game.crosshair.active = true; event.preventDefault(); }
  if (key === 'arrowright') { game.crosshair.x = Math.min(PANEL_W - 8, game.crosshair.x + step); game.crosshair.active = true; event.preventDefault(); }
  if (key === 'arrowup') { game.crosshair.y = Math.max(8, game.crosshair.y - step); game.crosshair.active = true; event.preventDefault(); }
  if (key === 'arrowdown') { game.crosshair.y = Math.min(PANEL_H - 8, game.crosshair.y + step); game.crosshair.active = true; event.preventDefault(); }
  if (key === 'enter' || key === ' ') {
    if (game.crosshair.active) markAt(game.crosshair.panel, game.crosshair.x, game.crosshair.y);
    event.preventDefault();
  }
});

// ---- Screenshot staging (?shot=…) ----------------------------------------
// Deterministic poses for the entry screenshots: real game states, staged
// through the same code paths a player uses.
function stageShot() {
  const level = Number(params.get('level') || 4);
  startLevel(level, false);
  const preFound = Number(params.get('found') || 4);
  levelDiffs().slice(0, preFound).forEach((id) => game.found.add(id));
  game.streak = preFound;
  game.score = 1250;
  game.timeLeft = 74;
  if (shotMode === 'title') game.state = 'title';
  if (shotMode === 'hint') {
    game.hintId = levelDiffs()[preFound];
    game.hintUntil = performance.now() + 60000;
    game.hintsLeft = Math.max(0, game.hintsLeft - 1);
    showToast('Hint: watch the pulsing ring (−40)', 60);
  }
  if (shotMode === 'complete') {
    levelDiffs().forEach((id) => game.found.add(id));
    game.mistakes = 1;
    game.bestStreak = levelDiffs().length;
    finishLevel();
  }
  if (shotMode === 'play') showToast('Found! The lighthouse beam switched on  (+175)', 60);
}

if (shotMode) stageShot();
requestAnimationFrame(frame);
