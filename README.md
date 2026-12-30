# gnz-zap

Marcador de placar para truco (não é um jogo de cartas), sem propagandas. Melhor de 3, 5, 7 ou modo livre, quatro temas e estilo digital ou de madeira. Feito só com HTML, CSS e JavaScript, sem etapa de build. Os dados ficam no próprio aparelho (`localStorage`).

## Arquivos

- `index.html`: estrutura
- `css/style.css`: visual
- `js/app.js`: funcionamento do app
- `sw.js`: service worker (abre o app sem internet)
- `manifest.webmanifest` e `icons/`: instalação como PWA
- `fonts/`: fontes guardadas junto do app, para funcionar sem internet

## Rodar no computador

A PWA não funciona abrindo o `index.html` direto do disco: é preciso um servidor local. No VS Code, com a extensão Live Preview, clique com o botão direito em `index.html` e escolha **Show Preview**. O endereço costuma ser `http://127.0.0.1:3000/`.

Para testar o service worker e o modo offline, abra esse endereço no Edge ou no Chrome, com o servidor ainda ligado.


## Instalar no celular

- iPhone (Safari): Compartilhar > Adicionar à Tela de Início.
- Android (Chrome): menu > Instalar app.
