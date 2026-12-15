// Three original hand-drawn scenes. draw(c, right) paints the left picture when
// right=false and its near-twin when right=true; diffs[] lists every change.
import { rr, circle, ellipse, poly, line, seeded, skyGradient, cloud, star, pine, windowPane } from './draw-helpers.js';

function harbor(c, R) {
  skyGradient(c, 560, 420, [[0, '#7ec8e3'], [0.55, '#cdeef2'], [0.72, '#ffe3b3'], [1, '#2e7fa8']]);
  // sun (diff: smaller and paler on the right)
  circle(c, 92, 76, R ? 25 : 34, R ? '#ffe9a8' : '#ffd34d');
  circle(c, 92, 76, R ? 36 : 46, 'rgba(255,211,77,.25)');
  cloud(c, 205, 62, 0.8, 'rgba(255,255,255,.92)');
  if (!R) cloud(c, 392, 48, 0.55, 'rgba(255,255,255,.85)'); // diff: cloud gone
  // gulls (diff: one extra gull on the right)
  const gull = (x, y, s) => { c.strokeStyle = '#33566b'; c.lineWidth = 2.4; c.beginPath(); c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.1, Math.PI * 1.85); c.stroke(); };
  gull(300, 92, 1); gull(348, 118, 0.7); if (R) gull(258, 128, 0.85);
  // distant hills + town
  poly(c, [[0, 252], [120, 196], [250, 252]], '#6fae8f');
  poly(c, [[190, 252], [330, 188], [470, 252]], '#578f78');
  const houses = [[238, 214, '#f4a261'], [282, 224, '#e76f51'], [326, 210, '#f6bd60'], [372, 226, '#84a98c']];
  houses.forEach(([x, y, col], i) => {
    c.fillStyle = col; c.fillRect(x, y, 38, 34);
    poly(c, [[x - 4, y], [x + 19, y - 16], [x + 42, y]], '#7f4f3a');
    windowPane(c, x + 12, y + 10, 14, 14, i === 2 ? !R : i % 2 === 0); // diff: lit window flips
  });
  // sea
  const sea = c.createLinearGradient(0, 252, 0, 420);
  sea.addColorStop(0, '#3d9db8'); sea.addColorStop(1, '#1d5f86');
  c.fillStyle = sea; c.fillRect(0, 252, 560, 168);
  const rnd = seeded(7);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2;
  for (let i = 0; i < 46; i++) { const x = rnd() * 540, y = 262 + rnd() * 145, w = 12 + rnd() * 26; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 4, x + w, y); c.stroke(); }
  ellipse(c, 92, 300, 42, 7, 'rgba(255,211,77,.45)');
  // lighthouse on rocks (diffs: stripe colour, lamp)
  poly(c, [[428, 420], [452, 300], [528, 300], [552, 420]], '#6b7280');
  poly(c, [[448, 420], [470, 330], [516, 330], [536, 420]], '#59616e');
  for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? (R ? '#2a9d8f' : '#e63946') : '#fff8ec'; const y = 196 + i * 27, inset = i * 2; c.fillRect(468 + inset, y, 44 - inset * 2, 27); }
  c.fillStyle = '#26324a'; c.fillRect(462, 182, 56, 14);
  circle(c, 490, 168, 15, R ? '#ffe9a8' : '#ffd34d');
  if (!R) poly(c, [[490, 168], [392, 138], [392, 198]], 'rgba(255,224,130,.35)'); // diff: beam gone
  poly(c, [[468, 154], [490, 132], [512, 154]], '#26324a');
  windowPane(c, 482, 232, 16, 18, true);
  // sailboat (diffs: sail colour, flag)
  line(c, 176, 252, 176, 338, '#5b3a24', 5);
  poly(c, [[182, 258], [182, 332], [238, 332]], R ? '#ff8fab' : '#fff3d6');
  poly(c, [[170, 270], [170, 332], [128, 332]], '#f4a261');
  if (!R) poly(c, [[176, 252], [204, 260], [176, 270]], '#e63946'); // diff: flag gone
  poly(c, [[112, 338], [252, 338], [230, 366], [134, 366]], '#8a4b2a');
  c.fillStyle = '#6d3a20'; c.fillRect(112, 338, 140, 7);
  circle(c, 158, 352, 6, '#ffd873'); circle(c, 188, 352, 6, '#ffd873'); circle(c, 218, 352, 6, '#ffd873');
  // small boat, buoy, fish, crates
  poly(c, [[292, 372], [356, 372], [342, 392], [306, 392]], '#2a9d8f');
  line(c, 324, 372, 324, 340, '#5b3a24', 4);
  poly(c, [[328, 344], [328, 368], [350, 368]], '#fff3d6');
  circle(c, 500, 368, 13, R ? '#ffd34d' : '#e63946'); // diff: buoy colour
  c.fillStyle = '#fff'; c.fillRect(488, 364, 24, 7);
  if (!R) { // diff: jumping fish gone
    ellipse(c, 84, 356, 20, 9, '#ffb703', -0.5); poly(c, [[66, 364], [50, 352], [54, 372]], '#fb8500');
    circle(c, 96, 350, 3, '#26324a');
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(84, 372, 22, 0.15, Math.PI - 0.15); c.stroke();
  }
  c.fillStyle = '#b07d4f'; c.fillRect(398, 356, 34, 30); c.strokeStyle = '#7f5539'; c.lineWidth = 2; c.strokeRect(398, 356, 34, 30);
  line(c, 398, 356, 432, 386, '#7f5539', 2); line(c, 432, 356, 398, 386, '#7f5539', 2);
  circle(c, 448, 372, 15, '#a9714b');
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(433, 368, 30, 5);
}

