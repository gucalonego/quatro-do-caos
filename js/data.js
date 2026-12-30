// Personagens, roupas, itens. Para criar roupa nova, basta acrescentar uma linha aqui.
const CHARS = {
  felipe: {
    nome: 'Felipe', titulo: 'O Buda da Paz', cor: '#e8a21c', poder: 'Aura de paz', alt: 1.05,
    desc: 'Tão calmo que a calma dele pega. Ninguém discute perto do Felipe por mais de dez segundos.',
    habil: 'Flutua em lótus e solta uma onda de paz: quem estiver perto se encanta, relaxa e dorme. Vale para guardas e motoristas.',
    attr: { Velocidade: 3, Fôlego: 4, Pulo: 3, Paz: 5 },
    skin: { b: '#dca07a', s: '#bf7d5a', l: '#efbd99', line: '#6b3a28' }, hair: { b: '#2a1f1b', l: '#54403a', d: '#15100e' },
    outfit: { top: 'folha', bot: 'berm_preta', shoe: 'chinelo', gls: 'hexa', cap: 'nada', acc: 'tornozeleira' }
  },
  gustavo: {
    nome: 'Gustavo', titulo: 'O Homem-Teia', cor: '#d8342b', poder: 'Teias', alt: 1.0,
    desc: 'Bigode de respeito, teia no pulso e zero paciência para semáforo.',
    habil: 'Segure para balançar entre prédios. Ande contra a parede para escalar. Pula bem mais alto que os outros.',
    attr: { Velocidade: 3, Fôlego: 4, Pulo: 5, Paz: 2 },
    skin: { b: '#d99c76', s: '#ba7856', l: '#ecb893', line: '#673726' }, hair: { b: '#1c1a1b', l: '#47444a', d: '#0c0b0c' },
    outfit: { top: 'teia', bot: 'berm_preta', shoe: 'tenis_branco', gls: 'quadrado', cap: 'nada', acc: 'tornozeleira' }
  },
  julia: {
    nome: 'Júlia', titulo: 'A Veloz', cor: '#1f6fb8', fem: 1, poder: 'Supervelocidade', alt: .98,
    desc: 'Chega antes do próprio convite. Já perdeu três chinelos na barreira do som.',
    habil: 'Liga e desliga a supervelocidade. No embalo, corre até por cima do mar.',
    attr: { Velocidade: 5, Fôlego: 5, Pulo: 3, Paz: 2 },
    skin: { b: '#dd9f7e', s: '#c07a5e', l: '#efbb9c', line: '#6d3a2a' }, hair: { b: '#4a3126', l: '#7d5a42', d: '#2b1b15' },
    outfit: { top: 'marinho', bot: 'berm_jeans', shoe: 'tenis_azul', gls: 'nada', cap: 'palmeiras', acc: 'argola' }
  },
  giovana: {
    nome: 'Giovana', titulo: 'A Moça Elástica', cor: '#ef6a2e', fem: 1, poder: 'Elástico', alt: .95,
    desc: 'Alcança a última coxinha da mesa sem sair da cadeira.',
    habil: 'Em movimento, segure o poder: o braço estica, agarra um prédio e ela balança pela cidade. Parada, as pernas esticam e ela passa por cima de muro e de guarda. O soco dela vai longe.',
    attr: { Velocidade: 3, Fôlego: 3, Pulo: 4, Paz: 4 },
    skin: { b: '#cf8f63', s: '#ad6d46', l: '#e5ad83', line: '#5f3420' }, hair: { b: '#2b1d19', l: '#54392f', d: '#170f0d' },
    outfit: { top: 'laranja', bot: 'calca_branca', shoe: 'tenis_branco', gls: 'oval', cap: 'girafa', acc: 'corrente' }
  },
  angelo: {
    nome: 'Ângelo', titulo: 'O Caveira do Asfalto', cor: '#c2410c', poder: 'Motoqueiro em chamas', alt: 1.03, gordo: 1,
    desc: 'Barba branca, óculos escuros e nenhuma pressa. A não ser em cima da moto.',
    habil: 'A cabeça vira uma caveira em chamas e surge uma moto com rodas de fogo, que anda até no mar. Charuto incluso. Toque de novo para apagar.',
    attr: { Velocidade: 4, Fôlego: 3, Pulo: 2, Paz: 3 },
    skin: { b: '#e0a083', s: '#c27a5f', l: '#f2c0a6', line: '#7a3d2c' }, hair: { b: '#dedbd4', l: '#faf9f5', d: '#a09b91' },
    outfit: { top: 'regata_branca', bot: 'short_laranja', shoe: 'chinelo', gls: 'esportivo', cap: 'nada', acc: 'corrente' }
  },
  lelo: {
    nome: 'Lelo', titulo: 'O Gordinho Brabo', cor: '#4f9a5a', poder: 'Força do gordinho', alt: 1.0, gordo: 1,
    desc: 'Riso solto, joinha na mão e uma força que nem a balança explica.',
    habil: 'Cresce, fica verde de raiva e superforte. O soco manda gente e carro longe, e o pulo faz a rua tremer.',
    attr: { Velocidade: 2, Fôlego: 5, Pulo: 3, Paz: 3 },
    skin: { b: '#d9987a', s: '#b97358', l: '#edb99d', line: '#6f3828' }, hair: { b: '#77695f', l: '#a3968c', d: '#4a3f38' },
    outfit: { top: 'polo_azul', bot: 'short_azul', shoe: 'chinelo', gls: 'nada', cap: 'nada', acc: 'corrente' }
  }
};
const ORDER = ['felipe', 'gustavo', 'julia', 'giovana', 'angelo', 'lelo'];

