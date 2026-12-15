// paint.js — small canvas drawing helpers shared by every scene painter.
// All art in Twin Lanterns is drawn with these primitives at run time;
// the game ships no image files and makes no network requests.

export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function verticalGradient(ctx, x, y, w, h, stops) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function cloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [30, 6, 20], [-30, 8, 18], [8, -12, 20], [-12, -8, 16]]) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function bird(ctx, x, y, scale, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

export function tree(ctx, x, groundY, height, leaf, trunk, rand) {
  ctx.fillStyle = trunk;
  ctx.fillRect(x - 4, groundY - height * 0.42, 8, height * 0.42);
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const dist = height * (0.16 + rand() * 0.14);
    circle(ctx, x + Math.cos(angle) * dist, groundY - height * 0.62 + Math.sin(angle) * dist * 0.8,
      height * (0.15 + rand() * 0.08), leaf);
  }
  circle(ctx, x, groundY - height * 0.66, height * 0.2, leaf);
}

export function lampPost(ctx, x, groundY, height, lit, glowColor) {
  line(ctx, x, groundY, x, groundY - height, '#2c2f3a', 5);
  line(ctx, x, groundY - height, x + 16, groundY - height - 8, '#2c2f3a', 4);
  if (lit) {
    const glow = ctx.createRadialGradient(x + 18, groundY - height - 4, 2, x + 18, groundY - height - 4, 46);
    glow.addColorStop(0, glowColor);
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 30, groundY - height - 52, 96, 96);
  }
  roundRect(ctx, x + 10, groundY - height - 16, 16, 22, 4, lit ? '#ffd98a' : '#8b93a7');
  polygon(ctx, [[x + 7, groundY - height - 16], [x + 29, groundY - height - 16], [x + 18, groundY - height - 26]], '#2c2f3a');
}

export function person(ctx, x, groundY, height, coat, skin, hatColor) {
  const headR = height * 0.11;
  circle(ctx, x, groundY - height + headR, headR, skin);
  if (hatColor) {
    ctx.fillStyle = hatColor;
    ctx.fillRect(x - headR * 1.5, groundY - height + headR * 0.55, headR * 3, 3.5);
    ctx.fillRect(x - headR * 0.9, groundY - height - headR * 0.35, headR * 1.8, headR * 0.95);
  }
  polygon(ctx, [
    [x - height * 0.16, groundY], [x - height * 0.1, groundY - height * 0.72],
    [x + height * 0.1, groundY - height * 0.72], [x + height * 0.16, groundY],
  ], coat);
  line(ctx, x - height * 0.1, groundY - height * 0.66, x - height * 0.24, groundY - height * 0.34, coat, height * 0.07);
  line(ctx, x + height * 0.1, groundY - height * 0.66, x + height * 0.24, groundY - height * 0.34, coat, height * 0.07);
}

export function cat(ctx, x, groundY, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, groundY - 9, 17, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x + 16, groundY - 17, 8.5, color);
  polygon(ctx, [[x + 10, groundY - 23], [x + 13, groundY - 31], [x + 16, groundY - 23]], color);
  polygon(ctx, [[x + 18, groundY - 24], [x + 22, groundY - 31], [x + 24, groundY - 22]], color);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x - 18, groundY - 14, 11, Math.PI * 0.4, Math.PI * 1.5);
  ctx.stroke();
  circle(ctx, x + 19, groundY - 18, 1.6, '#10131f');
}

export function boat(ctx, x, waterY, scale, hull, sail) {
  polygon(ctx, [
    [x - 52 * scale, waterY], [x + 52 * scale, waterY],
    [x + 36 * scale, waterY + 20 * scale], [x - 36 * scale, waterY + 20 * scale],
  ], hull);
  line(ctx, x, waterY, x, waterY - 78 * scale, '#4a3423', 4 * scale);
  polygon(ctx, [[x + 3 * scale, waterY - 76 * scale], [x + 3 * scale, waterY - 6 * scale], [x + 42 * scale, waterY - 6 * scale]], sail);
  polygon(ctx, [[x - 3 * scale, waterY - 66 * scale], [x - 3 * scale, waterY - 6 * scale], [x - 32 * scale, waterY - 6 * scale]], sail);
}

export function bunting(ctx, x1, y1, x2, y2, sag, colors, flags) {
  ctx.strokeStyle = 'rgba(30,30,40,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < flags; i++) {
    const t = (i + 0.5) / flags;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    polygon(ctx, [[px - 8, py], [px + 8, py], [px, py + 17]], colors[i % colors.length]);
  }
}

export function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function text(ctx, value, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}