function market(c, R) {
  skyGradient(c, 560, 420, [[0, '#1d2340'], [0.6, '#3b2f5e'], [1, '#6d4a6e']]);
  const rnd = seeded(21);
  for (let i = 0; i < 70; i++) circle(c, rnd() * 560, rnd() * 190, rnd() * 1.8 + 0.6, 'rgba(255,255,255,.85)');
  // moon (diff: crescent flips)
  circle(c, 492, 62, 27, '#f7ead1');
  circle(c, R ? 478 : 506, 54, 24, '#232a4a');
  // rooftops
  poly(c, [[0, 210], [90, 150], [190, 210]], '#2c3358');
  poly(c, [[330, 210], [440, 140], [560, 210]], '#2c3358');
  c.fillStyle = '#39406e'; c.fillRect(0, 205, 560, 215);
  windowPane(c, 52, 178, 20, 24, true); windowPane(c, 120, 186, 20, 24, !R); // diff
  windowPane(c, 428, 176, 20, 24, true); windowPane(c, 492, 188, 20, 24, false);
  // string lights (diff: one bulb dark on right)
  for (const [y0, sag] of [[96, 34], [138, 26]]) {
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath();
    c.moveTo(-6, y0); c.quadraticCurveTo(280, y0 + sag * 2, 566, y0); c.stroke();
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, x = -6 + t * 572, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      const dark = R && y0 === 96 && i === 8;
      circle(c, x, y + 7, 5, dark ? '#555c7a' : ['#ffd166', '#ff8fab', '#8ecae6', '#b8f1cc'][i % 4]);
      if (!dark) circle(c, x, y + 7, 10, 'rgba(255,209,102,.18)');
    }
  }
  // stalls
  const stall = (x, awnA, awnB, goods) => {
    c.fillStyle = '#7f5539'; c.fillRect(x, 300, 150, 12); c.fillRect(x + 8, 312, 10, 78); c.fillRect(x + 132, 312, 10, 78);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? awnA : awnB; poly(c, [[x - 8 + i * 28, 252], [x + 20 + i * 28, 252], [x + 14 + i * 28, 282], [x - 14 + i * 28, 282]], c.fillStyle); }
    goods(x);
  };
  stall(38, '#e63946', R ? '#ffd166' : '#fff3d6', (x) => { // diff: awning stripe
    const cols = ['#ff8500', '#ffb703', '#e63946', '#90be6d'];
    for (let rI = 0; rI < 3; rI++) for (let i = 0; i < 7 - rI; i++) circle(c, x + 24 + i * 17 + rI * 8, 292 - rI * 13, 9, cols[(i + rI) % 4]);
  });
  stall(212, '#2a9d8f', '#fff3d6', (x) => {
    for (let i = 0; i < 5; i++) { const lx = x + 22 + i * 28; ellipse(c, lx, 282, 11, 15, ['#ff8fab', '#ffd166', '#8ecae6'][i % 3]); line(c, lx, 252, lx, 268, '#ddd', 1.5); }
    if (!R) star(c, x + 75, 238, 12, '#ffd166'); // diff: hanging star gone
  });
  stall(386, '#7b5ea7', '#ffd6e0', (x) => {
    for (let i = 0; i < 4; i++) { c.fillStyle = ['#f4a261', '#84a98c', '#e76f51', '#f6bd60'][i]; rr(c, x + 16 + i * 32, 268, 24, 30, 4); c.fill(); }
  });
  // ground, lanterns, cat, banner, umbrella
  c.fillStyle = '#4a3a5e'; c.fillRect(0, 390, 560, 30);
  const rnd2 = seeded(4);
  c.fillStyle = 'rgba(255,255,255,.12)';
  for (let i = 0; i < 26; i++) ellipse(c, rnd2() * 560, 394 + rnd2() * 22, 16, 4, 'rgba(255,255,255,.10)');
  const lantern = (x, y, col) => { ellipse(c, x, y, 15, 19, col); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; for (const dx of [-8, 0, 8]) { c.beginPath(); c.ellipse(x, y, Math.abs(dx) + 3, 19, 0, 0, Math.PI * 2); c.stroke(); } c.fillStyle = '#ffd166'; c.fillRect(x - 6, y - 23, 12, 5); };
  lantern(196, 330, R ? '#8ecae6' : '#ff5d73'); // diff: lantern colour
  lantern(372, 330, '#ffb703');
  if (!R) { // diff: cat gone
    ellipse(c, 292, 382, 24, 13, '#22223b'); circle(c, 314, 370, 11, '#22223b');
    poly(c, [[306, 362], [308, 350], [315, 360]], '#22223b'); poly(c, [[316, 360], [322, 350], [324, 362]], '#22223b');
    circle(c, 311, 369, 2, '#ffd166'); circle(c, 319, 369, 2, '#ffd166');
    c.strokeStyle = '#22223b'; c.lineWidth = 5; c.beginPath(); c.arc(266, 374, 14, Math.PI * 0.4, Math.PI * 1.5); c.stroke();
  }
  c.fillStyle = R ? '#2a9d8f' : '#e63946'; rr(c, 238, 196, 84, 26, 6); c.fill(); // diff: banner colour
  c.fillStyle = '#fff8ec'; c.font = 'bold 16px Georgia'; c.textAlign = 'center'; c.fillText('NIGHT FAIR', 280, 214);
  if (R) { // diff: umbrella appears
    poly(c, [[452, 356], [492, 316], [532, 356]], '#ff8fab');
    line(c, 492, 356, 492, 392, '#ddd', 3);
  }
}

