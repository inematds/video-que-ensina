# Vídeo que Ensina

[![Vídeo que Ensina: your question becomes an animated lesson](guia/assets/banner-en.jpg)](https://inematds.github.io/video-que-ensina/guia/en/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## What it is

Vídeo que Ensina turns a question into a video lesson, with a 3D model, numbered steps and you on screen. It's for anyone who teaches, trains a team or sells something that's hard to understand. You write the script with help from the AI and record it on your phone. The program finds out when each word is spoken and puts the image right there. Before the video, you check a sheet with one frame from each scene. You need a computer and Claude Code or Codex.

▶️ Example included in the kit: [`guia/assets/exemplo.mp4`](guia/assets/exemplo.mp4), "How does your phone know where you are?" (in Portuguese)

## 📖 User guide

Full guide: **https://inematds.github.io/video-que-ensina/guia/en/** · Build from scratch: [PLAYBOOK.en.md](PLAYBOOK.en.md) · The style in numbers: [estilo.md](estilo.md)

## Ask your AI

The full request is in **[PROMPT.en.md](PROMPT.en.md)**. The short version:

```
Read the repository https://github.com/inematds/video-que-ensina (README.en.md, CLAUDE.md, estilo.md and aulas/gps.json).
I want a video lesson that answers this question: WRITE YOUR QUESTION HERE.
One step at a time, waiting for my yes: facts with sources, script, scene sheet, my recording, video.
Don't install anything before my yes.
```

## How much it costs

The kit is free and open. Generating a video costs nothing: the drawing runs on your computer and no paid service is called. You need to already have a Claude Code or Codex subscription, which writes the scenes with you and uses your plan's quota. Check the price on each one's official website.

## What's in the kit

This kit helps you turn an explanation into an animated lesson, with your own voice. For that, you get:

**What the program does**

- **Check** (`node aula.mjs conferir`): finds a cue that isn't in the script, a scene that's too short, a still screen and more than one highlight.
- **Sheet** (`node aula.mjs folha`): an image with one frame from each scene and a warning for text that's cut off or covering the face.
- **Generate** (`node aula.mjs gerar`): the final video, landscape (16:9) or portrait (9:16, with captions).
- **Speech timing** (`ferramentas/palavras.py`): the second at which each word was spoken.
- **3D model** (`motor/pecas.js`, plus the signal in `motor/palco.js`): 22 ready-made pieces.
- **11 scene types** (`motor/cenas.js`): maquete, capa, numero, passo, pedido, medida, compara, lista, palavra, midia and fecho.

**What comes with it**

- **The style in numbers** (`estilo.md`): pacing, color, camera and text size.
- **Two lessons** (`aulas/gps.json`, complete and with voice; `aulas/modelo.json`, to copy).
- **The ready-made request** (`PROMPT.en.md`), the **rules for the AI** (`CLAUDE.md`) and the **playbook** (`PLAYBOOK.en.md`).
- **14 tests** (`testes/`).

---

## Technical installation

**Tested on:** Linux (Ubuntu, ARM64), Node 24, Python 3.12 and FFmpeg 6.1, on December 24, 2026. Windows and macOS have not been tested.

```bash
git clone https://github.com/inematds/video-que-ensina && cd video-que-ensina
npm install
npx playwright install chromium
npm test
node aula.mjs folha aulas/gps.json
```

To time your recording: `pip install faster-whisper`. The first time, it downloads the speech model (`small` takes up about 460 MB).

## The process, from start to finish

🧠 you with the AI · ⚙️ program

| # | Step | Command | Who |
|---|---|---|---|
| 1 | Choose the question and check the facts | the request in `PROMPT.en.md` | 🧠 |
| 2 | Write the script and the scenes | copy `aulas/modelo.json` | 🧠 |
| 3 | Check the script | `node aula.mjs conferir aulas/minha.json` | ⚙️ |
| 4 | See the sheet without a recording (estimated timing) | `node aula.mjs folha aulas/minha.json` | ⚙️ and 🧠 |
| 5 | Record the script and save it with the name in the `gravacao` field | phone | 🧠 |
| 6 | Time the words | `python3 ferramentas/palavras.py aulas/minha-gravacao.mp4` | ⚙️ |
| 7 | See the sheet again, now timed to the voice | `node aula.mjs folha aulas/minha.json` | ⚙️ and 🧠 |
| 8 | Generate the video at `saida/minha/video.mp4` | `node aula.mjs gerar aulas/minha.json` | ⚙️ |

## The lesson file

```json
{ "formato": "16x9", "gravacao": "minha.mp4", "fala": "A fala inteira, igual à gravação.",
  "mundos": { "praça": { "objetos": [ { "tipo": "carro", "nome": "você", "cor": "heroi", "pos": [0,0,0],
      "move": [ { "em": "frase da fala", "dur": 2, "para": [4,0,0] } ] } ] } },
  "cenas": [ { "tipo": "capa", "mundo": "praça", "titulo": "A *pergunta?*", "voce": "meia" },
             { "entra": "frase da fala", "tipo": "maquete", "mundo": "praça",
               "camera": { "de": { "dist": 20, "giro": 0, "altura": 24 }, "para": { "dist": 18 }, "dur": 3 } } ] }
```

- `entra`, `em` and `surge` take a phrase from the script; the scene comes in when it is spoken. A number works too: seconds after the start.
- `voce`: `meia`, `canto` or `fora`. `lado`: `esq` or `dir` puts the card on one side and the model on the other.
- `rascunho` shows the model still gray and then washes the color over it.
- `luz` with the name of an object makes the shadow come from it.
- `idioma` (`en-US`, `es-MX`) sets the number format. You can record in English: the program detects the language by itself. The program's own messages are in Portuguese; your AI explains them.
- `legenda: true` turns on captions. `trilha` takes a music file of your own.

It also works without a graphics card, just more slowly. `--trabalhadores 2` uses less memory. `CHROME=<path>` uses a different Chromium.

Bugs already fixed: [FALHAS.md](FALHAS.md). MIT License.
