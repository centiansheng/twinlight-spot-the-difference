// Small canvas helpers shared by every Twinlight scene.
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
export function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
}
export function line(c, x1, y1, x2, y2, stroke, width = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function skyGradient(c, w, h, stops) {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}
export function cloud(c, x, y, scale, color) {
  c.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [28, -8, 32], [58, 0, 24], [28, 8, 30]]) {
    c.beginPath(); c.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2); c.fill();
  }
  rr(c, x - 24 * scale, y - 2 * scale, 108 * scale, 24 * scale, 12 * scale); c.fill();
}
export function star(c, x, y, r, color) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = color; c.fill();
}
export function pine(c, x, y, h, dark, light) {
  c.fillStyle = '#5b3a24'; c.fillRect(x - 4, y - h * 0.16, 8, h * 0.16);
  for (let i = 0; i < 4; i++) {
    const w = h * (0.52 - i * 0.1), top = y - h + i * h * 0.2;
    poly(c, [[x - w / 2, top + h * 0.34], [x, top], [x + w / 2, top + h * 0.34]], i % 2 ? light : dark);
  }
}
export function windowPane(c, x, y, w, h, lit) {
  c.fillStyle = lit ? '#ffd873' : '#33415e'; rr(c, x, y, w, h, 3); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke();
  line(c, x + w / 2, y, x + w / 2, y + h, 'rgba(90,60,30,.55)', 2);
  line(c, x, y + h / 2, x + w, y + h / 2, 'rgba(90,60,30,.55)', 2);
}
