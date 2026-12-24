# Vídeo que Ensina

[![Vídeo que Ensina: tu pregunta se convierte en una clase animada](guia/assets/banner-es.jpg)](https://inematds.github.io/video-que-ensina/guia/es/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## Qué es

Vídeo que Ensina transforma una pregunta en una clase en video, con maqueta 3D, pasos numerados y tú en pantalla. Sirve para quien da clases, capacita equipos o vende algo difícil de entender. Escribes la narración con la ayuda de la IA y la grabas con el celular. El programa descubre cuándo se dice cada palabra y pone la imagen ahí. Antes del video, revisas una hoja con un cuadro de cada escena. Necesitas una computadora y Claude Code o Codex.

▶️ Ejemplo que viene en el kit: [`guia/assets/exemplo.mp4`](guia/assets/exemplo.mp4), "¿Cómo sabe el celular dónde estás?" (en portugués)

## 📖 Guía de uso

Guía completa: **https://inematds.github.io/video-que-ensina/guia/es/** · Construir desde cero: [PLAYBOOK.es.md](PLAYBOOK.es.md) · El estilo en números: [estilo.md](estilo.md)

## Pídeselo a tu IA

El pedido completo está en **[PROMPT.es.md](PROMPT.es.md)**. La versión corta:

```
Lee el repositorio https://github.com/inematds/video-que-ensina (README.es.md, CLAUDE.md, estilo.md y aulas/gps.json).
Quiero una clase en video que responda a esta pregunta: ESCRIBE TU PREGUNTA AQUÍ.
Una etapa a la vez, esperando mi sí: datos con fuente, narración, hoja de escenas, mi grabación, video.
No instales nada antes de mi sí.
```

## Cuánto cuesta

El kit es gratis y abierto. Generar el video no cuesta nada: el dibujo corre en tu computadora y no se llama a ningún servicio de pago. Necesitas tener ya la suscripción de Claude Code o de Codex, que escribe las escenas contigo y gasta la cuota de tu plan. Revisa el precio en el sitio oficial de cada uno.

## Qué incluye el kit

Este kit sirve para que transformes una explicación en una clase animada, con tu voz. Para eso, recibes:

**Lo que hace el programa**

- **Revisar** (`node aula.mjs conferir`): encuentra una frase de entrada que no está en la narración, una escena demasiado corta, la pantalla quieta y más de un destacado.
- **Hoja** (`node aula.mjs folha`): una imagen con un cuadro de cada escena y aviso de texto cortado o encima del rostro.
- **Generar** (`node aula.mjs gerar`): el video final, horizontal (16:9) o vertical (9:16, con subtítulos).
- **Tiempo de la narración** (`ferramentas/palavras.py`): en qué segundo se dijo cada palabra.
- **Maqueta 3D** (`motor/pecas.js`, más la señal en `motor/palco.js`): 22 piezas listas.
- **11 tipos de escena** (`motor/cenas.js`): maquete, capa, numero, passo, pedido, medida, compara, lista, palavra, midia y fecho.

**Lo que viene incluido**

- **El estilo en números** (`estilo.md`): ritmo, color, cámara y tamaño del texto.
- **Dos clases** (`aulas/gps.json`, completa y con voz; `aulas/modelo.json`, para copiar).
- **El pedido listo** (`PROMPT.es.md`), las **reglas para la IA** (`CLAUDE.md`) y el **playbook** (`PLAYBOOK.es.md`).
- **14 pruebas** (`testes/`).

---

## Instalación técnica

**Probado en:** Linux (Ubuntu, ARM64), Node 24, Python 3.12 y FFmpeg 6.1, el 24/12/2026. Windows y macOS no fueron probados.

```bash
git clone https://github.com/inematds/video-que-ensina && cd video-que-ensina
npm install
npx playwright install chromium
npm test
node aula.mjs folha aulas/gps.json
```

Para marcar el tiempo de tu grabación: `pip install faster-whisper`. La primera vez descarga el modelo de voz (el `small` ocupa cerca de 460 MB).

## El proceso, de principio a fin

🧠 tú con la IA · ⚙️ programa

| # | Paso | Comando | Quién |
|---|---|---|---|
| 1 | Elegir la pregunta y verificar los datos | el pedido de `PROMPT.es.md` | 🧠 |
| 2 | Escribir la narración y las escenas | copiar `aulas/modelo.json` | 🧠 |
| 3 | Revisar el guion | `node aula.mjs conferir aulas/minha.json` | ⚙️ |
| 4 | Ver la hoja sin grabación (tiempo estimado) | `node aula.mjs folha aulas/minha.json` | ⚙️ y 🧠 |
| 5 | Grabar la narración y guardarla con el nombre del campo `gravacao` | celular | 🧠 |
| 6 | Marcar el tiempo de las palabras | `python3 ferramentas/palavras.py aulas/minha-gravacao.mp4` | ⚙️ |
| 7 | Ver la hoja de nuevo, ahora con el tiempo de la voz | `node aula.mjs folha aulas/minha.json` | ⚙️ y 🧠 |
| 8 | Generar el video en `saida/minha/video.mp4` | `node aula.mjs gerar aulas/minha.json` | ⚙️ |

## El archivo de la clase

```json
{ "formato": "16x9", "gravacao": "minha.mp4", "fala": "A fala inteira, igual à gravação.",
  "mundos": { "praça": { "objetos": [ { "tipo": "carro", "nome": "você", "cor": "heroi", "pos": [0,0,0],
      "move": [ { "em": "frase da fala", "dur": 2, "para": [4,0,0] } ] } ] } },
  "cenas": [ { "tipo": "capa", "mundo": "praça", "titulo": "A *pergunta?*", "voce": "meia" },
             { "entra": "frase da fala", "tipo": "maquete", "mundo": "praça",
               "camera": { "de": { "dist": 20, "giro": 0, "altura": 24 }, "para": { "dist": 18 }, "dur": 3 } } ] }
```

- `entra`, `em` y `surge` reciben una frase de la narración; la escena entra cuando se dice esa frase. Un número también sirve: segundos desde el inicio.
- `voce`: `meia`, `canto` o `fora`. `lado`: `esq` o `dir` pone la tarjeta de un lado y la maqueta del otro.
- `rascunho` muestra la maqueta todavía gris y le pasa el color por encima.
- `luz` con el nombre de un objeto hace que la sombra salga de él.
- `idioma` (`en-US`, `es-MX`) cambia el formato de los números. Puedes grabar en español: el programa detecta el idioma solo. Los mensajes del programa salen en portugués; tu IA los explica.
- `legenda: true` activa los subtítulos. `trilha` recibe un archivo de música tuyo.

Sin tarjeta gráfica también funciona, solo que más lento. `--trabalhadores 2` usa menos memoria. `CHROME=<ruta>` usa otro Chromium.

Fallas ya corregidas: [FALHAS.md](FALHAS.md). Licencia MIT.
