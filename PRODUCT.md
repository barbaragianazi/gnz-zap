# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Quem joga truco e marca o placar no celular. Em geral **uma pessoa fica responsável pela anotação**: segura o aparelho, registra os pontos enquanto o jogo segue e mostra ou informa o placar aos outros.

O projeto também é uma peça de portfólio: tem uso real e mostra o trabalho de design e código por trás dele.

## Product Purpose

Marcar o placar de partidas e séries de truco (não é um jogo de cartas). Dá certo quando quem anota registra os pontos sem atrapalhar o jogo, a mesa confia no placar e o app funciona em qualquer lugar, sem interrupções.

## Positioning

- Sem propagandas e funcionando sem internet.
- Marcar um ponto quase sem olhar, por toque, deslize ou segurando o número.
- Placar de madeira com pinos, que lembra um marcador físico de mesa.
- Ajustável ao grupo: nomes, cores, formato da série, pontos por partida e sorteio de equipes.

A narração do placar foi retirada: não era um diferencial.

## Operating Context

- Usado durante a partida, em ambientes informais, muitas vezes com a outra mão ocupada.
- Instalado como PWA no iPhone (Safari) ou Android (Chrome), ou aberto direto no navegador.
- Fluxo principal: criar a série (modo, pontos, equipes), marcar pontos, fechar partidas, consultar o histórico, começar de novo.

## Capabilities and Constraints

Funcionalidades atuais:

- Séries melhor de 3, 5 ou 7 e modo livre; pontos por partida configuráveis (padrão 12).
- Marcação por toque (+1), deslize para baixo (−1), menu radial ao segurar (+1, +3, +6, +9, +12, desfazer) e botões opcionais na tela.
- Desfazer e refazer (salvos no aparelho), histórico de pontos e de partidas, sorteio de equipes.
- Modo tela cheia para mostrar o placar, com trava de toques.
- Confirmação antes de encerrar uma série em andamento.
- Estilo digital ou madeira (pinho, cedro, imbuia; até 30 pontos).
- Personalização: quatro temas (Carbono, Sol, Mesa, Lousa), cores das equipes, fonte e tamanho dos números, layout, inversão e espelhamento dos lados.
- Manter a tela ligada, vibração, confete e som de vitória.

Restrições técnicas:

- HTML, CSS e JavaScript puros, sem etapa de build; PWA com service worker.
- Dados somente no aparelho (`localStorage`).

Termos do jogo usados no app: "Nós" e "Eles", "Mão de onze", "Mão de ferro", "truco", "seis", "nove", "doze".

Cada equipe é identificada por cor e por naipe (paus e ouros), nunca só pela cor.

## Brand Commitments

- Nome: **gnz-zap**.
- Logotipo e ícones atuais, em `icons/`.
- Interface em português do Brasil.

Devem ser mantidos em qualquer redesenho:

- Os gestos e fluxos atuais de marcação, desfazer, séries e sorteio.
- O estilo de placar de madeira.
- A personalização, no mínimo no nível atual; pode melhorar.

## Evidence on Hand

- App funcional neste repositório (`index.html`, `css/style.css`, `js/app.js`).
- Logotipos: `icons/logo-gnz-zap-off-white.svg`, `icons/logo-gnz-zap-carbon-black.svg`.
- Ícones: `icons/icon-gnz-zap.png` e variações de PWA.
- Não há depoimentos, métricas de uso nem material de imprensa. Não inventar.

## Product Principles

1. O jogo vem primeiro: marcar o ponto é a ação mais rápida do app e nada a interrompe.
2. Todo erro de marcação é fácil de desfazer.
3. Funciona igual sem internet, sem conta e sem propaganda.
4. O placar é legível para quem anota e para quem olha de longe.
5. Cada grupo ajusta o app ao seu jeito sem perder a simplicidade do padrão.

## Accessibility & Inclusion

- Uso com uma mão.
- Leitura em bar escuro ou sob sol forte.
- Placar legível à distância quando a tela é mostrada para a mesa.
- Jogadores com visão limitada ou daltônicos: números grandes, bom contraste e equipes distinguidas por algo além da cor.
- Respeitar a preferência de redução de movimento.

Nenhuma norma formal (como um nível de WCAG) foi definida.
