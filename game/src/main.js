// Twinlight — a spot-the-difference hunt across three painted scenes.
// Click either twin picture; found differences ring gold on both panels.
import { LEVELS } from './scenes.js';
import { rr, circle, star } from './draw-helpers.js';
import { unlockAudio, playFound, playMiss, playHint, playWin, playTick } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const PANEL = { w: 560, h: 420, y: 168, left: 40, right: 680 };
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const S = {
  mode: 'title', level: 0, found: new Set(), score: 0, combo: 0, bestCombo: 0,
  timeLeft: 0, hints: 3, misses: 0, message: '', messageUntil: 0,
  particles: [], rings: [], missMarks: [], hintAt: null, hintUntil: 0,
  cursor: { panel: 0, x: 280, y: 210 }, hover: null, lastTickSecond: -1,
  startedAt: 0, totalFound: 0,
};

function level() { return LEVELS[S.level]; }
function remaining() { return level().diffs.length - S.found.size; }
function say(text) { S.message = text; S.messageUntil = performance.now() + 2600; statusEl.textContent = text; }

function startLevel(index, keepScore = true) {
  S.level = index; S.found = new Set(); S.combo = 0; S.misses = 0;
  S.timeLeft = level().time; S.hints = 3; S.particles = []; S.rings = [];
  S.missMarks = []; S.hintAt = null; S.mode = 'play'; S.startedAt = performance.now();
  if (!keepScore) { S.score = 0; S.totalFound = 0; S.bestCombo = 0; }
  say(`${level().name}: find ${level().diffs.length} differences.`);
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, life: 0.75, max: 0.75, r: 2 + Math.random() * 3.5, col: ['#ffd166', '#ff8fab', '#8ecae6', '#ffffff'][i % 4] });
  }
}

