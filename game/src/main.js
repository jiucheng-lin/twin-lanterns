// Twin Lanterns — a spot-the-difference game in four painted scenes.
// Click either picture where it differs from its twin. Keyboard: arrows
// move the ring, Enter marks, H hints, Z toggles the magnifier, P pauses.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { playFind, playMiss, playHint, playWin, playLose, toggleMute } from './audio.js';

const W = 1280, H = 720;
const PANEL_X = [56, 664], PANEL_Y = 106;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  scene: 0, found: new Set(), score: 0, combo: 0, bestCombo: 0,
  timeLeft: 0, hints: 3, mistakes: 0, mode: 'playing', // playing|won|lost|menu|paused
  message: '', messageUntil: 0, hintAt: -1, hintUntil: 0,
  marks: [], // {x,y,panel,kind,at}
  mouse: null, lens: false, ring: { panel: 0, x: 280, y: 210, show: false },
  unlocked: 1, totalScore: 0, startedAt: 0,
};
let panels = [null, null];
let lastTick = performance.now();

function prerender() {
  panels = [0, 1].map((v) => {
    const off = document.createElement('canvas');
    off.width = PANEL_W; off.height = PANEL_H;
    SCENES[state.scene].draw(off.getContext('2d'), v);
    return off;
  });
}

function startScene(index, keepScore) {
  state.scene = index;
  state.found = new Set();
  state.combo = 0;
  state.hints = 3;
  state.mistakes = 0;
  state.timeLeft = SCENES[index].time;
  state.mode = 'playing';
  state.marks = [];
  state.hintAt = -1;
  if (!keepScore) { state.score = 0; state.totalScore = 0; }
  state.message = `Find ${SCENES[index].diffs.length} differences`;
  state.messageUntil = performance.now() + 2600;
  prerender();
  announce();
}

function announce() {
  const s = SCENES[state.scene];
  statusEl.textContent =
    `${s.name}. Found ${state.found.size} of ${s.diffs.length}. ` +
    `${Math.ceil(state.timeLeft)} seconds left. Score ${state.score}.`;
}

function remaining() {
  return SCENES[state.scene].diffs.length - state.found.size;
}

function mark(panel, x, y) {
  if (state.mode !== 'playing') return;
  const diffs = SCENES[state.scene].diffs;
  let best = -1, bestDist = 1e9;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  const now = performance.now();
  if (best >= 0) {
    state.found.add(best);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 100 + (state.combo - 1) * 25 + Math.round(state.timeLeft / 6);
    state.score += gained;
    state.marks.push({ x: diffs[best].x, y: diffs[best].y, panel, kind: 'find', at: now, gained });
    state.message = `Found: ${diffs[best].label}  (+${gained})`;
    state.messageUntil = now + 2400;
    playFind(state.combo);
    if (remaining() === 0) winScene();
  } else {
    state.combo = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.marks.push({ x, y, panel, kind: 'miss', at: now });
    state.message = 'Nothing there — minus 5 seconds';
    state.messageUntil = now + 1600;
    playMiss();
    if (state.timeLeft <= 0) loseScene();
  }
  announce();
}

function winScene() {
  state.mode = 'won';
  const bonus = Math.round(state.timeLeft) * 10;
  state.score += bonus;
  state.totalScore = state.score;
  state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length, state.scene + 2));
  state.message = `Scene complete! Time bonus +${bonus}`;
  playWin();
  announce();
}

function loseScene() {
  state.mode = 'lost';
  state.message = `Time up — ${remaining()} still hiding`;
  playLose();
  announce();
}