// p = preço (0 = já vem no armário)
const CLOTHES = {
  top: {
    _n: 'Camiseta',
    folha: { n: 'Folhagem', a: '#23262f', b: '#454b5c', pat: 'folha', p: 0 },
    teia: { n: 'Teia', a: '#c5322b', b: '#1d2a55', pat: 'teia', p: 0 },
    marinho: { n: 'Marinho', a: '#1d4b78', b: '#7fb6da', pat: 'gola', p: 0 },
    laranja: { n: 'Laranja praia', a: '#ee6b32', b: '#ffd3a8', pat: 'ponto', p: 0 },
    branca: { n: 'Branca básica', a: '#f4f1ea', b: '#d6d0c2', pat: '', p: 0 },
    listra: { n: 'Listrada', a: '#f4f1ea', b: '#20507e', pat: 'listra', p: 0 },
    regata_branca: { n: 'Regata branca', a: '#f3f1ea', b: '#d8d3c6', pat: '', sem: 1, p: 0 },
    polo_azul: { n: 'Polo azul', a: '#6f9fc9', b: '#f4f1ea', pat: 'gola', p: 0 },
    canarinho: { n: 'Canarinho', a: '#f7cf2d', b: '#1b8a4b', pat: 'gola', p: 80 },
    calcadao: { n: 'Calçadão', a: '#f7f5f0', b: '#1a1a1e', pat: 'onda', p: 120 },
    florida: { n: 'Florida de tio', a: '#14907f', b: '#ffca4f', pat: 'flor', p: 150 },
    regata: { n: 'Regata rosa', a: '#ee5b86', b: '#ffc2d3', pat: '', sem: 1, p: 60 },
    capivara: { n: 'Moletom Capivara', a: '#7a4e33', b: '#e9c08e', pat: 'capi', longa: 1, p: 260 },
    campeao: { n: 'Regata de campeão', a: '#e0a91b', b: '#7a1f2b', pat: 'listra', sem: 1, p: 500 },
    dourada: { n: 'Réveillon', a: '#fff7dc', b: '#e0a91b', pat: 'ponto', longa: 1, p: 400 }
  },
  bot: {
    _n: 'Calça ou bermuda',
    berm_preta: { n: 'Bermuda preta', a: '#1c1e25', b: '#3a3e4c', p: 0 },
    berm_jeans: { n: 'Bermuda jeans', a: '#4b7bab', b: '#9cc1e0', p: 0 },
    calca_branca: { n: 'Calça branca', a: '#efe9dc', b: '#cfc6b2', longa: 1, p: 0 },
    calca_jeans: { n: 'Calça jeans', a: '#35597f', b: '#7fa5cb', longa: 1, p: 0 },
    short_laranja: { n: 'Short laranja', a: '#ee5a24', b: '#ffb27a', p: 0 },
    short_azul: { n: 'Short azul-claro', a: '#a9c4de', b: '#25304a', p: 0 },
    berm_flor: { n: 'Bermuda floral', a: '#e8478a', b: '#ffe067', p: 70 },
    calca_cargo: { n: 'Calça cargo', a: '#6c6a42', b: '#98955f', longa: 1, p: 110 },
    berm_verde: { n: 'Bermuda verde', a: '#1b8a4b', b: '#f7cf2d', p: 70 },
    calca_pijama: { n: 'Pijama', a: '#7f9be0', b: '#ffffff', longa: 1, p: 140 }
  },
  shoe: {
    _n: 'Tênis',
    chinelo: { n: 'Chinelo', a: '#1b8a4b', b: '#f7cf2d', aberto: 1, p: 0 },
    tenis_branco: { n: 'Branco', a: '#f6f4ee', b: '#b9b3a6', p: 0 },
    tenis_azul: { n: 'Corrida azul', a: '#1f6fb8', b: '#f7f5f0', p: 0 },
    tenis_preto: { n: 'Preto', a: '#25262c', b: '#f7f5f0', p: 0 },
    tenis_verm: { n: 'Cano alto', a: '#d8342b', b: '#f7f5f0', alto: 1, p: 90 },
    tenis_ouro: { n: 'Dourado', a: '#e8b32c', b: '#fff3c4', alto: 1, p: 350 }
  },
  gls: {
    _n: 'Óculos',
    nada: { n: 'Sem óculos', p: 0 },
    hexa: { n: 'Hexagonal preto', t: 'hexa', a: '#15161a', l: '#2c2f36', p: 0 },
    quadrado: { n: 'Quadrado preto', t: 'quad', a: '#1d2126', l: '#34303a', p: 0 },
    oval: { n: 'Oval tartaruga', t: 'oval', a: '#46240f', l: '#241d1c', p: 0 },
    esportivo: { n: 'Esportivo escuro', t: 'esp', a: '#3a3d42', l: '#1d2621', p: 0 },
    aviador: { n: 'Aviador', t: 'avi', a: '#c99a2e', l: '#3f5a4c', p: 90 },
    coracao: { n: 'Coração', t: 'cor', a: '#e0285a', l: '#ff7fa0', p: 120 },
    grau: { n: 'De grau', t: 'red', a: '#3b2a20', l: 'rgba(200,230,255,.28)', p: 60 }
  },
  cap: {
    _n: 'Boné',
    nada: { n: 'Sem boné', p: 0 },
    palmeiras: { n: 'Palmeiras', a: '#f3ebd3', s: '#d5c9a8', e: 'palm', p: 0 },
    girafa: { n: 'Girafa', a: '#f8f7f3', s: '#d5d3cc', e: 'gira', p: 0 },
    preto: { n: 'Preto', a: '#26272d', s: '#121317', e: '', p: 0 },
    caqui: { n: 'Cáqui', a: '#b8aa90', s: '#8f8268', e: '', p: 0 },
    caju: { n: 'Caju FC', a: '#d8342b', s: '#9d1f1a', e: 'caju', p: 80 },
    azul: { n: 'Mar azul', a: '#2f86c9', s: '#1c5f97', e: 'onda', p: 80 },
    palha: { n: 'Chapéu de palha', a: '#e4c178', s: '#bb9348', palha: 1, p: 140 }
  },
  acc: {
    _n: 'Acessório',
    nada: { n: 'Nenhum', p: 0 },
    corrente: { n: 'Corrente', p: 0 },
    argola: { n: 'Argolas', p: 0 },
    tornozeleira: { n: 'Tornozeleira', p: 0 },
    mochila: { n: 'Mochila', p: 100 },
    boia: { n: 'Boia flamingo', p: 220 },
    capa: { n: 'Capa de herói', p: 300 }
  }
};
const ITEMS = {
  acai: { n: 'Açaí na tigela', d: 'Recupera 40 de vida', p: 15, hp: 40, c: '#5a2a63' },
  coxinha: { n: 'Coxinha', d: 'Recupera 70 de vida', p: 25, hp: 70, c: '#d98b34' },
  guarana: { n: 'Guaraná gelado', d: 'Enche a barra de poder', p: 20, en: 100, c: '#2c8c45' },
  coco: { n: 'Água de coco', d: 'Um pouco dos dois', p: 18, hp: 25, en: 50, c: '#4fa84a' },
  protetor: { n: 'Protetor FPS 900', d: 'Some com todo o caos da ficha', p: 60, chaos: 1, c: '#f2a13a' }
};
