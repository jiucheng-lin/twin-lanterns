// Twin Lanterns — the four painted scenes. Each scene is drawn twice from
// the same code: variant 0 is the original, variant 1 carries the changes
// listed in its `diffs` (panel coordinates, 560 x 420). A difference is
// only ever a small, fair edit: a colour, a missing bird, one window lit.

export const PANEL_W = 560;
export const PANEL_H = 420;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w || 2; c.lineCap = 'round'; c.stroke();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 22], [24, 4, 17], [-24, 5, 16], [8, -9, 16]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
  rr(c, x - 38 * s, y, 76 * s, 14 * s, 7 * s); c.fill();
}
function bird(c, x, y, s, stroke) {
  c.beginPath();
  c.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.2 * s; c.lineCap = 'round'; c.stroke();
}
function lantern(c, x, y, r, body, glow) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 2, x, y, r * 3.2);
    g.addColorStop(0, 'rgba(255,196,92,0.55)');
    g.addColorStop(1, 'rgba(255,196,92,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r * 3.2, 0, Math.PI * 2); c.fill();
  }
  c.beginPath(); c.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  c.fillStyle = body; c.fill();
  c.strokeStyle = 'rgba(90,30,20,0.35)'; c.lineWidth = 1.4;
  for (const f of [-0.5, 0, 0.5]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(f) * r * 0.82 + 1, r, 0, 0, Math.PI * 2); c.stroke();
  }
  rr(c, x - r * 0.34, y - r - 4, r * 0.68, 6, 2); c.fillStyle = '#7a3b26'; c.fill();
  rr(c, x - r * 0.34, y + r - 2, r * 0.68, 6, 2); c.fill();
  line(c, x, y + r + 4, x, y + r + 14, '#c94f38', 2.5);
}
function pine(c, x, y, s, dark, light) {
  rr(c, x - 4 * s, y - 26 * s, 8 * s, 26 * s, 3 * s); c.fillStyle = '#5a3d2b'; c.fill();
  for (let i = 0; i < 3; i++) {
    const w = (46 - i * 11) * s, top = y - (96 - i * 26) * s;
    poly(c, [[x - w / 2, top + 34 * s], [x + w / 2, top + 34 * s], [x, top]], i % 2 ? light : dark);
  }
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}

