// ========== ITENS (estilo RE) ==========
const ITEMS = {
  herb_green: {
    id: 'herb_green',
    name: 'Erva Verde',
    icon: '🌿',
    desc: 'Planta medicinal. Restaura um pouco da condição física.',
    usable: true,
    examine: 'Cheiro fresco. Usada em primeiros socorros desde tempos antigos.',
  },
  herb_red: {
    id: 'herb_red',
    name: 'Erva Vermelha',
    icon: '🥀',
    desc: 'Sozinha não faz efeito. Combine com erva verde.',
    usable: false,
    examine: 'Tóxica isolada. Misturada, potencializa a verde.',
  },
  key_bar: {
    id: 'key_bar',
    name: 'Chave do Bar',
    icon: '🔑',
    desc: 'Chave pequena com etiqueta: BAR.',
    usable: false,
    examine: 'Abre a porta dos fundos do bar.',
  },
  key_hall: {
    id: 'key_hall',
    name: 'Chave do Hall',
    icon: '🔑',
    desc: 'Chave ornamentada da mansão.',
    usable: false,
    examine: 'Brasão gravado. Deve abrir o salão principal.',
  },
  flashlight: {
    id: 'flashlight',
    name: 'Lanterna',
    icon: '🔦',
    desc: 'Lanterna a pilha. Aperte F no jogo para ligar.',
    usable: true,
    examine: 'Ainda tem bateria. O feixe corta a escuridão.',
  },
  ammo: {
    id: 'ammo',
    name: 'Munição',
    icon: '▪️',
    desc: 'Cartuchos. (Combate em breve)',
    usable: false,
    examine: '9mm. Poucos, mas melhores que nada.',
  },
  letter: {
    id: 'letter',
    name: 'Carta Rasgada',
    icon: '📜',
    desc: 'Pedaço de papel com escrita tremida.',
    usable: true,
    examine: '"Não entre no hall depois da meia-noite. Ela anda nos corredores."',
  },
};

function getItemDef(id) {
  return ITEMS[id] || { id, name: id, icon: '?', desc: '', usable: false, examine: '' };
}