function trySpot(panel, x, y) {
  if (S.mode !== 'play') return;
  unlockAudio();
  const diffs = level().diffs;
  let best = -1, bestDist = 1e9;
  diffs.forEach((d, i) => {
    if (S.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < Math.max(d.r, 30) && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    const d = diffs[best];
    S.found.add(best); S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo); S.totalFound++;
    const gained = 100 + (S.combo - 1) * 25 + Math.round(S.timeLeft / 6);
    S.score += gained;
    S.rings.push({ x: d.x, y: d.y, r: d.r, born: performance.now() });
    burst(PANEL.left + d.x, PANEL.y + d.y); burst(PANEL.right + d.x, PANEL.y + d.y);
    playFound(S.combo);
    say(`Found: ${d.label}! +${gained}${S.combo > 1 ? ` · combo ×${S.combo}` : ''} · ${remaining()} to go.`);
    if (remaining() === 0) finishLevel();
  } else {
    S.combo = 0; S.misses++; S.timeLeft = Math.max(0, S.timeLeft - 5);
    S.missMarks.push({ panel, x, y, born: performance.now() });
    playMiss();
    say('Not there — minus 5 seconds. Keep looking…');
    if (S.timeLeft <= 0) gameOver();
  }
}

function finishLevel() {
  const bonus = Math.round(S.timeLeft) * 10;
  S.score += bonus;
  playWin();
  if (S.level < LEVELS.length - 1) {
    S.mode = 'leveldone';
    say(`${level().name} complete! Time bonus +${bonus}. Click for the next scene.`);
  } else {
    S.mode = 'won';
    say(`You found every difference! Final score ${S.score}.`);
  }
}

function gameOver() {
  S.mode = 'over';
  say(`Time up on ${level().name} — ${remaining()} still hiding. Click to retry.`);
}

function useHint() {
  if (S.mode !== 'play' || S.hints <= 0) return;
  unlockAudio();
  const open = level().diffs.map((d, i) => [d, i]).filter(([, i]) => !S.found.has(i));
  if (!open.length) return;
  const [d] = open[Math.floor(Math.random() * open.length)];
  S.hints--; S.score = Math.max(0, S.score - 50);
  S.hintAt = d; S.hintUntil = performance.now() + 2400;
  playHint();
  say(`Hint: something differs inside the pulsing ring (−50). ${S.hints} hints left.`);
}

function panelAt(px, py) {
  if (py < PANEL.y || py > PANEL.y + PANEL.h) return null;
  if (px >= PANEL.left && px <= PANEL.left + PANEL.w) return { panel: 0, x: px - PANEL.left, y: py - PANEL.y };
  if (px >= PANEL.right && px <= PANEL.right + PANEL.w) return { panel: 1, x: px - PANEL.right, y: py - PANEL.y };
  return null;
}
function toLogical(ev) {
  const rect = canvas.getBoundingClientRect();
  return { x: (ev.clientX - rect.left) * 1280 / rect.width, y: (ev.clientY - rect.top) * 720 / rect.height };
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toLogical(ev);
  S.hover = panelAt(p.x, p.y);
  if (S.hover) S.cursor = { ...S.hover };
});
canvas.addEventListener('pointerdown', (ev) => {
  unlockAudio();
  const p = toLogical(ev);
  // HUD buttons: hint / pause / restart live in the top-right pill row.
  if (p.y > 96 && p.y < 140 && p.x > 900) {
    if (p.x < 1010) return useHint();
    if (p.x < 1120) return togglePause();
    return startLevel(S.level);
  }
  if (S.mode === 'title') return startLevel(0, false);
  if (S.mode === 'leveldone') return startLevel(S.level + 1);
  if (S.mode === 'won') return startLevel(0, false);
  if (S.mode === 'over') return startLevel(S.level);
  if (S.mode === 'paused') return togglePause();
  const hit = panelAt(p.x, p.y);
  if (hit) trySpot(hit.panel, hit.x, hit.y);
});
function togglePause() {
  if (S.mode === 'play') { S.mode = 'paused'; say('Paused. Click or press P to resume.'); }
  else if (S.mode === 'paused') { S.mode = 'play'; say('Go!'); }
}
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  unlockAudio();
  if (k === 'h') return useHint();
  if (k === 'p') return togglePause();
  if (k === 'r') return startLevel(S.level);
  if (k === 'enter' || k === ' ') {
    if (S.mode !== 'play') { canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: 0, clientY: 0 })); return; }
    return trySpot(S.cursor.panel, S.cursor.x, S.cursor.y);
  }
  const step = ev.shiftKey ? 6 : 18;
  if (k === 'arrowleft') S.cursor.x = Math.max(0, S.cursor.x - step);
  if (k === 'arrowright') S.cursor.x = Math.min(PANEL.w, S.cursor.x + step);
  if (k === 'arrowup') S.cursor.y = Math.max(0, S.cursor.y - step);
  if (k === 'arrowdown') S.cursor.y = Math.min(PANEL.h, S.cursor.y + step);
  if (k === 'tab') { ev.preventDefault(); S.cursor.panel = 1 - S.cursor.panel; }
});

// ---- drawing -------------------------------------------------------------
function drawPanel(x0, right, now) {
  c.save();
  rr(c, x0, PANEL.y, PANEL.w, PANEL.h, 18); c.clip();
  c.translate(x0, PANEL.y);
  level().draw(c, right);
  // found rings on both twins
  for (const i of S.found) {
    const d = level().diffs[i];
    c.beginPath(); c.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    c.strokeStyle = '#ffd166'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, d.r + 5, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(38,50,74,.75)'; c.lineWidth = 2; c.stroke();
    star(c, d.x + d.r * 0.72, d.y - d.r * 0.72, 11, '#ffd166');
  }
  for (const ring of S.rings) {
    const age = (now - ring.born) / 1000;
    if (age < 0.6) {
      c.beginPath(); c.arc(ring.x, ring.y, ring.r + age * 46, 0, Math.PI * 2);
      c.strokeStyle = `rgba(255,209,102,${1 - age / 0.6})`; c.lineWidth = 4; c.stroke();
    }
  }
  if (S.hintAt && now < S.hintUntil) {
    const pulse = 1 + Math.sin(now / 130) * 0.14;
    c.beginPath(); c.arc(S.hintAt.x, S.hintAt.y, (S.hintAt.r + 26) * pulse, 0, Math.PI * 2);
    c.strokeStyle = '#ff5d8f'; c.lineWidth = 4; c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]);
  }
  c.restore();
  rr(c, x0, PANEL.y, PANEL.w, PANEL.h, 18);
  c.strokeStyle = 'rgba(255,248,236,.9)'; c.lineWidth = 3; c.stroke();
}

