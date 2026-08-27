// ========== CÔMODOS — câmera fixa ==========
// Cada room: fundo procedural, spawn, facing, doors, pickups, bounds
// Coords: 0..1280 x 0..720 (espaço da tela / "chão" jogável)

const ROOMS = {
  bar: {
    id: 'bar',
    name: 'Bar',
    bg: { floor: '#2a1c14', wall: '#1a100c', accent: '#3a2818', mood: 'warm' },
    spawn: { x: 640, y: 520, angle: -Math.PI / 2 },
    // área andável (retângulo simples por enquanto)
    floor: { x: 180, y: 280, w: 920, h: 380 },
    doors: [
      {
        id: 'bar_to_street',
        x: 640, y: 300, r: 42,
        label: 'Porta da rua',
        target: 'street',
        locked: false,
        needKey: null,
        spawnAt: { x: 640, y: 500, angle: -Math.PI / 2 },
      },
      {
        id: 'bar_to_back',
        x: 980, y: 400, r: 40,
        label: 'Porta dos fundos',
        target: 'storage',
        locked: true,
        needKey: 'key_bar',
        spawnAt: { x: 320, y: 480, angle: 0 },
      },
    ],
    pickups: [
      { id: 'p1', x: 320, y: 480, item: 'herb_green', taken: false },
      { id: 'p2', x: 420, y: 360, item: 'letter', taken: false },
      { id: 'p3', x: 860, y: 520, item: 'key_bar', taken: false },
    ],
    props: [
      { x: 400, y: 420, w: 120, h: 40, label: 'balcão' },
      { x: 700, y: 450, w: 60, h: 60, label: 'mesa' },
    ],
  },

  street: {
    id: 'street',
    name: 'Rua',
    bg: { floor: '#1a1a1c', wall: '#0c0c10', accent: '#2a2a30', mood: 'cold' },
    spawn: { x: 640, y: 500, angle: -Math.PI / 2 },
    floor: { x: 100, y: 300, w: 1080, h: 360 },
    doors: [
      {
        id: 'street_to_bar',
        x: 640, y: 560, r: 42,
        label: 'Voltar ao bar',
        target: 'bar',
        locked: false,
        needKey: null,
        spawnAt: { x: 640, y: 340, angle: Math.PI / 2 },
      },
      {
        id: 'street_to_gate',
        x: 1100, y: 420, r: 44,
        label: 'Portão da mansão',
        target: 'hall',
        locked: true,
        needKey: 'key_hall',
        spawnAt: { x: 640, y: 560, angle: -Math.PI / 2 },
      },
    ],
    pickups: [
      { id: 's1', x: 280, y: 480, item: 'flashlight', taken: false },
      { id: 's2', x: 900, y: 380, item: 'ammo', taken: false },
    ],
    props: [
      { x: 200, y: 400, w: 40, h: 100, label: 'poste' },
    ],
  },

  storage: {
    id: 'storage',
    name: 'Depósito',
    bg: { floor: '#221810', wall: '#140e0a', accent: '#3a2810', mood: 'dust' },
    spawn: { x: 320, y: 480, angle: 0 },
    floor: { x: 200, y: 260, w: 880, h: 400 },
    doors: [
      {
        id: 'storage_to_bar',
        x: 240, y: 480, r: 40,
        label: 'Voltar ao bar',
        target: 'bar',
        locked: false,
        needKey: null,
        spawnAt: { x: 920, y: 400, angle: Math.PI },
      },
    ],
    pickups: [
      { id: 'd1', x: 700, y: 400, item: 'key_hall', taken: false },
      { id: 'd2', x: 500, y: 520, item: 'herb_red', taken: false },
    ],
    props: [
      { x: 600, y: 350, w: 80, h: 100, label: 'caixa' },
      { x: 850, y: 480, w: 70, h: 70, label: 'barril' },
    ],
  },

  hall: {
    id: 'hall',
    name: 'Hall da Mansão',
    bg: { floor: '#1c1410', wall: '#100a08', accent: '#4a2018', mood: 'mansion' },
    spawn: { x: 640, y: 560, angle: -Math.PI / 2 },
    floor: { x: 160, y: 220, w: 960, h: 440 },
    doors: [
      {
        id: 'hall_to_street',
        x: 640, y: 620, r: 42,
        label: 'Portão (rua)',
        target: 'street',
        locked: false,
        needKey: null,
        spawnAt: { x: 1040, y: 420, angle: Math.PI },
      },
    ],
    pickups: [
      { id: 'h1', x: 400, y: 400, item: 'herb_green', taken: false },
    ],
    props: [
      { x: 640, y: 360, w: 160, h: 30, label: 'escada' },
      { x: 300, y: 320, w: 50, h: 120, label: 'estátua' },
      { x: 980, y: 320, w: 50, h: 120, label: 'estátua' },
    ],
  },
};

function getRoom(id) {
  return ROOMS[id] || ROOMS.bar;
}
