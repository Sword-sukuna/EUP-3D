// ========== INVENTÁRIO RE ==========
let invOpen = false;

function openInventory() {
  invOpen = true;
  document.getElementById('inventory-screen').classList.remove('hidden');
  renderInventory();
}

function closeInventory() {
  invOpen = false;
  document.getElementById('inventory-screen').classList.add('hidden');
}

function toggleInventory() {
  if (invOpen) closeInventory();
  else openInventory();
}

function renderInventory() {
  const grid = document.getElementById('inv-grid');
  if (!grid || !player) return;
  grid.innerHTML = '';

  for (let i = 0; i < 8; i++) {
    const slot = document.createElement('div');
    slot.className = 'inv-slot' + (i === player.invIndex ? ' selected' : '');
    const id = player.inventory[i];
    if (id) {
      const def = getItemDef(id);
      slot.textContent = def.icon;
      slot.title = def.name;
    }
    slot.addEventListener('click', () => {
      player.invIndex = i;
      renderInventory();
    });
    grid.appendChild(slot);
  }

  const id = player.inventory[player.invIndex];
  const def = id ? getItemDef(id) : null;
  document.getElementById('inv-item-name').textContent = def ? def.name : '—';
  document.getElementById('inv-item-desc').textContent = def ? def.desc : 'Slot vazio';

  const btnUse = document.getElementById('btn-use');
  const btnEx = document.getElementById('btn-examine');
  btnUse.disabled = !def || !def.usable;
  btnEx.disabled = !def;
}

function useSelectedItem() {
  if (!player) return;
  const id = player.inventory[player.invIndex];
  if (!id) return;
  const def = getItemDef(id);

  if (id === 'herb_green') {
    player.heal(30);
    player.removeItem(id);
    showMessage('Usou Erva Verde. Condição melhorou.');
    renderInventory();
    updateHUD();
    return;
  }
  if (id === 'flashlight') {
    player.lantern = true;
    player.lanternOn = true;
    showMessage('Lanterna equipada. F para ligar/desligar no jogo.');
    return;
  }
  if (id === 'letter') {
    showMessage(def.examine, 4500);
    return;
  }
  showMessage('Não pode usar isso agora.');
}

function examineSelectedItem() {
  if (!player) return;
  const id = player.inventory[player.invIndex];
  if (!id) return;
  const def = getItemDef(id);
  showMessage(def.examine || def.desc, 4000);
}

function invMove(dir) {
  if (!player) return;
  // 4 colunas
  const cols = 4;
  let i = player.invIndex;
  if (dir === 'left') i = (i % cols === 0) ? i + cols - 1 : i - 1;
  if (dir === 'right') i = (i % cols === cols - 1) ? i - cols + 1 : i + 1;
  if (dir === 'up') i = (i - cols + 8) % 8;
  if (dir === 'down') i = (i + cols) % 8;
  player.invIndex = i;
  renderInventory();
}
