/**
 * EUP — base 3D low-poly estilo Resident Evil PS1
 * Three.js · flat shading · câmeras fixas · tank controls
 */
import * as THREE from 'three';

// ---------- DOM ----------
const wrap = document.getElementById('canvas-wrap');
const startScreen = document.getElementById('start-screen');
const btnStart = document.getElementById('btn-start');
const promptEl = document.getElementById('prompt');
const messageEl = document.getElementById('message');
const condText = document.getElementById('cond-text');
const roomNameEl = document.getElementById('room-name');

function showMessage(text, ms = 2500) {
  messageEl.textContent = text;
  messageEl.classList.add('show');
  clearTimeout(showMessage._t);
  showMessage._t = setTimeout(() => messageEl.classList.remove('show'), ms);
}
function setPrompt(t) {
  if (!t) {
    promptEl.classList.add('hidden');
    promptEl.textContent = '';
    return;
  }
  promptEl.textContent = t;
  promptEl.classList.remove('hidden');
}

// ---------- RENDERER (cara de PS1) ----------
const renderer = new THREE.WebGLRenderer({
  antialias: false, // serrilhado proposital
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.setPixelRatio(1); // resolução baixa = mais "PS1"
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
wrap.appendChild(renderer.domElement);

// pixel stretch: render interno menor
const INTERNAL_W = 640;
const INTERNAL_H = 360;
const rt = new THREE.WebGLRenderTarget(INTERNAL_W, INTERNAL_H, {
  minFilter: THREE.NearestFilter,
  magFilter: THREE.NearestFilter,
  generateMipmaps: false,
});

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080606);
scene.fog = new THREE.FogExp2(0x0a0808, 0.045);

// luz flat / vertex-ish
const amb = new THREE.AmbientLight(0x3a3028, 0.55);
scene.add(amb);
const key = new THREE.DirectionalLight(0xffe0c0, 0.65);
key.position.set(4, 10, 6);
scene.add(key);
const fill = new THREE.DirectionalLight(0x4060a0, 0.25);
fill.position.set(-6, 4, -4);
scene.add(fill);
const lamp = new THREE.PointLight(0xffaa66, 1.2, 14, 2);
lamp.position.set(0, 2.2, 0);
scene.add(lamp);

// ---------- HELPERS LOW POLY ----------
function mat(color, opts = {}) {
  return new THREE.MeshLambertMaterial({
    color,
    flatShading: true,
    ...opts,
  });
}

function box(w, h, d, color, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z);
  m.geometry.computeVertexNormals();
  return m;
}

function wedgeFloor(w, d, color) {
  // chão único
  const m = box(w, 0.15, d, color, 0, -0.075, 0);
  return m;
}

// ---------- CENÁRIO: HALL + CORREDOR + QUARTO ----------
const world = new THREE.Group();
scene.add(world);

function buildHall() {
  const g = new THREE.Group();
  g.name = 'hall';

  // chão
  g.add(box(16, 0.2, 12, 0x3a2a1c, 0, -0.1, 0));
  // tapete
  g.add(box(4, 0.05, 8, 0x5a1820, 0, 0.02, 0));

  // paredes
  const wallH = 4.2;
  const wt = 0.35;
  // norte
  g.add(box(16, wallH, wt, 0x2a1c14, 0, wallH / 2, -6));
  // sul (com vão de porta)
  g.add(box(6, wallH, wt, 0x2a1c14, -5, wallH / 2, 6));
  g.add(box(6, wallH, wt, 0x2a1c14, 5, wallH / 2, 6));
  g.add(box(4, 1.2, wt, 0x2a1c14, 0, wallH - 0.6, 6)); // lintel
  // leste / oeste
  g.add(box(wt, wallH, 12, 0x241810, -8, wallH / 2, 0));
  g.add(box(wt, wallH, 12, 0x241810, 8, wallH / 2, 0));

  // colunas low poly
  for (const x of [-5, 5]) {
    const col = box(0.7, 3.6, 0.7, 0x4a3a28, x, 1.8, -3);
    g.add(col);
  }

  // escada (bloco)
  g.add(box(3.5, 0.35, 1.2, 0x4a3828, 0, 0.15, -3.5));
  g.add(box(3.5, 0.35, 1.2, 0x4a3828, 0, 0.5, -4.5));
  g.add(box(3.5, 0.35, 1.2, 0x4a3828, 0, 0.85, -5.3));

  // estátuas toscas
  for (const x of [-6, 6]) {
    g.add(box(0.6, 1.4, 0.6, 0x6a6a70, x, 0.7, -4.5));
    g.add(box(0.45, 0.45, 0.45, 0x8a8a90, x, 1.55, -4.5)); // cabeça
  }

  // porta sul (visual)
  const door = box(1.6, 2.6, 0.12, 0x5a3a20, 0, 1.3, 5.85);
  door.name = 'door_to_corridor';
  g.add(door);

  // luminária no teto
  g.add(box(1.2, 0.15, 1.2, 0x8a7050, 0, 3.9, 0));

  world.add(g);
  return g;
}