function alpine(c, R) {
  skyGradient(c, 560, 420, [[0, '#a8d8ea'], [0.55, '#e8f6f9'], [1, '#ffffff']]);
  circle(c, 78, 66, 28, '#ffd34d'); circle(c, 78, 66, 40, 'rgba(255,211,77,.25)');
  cloud(c, 330, 54, 0.7, 'rgba(255,255,255,.95)');
  if (R) cloud(c, 150, 96, 0.5, 'rgba(255,255,255,.9)'); // diff: extra cloud
  // mountains
  poly(c, [[0, 250], [150, 90], [300, 250]], '#8fb8c9');
  poly(c, [[110, 132], [150, 90], [192, 132], [168, 122], [150, 140], [132, 122]], '#ffffff');
  poly(c, [[240, 250], [400, 110], [560, 250]], '#7aa8bd');
  poly(c, [[366, 146], [400, 110], [436, 146], [416, 136], [400, 152], [384, 136]], '#ffffff');
  c.fillStyle = '#f4fbff'; c.fillRect(0, 248, 560, 172);
  ellipse(c, 120, 300, 170, 34, '#e3f2f9'); ellipse(c, 460, 330, 170, 40, '#e3f2f9');
  // pines (diff: ornaments on one pine)
  pine(c, 52, 330, 150, '#1f6f50', '#2a9d6e'); pine(c, 108, 350, 110, '#1f6f50', '#2a9d6e');
  pine(c, 508, 340, 140, '#1f6f50', '#2a9d6e'); pine(c, 462, 356, 96, '#1f6f50', '#2a9d6e');
  if (!R) for (const [x, y, col] of [[52, 240, '#e63946'], [38, 272, '#ffd166'], [66, 282, '#ff8fab'], [50, 306, '#8ecae6']]) circle(c, x, y, 6, col);
  // cabin
  c.fillStyle = '#9c6644'; c.fillRect(196, 252, 168, 118);
  c.strokeStyle = 'rgba(90,55,25,.5)'; c.lineWidth = 2;
  for (let y = 268; y < 368; y += 16) line(c, 196, y, 364, y, 'rgba(90,55,25,.45)', 2);
  poly(c, [[180, 258], [280, 188], [380, 258]], '#7f4f3a');
  poly(c, [[180, 258], [280, 188], [380, 258], [356, 258], [280, 206], [204, 258]], R ? '#c97b5a' : '#ffffff'); // diff: roof snow
  c.fillStyle = '#6b7280'; c.fillRect(326, 196, 24, 44);
  if (!R) for (const [x, y, r] of [[338, 182, 10], [348, 164, 13], [362, 144, 16]]) circle(c, x, y, r, 'rgba(255,255,255,.85)'); // diff: smoke gone
  windowPane(c, 216, 282, 34, 36, true);
  windowPane(c, 312, 282, 34, 36, R ? false : true); // diff: window dark
  c.fillStyle = '#5b3a24'; rr(c, 262, 292, 38, 78, 5); c.fill();
  circle(c, 292, 334, 4, '#ffd166');
  if (!R) { // diff: wreath gone
    c.strokeStyle = '#1f6f50'; c.lineWidth = 8; c.beginPath(); c.arc(281, 316, 13, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; circle(c, 281 + Math.cos(a) * 13, 316 + Math.sin(a) * 13, 3.4, '#e63946'); }
  }
  // path, fence, sled, birdhouse, flowers, snowman
  poly(c, [[262, 420], [300, 420], [288, 370], [274, 370]], '#dbe9f2');
  for (let i = 0; i < 4; i++) ellipse(c, 281, 384 + i * 10, 12 - i, 4, '#b9d2e2');
  c.fillStyle = '#b07d4f';
  for (let i = 0; i < 5; i++) c.fillRect(386 + i * 26, 356, 7, 34);
  c.fillRect(382, 366, 128, 6);
  if (!R) { // diff: sled gone
    c.strokeStyle = '#c0392b'; c.lineWidth = 5; c.beginPath(); c.moveTo(120, 398); c.lineTo(176, 398); c.quadraticCurveTo(192, 398, 190, 384); c.stroke();
    c.fillStyle = '#e76f51'; c.fillRect(126, 382, 52, 8);
    line(c, 134, 390, 134, 398, '#7f4f3a', 4); line(c, 168, 390, 168, 398, '#7f4f3a', 4);
  }
  line(c, 150, 330, 150, 282, '#7f5539', 6);
  c.fillStyle = R ? '#ffd166' : '#e63946'; c.fillRect(132, 248, 36, 36); // diff: birdhouse colour
  poly(c, [[128, 250], [150, 230], [172, 250]], '#5b3a24');
  circle(c, 150, 264, 8, '#26324a');
  if (!R) { circle(c, 150, 240, 7, '#4cc9f0'); poly(c, [[156, 240], [166, 243], [156, 246]], '#ffb703'); } // diff: bird gone
  const rnd = seeded(9);
  for (let i = 0; i < 30; i++) {
    const x = 20 + rnd() * 520, y = 372 + rnd() * 42;
    if (x > 250 && x < 315) continue;
    circle(c, x, y, 4, ['#ff8fab', '#ffd166', '#c77dff'][i % 3]); circle(c, x, y, 1.8, '#fff');
  }
  circle(c, 428, 388, 24, '#ffffff'); circle(c, 428, 350, 17, '#ffffff');
  circle(c, 422, 346, 2.6, '#26324a'); circle(c, 434, 346, 2.6, '#26324a');
  poly(c, [[428, 350], [446, 354], [428, 357]], '#fb8500');
  c.fillStyle = R ? '#2a9d8f' : '#e63946'; c.fillRect(410, 360, 36, 9); // diff: scarf colour
  line(c, 406, 382, 382, 364, '#7f5539', 4); line(c, 450, 382, 474, 362, '#7f5539', 4);
}

