# Playbook: from an empty folder to your video lesson

## 1. What you will build

A program that reads a lesson file, draws each frame in the browser and joins everything into a video with your voice.

```
question → speech + scenes (aula.json) → check → sheet → recording → word timing → sheet → video
                🧠 you and the AI         ⚙️     ⚙️🧠       🧠           ⚙️        ⚙️🧠     ⚙️
```

## 2. Before you start

- Node 20 or newer, Python 3.9 or newer and FFmpeg. Tested on Linux with Node 24, Python 3.12 and FFmpeg 6.1 on December 24, 2026.
- Claude Code or Codex, through your subscription. The program does not call any paid service.
- About 2 GB free for the browser and the speech model.

## 3. The folders

```
aula.mjs               the command: conferir, folha and gerar
motor/tempo.js         at which second each sentence is spoken
motor/pecas.js         the pieces of the scale model, made of blocks
motor/palco.js         light, floor, movement, signals and camera
motor/cenas.js         the cards: cover, step, number, request…
motor/aula.js          puts it all together and draws any given second
motor/estilo.css       colors, glass and sizes
motor/index.html       the page the program opens
ferramentas/regras.mjs the style rules, in numbers
ferramentas/palavras.py  listens to the recording on your computer
aulas/                 your lessons
testes/                the automatic checks
saida/                 what gets generated (does not go to Git)
```

## 4. Steps

### Step 1 · Set up · 🤖 AI and ⚙️ program

```bash
mkdir minha-fabrica && cd minha-fabrica && npm init -y && npm pkg set type=module
npm install three playwright @fontsource-variable/inter @fontsource-variable/sora
npx playwright install chromium
```

Check: `ffmpeg -version | head -1` → shows the version.

### Step 2 · The timing of the speech · 🤖

> Write motor/tempo.js, with no clock and no randomness. Functions: estimar(texto) gives the start and end of each word based on its length and the punctuation; alinhar(texto, ouvidas) matches the script with the words heard using the longest common subsequence and fits the missing ones in between their neighbors; marcar(aula, palavras) replaces every cue (entra, em, surge) with the second of the sentence and returns the list of errors with the scene number. The search for a cue starts after the whole sentence of the previous scene.

Reference: [`motor/tempo.js`](motor/tempo.js). Check: `npm test` → the timing tests pass.

### Step 3 · The scale model · 🤖

> Write motor/pecas.js: three.js pieces made only of boxes, cylinders and spheres, each one in a function that receives the color. Then motor/palco.js: it receives the list of objects and draws second t. Position, size and rotation are a function of t. The camera is target, distance, rotation and height in degrees, with a start and an end. A "sinal" connects two objects with points of light that travel. Transparent background, blue fog and shadow.

Reference: [`motor/pecas.js`](motor/pecas.js) and [`motor/palco.js`](motor/palco.js).

### Step 4 · The cards · 🤖

> Write motor/cenas.js: each scene type has html(cena), which builds once, and quadro(elemento, t, cena), which redraws for second t. Types: maquete, capa, numero, passo, pedido, medida, compara, lista, palavra, midia and fecho. No CSS animation: only style calculated from t, so the video comes out the same every time. The capa already appears in full on frame 0.

Reference: [`motor/cenas.js`](motor/cenas.js) and [`motor/estilo.css`](motor/estilo.css).

### Step 5 · You on screen · 🤖

> In motor/aula.js, create window.montar(aula) and window.desenhar(t). The face stays in meia (at most half of the screen), canto or fora, and slides between the positions in 0.6 s. The scale model frames itself in the space that is left. Create window.medir(), which returns the texts that go outside the frame, do not fit in the box or go over the face.

Reference: [`motor/aula.js`](motor/aula.js).

### Step 6 · The rules · 🤖

> Write ferramentas/regras.mjs with the numbers from estilo.md. An error blocks generation; a warning only informs. Block: a first scene that is not a capa, a capa shorter than 3 s, more than 14 s with nothing new and more than one orange object.

Check: `node aula.mjs conferir aulas/gps.json` → `✓ roteiro: 13 cenas, 51.1 s, uma troca a cada 2.4 s`.

### Step 7 · The sheet and the video · 🤖 and ⚙️

> Write aula.mjs. "folha" takes a picture of the end of each scene, runs window.medir() and builds a single image. "gerar" splits the frames among 4 browsers, sends the pictures to FFmpeg and joins them with the voice. The page is served only on 127.0.0.1.

```bash
node aula.mjs folha aulas/gps.json     # → ✓ nada cortado nem por cima do rosto
node aula.mjs gerar aulas/gps.json     # → ✓ saida/gps/video.mp4
```

### Step 8 · Your lesson · 🧠 and ⚙️

```bash
cp aulas/modelo.json aulas/minha.json      # change the speech, the scale model and the scenes
node aula.mjs folha aulas/minha.json       # estimated timing, no recording
pip install faster-whisper
python3 ferramentas/palavras.py aulas/minha-gravacao.mp4
node aula.mjs folha aulas/minha.json && node aula.mjs gerar aulas/minha.json
```

The `gravacao` field takes the name of your file, counted from the `aulas/` folder.

## 5. Following along and stopping

There is no scheduling: the program runs when you tell it to. It shows progress every 150 frames. `Ctrl+C` stops it; run the same command to redo it. The frames of your recording are kept in `.tmp/`, which you can delete.

## 6. When something goes wrong

| What shows up | What to do |
|---|---|
| `a deixa "…" não aparece na fala` | copy the sentence from the speech, word for word |
| `dura só 0.9 s` | merge it with the next scene or add a pause in the recording |
| `falta o tempo das palavras` | run `ferramentas/palavras.py` on the recording |
| `só 60% das palavras do roteiro aparecem` | the recording is from another version of the speech; adjust the text |
| `falta o navegador` | `npx playwright install chromium` |
| `passa por cima do rosto` | use `voce: "fora"` or shorten the text |

The project's real failures are in [FALHAS.md](FALHAS.md).

## 7. Next steps

- New piece: a function in `motor/pecas.js`.
- Another brand: the colors are in `motor/estilo.css` and at the top of `motor/pecas.js`.
- Vertical: `"formato": "9x16"` and `"legenda": true`, with the same speech.