function buildCorridor() {
  const g = new THREE.Group();
  g.name = 'corridor';
  g.position.set(0, 0, 12);

  g.add(box(4.5, 0.2, 14, 0x2a2420, 0, -0.1, 0));
  // paredes
  g.add(box(0.3, 3.5, 14, 0x1e1814, -2.25, 1.75, 0));
  g.add(box(0.3, 3.5, 14, 0x1e1814, 2.25, 1.75, 0));
  g.add(box(4.5, 0.3, 14, 0x151210, 0, 3.5, 0)); // teto baixo

  // portas laterais
  g.add(box(0.1, 2.2, 1.2, 0x4a3020, -2.1, 1.1, -3));
  g.add(box(0.1, 2.2, 1.2, 0x4a3020, 2.1, 1.1, 2));

  // porta fim → quarto
  const door = box(1.5, 2.4, 0.12, 0x5a3a20, 0, 1.2, 6.9);
  door.name = 'door_to_room';
  g.add(door);

  // luzes de corredor (pontos escuros)
  for (const z of [-4, 0, 4]) {
    g.add(box(0.4, 0.1, 0.4, 0x6a5030, 0, 3.3, z));
  }

  world.add(g);
  return g;
}

function buildSideRoom() {
  const g = new THREE.Group();
  g.name = 'bedroom';
  g.position.set(0, 0, 22);

  g.add(box(10, 0.2, 8, 0x3a2820, 0, -0.1, 0));
  g.add(box(10, 3.8, 0.3, 0x2a1c18, 0, 1.9, -4));
  g.add(box(0.3, 3.8, 8, 0x241810, -5, 1.9, 0));
  g.add(box(0.3, 3.8, 8, 0x241810, 5, 1.9, 0));
  g.add(box(10, 3.8, 0.3, 0x2a1c18, 0, 1.9, 4));

  // cama low poly
  g.add(box(2.2, 0.4, 3.5, 0x4a2030, -2.5, 0.3, -1));
  g.add(box(2.2, 0.5, 0.4, 0x6a3040, -2.5, 0.7, -2.5));

  // cômoda
  g.add(box(1.8, 1.2, 0.7, 0x5a4030, 3, 0.6, -3));

  // item no chão (chave)
  const keyMesh = box(0.25, 0.08, 0.5, 0xc0a040, 2, 0.08, 1);
  keyMesh.name = 'pickup_key';
  g.add(keyMesh);

  world.add(g);
  return g;
}

const hall = buildHall();
const corridor = buildCorridor();
const bedroom = buildSideRoom();

// colisão bem simples: AABB por zona
const solidBoxes = [
  // hall walls approx (inner)
  { min: new THREE.Vector3(-8, 0, -6.2), max: new THREE.Vector3(8, 4, -5.7) },
  { min: new THREE.Vector3(-8.2, 0, -6), max: new THREE.Vector3(-7.7, 4, 6) },
  { min: new THREE.Vector3(7.7, 0, -6), max: new THREE.Vector3(8.2, 4, 6) },
  // colunas
  { min: new THREE.Vector3(-5.4, 0, -3.4), max: new THREE.Vector3(-4.6, 4, -2.6) },
  { min: new THREE.Vector3(4.6, 0, -3.4), max: new THREE.Vector3(5.4, 4, -2.6) },
];

