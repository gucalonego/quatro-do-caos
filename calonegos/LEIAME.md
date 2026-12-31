# Os Calônegos

Corrida sem fim em 3D, feita para celular. Abra `index.html` em qualquer servidor de arquivos (não abre com dois cliques; para isso existe o arquivo único `os-calonegos.html`).

- `js/corrida.js`: velocidade, geração da pista, colisões, itens e poderes. `DUR` é a duração de todos os poderes e `PODER` são os números iguais para os seis.
- `js/objetos.js`: obstáculos (`OBST`) e itens (`ITEM`).
- `js/cena.js`: bairros (`BAIRRO`), prédios e o caminho reciclado.
- `js/texturas.js` e `js/motor.js`: materiais, luz, céu, mar e efeitos da imagem.
- `js/corpo.js`: pessoas em 3D (carrega `img/gente`, veste e anima). `chars.js`: estampas e emblemas. `data.js`: personagens e roupas.
- `img/gente/`: uma pessoa por arquivo (`.bin` malha e ossos, `.jpg` pele, `.png` cabelo) e os retratos `r_*.png`. O gerador e as receitas de cada rosto ficam na pasta `ferramentas/gente`, fora do jogo.
- `js/telas.js`: telas, tarefas (`LISTAS`), loja.
- `js/ranking.js`: ranking na nuvem (projeto `calonegos-ranking` no Supabase; o SQL está nas migrações desse projeto).
- `js/main.js`: câmera, comandos e laço do jogo.
- A cada versão nova, troque `V` em `sw.js`.

Texturas de foto: Poly Haven, licença CC0 (uso livre). Motor 3D: three.js 0.162, licença MIT. Letras: Lilita One e Baloo 2, licença OFL. Corpos, cabelos e roupas-base: dados do MakeHuman e da comunidade dele, licença CC0; os rostos foram moldados à mão, sem usar foto como textura.