// ---------------------------------------------------------------- harbour
function drawHarbour(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, '#2e4a7a'], [0.45, '#e8906f'], [0.62, '#f7c489'], [1, '#f7c489']]);
  c.fillRect(0, 0, 560, 420);
  // sun (diff: ring)
  const sg = c.createRadialGradient(430, 118, 6, 430, 118, 90);
  sg.addColorStop(0, 'rgba(255,224,150,0.95)'); sg.addColorStop(1, 'rgba(255,224,150,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(430, 118, 90, 0, Math.PI * 2); c.fill();
  circle(c, 430, 118, 34, '#ffe9b0');
  if (v === 1) { c.beginPath(); c.arc(430, 118, 44, 0, Math.PI * 2); c.strokeStyle = '#fff3cf'; c.lineWidth = 4; c.stroke(); }
  cloud(c, 110, 66, 1, 'rgba(255,214,190,0.9)');
  cloud(c, 300, 44, 0.7, 'rgba(255,200,180,0.75)');
  if (v === 0) cloud(c, 505, 52, 0.62, 'rgba(255,214,190,0.85)'); // diff: cloud gone
  bird(c, 180, 96, 1, '#33415e'); bird(c, 222, 76, 0.8, '#33415e');
  if (v === 0) bird(c, 262, 104, 0.9, '#33415e'); // diff: third bird
  // distant headland + lighthouse
  poly(c, [[0, 262], [120, 208], [238, 238], [300, 262]], '#4a5d7e');
  const lx = 150;
  poly(c, [[lx - 17, 238], [lx + 17, 238], [lx + 11, 150], [lx - 11, 150]], '#f4ead8');
  c.save(); c.beginPath();
  c.moveTo(lx - 17, 238); c.lineTo(lx + 17, 238); c.lineTo(lx + 11, 150); c.lineTo(lx - 11, 150); c.closePath(); c.clip();
  c.fillStyle = v === 0 ? '#c94f38' : '#2e7d8c'; // diff: stripe colour
  c.fillRect(lx - 20, 176, 40, 17); c.fillRect(lx - 20, 210, 40, 17);
  c.restore();
  rr(c, lx - 13, 132, 26, 20, 3); c.fillStyle = '#33415e'; c.fill();
  circle(c, lx, 142, 6, '#ffe9a8');
  poly(c, [[lx - 16, 132], [lx + 16, 132], [lx, 116]], '#22304a');
  // sea
  c.fillStyle = grad(c, 0, 258, 0, 420, [[0, '#3f7d96'], [1, '#26506e']]);
  c.fillRect(0, 258, 560, 162);
  c.strokeStyle = 'rgba(255,233,176,0.5)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const y = 272 + i * 16, x = 392 + ((i * 37) % 60);
    line(c, x, y, x + 34 - i * 2, y, 'rgba(255,233,176,0.45)', 3);
  }
  c.strokeStyle = 'rgba(220,240,250,0.35)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 83) % 540 + 8, y = 270 + ((i * 47) % 138);
    line(c, x, y, x + 16, y, 'rgba(220,240,250,0.3)', 2);
  }
  // big boat
  const bx = 330, by = 318;
  line(c, bx, by - 118, bx, by - 6, '#5a3d2b', 5);
  poly(c, [[bx + 6, by - 112], [bx + 6, by - 18], [bx + 74, by - 18]], v === 0 ? '#f7efdc' : '#e8b4b8'); // diff: sail tint
  poly(c, [[bx - 6, by - 100], [bx - 6, by - 18], [bx - 56, by - 18]], '#efe3c8');
  if (v === 0) poly(c, [[bx, by - 118], [bx + 30, by - 108], [bx, by - 98]], '#c94f38'); // diff: pennant
  poly(c, [[bx - 78, by], [bx + 84, by], [bx + 58, by + 30], [bx - 52, by + 30]], '#8a4b32');
  rr(c, bx - 78, by - 8, 162, 10, 4); c.fillStyle = '#a85f3d'; c.fill();
  for (let i = 0; i < 4; i++) circle(c, bx - 42 + i * 28, by + 14, 6, i === 2 && v === 1 ? '#ffe9a8' : '#33415e'); // diff: lit porthole
  lantern(c, bx + 66, by - 34, 11, '#e86a4a', true);
  // small boat
  const sx = 96, sy = 356;
  line(c, sx, sy - 62, sx, sy - 4, '#5a3d2b', 4);
  poly(c, [[sx + 5, sy - 58], [sx + 5, sy - 10], [sx + 42, sy - 10]], '#f7efdc');
  poly(c, [[sx - 48, sy], [sx + 52, sy], [sx + 34, sy + 20], [sx - 32, sy + 20]], '#2e7d8c');
  // buoy (diff: colour) + crates on the quay
  circle(c, 500, 372, 13, v === 0 ? '#c94f38' : '#f2c14e');
  rr(c, 487, 366, 26, 7, 3); c.fillStyle = '#f4ead8'; c.fill();
  c.fillStyle = '#6e5138'; c.fillRect(0, 398, 560, 22);
  for (const [x, y, s] of [[24, 366, 34], [62, 374, 26], [470, 368, 30]]) {
    rr(c, x, y, s, s, 3); c.fillStyle = '#9a6b44'; c.fill();
    c.strokeStyle = '#6e4a2e'; c.lineWidth = 2; c.strokeRect(x + 3, y + 3, s - 6, s - 6);
    line(c, x + 3, y + 3, x + s - 3, y + s - 3, '#6e4a2e', 2);
  }
  if (v === 1) { // diff: fish sign on the quay post
    rr(c, 196, 344, 6, 56, 2); c.fillStyle = '#5a3d2b'; c.fill();
    rr(c, 172, 318, 54, 28, 5); c.fillStyle = '#f4ead8'; c.fill();
    c.beginPath(); c.ellipse(196, 332, 15, 8, 0, 0, Math.PI * 2); c.fillStyle = '#2e7d8c'; c.fill();
    poly(c, [[209, 332], [220, 324], [220, 340]], '#2e7d8c');
    circle(c, 188, 330, 2.4, '#f4ead8');
  }
}