// ---------- PLAYER LOW POLY ----------
function createPlayer() {
  const g = new THREE.Group();

  const body = box(0.55, 0.9, 0.35, 0x3a5a7a, 0, 0.95, 0);
  const legs = box(0.5, 0.7, 0.3, 0x2a2a40, 0, 0.35, 0);
  const head = box(0.4, 0.4, 0.4, 0xc4a070, 0, 1.55, 0);
  const armL = box(0.18, 0.7, 0.18, 0x3a5a7a, -0.4, 0.9, 0);
  const armR = box(0.18, 0.7, 0.18, 0x3a5a7a, 0.4, 0.9, 0);

  g.add(body, legs, head, armL, armR);
  g.position.set(0, 0, 2);
  scene.add(g);
  return g;
}

const player = createPlayer();
const playerState = {
  angle: 0, // Y rotation
  speed: 0.065,
  turn: 0.045,
  health: 100,
  hasKey: false,
  room: 'hall',
};

// ---------- CÂMERAS FIXAS (estilo RE) ----------
const cameras = {
  hall_main: {
    pos: new THREE.Vector3(0, 5.5, 9.5),
    look: new THREE.Vector3(0, 1.2, 0),
    room: 'hall',
    zone: (p) => p.z < 5.5 && p.z > -6 && Math.abs(p.x) < 7.5,
  },
  hall_stairs: {
    pos: new THREE.Vector3(6.5, 4.2, -1),
    look: new THREE.Vector3(0, 1.5, -4),
    room: 'hall',
    zone: (p) => p.z < -2 && p.z > -6,
  },
  corridor: {
    pos: new THREE.Vector3(5.5, 3.2, 12),
    look: new THREE.Vector3(0, 1.2, 14),
    room: 'corridor',
    zone: (p) => p.z >= 5.5 && p.z < 19,
  },
  bedroom: {
    pos: new THREE.Vector3(-6, 4.5, 26),
    look: new THREE.Vector3(0, 1, 22),
    room: 'bedroom',
    zone: (p) => p.z >= 19,
  },
};

let activeCamId = 'hall_main';
const camera = new THREE.PerspectiveCamera(42, INTERNAL_W / INTERNAL_H, 0.1, 80);
function applyCamera(id) {
  const c = cameras[id];
  if (!c) return;
  activeCamId = id;
  camera.position.copy(c.pos);
  camera.lookAt(c.look);
  roomNameEl.textContent =
    c.room === 'hall' ? 'Hall da Mansão' :
    c.room === 'corridor' ? 'Corredor' : 'Quarto';
  playerState.room = c.room;
}

applyCamera('hall_main');

function updateCameraByZone() {
  const p = player.position;
  // prioridade por zona
  const order = ['bedroom', 'corridor', 'hall_stairs', 'hall_main'];
  for (const id of order) {
    if (cameras[id].zone(p)) {
      if (activeCamId !== id) applyCamera(id);
      return;
    }
  }
}

// ---------- CONTROLES TANK ----------
const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()) || e.key.startsWith('Arrow')) {
    e.preventDefault();
  }
  if (e.key.toLowerCase() === 'e') tryInteract();
  if (e.key.toLowerCase() === 'c') cycleCamera();
});
window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

function cycleCamera() {
  const ids = Object.keys(cameras);
  const i = ids.indexOf(activeCamId);
  applyCamera(ids[(i + 1) % ids.length]);
  showMessage('Câmera: ' + activeCamId);
}

function tryInteract() {
  const p = player.position;
  // porta hall → corredor
  if (Math.hypot(p.x - 0, p.z - 5.5) < 1.3 && p.z < 6.2) {
    player.position.set(0, 0, 6.8);
    applyCamera('corridor');
    showMessage('Corredor');
    return;
  }
  // porta corredor → quarto
  if (p.z > 17.5 && p.z < 19.5 && Math.abs(p.x) < 1.2) {
    player.position.set(0, 0, 19.8);
    applyCamera('bedroom');
    showMessage('Quarto');
    return;
  }
  // volta quarto → corredor
  if (playerState.room === 'bedroom' && p.z < 19.2 && Math.abs(p.x) < 1.5) {
    player.position.set(0, 0, 18.2);
    applyCamera('corridor');
    return;
  }
  // volta corredor → hall
  if (playerState.room === 'corridor' && p.z < 7 && Math.abs(p.x) < 1.5) {
    player.position.set(0, 0, 5.2);
    applyCamera('hall_main');
    return;
  }
  // pegar chave
  if (playerState.room === 'bedroom' && !playerState.hasKey) {
    const keyObj = bedroom.getObjectByName('pickup_key');
    if (keyObj && Math.hypot(p.x - keyObj.position.x - bedroom.position.x, p.z - (keyObj.position.z + bedroom.position.z)) < 1.5) {
      playerState.hasKey = true;
      keyObj.visible = false;
      showMessage('Pegou: Chave da Mansão');
      return;
    }
  }
}

