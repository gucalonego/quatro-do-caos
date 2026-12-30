# Os Quatro do Caos

Jogo de mundo aberto para celular em 3D, feito em HTML5, JavaScript e three.js. Não usa servidor, conta, API nem serviço pago. Todo o visual e o som são gerados por código.

## Como abrir

- **Hospedar de graça:** envie esta pasta inteira para qualquer hospedagem de site estático (GitHub Pages, Netlify, Cloudflare Pages). Com HTTPS, o jogo fica guardado no aparelho na primeira visita e depois abre sem internet. No iPhone: Compartilhar, Adicionar à Tela de Início.
- **No computador:** rode `npx http-server` nesta pasta e abra o endereço que aparecer.

## Arquivos

| Arquivo | O que faz |
| --- | --- |
| `index.html`, `css/style.css` | Página e interface |
| `js/data.js` | Personagens, atributos, roupas e itens |
| `js/chars.js` | Retratos dos personagens, óculos, bonés, roupas e animações |
| `js/motor.js` | Câmera, luz, sombras, céu, dia e noite em 3D |
| `js/cidade3d.js`, `js/malha.js` | Prédios, chão, árvores e objetos em 3D |
| `js/corpo.js` | Corpo 3D dos personagens e animações |
| `js/figuras.js` | Efeitos: chamas, fumaça, brilhos |
| `js/brilho.js` | Reflexo dos carros e vidros, relevo, chão molhado e neon |
| `js/clima.js` | Chuva, trovoada, guarda-chuvas |
| `js/impacto.js` | Tranco da câmera, faíscas e câmera lenta no último golpe |
| `js/controle.js` | Ajuste dos botões da tela e controle Bluetooth |
| `js/levar.js` | Exportar e importar o jogo salvo |
| `js/desempenho.js` | Medidor de quadros, ajuste automático e teste do celular |
| `js/map.js` | Planta da cidade, colisões, interiores, cocos escondidos |
| `js/art.js` | Texturas pintadas por código |
| `js/vehicles.js` | Veículos, direção e trânsito |
| `js/npc.js` | Moradores, guardas, bichos e falas |
| `js/player.js` | Movimento, esquiva, poderes, chinelo, interação |
| `js/luta.js` | Golpes, inimigos, chefões, nível de procurado, viatura e drone |
| `js/missions.js` | Missões, desafios e eventos aleatórios |
| `js/ui.js` | Telas, HUD, lojas, mapa e controles |
| `js/audio.js` | Música e efeitos sintetizados |
| `js/main.js` | Laço do jogo, efeitos, abertura, salvamento |
| `sw.js` | Funcionamento sem internet |

## Criar uma missão

Acrescente um objeto em `MISSOES` (`js/missions.js`):

```js
{ id: 'nova', n: 'Nome', tipo: 'Paralela', g: 'biu', req: ['coco'], r: 80, d: 'Descrição.', s: [
  { t: 'talk', l: [['biu', 'Fala do Seu Biu.'], ['@', 'Resposta de quem está jogando.']] },
  { t: 'collect', o: 'Pegue os cocos', ic: 'coco', time: 40, p: [[2400, 3700], [2600, 3800]] },
  { t: 'goto', o: 'Volte', x: 962, y: 3650, r: 60 }
] }
```

`g` é quem dá a missão (lista `GIVERS`), `req` são as missões exigidas, `r` é a recompensa, `ch` prende o passo a um personagem e `k` a um veículo (`car`, `bike`, `boat`, `roda`, `fogo`). Tipos de passo: `talk`, `goto`, `collect`, `stealth`, `sleep`, `hit`, `power`, `veh`, `carro` (arremessar carros com o Lelo), `luta` (derrotar inimigos), `chefe` (derrotar um chefão) e `fuga` (despistar a guarda).

Ao publicar uma versão nova, troque o número em `V` no `sw.js` para os celulares baixarem a atualização.

three.js 0.162 (licença MIT). Fontes Lilita One e Baloo 2 (licença SIL OFL).