function pill(x, y, w, text, fill = 'rgba(255,248,236,.14)') {
  rr(c, x, y, w, 42, 21); c.fillStyle = fill; c.fill();
  c.strokeStyle = 'rgba(255,248,236,.35)'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = '#fff8ec'; c.font = 'bold 19px Georgia'; c.textAlign = 'center';
  c.fillText(text, x + w / 2, y + 28);
}
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

function drawHud(now) {
  c.fillStyle = '#fff8ec'; c.textAlign = 'left';
  c.font = 'bold 44px Georgia'; c.fillText('Twinlight', 40, 58);
  c.font = 'italic 19px Georgia'; c.fillStyle = '#c9d4f2';
  c.fillText('spot the difference · three painted scenes', 42, 86);
  pill(430, 22, 250, `Scene ${S.level + 1}/3 · ${level().name}`);
  pill(700, 22, 170, `Score ${S.score}`);
  const urgent = S.mode === 'play' && S.timeLeft <= 30;
  pill(890, 22, 150, `⏱ ${fmtTime(S.timeLeft)}`, urgent && Math.floor(now / 400) % 2 ? 'rgba(230,57,70,.75)' : 'rgba(255,248,236,.14)');
  pill(1060, 22, 180, `★ ${S.found.size} found`);
  // the counter the whole hunt hangs on
  rr(c, 40, 100, 520, 48, 24); c.fillStyle = '#ffd166'; c.fill();
  c.fillStyle = '#26324a'; c.font = 'bold 26px Georgia'; c.textAlign = 'center';
  c.fillText(remaining() ? `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding` : 'All differences found!', 300, 133);
  for (let i = 0; i < level().diffs.length; i++) {
    circle(c, 600 + i * 26, 124, 9, S.found.has(i) ? '#ffd166' : 'rgba(255,248,236,.22)');
    if (S.found.has(i)) star(c, 600 + i * 26, 124, 6, '#26324a');
  }
  pill(905, 100, 100, `Hint ×${S.hints}`);
  pill(1015, 100, 100, S.mode === 'paused' ? 'Resume' : 'Pause');
  pill(1125, 100, 115, 'Restart');
  if (S.combo > 1 && S.mode === 'play') {
    c.fillStyle = '#ff8fab'; c.font = 'bold 22px Georgia'; c.textAlign = 'left';
    c.fillText(`combo ×${S.combo}`, 42, 640);
  }
  c.fillStyle = '#c9d4f2'; c.font = '17px Georgia'; c.textAlign = 'center';
  const msg = now < S.messageUntil ? S.message : 'Click a difference in either picture · H hint · P pause · arrows + Enter work too · a miss costs 5 seconds';
  c.fillText(msg, 640, 668);
  c.font = 'italic 15px Georgia'; c.fillStyle = '#8fa0c8';
  c.fillText('Find them all before the clock runs out — faster finds and combos score more.', 640, 694);
}

function overlay(title, lines, button) {
  c.fillStyle = 'rgba(16,24,46,.68)'; c.fillRect(0, 0, 1280, 720);
  rr(c, 340, 190, 600, 340, 26); c.fillStyle = '#fff8ec'; c.fill();
  c.fillStyle = '#26324a'; c.textAlign = 'center';
  c.font = 'bold 46px Georgia'; c.fillText(title, 640, 272);
  c.font = '21px Georgia';
  lines.forEach((ln, i) => c.fillText(ln, 640, 322 + i * 32));
  rr(c, 500, 446, 280, 56, 28); c.fillStyle = '#e63946'; c.fill();
  c.fillStyle = '#fff'; c.font = 'bold 24px Georgia'; c.fillText(button, 640, 482);
}

