# Playbook: de la carpeta vacía a tu clase en video

## 1. Lo que vas a construir

Un programa que lee un archivo de clase, dibuja cada cuadro en el navegador y lo junta todo en un video con tu voz.

```
pregunta → narración + escenas (aula.json) → conferir → folha → grabación → tiempo de las palabras → folha → video
                 🧠 tú y la IA                  ⚙️      ⚙️🧠       🧠                 ⚙️             ⚙️🧠     ⚙️
```

## 2. Antes de empezar

- Node 20 o más nuevo, Python 3.9 o más nuevo y FFmpeg. Probado en Linux con Node 24, Python 3.12 y FFmpeg 6.1 el 24/12/2026.
- Claude Code o Codex, con tu suscripción. El programa no llama a ningún servicio de pago.
- Unos 2 GB libres para el navegador y el modelo de voz.

## 3. Las carpetas

```
aula.mjs               el comando: conferir, folha y gerar
motor/tempo.js         en qué segundo se dice cada frase
motor/pecas.js         las piezas de la maqueta, hechas de bloques
motor/palco.js         luz, piso, movimiento, señales y cámara
motor/cenas.js         las tarjetas: capa, passo, numero, pedido…
motor/aula.js          junta todo y dibuja un segundo cualquiera
motor/estilo.css       colores, vidrio y tamaños
motor/index.html       la página que abre el programa
ferramentas/regras.mjs las reglas del estilo, en números
ferramentas/palavras.py  escucha la grabación en tu computadora
aulas/                 tus clases
testes/                las verificaciones automáticas
saida/                 lo que se genera (no va a Git)
```

## 4. Pasos

### Paso 1 · Preparar · 🤖 IA y ⚙️ programa

```bash
mkdir minha-fabrica && cd minha-fabrica && npm init -y && npm pkg set type=module
npm install three playwright @fontsource-variable/inter @fontsource-variable/sora
npx playwright install chromium
```

Verificación: `ffmpeg -version | head -1` → muestra la versión.

### Paso 2 · El tiempo de la narración · 🤖

> Escribe motor/tempo.js, sin reloj y sin azar. Funciones: estimar(texto) da el inicio y el fin de cada palabra según su tamaño y la puntuación; alinhar(texto, ouvidas) empareja el guion con las palabras escuchadas por la mayor secuencia en común y encaja las que faltan entre las vecinas; marcar(aula, palavras) cambia cada pie (entra, em, surge) por el segundo de la frase y devuelve la lista de errores con el número de la escena. La búsqueda de un pie empieza después de la frase completa de la escena anterior.

Referencia: [`motor/tempo.js`](motor/tempo.js). Verificación: `npm test` → las pruebas de tiempo pasan.

### Paso 3 · La maqueta · 🤖

> Escribe motor/pecas.js: piezas de three.js hechas solo con cajas, cilindros y esferas, cada una en una función que recibe el color. Después motor/palco.js: recibe la lista de objetos y dibuja el segundo t. Posición, tamaño y giro son función de t. La cámara es objetivo, distancia, giro y altura en grados, con inicio y fin. Una "señal" une dos objetos con puntos de luz que viajan. Fondo transparente, niebla azul y sombra.

Referencia: [`motor/pecas.js`](motor/pecas.js) y [`motor/palco.js`](motor/palco.js).

### Paso 4 · Las tarjetas · 🤖

> Escribe motor/cenas.js: cada tipo de escena tiene html(cena), que arma una vez, y quadro(elemento, t, cena), que redibuja para el segundo t. Tipos: maquete, capa, numero, passo, pedido, medida, compara, lista, palavra, midia y fecho. Nada de animación de CSS: solo estilo calculado a partir de t, para que el video salga igual cada vez. La capa ya aparece completa en el cuadro 0.

Referencia: [`motor/cenas.js`](motor/cenas.js) y [`motor/estilo.css`](motor/estilo.css).

### Paso 5 · Tú en la pantalla · 🤖

> En motor/aula.js, crea window.montar(aula) y window.desenhar(t). El rostro queda en meia (como máximo la mitad de la pantalla), canto o fora, y se desliza entre los lugares en 0,6 s. La maqueta se encuadra en el espacio que sobra. Crea window.medir(), que devuelve los textos que se salen del cuadro, no caben en la caja o pasan por encima del rostro.

Referencia: [`motor/aula.js`](motor/aula.js).

### Paso 6 · Las reglas · 🤖

> Escribe ferramentas/regras.mjs con los números de estilo.md. Un error impide generar; un aviso solo informa. Bloquea: primera escena que no es capa, capa con menos de 3 s, más de 14 s sin nada nuevo y más de un objeto naranja.

Verificación: `node aula.mjs conferir aulas/gps.json` → `✓ roteiro: 13 cenas, 51.1 s, uma troca a cada 2.4 s`.

### Paso 7 · La hoja y el video · 🤖 y ⚙️

> Escribe aula.mjs. "folha" fotografía el final de cada escena, ejecuta window.medir() y arma una sola imagen. "gerar" reparte los cuadros entre 4 navegadores, manda las fotos a FFmpeg y las junta con la voz. La página se sirve solo en 127.0.0.1.

```bash
node aula.mjs folha aulas/gps.json     # → ✓ nada cortado nem por cima do rosto
node aula.mjs gerar aulas/gps.json     # → ✓ saida/gps/video.mp4
```

### Paso 8 · Tu clase · 🧠 y ⚙️

```bash
cp aulas/modelo.json aulas/minha.json      # cambia la narración, la maqueta y las escenas
node aula.mjs folha aulas/minha.json       # tiempo estimado, sin grabación
pip install faster-whisper
python3 ferramentas/palavras.py aulas/minha-gravacao.mp4
node aula.mjs folha aulas/minha.json && node aula.mjs gerar aulas/minha.json
```

El campo `gravacao` lleva el nombre de tu archivo, contado a partir de la carpeta `aulas/`.

## 5. Seguir el avance y detener

No hay programación de tareas: el programa corre cuando tú se lo pides. Muestra el avance cada 150 cuadros. `Ctrl+C` lo detiene; ejecuta el mismo comando para rehacerlo. Los cuadros de tu grabación quedan en `.tmp/`, que puedes borrar.

## 6. Cuando algo sale mal

| Lo que aparece | Qué hacer |
|---|---|
| `a deixa "…" não aparece na fala` | copia la frase de la narración, palabra por palabra |
| `dura só 0.9 s` | júntala con la escena siguiente o haz una pausa en la grabación |
| `falta o tempo das palavras` | ejecuta `ferramentas/palavras.py` sobre la grabación |
| `só 60% das palavras do roteiro aparecem` | la grabación es de otra versión de la narración; ajusta el texto |
| `falta o navegador` | `npx playwright install chromium` |
| `passa por cima do rosto` | usa `voce: "fora"` o acorta el texto |

Las fallas reales del proyecto están en [FALHAS.md](FALHAS.md).

## 7. Próximos pasos

- Pieza nueva: una función en `motor/pecas.js`.
- Otra marca: los colores están en `motor/estilo.css` y al inicio de `motor/pecas.js`.
- En vertical: `"formato": "9x16"` y `"legenda": true`, con la misma narración.