// -------------------------------------------------------------- tea house
function drawTeaHouse(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, '#e9dcc3'], [1, '#d9c39c']]);
  c.fillRect(0, 0, 560, 420);
  c.fillStyle = '#b98d5f'; c.fillRect(0, 348, 560, 72);
  c.strokeStyle = 'rgba(110,74,46,0.5)'; c.lineWidth = 2;
  for (let i = 0; i < 6; i++) line(c, 0, 360 + i * 12, 560, 360 + i * 12, 'rgba(110,74,46,0.35)', 2);
  // round window with bamboo
  circle(c, 118, 128, 74, '#cfe0d8');
  c.save(); c.beginPath(); c.arc(118, 128, 74, 0, Math.PI * 2); c.clip();
  c.fillStyle = grad(c, 0, 54, 0, 202, [[0, '#bcd8e8'], [1, '#e8f0dc']]); c.fillRect(44, 54, 148, 148);
  circle(c, 152, 92, 17, '#fff3cf');
  for (const [x, h] of [[74, 150], [96, 168], [150, 158], [172, 140]]) {
    line(c, x, 202, x + 6, 202 - h, '#4e7d52', 6);
    for (let i = 0; i < 4; i++) {
      const y = 202 - h + 18 + i * 30;
      poly(c, [[x + 4, y], [x + 30, y - 10], [x + 8, y + 6]], '#6fa36a');
      poly(c, [[x + 2, y + 8], [x - 22, y - 2], [x, y + 14]], '#5d9159');
    }
  }
  if (v === 0) bird(c, 108, 88, 0.85, '#44586e'); // diff: bird outside
  c.restore();
  c.beginPath(); c.arc(118, 128, 74, 0, Math.PI * 2);
  c.strokeStyle = '#7a4a30'; c.lineWidth = 9; c.stroke();
  line(c, 118, 56, 118, 200, '#7a4a30', 5); line(c, 46, 128, 190, 128, '#7a4a30', 5);
  // hanging scroll (diff: painted branch gains blossom)
  rr(c, 428, 42, 84, 196, 4); c.fillStyle = '#f6efdd'; c.fill();
  c.strokeStyle = '#8a6a48'; c.lineWidth = 3; c.strokeRect(428, 42, 84, 196);
  line(c, 444, 214, 492, 92, '#5a4632', 5);
  line(c, 472, 140, 500, 118, '#5a4632', 3.5);
  line(c, 458, 178, 436, 156, '#5a4632', 3.5);
  const blooms = v === 0 ? [[492, 92], [500, 118], [436, 156], [472, 140]] : [[492, 92], [500, 118], [436, 156], [472, 140], [458, 178], [484, 106]];
  for (const [x, y] of blooms) for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    circle(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, '#e8a7b8');
  }
  for (const [x, y] of blooms) circle(c, x, y, 3, '#c94f6d');
  rr(c, 486, 206, 16, 16, 2); c.fillStyle = '#c94f38'; c.fill();
  // shelf with jars (diff: one jar colour, one jar missing)
  rr(c, 238, 108, 150, 10, 3); c.fillStyle = '#7a4a30'; c.fill();
  const jars = [[258, '#2e7d8c'], [292, '#c94f38'], [326, '#e8b84b'], [358, '#5d9159']];
  jars.forEach(([x, col], i) => {
    if (i === 3 && v === 1) return;
    const fill = i === 1 && v === 1 ? '#7a5aa0' : col;
    rr(c, x - 13, 72, 26, 36, 8); c.fillStyle = fill; c.fill();
    rr(c, x - 9, 64, 18, 10, 4); c.fillStyle = '#5a3d2b'; c.fill();
    circle(c, x, 90, 6, 'rgba(255,255,255,0.35)');
  });
  rr(c, 238, 196, 150, 10, 3); c.fillStyle = '#7a4a30'; c.fill();
  for (let i = 0; i < 5; i++) { // books; diff: one spine colour
    const col = ['#a84a3a', '#2e6d8c', '#c9a13b', '#5d7d4a', '#7a5aa0'][i];
    rr(c, 252 + i * 22, 156, 17, 40, 2);
    c.fillStyle = i === 2 && v === 1 ? '#c94f6d' : col; c.fill();
    line(c, 252 + i * 22, 166, 269 + i * 22, 166, 'rgba(255,255,255,0.5)', 2);
  }
  // lanterns (diff: middle lantern unlit)
  line(c, 60, 0, 60, 34, '#5a3d2b', 3); lantern(c, 60, 58, 19, '#e86a4a', true);
  line(c, 300, 0, 300, 26, '#5a3d2b', 3);
  lantern(c, 300, 48, 17, v === 0 ? '#f2c14e' : '#b8a888', v === 0);
  // table, teapot, cups (diff: steam, cup count)
  rr(c, 120, 292, 320, 18, 6); c.fillStyle = '#7a4a30'; c.fill();
  rr(c, 140, 310, 16, 62, 4); c.fillStyle = '#5f3823'; c.fill();
  rr(c, 404, 310, 16, 62, 4); c.fillStyle = '#5f3823'; c.fill();
  rr(c, 176, 278, 208, 14, 6); c.fillStyle = '#a85f3d'; c.fill();
  c.beginPath(); c.ellipse(252, 256, 42, 27, 0, 0, Math.PI * 2); c.fillStyle = '#33415e'; c.fill();
  poly(c, [[288, 248], [322, 232], [326, 244], [294, 262]], '#33415e');
  c.beginPath(); c.arc(214, 252, 17, Math.PI * 0.6, Math.PI * 1.7); c.strokeStyle = '#33415e'; c.lineWidth = 7; c.stroke();
  circle(c, 252, 228, 7, '#c94f38');
  circle(c, 252, 256, 11, '#e8b84b');
  if (v === 0) {
    c.strokeStyle = 'rgba(120,130,140,0.65)'; c.lineWidth = 3.5; c.lineCap = 'round';
    for (const dx of [-8, 8]) {
      c.beginPath(); c.moveTo(322 + dx, 224);
      c.bezierCurveTo(314 + dx, 206, 330 + dx, 196, 322 + dx, 178); c.stroke();
    }
  }
  const cups = v === 0 ? [332, 366] : [332, 366, 398];
  for (const x of cups) {
    poly(c, [[x - 15, 262], [x + 15, 262], [x + 10, 280], [x - 10, 280]], '#f4ead8');
    c.beginPath(); c.ellipse(x, 262, 15, 4.5, 0, 0, Math.PI * 2); c.fillStyle = '#b5763a'; c.fill();
  }
  // cat asleep (diff: tail tip / ear) + plant (diff: flower)
  c.beginPath(); c.ellipse(96, 330, 46, 24, 0, 0, Math.PI * 2); c.fillStyle = '#e8a25e'; c.fill();
  circle(c, 134, 318, 20, '#e8a25e');
  poly(c, [[120, 304], [124, 288], [134, 300]], '#e8a25e');
  if (v === 0) poly(c, [[140, 300], [150, 286], [152, 304]], '#e8a25e');
  line(c, 126, 320, 134, 320, '#7a4a30', 2.5); line(c, 140, 320, 148, 320, '#7a4a30', 2.5);
  c.beginPath(); c.arc(56, 322, 22, Math.PI * 0.9, Math.PI * 1.9);
  c.strokeStyle = '#e8a25e'; c.lineWidth = 10; c.lineCap = 'round'; c.stroke();
  circle(c, 38, 306, 6, '#f4ead8');
  poly(c, [[478, 348], [530, 348], [520, 300], [488, 300]], '#b0563a');
  rr(c, 474, 290, 60, 14, 5); c.fillStyle = '#c96444'; c.fill();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    line(c, 504, 292, 504 + Math.cos(a) * 52, 292 + Math.sin(a) * 52, '#4e7d52', 5);
    circle(c, 504 + Math.cos(a) * 56, 292 + Math.sin(a) * 56, 9, '#6fa36a');
  }
  if (v === 1) { for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; circle(c, 504 + Math.cos(a) * 8, 232 + Math.sin(a) * 8, 7, '#e8a7b8'); } circle(c, 504, 232, 4.5, '#f2c14e'); }
}