function draw(now) {
  const bg = c.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#16213f'); bg.addColorStop(1, '#2b2350');
  c.fillStyle = bg; c.fillRect(0, 0, 1280, 720);
  drawPanel(PANEL.left, false, now);
  drawPanel(PANEL.right, true, now);
  // keyboard / hover crosshair
  if (S.mode === 'play') {
    const x0 = S.cursor.panel ? PANEL.right : PANEL.left;
    c.beginPath(); c.arc(x0 + S.cursor.x, PANEL.y + S.cursor.y, 17, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,93,143,.95)'; c.lineWidth = 3; c.stroke();
    circle(c, x0 + S.cursor.x, PANEL.y + S.cursor.y, 2.5, '#ff5d8f');
  }
  for (const m of S.missMarks) {
    const age = (now - m.born) / 1000;
    if (age > 0.7) continue;
    const x = (m.panel ? PANEL.right : PANEL.left) + m.x, y = PANEL.y + m.y;
    c.strokeStyle = `rgba(230,57,70,${1 - age / 0.7})`; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 13, y - 13); c.lineTo(x + 13, y + 13);
    c.moveTo(x + 13, y - 13); c.lineTo(x - 13, y + 13); c.stroke();
  }
  drawHud(now);
  for (const p of S.particles) { c.globalAlpha = Math.max(0, p.life / p.max); circle(c, p.x, p.y, p.r, p.col); }
  c.globalAlpha = 1;
  if (S.mode === 'title') overlay('Twinlight', ['Two pictures. Nine or ten sneaky differences.', 'Three scenes: Harbor Dawn, Night Fair, Alpine Cabin.', 'Beat the clock, chain combos, spend hints wisely.'], '▶  Start hunting');
  if (S.mode === 'leveldone') overlay(`${level().name} complete!`, [`Score so far: ${S.score}`, `Next: ${LEVELS[S.level + 1].name} — ${LEVELS[S.level + 1].diffs.length} differences, ${fmtTime(LEVELS[S.level + 1].time)} on the clock.`], 'Next scene ▶');
  if (S.mode === 'won') overlay('🏆 Master of Twinlight!', [`Every difference found in all three scenes.`, `Final score: ${S.score} · best combo ×${S.bestCombo}`], 'Play again');
  if (S.mode === 'over') overlay('Time up!', [`${remaining()} difference${remaining() === 1 ? ' was' : 's were'} still hiding in ${level().name}.`, `Score: ${S.score}`], 'Retry scene');
  if (S.mode === 'paused') overlay('Paused', ['The twins wait for no one… except now.'], 'Resume');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (S.mode === 'play' && !shot) {
    S.timeLeft -= dt;
    const sec = Math.ceil(S.timeLeft);
    if (sec !== S.lastTickSecond) { S.lastTickSecond = sec; if (sec <= 10 && sec > 0) playTick(); }
    if (S.timeLeft <= 0) { S.timeLeft = 0; gameOver(); }
  }
  for (const p of S.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
  S.particles = S.particles.filter((p) => p.life > 0);
  draw(now);
  requestAnimationFrame(frame);
}

// Screenshot poses: real gameplay states, several found, several still hiding.
if (shot) {
  const poses = {
    cover: { level: 0, found: [0, 4, 7], score: 640, time: 102, combo: 3 },
    market: { level: 1, found: [0, 3, 6, 7], score: 1480, time: 121, combo: 2 },
    alpine: { level: 2, found: [2, 5, 6, 8, 9], score: 2310, time: 143, combo: 4 },
    win: { level: 2, found: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], score: 3420, time: 58, combo: 6, mode: 'won' },
  };
  const pose = poses[shot] || poses.cover;
  startLevel(pose.level, false);
  pose.found.forEach((i) => S.found.add(i));
  S.score = pose.score; S.timeLeft = pose.time; S.combo = pose.combo; S.bestCombo = pose.combo;
  S.cursor = { panel: 1, x: 300, y: 210 };
  if (pose.mode) S.mode = pose.mode;
  say(`${level().name}: ${remaining()} differences still hiding — can you spot them?`);
} else {
  S.timeLeft = LEVELS[0].time;
  say('Click Start, then hunt the differences.');
}
requestAnimationFrame(frame);