function updatePromptNear() {
  const p = player.position;
  if (Math.hypot(p.x, p.z - 5.5) < 1.4 && playerState.room === 'hall') {
    setPrompt('E — Entrar no corredor');
    return;
  }
  if (p.z > 17.5 && p.z < 19.5 && Math.abs(p.x) < 1.3) {
    setPrompt('E — Abrir porta');
    return;
  }
  if (playerState.room === 'bedroom' && !playerState.hasKey) {
    const kx = 2, kz = 23;
    if (Math.hypot(p.x - kx, p.z - kz) < 1.6) {
      setPrompt('E — Pegar chave');
      return;
    }
  }
  setPrompt('');
}

function collides(x, z) {
  // limites do hall
  if (z < 5.5) {
    if (x < -7.4 || x > 7.4) return true;
    if (z < -5.6) return true;
    // colunas
    if (Math.abs(x - -5) < 0.55 && Math.abs(z - -3) < 0.55) return true;
    if (Math.abs(x - 5) < 0.55 && Math.abs(z - -3) < 0.55) return true;
    // parede sul com porta (vão -0.9..0.9)
    if (z > 5.3 && Math.abs(x) > 0.95) return true;
  }
  // corredor
  if (z >= 5.5 && z < 19) {
    if (x < -1.9 || x > 1.9) return true;
  }
  // quarto
  if (z >= 19) {
    if (x < -4.6 || x > 4.6) return true;
    if (z > 25.5 || z < 18.6) return true;
  }
  return false;
}

let gameRunning = false;

function updatePlayer() {
  if (!gameRunning) return;

  let turn = 0;
  let forward = 0;
  if (keys['arrowleft'] || keys['a']) turn += 1;
  if (keys['arrowright'] || keys['d']) turn -= 1;
  if (keys['arrowup'] || keys['w']) forward += 1;
  if (keys['arrowdown'] || keys['s']) forward -= 1;

  playerState.angle += turn * playerState.turn;
  player.rotation.y = playerState.angle;

  if (forward !== 0) {
    const dx = Math.sin(playerState.angle) * playerState.speed * forward;
    const dz = Math.cos(playerState.angle) * playerState.speed * forward;
    const nx = player.position.x + dx;
    const nz = player.position.z + dz;
    if (!collides(nx, nz)) {
      player.position.x = nx;
      player.position.z = nz;
    } else if (!collides(nx, player.position.z)) {
      player.position.x = nx;
    } else if (!collides(player.position.x, nz)) {
      player.position.z = nz;
    }
  }

  updateCameraByZone();
  updatePromptNear();

  // bob leve
  const t = performance.now() * 0.008;
  if (forward !== 0) {
    player.position.y = Math.abs(Math.sin(t * 2)) * 0.04;
  } else {
    player.position.y = 0;
  }
}

// fullscreen quad pra upscale nearest
const screenScene = new THREE.Scene();
const screenCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const screenMat = new THREE.MeshBasicMaterial({ map: rt.texture });
screenMat.map.minFilter = THREE.NearestFilter;
screenMat.map.magFilter = THREE.NearestFilter;
const screenQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), screenMat);
screenScene.add(screenQuad);

function loop() {
  requestAnimationFrame(loop);
  updatePlayer();

  // render baixa res → tela
  renderer.setRenderTarget(rt);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(screenScene, screenCam);
}

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});

btnStart.addEventListener('click', () => {
  gameRunning = true;
  startScreen.classList.add('hidden');
  player.position.set(0, 0, 2);
  playerState.angle = Math.PI; // de costas pra escada, olhando porta
  player.rotation.y = playerState.angle;
  applyCamera('hall_main');
  showMessage('Hall da mansão. Explore os corredores.');
});

loop();