// ------------------------------------------------------------ night market
function drawMarket(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, '#1d2440'], [0.55, '#3a3560'], [1, '#5a4460']]);
  c.fillRect(0, 0, 560, 420);
  // moon (diff: crescent vs full)
  circle(c, 492, 58, 26, '#f7ecc8');
  if (v === 1) circle(c, 478, 50, 22, '#232a4a');
  for (let i = 0; i < 40; i++) {
    const x = (i * 137) % 550 + 5, y = (i * 61) % 150 + 8;
    circle(c, x, y, i % 5 === 0 ? 2 : 1.2, 'rgba(255,244,214,0.8)');
  }
  if (v === 1) star(c, 84, 52, 9, '#ffe9a8'); // diff: bright star
  // rooftops
  poly(c, [[0, 190], [90, 140], [180, 190]], '#2a2f4e');
  poly(c, [[150, 196], [280, 132], [410, 196]], '#232845');
  poly(c, [[380, 192], [480, 146], [560, 192]], '#2a2f4e');
  c.fillStyle = '#2e3358'; c.fillRect(0, 188, 560, 60);
  for (let i = 0; i < 8; i++) {
    const x = 26 + i * 68, lit = !(i === 5 && v === 1); // diff: dark window
    rr(c, x, 194, 24, 20, 3); c.fillStyle = lit ? '#f2c14e' : '#1d2440'; c.fill();
    line(c, x + 12, 194, x + 12, 214, '#2e3358', 3);
  }
  // string lanterns (diff: one colour)
  c.strokeStyle = 'rgba(20,16,30,0.8)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(-6, 96); c.quadraticCurveTo(280, 168, 566, 92); c.stroke();
  const cols = ['#e86a4a', '#f2c14e', '#e8a7b8', '#7fc8a9', '#e86a4a', '#f2c14e', '#e8a7b8'];
  cols.forEach((col, i) => {
    const t = (i + 0.5) / 7, x = -6 + t * 572;
    const y = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 168 + t * t * 92;
    line(c, x, y, x, y + 12, '#14101e', 2);
    lantern(c, x, y + 30, 15, i === 3 && v === 1 ? '#a06ad8' : col, true);
  });
  // ground
  c.fillStyle = '#4a3a4e'; c.fillRect(0, 344, 560, 76);
  c.strokeStyle = 'rgba(255,220,180,0.14)'; c.lineWidth = 2;
  for (let i = 0; i < 10; i++) line(c, i * 62, 420, i * 62 + 90, 344, 'rgba(255,220,180,0.12)', 2);
  // stalls
  const stall = (x, awn, sign) => {
    rr(c, x, 268, 150, 82, 4); c.fillStyle = '#6e4a34'; c.fill();
    rr(c, x - 4, 258, 158, 14, 5); c.fillStyle = '#8a5f3d'; c.fill();
    for (let i = 0; i < 6; i++) {
      poly(c, [[x - 10 + i * 28, 216], [x + 18 + i * 28, 216], [x + 24 + i * 28, 244], [x - 4 + i * 28, 244]], i % 2 ? '#f4ead8' : awn);
    }
    line(c, x + 2, 244, x + 2, 350, '#4a3222', 6); line(c, x + 148, 244, x + 148, 350, '#4a3222', 6);
    c.strokeStyle = 'rgba(60,36,22,0.45)'; c.lineWidth = 2;
    for (let i = 1; i < 5; i++) line(c, x + i * 30, 272, x + i * 30, 346, 'rgba(60,36,22,0.4)', 2);
    rr(c, x + 40, 292, 70, 30, 5); c.fillStyle = '#f7efdc'; c.fill();
    c.strokeStyle = '#7a3b26'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#7a3b26'; c.font = 'bold 16px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sign, x + 75, 308);
  };
  stall(28, '#c94f38', v === 0 ? 'NOODLE' : 'NOODLES'); // diff: sign text
  stall(382, '#2e7d8c', 'FRUIT');
  // noodle stall: bowls + steam pot (diff: bowl count)
  circle(c, 76, 246, 17, '#9aa4ae'); rr(c, 57, 240, 38, 12, 5); c.fillStyle = '#7d8791'; c.fill();
  const bowls = v === 0 ? [118, 146] : [118];
  for (const x of bowls) {
    poly(c, [[x - 14, 248], [x + 14, 248], [x + 8, 260], [x - 8, 260]], '#f4ead8');
    c.beginPath(); c.ellipse(x, 248, 14, 4, 0, 0, Math.PI * 2); c.fillStyle = '#e8b84b'; c.fill();
  }
  // fruit stall piles (diff: melon stripes / orange count)
  for (let i = 0; i < 6; i++) circle(c, 412 + (i % 3) * 22, 250 - Math.floor(i / 3) * 16, 11, '#e8862e');
  if (v === 0) circle(c, 434, 218, 11, '#e8862e');
  for (let i = 0; i < 4; i++) circle(c, 492 + (i % 2) * 26, 248 - Math.floor(i / 2) * 20, 14, '#4e7d52');
  if (v === 1) for (let i = 0; i < 4; i++) {
    c.beginPath(); c.ellipse(492 + (i % 2) * 26, 248 - Math.floor(i / 2) * 20, 6, 14, 0, 0, Math.PI * 2);
    c.strokeStyle = '#2e5233'; c.lineWidth = 3; c.stroke();
  }
  // centre cart with lantern pole (diff: banner shape)
  rr(c, 228, 300, 104, 44, 6); c.fillStyle = '#7a4a30'; c.fill();
  circle(c, 250, 352, 15, '#4a3222'); circle(c, 312, 352, 15, '#4a3222');
  circle(c, 250, 352, 6, '#c9a86a'); circle(c, 312, 352, 6, '#c9a86a');
  line(c, 280, 300, 280, 196, '#4a3222', 6);
  lantern(c, 280, 178, 21, '#e86a4a', true);
  if (v === 0) poly(c, [[280, 214], [316, 224], [280, 234]], '#f2c14e');
  else { rr(c, 280, 212, 34, 22, 3); c.fillStyle = '#f2c14e'; c.fill(); }
  for (let i = 0; i < 4; i++) { // jars on cart; diff: one lid
    rr(c, 240 + i * 24, 272, 19, 28, 6); c.fillStyle = ['#c94f38', '#e8b84b', '#2e7d8c', '#e8a7b8'][i]; c.fill();
    rr(c, 243 + i * 24, 264, 13, 9, 3); c.fillStyle = '#5a3d2b'; c.fill();
  }
  // cat on the noodle stall roof (diff: present)
  if (v === 1) {
    c.beginPath(); c.ellipse(52, 206, 20, 11, 0, 0, Math.PI * 2); c.fillStyle = '#57406b'; c.fill();
    circle(c, 70, 198, 10, '#57406b');
    poly(c, [[63, 192], [65, 182], [71, 190]], '#57406b');
    poly(c, [[72, 190], [78, 181], [79, 192]], '#57406b');
    circle(c, 67, 198, 1.8, '#f2c14e'); circle(c, 74, 198, 1.8, '#f2c14e');
  }
}

