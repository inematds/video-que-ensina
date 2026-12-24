# Playbook: da pasta vazia à sua aula em vídeo

## 1. O que você vai construir

Um programa que lê um arquivo de aula, desenha cada quadro no navegador e junta tudo num vídeo com a sua voz.

```
pergunta → fala + cenas (aula.json) → conferir → folha → gravação → tempo das palavras → folha → vídeo
             🧠 você e a IA            ⚙️          ⚙️🧠     🧠            ⚙️                 ⚙️🧠    ⚙️
```

## 2. Antes de começar

- Node 20 ou mais novo, Python 3.9 ou mais novo e FFmpeg. Testado em Linux com Node 24, Python 3.12 e FFmpeg 6.1 em 24/12/2026.
- Claude Code ou Codex, pela sua assinatura. O programa não chama serviço pago.
- Uns 2 GB livres para o navegador e o modelo de fala.

## 3. As pastas

```
aula.mjs               o comando: conferir, folha e gerar
motor/tempo.js         em que segundo cada frase é dita
motor/pecas.js         as peças da maquete, feitas de blocos
motor/palco.js         luz, piso, movimento, sinais e câmera
motor/cenas.js         os cartões: capa, passo, número, pedido…
motor/aula.js          junta tudo e desenha um segundo qualquer
motor/estilo.css       cores, vidro e tamanhos
motor/index.html       a página que o programa abre
ferramentas/regras.mjs as regras do estilo, em números
ferramentas/palavras.py  ouve a gravação no seu computador
aulas/                 as suas aulas
testes/                as conferências automáticas
saida/                 o que é gerado (não vai para o Git)
```

## 4. Passos

### Passo 1 · Preparar · 🤖 IA e ⚙️ programa

```bash
mkdir minha-fabrica && cd minha-fabrica && npm init -y && npm pkg set type=module
npm install three playwright @fontsource-variable/inter @fontsource-variable/sora
npx playwright install chromium
```

Conferência: `ffmpeg -version | head -1` → mostra a versão.

### Passo 2 · O tempo da fala · 🤖

> Escreva motor/tempo.js, sem relógio e sem sorteio. Funções: estimar(texto) dá início e fim de cada palavra pelo tamanho dela e pela pontuação; alinhar(texto, ouvidas) casa o roteiro com as palavras ouvidas pela maior sequência em comum e encaixa as que faltam entre as vizinhas; marcar(aula, palavras) troca toda deixa (entra, em, surge) pelo segundo da frase e devolve a lista de erros com o número da cena. A busca de uma deixa começa depois da frase inteira da cena anterior.

Referência: [`motor/tempo.js`](motor/tempo.js). Conferência: `npm test` → os testes de tempo passam.

### Passo 3 · A maquete · 🤖

> Escreva motor/pecas.js: peças de three.js feitas só com caixas, cilindros e esferas, cada uma numa função que recebe a cor. Depois motor/palco.js: recebe a lista de objetos e desenha o segundo t. Posição, tamanho e giro são função de t. A câmera é alvo, distância, giro e altura em graus, com começo e fim. Um "sinal" liga dois objetos com pontos de luz que viajam. Fundo transparente, névoa azul e sombra.

Referência: [`motor/pecas.js`](motor/pecas.js) e [`motor/palco.js`](motor/palco.js).

### Passo 4 · Os cartões · 🤖

> Escreva motor/cenas.js: cada tipo de cena tem html(cena), que monta uma vez, e quadro(elemento, t, cena), que redesenha para o segundo t. Tipos: maquete, capa, numero, passo, pedido, medida, compara, lista, palavra, midia e fecho. Nada de animação de CSS: só estilo calculado a partir de t, para o vídeo sair igual toda vez. A capa já aparece inteira no quadro 0.

Referência: [`motor/cenas.js`](motor/cenas.js) e [`motor/estilo.css`](motor/estilo.css).

### Passo 5 · Você na tela · 🤖

> Em motor/aula.js, crie window.montar(aula) e window.desenhar(t). O rosto fica em meia (no máximo metade da tela), canto ou fora, e desliza entre os lugares em 0,6 s. A maquete se enquadra no espaço que sobra. Crie window.medir(), que devolve os textos que saem do quadro, não cabem na caixa ou passam por cima do rosto.

Referência: [`motor/aula.js`](motor/aula.js).

### Passo 6 · As regras · 🤖

> Escreva ferramentas/regras.mjs com os números do estilo.md. Erro impede de gerar; aviso só informa. Barre: primeira cena que não é capa, capa com menos de 3 s, mais de 14 s sem nada novo e mais de um objeto laranja.

Conferência: `node aula.mjs conferir aulas/gps.json` → `✓ roteiro: 13 cenas, 51.1 s, uma troca a cada 2.4 s`.

### Passo 7 · A folha e o vídeo · 🤖 e ⚙️

> Escreva aula.mjs. "folha" fotografa o fim de cada cena, roda window.medir() e monta uma imagem só. "gerar" divide os quadros entre 4 navegadores, manda as fotos para o FFmpeg e junta com a voz. A página é servida só em 127.0.0.1.

```bash
node aula.mjs folha aulas/gps.json     # → ✓ nada cortado nem por cima do rosto
node aula.mjs gerar aulas/gps.json     # → ✓ saida/gps/video.mp4
```

### Passo 8 · A sua aula · 🧠 e ⚙️

```bash
cp aulas/modelo.json aulas/minha.json      # troque a fala, a maquete e as cenas
node aula.mjs folha aulas/minha.json       # tempo estimado, sem gravação
pip install faster-whisper
python3 ferramentas/palavras.py aulas/minha-gravacao.mp4
node aula.mjs folha aulas/minha.json && node aula.mjs gerar aulas/minha.json
```

O campo `gravacao` leva o nome do seu arquivo, contado a partir da pasta `aulas/`.

## 5. Acompanhar e parar

Não há agendamento: o programa roda quando você manda. Ele mostra o andamento a cada 150 quadros. `Ctrl+C` para; rode o mesmo comando para refazer. Os quadros da sua gravação ficam em `.tmp/`, que você pode apagar.

## 6. Quando der errado

| O que aparece | O que fazer |
|---|---|
| `a deixa "…" não aparece na fala` | copie a frase da fala, palavra por palavra |
| `dura só 0.9 s` | junte com a cena seguinte ou faça uma pausa na gravação |
| `falta o tempo das palavras` | rode `ferramentas/palavras.py` na gravação |
| `só 60% das palavras do roteiro aparecem` | a gravação é de outra versão da fala; ajuste o texto |
| `falta o navegador` | `npx playwright install chromium` |
| `passa por cima do rosto` | use `voce: "fora"` ou encurte o texto |

As falhas reais do projeto estão em [FALHAS.md](FALHAS.md).

## 7. Próximos passos

- Peça nova: uma função em `motor/pecas.js`.
- Outra marca: as cores ficam em `motor/estilo.css` e no começo de `motor/pecas.js`.
- Em pé: `"formato": "9x16"` e `"legenda": true`, com a mesma fala.