export const LEVELS = [
  { name: 'Harbor Dawn', time: 150, draw: harbor, diffs: [
    { x: 92, y: 76, r: 42, label: 'the sun shrank' }, { x: 420, y: 56, r: 40, label: 'a cloud vanished' },
    { x: 258, y: 128, r: 30, label: 'an extra gull' }, { x: 345, y: 227, r: 26, label: 'a window went dark' },
    { x: 442, y: 168, r: 44, label: 'the lighthouse beam' }, { x: 490, y: 222, r: 34, label: 'lighthouse stripes' },
    { x: 190, y: 262, r: 34, label: 'the flag is gone' }, { x: 210, y: 298, r: 42, label: 'the sail changed colour' },
    { x: 84, y: 356, r: 34, label: 'the fish stopped jumping' }, { x: 500, y: 368, r: 26, label: 'the buoy changed colour' },
  ] },
  { name: 'Night Fair', time: 180, draw: market, diffs: [
    { x: 492, y: 62, r: 36, label: 'the moon flipped' }, { x: 130, y: 198, r: 26, label: 'a window lit up' },
    { x: 394, y: 128, r: 28, label: 'a bulb went dark' }, { x: 280, y: 209, r: 46, label: 'the banner changed colour' },
    { x: 287, y: 238, r: 26, label: 'the hanging star' }, { x: 113, y: 267, r: 52, label: 'the awning stripes' },
    { x: 196, y: 330, r: 30, label: 'a lantern changed colour' }, { x: 296, y: 378, r: 38, label: 'the cat slipped away' },
    { x: 492, y: 352, r: 44, label: 'an umbrella appeared' },
  ] },
  { name: 'Alpine Cabin', time: 210, draw: alpine, diffs: [
    { x: 178, y: 102, r: 38, label: 'an extra cloud' }, { x: 52, y: 272, r: 42, label: 'the pine lost its baubles' },
    { x: 280, y: 222, r: 52, label: 'snow left the roof' }, { x: 350, y: 162, r: 40, label: 'the chimney smoke' },
    { x: 150, y: 240, r: 24, label: 'the bird flew off' }, { x: 150, y: 266, r: 28, label: 'the birdhouse colour' },
    { x: 281, y: 316, r: 26, label: 'the wreath is gone' }, { x: 329, y: 300, r: 28, label: 'a window went dark' },
    { x: 154, y: 392, r: 40, label: 'the sled vanished' }, { x: 428, y: 364, r: 30, label: 'the scarf changed colour' },
  ] },
];
