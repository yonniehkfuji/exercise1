'use strict';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const startButton = document.getElementById('startButton');
const statusText = document.getElementById('status');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const W = canvas.width, H = canvas.height;
const keys = new Set();
const stars = Array.from({ length: 95 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: .5 + Math.random() * 1.6, speed: 12 + Math.random() * 32 }));
let player, bullets, enemies, spawnTimer, fireTimer, running = false, lastTime = 0, animationId = 0, score = 0;
function reset() {
  player = { x: W / 2, y: H - 55, w: 44, h: 44, speed: 360 };
  bullets = []; enemies = []; spawnTimer = .7; fireTimer = 0; score = 0;
  statusText.textContent = 'Ships destroyed: 0';
}
function start() {
  cancelAnimationFrame(animationId);
  reset(); keys.clear(); running = true;
  overlay.classList.add('hidden');
  startButton.textContent = 'Restart Game';
  lastTime = performance.now();
  animationId = requestAnimationFrame(frame);
}
startButton.addEventListener('click', start);
window.addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'a', 'd', ' '].includes(key)) {
    if (running) e.preventDefault();
    keys.add(key);
  }
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());
function shoot() {
  bullets.push({ x: player.x, y: player.y - 26, w: 5, h: 20, speed: 590 });
}
function spawnEnemy() {
  const size = 34 + Math.random() * 12;
  enemies.push({ x: size / 2 + Math.random() * (W - size), y: -size, w: size, h: size, speed: 60 + Math.random() * 35 });
}
function intersects(a, b) {
  return Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;
}
function update(dt) {
  const direction = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
  player.x = Math.max(player.w / 2 + 5, Math.min(W - player.w / 2 - 5, player.x + direction * player.speed * dt));
  fireTimer -= dt;
  if (keys.has(' ') && fireTimer <= 0) { shoot(); fireTimer = .23; }
  spawnTimer -= dt;
  if (spawnTimer <= 0) { spawnEnemy(); spawnTimer = .8 + Math.random() * .55; }
  for (const star of stars) { star.y += star.speed * dt; if (star.y > H) { star.y = 0; star.x = Math.random() * W; } }
  for (const bullet of bullets) bullet.y -= bullet.speed * dt;
  for (const enemy of enemies) enemy.y += enemy.speed * dt;
  for (let i = bullets.length - 1; i >= 0; i--) {
    const bullet = bullets[i];
    if (bullet.y < -bullet.h) { bullets.splice(i, 1); continue; }
    for (let j = enemies.length - 1; j >= 0; j--) {
      if (intersects(bullet, enemies[j])) {
        bullets.splice(i, 1); enemies.splice(j, 1); score++;
        statusText.textContent = `Ships destroyed: ${score}`;
        break;
      }
    }
  }
  for (let i = enemies.length - 1; i >= 0; i--) {
    if (enemies[i].y > H + enemies[i].h) { enemies.splice(i, 1); continue; }
    if (intersects(player, enemies[i])) { endGame(); return; }
  }
}
function endGame() {
  running = false;
  overlayTitle.textContent = 'GAME OVER';
  overlayText.textContent = `You destroyed ${score} ships. Click Restart Game to try again.`;
  overlay.classList.remove('hidden');
  statusText.textContent = `Game over • Ships destroyed: ${score}`;
}
function drawShip(x, y, w, h, enemy = false) {
  ctx.save(); ctx.translate(x, y);
  ctx.shadowBlur = 17; ctx.shadowColor = enemy ? '#ff6b89' : '#37ddff';
  ctx.fillStyle = enemy ? '#e64d77' : '#48dfff';
  ctx.beginPath();
  if (enemy) { ctx.moveTo(0, h * .46); ctx.lineTo(-w * .5, -h * .35); ctx.lineTo(0, -h * .18); ctx.lineTo(w * .5, -h * .35); }
  else { ctx.moveTo(0, -h * .55); ctx.lineTo(-w * .5, h * .42); ctx.lineTo(0, h * .2); ctx.lineTo(w * .5, h * .42); }
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = enemy ? '#ffceda' : '#e5ffff';
  ctx.beginPath(); ctx.ellipse(0, enemy ? -3 : 3, w * .12, h * .17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function draw() {
  ctx.fillStyle = '#03091a'; ctx.fillRect(0, 0, W, H);
  for (const star of stars) { ctx.fillStyle = `rgba(196,225,255,${.35 + star.r / 3})`; ctx.beginPath(); ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#193458'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, H - 15); ctx.lineTo(W, H - 15); ctx.stroke();
  for (const bullet of bullets) { ctx.shadowBlur = 13; ctx.shadowColor = '#ffe879'; ctx.fillStyle = '#ffe879'; ctx.fillRect(bullet.x - bullet.w / 2, bullet.y - bullet.h / 2, bullet.w, bullet.h); }
  ctx.shadowBlur = 0;
  for (const enemy of enemies) drawShip(enemy.x, enemy.y, enemy.w, enemy.h, true);
  drawShip(player.x, player.y, player.w, player.h);
}
function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, .05); lastTime = now;
  if (running) update(dt);
  draw();
  if (running) animationId = requestAnimationFrame(frame);
}
reset(); draw();