function useHint() {
  if (state.mode !== 'playing' || state.hints <= 0) return;
  const open = SCENES[state.scene].diffs
    .map((d, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintAt = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = performance.now() + 1400;
  state.message = 'A lantern glows near one difference (−50)';
  state.messageUntil = performance.now() + 1800;
  playHint();
  announce();
}

// ---------------------------------------------------------------- drawing
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(str, x, y, size, fill, align, weight) {
  ctx.font = `${weight || 600} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = fill; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b2138'); g.addColorStop(1, '#2c2440');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 89) % 110;
    ctx.beginPath(); ctx.arc(x, y, i % 6 === 0 ? 1.8 : 1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,240,200,0.5)'; ctx.fill();
  }
}

function drawHeader(now) {
  const s = SCENES[state.scene];
  text('TWIN LANTERNS', 56, 40, 30, '#f7e8c3', 'left', 700);
  text('spot the difference', 58, 70, 16, '#c9b8e8', 'left', 400);
  text(`${state.scene + 1} · ${s.name}`, W / 2, 42, 26, '#ffffff', 'center', 700);
  const left = remaining();
  rr(W / 2 - 150, 62, 300, 34, 17);
  ctx.fillStyle = left === 0 ? '#2e7d5b' : '#3a3560'; ctx.fill();
  text(left === 0 ? 'All found!' : `${left} difference${left === 1 ? '' : 's'} remaining`,
    W / 2, 80, 19, '#ffe9a8', 'center', 700);
  // timer
  const t = Math.max(0, Math.ceil(state.timeLeft));
  const urgent = t <= 20 && state.mode === 'playing';
  text(`${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`,
    W - 56, 40, 32, urgent && Math.floor(now / 400) % 2 ? '#ff8a7a' : '#ffffff', 'right', 700);
  const frac = Math.max(0, state.timeLeft / s.time);
  rr(W - 256, 62, 200, 10, 5); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  rr(W - 256, 62, 200 * frac, 10, 5);
  ctx.fillStyle = urgent ? '#e86a4a' : '#f2c14e'; ctx.fill();
  text(`Score ${state.score}`, W - 56, 88, 17, '#c9b8e8', 'right', 600);
  if (state.combo >= 2) text(`Combo ×${state.combo}`, 56, 94, 17, '#ffb37a', 'left', 700);
}

function drawPanels(now) {
  const s = SCENES[state.scene];
  for (let p = 0; p < 2; p++) {
    const x = PANEL_X[p];
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    rr(x - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 14);
    ctx.fillStyle = '#f4ead8'; ctx.fill();
    ctx.restore();
    ctx.save();
    rr(x, PANEL_Y, PANEL_W, PANEL_H, 9); ctx.clip();
    ctx.drawImage(panels[p], x, PANEL_Y);
    // hint pulse on both panels
    if (state.hintAt >= 0 && now < state.hintUntil) {
      const d = s.diffs[state.hintAt];
      const pulse = 1 + 0.25 * Math.sin(now / 90);
      ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, d.r * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,210,90,0.95)'; ctx.lineWidth = 4; ctx.stroke();
      const glow = ctx.createRadialGradient(x + d.x, PANEL_Y + d.y, 2, x + d.x, PANEL_Y + d.y, d.r * 1.6);
      glow.addColorStop(0, 'rgba(255,210,90,0.35)'); glow.addColorStop(1, 'rgba(255,210,90,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, d.r * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    // found rings
    for (const i of state.found) {
      const d = s.diffs[i];
      ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, Math.max(20, d.r * 0.72), 0, Math.PI * 2);
      ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, Math.max(20, d.r * 0.72), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
      const cx = x + d.x + Math.max(20, d.r * 0.72) * 0.72;
      const cy = PANEL_Y + d.y - Math.max(20, d.r * 0.72) * 0.72;
      ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#2e7d5b'; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 5, cy); ctx.lineTo(cx - 1.5, cy + 4); ctx.lineTo(cx + 5.5, cy - 4); ctx.stroke();
    }
    // fresh marks: expanding ring / red X / floating points
    for (const m of state.marks) {
      if (m.panel !== p) continue;
      const age = (now - m.at) / 1000;
      if (age > 1.1) continue;
      if (m.kind === 'find') {
        ctx.beginPath(); ctx.arc(x + m.x, PANEL_Y + m.y, 18 + age * 46, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,220,120,${1 - age})`; ctx.lineWidth = 4; ctx.stroke();
        text(`+${m.gained}`, x + m.x, PANEL_Y + m.y - 34 - age * 26, 22,
          `rgba(255,233,168,${1 - age * 0.7})`, 'center', 700);
      } else {
        const r = 13, a = 1 - age * 0.8;
        ctx.strokeStyle = `rgba(255,90,74,${a})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + m.x - r, PANEL_Y + m.y - r); ctx.lineTo(x + m.x + r, PANEL_Y + m.y + r);
        ctx.moveTo(x + m.x + r, PANEL_Y + m.y - r); ctx.lineTo(x + m.x - r, PANEL_Y + m.y + r);
        ctx.stroke();
      }
    }
    ctx.restore();
    text(p === 0 ? 'ORIGINAL' : 'TWIN', x + PANEL_W / 2, PANEL_Y + PANEL_H + 24, 15, '#c9b8e8', 'center', 700);
  }
  // keyboard ring
  if (state.ring.show && state.mode === 'playing') {
    const x = PANEL_X[state.ring.panel] + state.ring.x;
    const y = PANEL_Y + state.ring.y;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  }
  // magnifier lens
  if (state.lens && state.mouse && state.mode === 'playing') {
    const { panel, x, y } = state.mouse;
    const cx = PANEL_X[panel] + x, cy = PANEL_Y + y, R = 92, zoom = 2.1;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(panels[panel],
      x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fillStyle = '#ff5a4a'; ctx.fill();
  }
}

const buttons = [
  { id: 'hint', label: () => `Hint (${state.hints})`, x: 56 },
  { id: 'lens', label: () => `Magnifier ${state.lens ? 'on' : 'off'}`, x: 236 },
  { id: 'pause', label: () => (state.mode === 'paused' ? 'Resume' : 'Pause'), x: 472 },
  { id: 'restart', label: () => 'Restart scene', x: 632 },
  { id: 'menu', label: () => 'Scenes', x: 852 },
  { id: 'mute', label: () => 'Sound', x: 1012 },
];
const BTN_Y = 622, BTN_H = 42;
function buttonWidth(b) { return b.id === 'lens' || b.id === 'restart' ? 196 : 150; }

function drawFooter(now) {
  // found ticks
  const s = SCENES[state.scene];
  const total = s.diffs.length, w = 30, x0 = W / 2 - (total * w) / 2;
  for (let i = 0; i < total; i++) {
    ctx.beginPath(); ctx.arc(x0 + i * w + 15, 602, 9, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(i) ? '#2e7d5b' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    if (state.found.has(i)) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0 + i * w + 10, 602); ctx.lineTo(x0 + i * w + 13.5, 606); ctx.lineTo(x0 + i * w + 20, 597);
      ctx.stroke();
    }
  }
  if (now < state.messageUntil || state.mode === 'won' || state.mode === 'lost') {
    text(state.message, W / 2, 574, 20, '#ffe9a8', 'center', 600);
  }
  for (const b of buttons) {
    const wdt = buttonWidth(b);
    rr(b.x, BTN_Y, wdt, BTN_H, 12);
    ctx.fillStyle = b.id === 'hint' && state.hints > 0 ? '#7a4a2e' : '#3a3560';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,168,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(b.label(), b.x + wdt / 2, BTN_Y + BTN_H / 2, 18, '#f7e8c3', 'center', 600);
  }
  text('Click either picture · Arrows + Enter · H hint · Z magnifier · P pause',
    W / 2, 692, 15, '#9a8fc0', 'center', 400);
}

function drawOverlay(now) {
  if (state.mode === 'playing') return;
  ctx.fillStyle = 'rgba(16,18,34,0.58)';
  ctx.fillRect(0, 0, W, H);
  if (state.mode === 'menu') {
    text('Choose a scene', W / 2, 150, 40, '#f7e8c3', 'center', 700);
    SCENES.forEach((s, i) => {
      const x = 116 + i * 272, y = 220, locked = i >= state.unlocked;
      rr(x, y, 240, 240, 16);
      ctx.fillStyle = locked ? '#2a2f4e' : '#3a3560'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,233,168,0.4)'; ctx.lineWidth = 2; ctx.stroke();
      text(`${i + 1}`, x + 120, y + 58, 44, locked ? '#6a7296' : '#ffe9a8', 'center', 700);
      text(s.name, x + 120, y + 118, 23, locked ? '#6a7296' : '#ffffff', 'center', 700);
      text(`${s.diffs.length} differences`, x + 120, y + 156, 17, '#c9b8e8', 'center', 400);
      text(locked ? 'finish the scene before' : `${Math.floor(s.time / 60)}:${String(s.time % 60).padStart(2, '0')} on the clock`,
        x + 120, y + 188, 16, '#9a8fc0', 'center', 400);
    });
    text('Click a scene to play · Esc to go back', W / 2, 540, 18, '#c9b8e8', 'center', 400);
    return;
  }
  const won = state.mode === 'won';
  const last = state.scene === SCENES.length - 1;
  text(state.mode === 'paused' ? 'Paused' : won ? (last ? 'All four scenes complete!' : 'Scene complete!') : 'Time up',
    W / 2, 268, 46, '#f7e8c3', 'center', 700);
  if (state.mode !== 'paused') {
    text(`Found ${state.found.size} of ${SCENES[state.scene].diffs.length} · ` +
      `${state.mistakes} misses · best combo ×${state.bestCombo}`,
      W / 2, 326, 21, '#ffffff', 'center', 400);
    text(`Score ${state.score}`, W / 2, 366, 30, '#ffe9a8', 'center', 700);
  }
  const label = state.mode === 'paused' ? 'Resume (P)'
    : won && !last ? `Next scene: ${SCENES[state.scene + 1].name} →`
    : won ? 'Play again from scene 1'
    : 'Try this scene again';
  rr(W / 2 - 220, 410, 440, 58, 14);
  ctx.fillStyle = '#c94f38'; ctx.fill();
  text(label, W / 2, 439, 23, '#ffffff', 'center', 700);
  text('or press Enter', W / 2, 500, 16, '#9a8fc0', 'center', 400);
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.mode === 'playing' && !shot) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; loseScene(); }
  }
  state.marks = state.marks.filter((m) => now - m.at < 1200);
  drawBackground();
  drawHeader(now);
  drawPanels(now);
  drawFooter(now);
  drawOverlay(now);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ input
function toLogical(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (W / rect.width),
    y: (evt.clientY - rect.top) * (H / rect.height),
  };
}
function panelAt(x, y) {
  for (let p = 0; p < 2; p++) {
    if (x >= PANEL_X[p] && x <= PANEL_X[p] + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
      return { panel: p, x: x - PANEL_X[p], y: y - PANEL_Y };
    }
  }
  return null;
}

function pressButton(id) {
  if (id === 'hint') useHint();
  else if (id === 'lens') state.lens = !state.lens;
  else if (id === 'pause') {
    if (state.mode === 'playing') state.mode = 'paused';
    else if (state.mode === 'paused') state.mode = 'playing';
  } else if (id === 'restart') startScene(state.scene, true);
  else if (id === 'menu') state.mode = 'menu';
  else if (id === 'mute') {
    const muted = toggleMute();
    state.message = muted ? 'Sound off' : 'Sound on';
    state.messageUntil = performance.now() + 1200;
  }
}

function advance() {
  if (state.mode === 'paused') state.mode = 'playing';
  else if (state.mode === 'won') {
    if (state.scene < SCENES.length - 1) startScene(state.scene + 1, true);
    else startScene(0, false);
  } else if (state.mode === 'lost') startScene(state.scene, true);
}

canvas.addEventListener('pointermove', (evt) => {
  const { x, y } = toLogical(evt);
  state.mouse = panelAt(x, y);
});
canvas.addEventListener('pointerdown', (evt) => {
  const { x, y } = toLogical(evt);
  if (state.mode === 'menu') {
    SCENES.forEach((s, i) => {
      const bx = 116 + i * 272;
      if (i < state.unlocked && x >= bx && x <= bx + 240 && y >= 220 && y <= 460) {
        startScene(i, i !== 0);
      }
    });
    return;
  }
  if (state.mode !== 'playing') {
    if (x >= W / 2 - 220 && x <= W / 2 + 220 && y >= 410 && y <= 468) advance();
    return;
  }
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + buttonWidth(b) && y >= BTN_Y && y <= BTN_Y + BTN_H) {
      pressButton(b.id);
      return;
    }
  }
  const hit = panelAt(x, y);
  if (hit) mark(hit.panel, hit.x, hit.y);
});

window.addEventListener('keydown', (evt) => {
  const key = evt.key.toLowerCase();
  if (key === 'h') useHint();
  else if (key === 'z') state.lens = !state.lens;
  else if (key === 'p' || key === 'escape') {
    if (state.mode === 'menu') state.mode = 'playing';
    else pressButton('pause');
  } else if (key === 'enter') {
    if (state.mode !== 'playing') advance();
    else if (state.ring.show) mark(state.ring.panel, state.ring.x, state.ring.y);
  } else if (key.startsWith('arrow')) {
    evt.preventDefault();
    state.ring.show = true;
    const step = evt.shiftKey ? 28 : 12;
    if (key === 'arrowleft') state.ring.x -= step;
    if (key === 'arrowright') state.ring.x += step;
    if (key === 'arrowup') state.ring.y -= step;
    if (key === 'arrowdown') state.ring.y += step;
    if (state.ring.x < 0 && state.ring.panel === 1) { state.ring.panel = 0; state.ring.x += PANEL_W; }
    if (state.ring.x > PANEL_W && state.ring.panel === 0) { state.ring.panel = 1; state.ring.x -= PANEL_W; }
    state.ring.x = Math.max(0, Math.min(PANEL_W, state.ring.x));
    state.ring.y = Math.max(0, Math.min(PANEL_H, state.ring.y));
  }
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
canvas.width = W; canvas.height = H;
fitCanvas();

// Screenshot presets: real gameplay states, timer frozen.
if (shot) {
  const presets = {
    cover: { scene: 0, found: [0, 3, 6], time: 107, score: 640, combo: 3 },
    play: { scene: 2, found: [0, 3, 6, 7], time: 96, score: 1180, combo: 2, hint: 9 },
    tea: { scene: 1, found: [1, 2, 5, 7, 9], time: 74, score: 1520, combo: 4 },
    win: { scene: 3, found: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], time: 41, score: 2860, combo: 6, won: true },
  };
  const p = presets[shot] || presets.cover;
  startScene(p.scene, false);
  state.found = new Set(p.found);
  state.timeLeft = p.time;
  state.score = p.score;
  state.combo = p.combo;
  state.bestCombo = p.combo;
  state.message = p.won ? 'Scene complete! Time bonus +410'
    : `Found: ${SCENES[p.scene].diffs[p.found[p.found.length - 1]].label}`;
  state.messageUntil = performance.now() + 60000;
  if (p.hint !== undefined) { state.hintAt = p.hint; state.hintUntil = performance.now() + 60000; state.hints = 2; }
  if (p.won) state.mode = 'won';
  announce();
} else {
  startScene(0, false);
}
requestAnimationFrame(frame);