// ------------------------------------------------------------- observatory
function drawObservatory(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, '#141c38'], [0.6, '#2a3a63'], [1, '#3d4f7a']]);
  c.fillRect(0, 0, 560, 420);
  for (let i = 0; i < 90; i++) {
    const x = (i * 97) % 554 + 3, y = (i * 53) % 250 + 6;
    circle(c, x, y, i % 7 === 0 ? 2.2 : 1.2, 'rgba(255,246,220,0.85)');
  }
  // constellation (diff: one star joined / missing)
  const cons = [[70, 70], [118, 46], [164, 78], [206, 52], [244, 92]];
  c.strokeStyle = 'rgba(190,214,255,0.55)'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(cons[0][0], cons[0][1]);
  const upto = v === 0 ? cons.length : cons.length - 1;
  for (let i = 1; i < upto; i++) c.lineTo(cons[i][0], cons[i][1]);
  c.stroke();
  cons.forEach(([x, y], i) => { if (!(i === 4 && v === 1)) star(c, x, y, 6, '#fff3cf'); });
  // shooting star (diff)
  if (v === 1) {
    line(c, 392, 44, 448, 78, 'rgba(255,243,207,0.9)', 3);
    line(c, 404, 40, 448, 68, 'rgba(255,243,207,0.45)', 2);
    star(c, 452, 80, 7, '#fff3cf');
  }
  circle(c, 96, 150, 30, '#f7ecc8'); // moon
  circle(c, 84, 140, 6, '#e6d6ae'); circle(c, 108, 162, 4.5, '#e6d6ae');
  if (v === 1) circle(c, 112, 138, 5, '#e6d6ae'); // diff: crater
  cloud(c, 330, 84, 0.8, 'rgba(70,88,130,0.85)');
  cloud(c, 480, 140, 0.65, 'rgba(70,88,130,0.7)');
  // hills
  poly(c, [[0, 330], [150, 268], [330, 306], [470, 262], [560, 300], [560, 420], [0, 420]], '#2c4638');
  poly(c, [[0, 372], [200, 322], [420, 356], [560, 332], [560, 420], [0, 420]], '#223a2d');
  // observatory dome (diff: slit open, window lit)
  rr(c, 356, 252, 128, 96, 6); c.fillStyle = '#e8e0cc'; c.fill();
  c.beginPath(); c.arc(420, 254, 66, Math.PI, 0); c.closePath();
  c.fillStyle = '#8a9bb5'; c.fill();
  c.strokeStyle = 'rgba(40,54,80,0.4)'; c.lineWidth = 2;
  for (const dx of [-44, -22, 22, 44]) { c.beginPath(); c.arc(420, 254, 66, Math.PI, 0); c.stroke(); break; }
  if (v === 1) {
    poly(c, [[408, 254], [432, 254], [446, 196], [424, 190]], '#1d2440');
    line(c, 436, 196, 486, 158, '#c9a86a', 13);
    line(c, 486, 158, 498, 150, '#8a6a3a', 16);
  } else {
    rr(c, 412, 192, 16, 62, 6); c.fillStyle = '#7186a3'; c.fill();
  }
  rr(c, 402, 292, 36, 56, 14); c.fillStyle = '#5a4632'; c.fill();
  circle(c, 430, 322, 3.5, '#f2c14e');
  rr(c, 372, 278, 22, 26, 3); c.fillStyle = v === 0 ? '#f2c14e' : '#33415e'; c.fill();
  rr(c, 448, 278, 22, 26, 3); c.fillStyle = '#f2c14e'; c.fill();
  // telescope on the lawn (diff: pointing / colour band)
  const tx = 150, ty = 336;
  line(c, tx, ty - 34, tx - 30, ty + 34, '#5a4632', 6);
  line(c, tx, ty - 34, tx + 30, ty + 34, '#5a4632', 6);
  line(c, tx, ty - 34, tx, ty + 36, '#5a4632', 6);
  c.save(); c.translate(tx, ty - 40); c.rotate(v === 0 ? -0.62 : -0.3);
  rr(c, -16, -13, 118, 26, 12); c.fillStyle = '#b0563a'; c.fill();
  rr(c, 62, -13, 16, 26, 4); c.fillStyle = v === 0 ? '#f2c14e' : '#2e7d8c'; c.fill();
  rr(c, 96, -15, 14, 30, 5); c.fillStyle = '#7a3b26'; c.fill();
  rr(c, -34, -7, 20, 14, 5); c.fillStyle = '#33415e'; c.fill();
  c.restore();
  // pines (diff: one pine missing), path lamps (diff: one unlit), owl (diff)
  pine(c, 44, 356, 1.05, '#1f3a2a', '#2c5238');
  pine(c, 262, 344, 0.85, '#1f3a2a', '#2c5238');
  if (v === 0) pine(c, 522, 352, 0.95, '#1f3a2a', '#2c5238');
  poly(c, [[330, 420], [392, 420], [428, 348], [404, 348]], '#8a7a5c');
  const lamps = [[352, 384], [386, 362], [414, 346]];
  lamps.forEach(([x, y], i) => {
    line(c, x, y, x, y - 30, '#33415e', 4);
    lantern(c, x, y - 40, 10, i === 1 && v === 1 ? '#8a94a2' : '#f2c14e', !(i === 1 && v === 1));
  });
  if (v === 0) { // owl on the left pine
    c.beginPath(); c.ellipse(44, 268, 13, 17, 0, 0, Math.PI * 2); c.fillStyle = '#8a6a48'; c.fill();
    circle(c, 39, 260, 5.5, '#f7ecc8'); circle(c, 49, 260, 5.5, '#f7ecc8');
    circle(c, 39, 260, 2.4, '#22304a'); circle(c, 49, 260, 2.4, '#22304a');
    poly(c, [[41, 266], [47, 266], [44, 271]], '#e8862e');
  }
  // fireflies (diff: extra cluster)
  const flies = [[90, 330], [210, 366], [300, 392], [500, 392], [120, 392]];
  for (const [x, y] of flies) circle(c, x, y, 3, 'rgba(255,233,140,0.9)');
  if (v === 1) for (const [x, y] of [[236, 330], [252, 344], [224, 350]]) circle(c, x, y, 3.4, 'rgba(255,233,140,0.95)');
}

