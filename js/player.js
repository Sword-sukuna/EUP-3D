// ========== PLAYER — tank controls ==========
class Player {
  constructor() {
    this.x = 640;
    this.y = 500;
    this.angle = -Math.PI / 2; // rad, -PI/2 = olhando "pra cima" da tela
    this.speed = 2.4;
    this.turnSpeed = 0.055;
    this.radius = 14;
    this.health = 100;
    this.maxHealth = 100;
    this.lantern = false;
    this.lanternOn = false;
    // inventário: até 8 slots estilo RE demo
    this.inventory = [];
    this.invIndex = 0;
  }

  get condition() {
    if (this.health > 75) return { text: 'FINE', color: '#4aca60', fill: '#2a8a40' };
    if (this.health > 40) return { text: 'CAUTION', color: '#caca40', fill: '#8a8a20' };
    if (this.health > 15) return { text: 'CAUTION', color: '#ca8020', fill: '#8a5010' };
    return { text: 'DANGER', color: '#ca3030', fill: '#8a1010' };
  }

  // Tank: up = frente do personagem, down = ré, left/right = gira
  tankMove(forward, turn, room) {
    if (turn !== 0) this.angle += turn * this.turnSpeed;

    if (forward !== 0) {
      const dx = Math.cos(this.angle) * this.speed * forward;
      const dy = Math.sin(this.angle) * this.speed * forward;
      const nx = this.x + dx;
      const ny = this.y + dy;
      if (this.canStand(nx, ny, room)) {
        this.x = nx;
        this.y = ny;
      } else if (this.canStand(nx, this.y, room)) {
        this.x = nx;
      } else if (this.canStand(this.x, ny, room)) {
        this.y = ny;
      }
    }
  }

  canStand(x, y, room) {
    if (!room || !room.floor) return true;
    const f = room.floor;
    const m = this.radius;
    return x >= f.x + m && x <= f.x + f.w - m && y >= f.y + m && y <= f.y + f.h - m;
  }

  addItem(itemId) {
    if (this.inventory.length >= 8) return false;
    this.inventory.push(itemId);
    if (itemId === 'flashlight') this.lantern = true;
    return true;
  }

  hasItem(itemId) {
    return this.inventory.includes(itemId);
  }

  removeItem(itemId) {
    const i = this.inventory.indexOf(itemId);
    if (i >= 0) this.inventory.splice(i, 1);
  }

  heal(n) {
    this.health = Math.min(this.maxHealth, this.health + n);
  }

  hurt(n) {
    this.health = Math.max(0, this.health - n);
  }
}
