// ========== MAIN — engine estilo RE clássico ==========
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;

let player = null;
let currentRoomId = 'bar';
let gameRunning = false;
let paused = false;
let transitioning = false;
let frame = 0;
const keys = {};

function room() {
  return getRoom(currentRoomId);
}

function showMessage(text, duration = 2500) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), duration);
}

function setPrompt(text) {
  const el = document.getElementById('prompt');
  if (!text) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  el.textContent = text;
  el.classList.remove('hidden');
}

function updateHUD() {
  if (!player) return;
  const c = player.condition;
  const fill = document.getElementById('health-fill');
  const text = document.getElementById('health-text');
  fill.style.width = Math.max(0, player.health) + '%';
  fill.style.background = c.fill;
  text.textContent = c.text;
  text.style.color = c.color;
  document.getElementById('room-label').textContent = room().name;
}

// ----- desenho de fundo "pré-render fake" -----
function drawRoomBackground(r) {
  const bg = r.bg;
  // parede
  ctx.fillStyle = bg.wall;
  ctx.fillRect(0, 0, W, H);

  // teto escuro
  const ceil = ctx.createLinearGradient(0, 0, 0, r.floor.y);
  ceil.addColorStop(0, '#050302');
  ceil.addColorStop(1, bg.wall);
  ctx.fillStyle = ceil;
  ctx.fillRect(0, 0, W, r.floor.y);

  // chão em perspectiva simples
  const f = r.floor;
  ctx.fillStyle = bg.floor;
  ctx.fillRect(f.x, f.y, f.w, f.h);

  // linhas de perspectiva no chão
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const y = f.y + f.h * t;
    ctx.beginPath();
    ctx.moveTo(f.x, y);
    ctx.lineTo(f.x + f.w, y);
    ctx.stroke();
  }
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const xTop = f.x + f.w * 0.15 + f.w * 0.7 * t;
    const xBot = f.x + f.w * t;
    ctx.beginPath();
    ctx.moveTo(xTop, f.y);
    ctx.lineTo(xBot, f.y + f.h);
    ctx.stroke();
  }

  // parede do fundo (faixa)
  ctx.fillStyle = bg.accent;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(f.x, f.y - 80, f.w, 80);
  ctx.globalAlpha = 1;

  // vinheta
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // props
  for (const p of r.props || []) {
    ctx.fillStyle = 'rgba(20,12,8,0.85)';
    ctx.fillRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
    ctx.strokeStyle = 'rgba(80,60,40,0.6)';
    ctx.strokeRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
  }
}