export const SCENES = [
  {
    id: 'harbour', name: 'Harbour Dawn', time: 150, draw: drawHarbour,
    diffs: [
      { x: 430, y: 118, r: 52, label: 'a ring around the sun' },
      { x: 505, y: 52, r: 44, label: 'the small cloud is gone' },
      { x: 262, y: 104, r: 30, label: 'the third bird is gone' },
      { x: 150, y: 194, r: 34, label: 'the lighthouse stripes changed colour' },
      { x: 368, y: 252, r: 46, label: 'the big sail turned pink' },
      { x: 345, y: 208, r: 30, label: 'the red pennant is gone' },
      { x: 344, y: 332, r: 26, label: 'one porthole is lit' },
      { x: 500, y: 372, r: 28, label: 'the buoy turned yellow' },
      { x: 199, y: 332, r: 40, label: 'a fish sign appeared on the quay' },
    ],
  },
  {
    id: 'teahouse', name: 'The Tea House', time: 150, draw: drawTeaHouse,
    diffs: [
      { x: 108, y: 88, r: 30, label: 'the bird outside the window is gone' },
      { x: 470, y: 128, r: 52, label: 'more blossom on the scroll' },
      { x: 292, y: 88, r: 32, label: 'the red jar turned purple' },
      { x: 358, y: 88, r: 32, label: 'the green jar is gone' },
      { x: 307, y: 176, r: 30, label: 'a book spine changed colour' },
      { x: 300, y: 48, r: 34, label: 'the middle lantern went out' },
      { x: 322, y: 202, r: 36, label: 'the steam is gone' },
      { x: 398, y: 270, r: 30, label: 'a third cup appeared' },
      { x: 146, y: 296, r: 30, label: 'the cat lost an ear' },
      { x: 504, y: 232, r: 34, label: 'the plant flowered' },
    ],
  },
  {
    id: 'market', name: 'Night Market', time: 165, draw: drawMarket,
    diffs: [
      { x: 490, y: 56, r: 40, label: 'the moon became a crescent' },
      { x: 84, y: 52, r: 30, label: 'a bright star appeared' },
      { x: 366, y: 222, r: 30, label: 'one window went dark' },
      { x: 280, y: 158, r: 36, label: 'the green lantern turned purple' },
      { x: 103, y: 308, r: 42, label: 'the sign gained an S' },
      { x: 146, y: 252, r: 28, label: 'a bowl is gone' },
      { x: 434, y: 218, r: 28, label: 'the top orange is gone' },
      { x: 505, y: 236, r: 42, label: 'the melons gained stripes' },
      { x: 298, y: 224, r: 34, label: 'the banner changed shape' },
      { x: 52, y: 196, r: 34, label: 'a cat appeared on the roof' },
    ],
  },
  {
    id: 'observatory', name: 'Observatory Hill', time: 165, draw: drawObservatory,
    diffs: [
      { x: 244, y: 92, r: 32, label: 'the last constellation star is gone' },
      { x: 424, y: 62, r: 44, label: 'a shooting star appeared' },
      { x: 112, y: 138, r: 28, label: 'a new crater on the moon' },
      { x: 446, y: 196, r: 52, label: 'the dome slit opened' },
      { x: 383, y: 291, r: 30, label: 'one window went dark' },
      { x: 196, y: 272, r: 52, label: 'the telescope swung lower' },
      { x: 522, y: 300, r: 48, label: 'the right pine is gone' },
      { x: 386, y: 322, r: 32, label: 'the middle path lamp went out' },
      { x: 44, y: 264, r: 32, label: 'the owl is gone' },
      { x: 238, y: 342, r: 36, label: 'more fireflies by the path' },
    ],
  },
];
