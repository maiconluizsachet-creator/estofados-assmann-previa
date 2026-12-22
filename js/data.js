/* Catálogo da Estofados Assmann. Nomes e medidas copiados das artes publicadas pelo cliente.
   Para incluir um modelo: uma linha aqui e a foto em assets/cat/<img>.jpg
   fit: 'c' = foto recortada em fundo branco · 'g' = arte com fundo cinza */
const CAB = (h, p, braco) => ({ cols: ['Comprimento', 'Altura', 'Prof.', ...(braco ? ['Braço'] : [])], rows: ['1,93 m', '1,58 m', '1,38 m', '0,98 m', '0,88 m'].map(c => [c, h, p, ...(braco ? [braco] : [])]) });
window.AS_LINHAS = ['Sofás', 'Cabeceiras', 'Camas e conjuntos', 'Box e baús', 'Poltronas e puffs', 'Almofadas'];
window.AS_CAT = [
  { id: 'copenhagen', l: 'Sofás', n: 'Copenhagen', big: 1, d: 'Retrátil e reclinável, com molas ensacadas, molas espirais, rodízios e sistema retrátil em tubo.' },
  { id: 'conjunto-couro', l: 'Camas e conjuntos', n: 'Conjunto completo', d: 'Cabeceira, peseira, base box e baú no mesmo tecido.' },
  { id: 'cama-nuvem', l: 'Camas e conjuntos', n: 'Cama Nuvem', d: 'Cama infantil estofada, com laterais em onda. Fabricação Assmann.' },
  { id: 'esmeralda', l: 'Cabeceiras', n: 'Esmeralda de Braço', d: 'Capitonê com braços curvos.', m: CAB('1,30 m', '0,23 m', '0,20 m') },
  { id: 'pompeia', b: 'pompeia-aberto', fit: 'c', l: 'Sofás', n: 'Pompéia Canto 2 Babados', d: 'Sofá de canto com chaise. Assentos que abrem e encostos que reclinam.' },
  { id: 'capitone', l: 'Camas e conjuntos', n: 'Cama capitonê', big: 1, d: 'Cabeceira, laterais e peseira em capitonê.' },
  { id: 'confort', b: 'confort-aberto', fit: 'c', l: 'Sofás', n: 'Confort', d: 'Dois módulos com assento retrátil e braço almofadado.' },
  { id: 'agata', l: 'Cabeceiras', n: 'Ágata', d: 'Quadros com botões.', m: CAB('1,28 m', '0,06 m') },
  { id: 'puffs', l: 'Poltronas e puffs', n: 'Puffs', big: 1, d: 'Várias opções de cores e texturas.' },
  { id: 'jasper', l: 'Cabeceiras', n: 'Jasper', d: 'Moldura lisa com miolo em botões.', m: CAB('1,28 m', '0,12 m') },
  { id: 'box-bau', fit: 'g', l: 'Box e baús', n: 'Box Baú Articulado', d: 'A base abre inteira e vira espaço para guardar.', m: { cols: ['Tamanho', 'Altura'], rows: [['1,58 x 1,98 m', '0,41 m'], ['1,93 x 2,03 m', '0,41 m']] } },
  { id: 'verde', l: 'Sofás', n: 'Projeto sob medida', d: 'Sofá projetado e feito na medida do ambiente.' },
  { id: 'sodalita', l: 'Cabeceiras', n: 'Sodalita', d: 'Gomos verticais.', m: CAB('1,28 m', '0,12 m') },
  { id: 'hermatita', l: 'Cabeceiras', n: 'Hermatita', d: 'Seis placas retangulares.', m: CAB('1,28 m', '0,12 m') },
  { id: 'safira', l: 'Camas e conjuntos', n: 'Conjunto Safira', big: 1, d: 'Cama inteira em capitonê, com recamier no pé.' },
  { id: 'bau-braco', fit: 'g', l: 'Box e baús', n: 'Baú de Braço', d: 'Baú com braços curvos e tampa em capitonê.', m: { cols: ['Comprimento', 'Baú', 'Braço', 'Prof.'], rows: ['1,93 m', '1,58 m', '1,38 m'].map(c => [c, '0,45 m', '0,62 m', '0,50 m']) } },
  { id: 'nagar', l: 'Cabeceiras', n: 'Nágar', d: 'Capitonê em losangos com lateral lisa.' },
  { id: 'topazio', l: 'Cabeceiras', n: 'Topázio', d: 'Capitonê com botões de cristal.' },
  { id: 'turmalina', l: 'Cabeceiras', n: 'Turmalina', d: 'Topo ondulado, capitonê com botões de cristal.' },
  { id: 'bau', fit: 'g', l: 'Box e baús', n: 'Baú', d: 'Tampa em capitonê, para o pé da cama.', m: { cols: ['Comprimento', 'Altura', 'Prof.'], rows: ['1,93 m', '1,58 m', '1,38 m'].map(c => [c, '0,48 m', '0,43 m']) } },
  { id: 'canto-lustre', l: 'Sofás', n: 'Canto com chaise', d: 'Sofá de canto feito sob medida.' },
  { id: 'azul-amarelo', l: 'Sofás', n: 'Sofá e poltronas', big: 1, d: 'Sofá retrátil com par de poltronas em cor de destaque.' },
  { id: 'base-box', fit: 'g', l: 'Box e baús', n: 'Base Box', d: 'Base estofada em dois módulos, com pés.', m: { cols: ['Tamanho', 'Altura'], rows: [['1,38 x 1,88 m', '0,26 m'], ['1,58 x 1,98 m', '0,26 m'], ['1,93 x 2,03 m', '0,26 m']] } },
  { id: 'redonda', l: 'Camas e conjuntos', n: 'Cama redonda', d: 'Base arredondada em capitonê.' },
  { id: 'florais', l: 'Poltronas e puffs', n: 'Poltronas estampadas', d: 'Pés em madeira e tecido estampado.' },
  { id: 'canto-azul', l: 'Sofás', n: 'Canto azul', d: 'Sofá de canto com assento contínuo.' },
  { id: 'puff-bau', l: 'Poltronas e puffs', n: 'Puff baú', d: 'Assento que abre para guardar.' },
  { id: 'painel-quarto', l: 'Cabeceiras', n: 'Painel de parede', d: 'Painel modulado sob medida, com baú no pé da cama.' },
  { id: 'almofadas', l: 'Almofadas', n: 'Almofadas', d: 'Várias cores, para combinar com o seu estofado.' }
];
window.AS_RING = ['copenhagen', 'capitone', 'esmeralda', 'verde', 'cama-nuvem', 'azul-amarelo', 'turmalina', 'safira', 'conjunto-couro'];
/* esteira: fotos reais (img) e vídeos do Instagram (data/reels.json) */
window.AS_CASAS = [
  ['canto-cinza', 'Sofá de canto na sala da família'], ['azul', 'Sofá de três lugares em azul'], ['painel', 'Painel sob medida para cliente de Roncador-PR, ainda na fábrica'],
  ['canto-vermelho', 'Canto em vermelho, com chaise'], ['recepcao', 'Poltronas de recepção no Studio Glam'], ['quatro-lugares', 'Sofá de quatro lugares'],
  ['estampada', 'Sala com sofá, poltrona e puffs estampados'], ['bege-chaise', 'Sofá claro com chaise'], ['bicolor', 'Sofá em dois tons'], ['painel-quarto', 'Painel de parede e baú no quarto']
];
window.AS_REELS = [{"code": "Ck1YrKzDl77", "title": "Conjunto novo saindo do forno", "dur": 13, "v": true}, {"code": "CaSgOghDfN0", "title": "Bicama com baú articulado", "dur": 9, "v": true}, {"code": "CZ1g4G4DajB", "title": "Puffs de várias cores", "dur": 12, "v": true}];
window.AS_TEC = [['Terracota', '#B5532F'], ['Vinho', '#7D1423'], ['Areia', '#C9B69C'], ['Grafite', '#4B4A50'], ['Azul', '#22426E'], ['Verde', '#1F5C47'], ['Mostarda', '#C2952B']];