function drawDoor(d) {
  const locked = d.locked;
  ctx.save();
  ctx.translate(d.x, d.y);
  // moldura
  ctx.fillStyle = locked ? '#3a1510' : '#2a2010';
  ctx.fillRect(-18, -36, 36, 72);
  ctx.strokeStyle = locked ? '#8a3030' : '#6a5030';
  ctx.lineWidth = 2;
  ctx.strokeRect(-18, -36, 36, 72);
  // maçaneta
  ctx.fillStyle = '#c0a040';
  ctx.beginPath();
  ctx.arc(10, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  if (locked) {
    ctx.fillStyle = 'rgba(180,40,40,0.5)';
    ctx.fillRect(-18, -36, 36, 72);
  }
  ctx.restore();
}

function drawPickup(p) {
  if (p.taken) return;
  const def = getItemDef(p.item);
  const bob = Math.sin(frame * 0.08) * 3;
  ctx.fillStyle = 'rgba(200,160,60,0.2)';
  ctx.beginPath();
  ctx.arc(p.x, p.y + bob, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '18px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(def.icon, p.x, p.y + bob);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawPlayer() {
  if (!player) return;
  const x = player.x;
  const y = player.y;

  // sombra
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 10, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // corpo
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(player.angle + Math.PI / 2);

  // torso
  ctx.fillStyle = '#4a6a8a';
  ctx.fillRect(-8, -6, 16, 18);
  // cabeça
  ctx.fillStyle = '#c4a070';
  ctx.beginPath();
  ctx.arc(0, -12, 7, 0, Math.PI * 2);
  ctx.fill();
  // direção (ombro)
  ctx.fillStyle = '#3a5070';
  ctx.fillRect(-10, -2, 6, 10);
  ctx.fillRect(4, -2, 6, 10);

  ctx.restore();

  // lanterna cone
  if (player.lanternOn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(player.angle);
    const g = ctx.createRadialGradient(0, 0, 5, 40, 0, 140);
    g.addColorStop(0, 'rgba(255,210,140,0.25)');
    g.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 140, -0.45, 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function draw() {
  const r = room();
  drawRoomBackground(r);
  for (const d of r.doors) drawDoor(d);
  for (const p of r.pickups) drawPickup(p);
  drawPlayer();

  // escurecer se sem lanterna em cômodo cold/mansion
  if (r.bg.mood === 'cold' || r.bg.mood === 'mansion') {
    if (!player || !player.lanternOn) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(0, 0, W, H);
      // luz mínima no player
      if (player) {
        const g = ctx.createRadialGradient(player.x, player.y, 20, player.x, player.y, 100);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,0.45)');
        ctx.fillStyle = g;
        // punch hole - redraw is hard; simple radial clear approx
      }
    }
  }
}

function getNearDoor() {
  const r = room();
  for (const d of r.doors) {
    if (Math.hypot(player.x - d.x, player.y - d.y) < d.r + 8) return d;
  }
  return null;
}

function getNearPickup() {
  const r = room();
  for (const p of r.pickups) {
    if (p.taken) continue;
    if (Math.hypot(player.x - p.x, player.y - p.y) < 28) return p;
  }
  return null;
}

function updatePrompt() {
  if (!gameRunning || invOpen || transitioning || paused) {
    setPrompt('');
    return;
  }
  const door = getNearDoor();
  if (door) {
    setPrompt(door.locked ? `🔒 ${door.label} — trancada` : `E — ${door.label}`);
    return;
  }
  const pick = getNearPickup();
  if (pick) {
    const def = getItemDef(pick.item);
    setPrompt(`E — Pegar ${def.name}`);
    return;
  }
  setPrompt('');
}

function interact() {
  if (!player || transitioning) return;

  const pick = getNearPickup();
  if (pick) {
    if (player.addItem(pick.item)) {
      pick.taken = true;
      const def = getItemDef(pick.item);
      showMessage(`Pegou: ${def.name}`);
      updateHUD();
    } else {
      showMessage('Inventário cheio.');
    }
    return;
  }

  const door = getNearDoor();
  if (door) {
    if (door.locked) {
      if (door.needKey && player.hasItem(door.needKey)) {
        door.locked = false;
        player.removeItem(door.needKey);
        showMessage('A porta destrancou.');
        // não entra ainda — precisa apertar de novo (estilo RE)
        return;
      }
      showMessage('Trancada. Precisa da chave certa.');
      return;
    }
    goToRoom(door.target, door.spawnAt);
  }
}

function goToRoom(roomId, spawn) {
  if (transitioning) return;
  transitioning = true;
  const screen = document.getElementById('door-screen');
  screen.classList.remove('hidden');

  setTimeout(() => {
    currentRoomId = roomId;
    const r = room();
    // reset pickups? no — keep taken state in ROOMS object
    if (spawn) {
      player.x = spawn.x;
      player.y = spawn.y;
      player.angle = spawn.angle;
    } else {
      player.x = r.spawn.x;
      player.y = r.spawn.y;
      player.angle = r.spawn.angle;
    }
    updateHUD();
    setTimeout(() => {
      screen.classList.add('hidden');
      transitioning = false;
      showMessage(r.name, 1500);
    }, 400);
  }, 700);
}

function update() {
  if (!gameRunning || !player || paused || invOpen || transitioning) return;
  frame++;

  let forward = 0;
  let turn = 0;
  if (keys['arrowup'] || keys['w']) forward += 1;
  if (keys['arrowdown'] || keys['s']) forward -= 1;
  if (keys['arrowleft'] || keys['a']) turn -= 1;
  if (keys['arrowright'] || keys['d']) turn += 1;

  player.tankMove(forward, turn, room());
  updatePrompt();
  updateHUD();
}

function loop() {
  update();
  if (gameRunning) draw();
  requestAnimationFrame(loop);
}

function initGame() {
  player = new Player();
  currentRoomId = 'bar';
  const r = room();
  player.x = r.spawn.x;
  player.y = r.spawn.y;
  player.angle = r.spawn.angle;

  // reset pickups / doors locks
  for (const id of Object.keys(ROOMS)) {
    const rm = ROOMS[id];
    for (const p of rm.pickups) p.taken = false;
    for (const d of rm.doors) {
      if (d.needKey) d.locked = true;
    }
  }

  gameRunning = true;
  paused = false;
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('pause-screen').classList.add('hidden');
  closeInventory();
  updateHUD();
  showMessage('Você acorda no bar. Algo está errado.', 3000);
}

function togglePause() {
  if (!gameRunning || invOpen || transitioning) return;
  paused = !paused;
  document.getElementById('pause-screen').classList.toggle('hidden', !paused);
}

// ----- input -----
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()) || e.key.startsWith('Arrow')) {
    e.preventDefault();
  }

  // inventário aberto
  if (invOpen) {
    if (k === 'i' || k === 'tab' || k === 'escape') {
      e.preventDefault();
      closeInventory();
      return;
    }
    if (k === 'arrowleft' || k === 'a') invMove('left');
    if (k === 'arrowright' || k === 'd') invMove('right');
    if (k === 'arrowup' || k === 'w') invMove('up');
    if (k === 'arrowdown' || k === 's') invMove('down');
    if (k === 'enter' || k === 'x') useSelectedItem();
    if (k === 'e') examineSelectedItem();
    return;
  }

  if (!gameRunning) return;
  if (transitioning) return;

  if (k === 'escape') togglePause();
  if (paused) return;

  if (k === 'i' || k === 'tab') {
    e.preventDefault();
    openInventory();
    return;
  }
  if (k === 'e' || k === 'x' || k === ' ') {
    e.preventDefault();
    interact();
  }
  if (k === 'f') {
    if (player.lantern) {
      player.lanternOn = !player.lanternOn;
      showMessage(player.lanternOn ? 'Lanterna ligada.' : 'Lanterna desligada.');
    } else {
      showMessage('Você não tem lanterna.');
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

document.getElementById('btn-start').addEventListener('click', initGame);
document.getElementById('btn-resume').addEventListener('click', () => {
  paused = false;
  document.getElementById('pause-screen').classList.add('hidden');
});
document.getElementById('btn-to-menu').addEventListener('click', () => {
  gameRunning = false;
  paused = false;
  document.getElementById('pause-screen').classList.add('hidden');
  document.getElementById('start-screen').classList.remove('hidden');
});
document.getElementById('btn-use').addEventListener('click', useSelectedItem);
document.getElementById('btn-examine').addEventListener('click', examineSelectedItem);

loop();
