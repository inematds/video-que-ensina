# Vídeo que Ensina

[![Vídeo que Ensina: sua pergunta vira aula animada](guia/assets/banner.jpg)](https://inematds.github.io/video-que-ensina/guia/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## O que é

O Vídeo que Ensina transforma uma pergunta numa aula em vídeo, com maquete 3D, passos numerados e você na tela. Serve para quem dá aula, treina equipe ou vende algo difícil de entender. Você escreve a fala com a ajuda da IA e grava no celular. O programa descobre quando cada palavra é dita e coloca a imagem ali. Antes do vídeo, você confere uma folha com um quadro de cada cena. Precisa de um computador e do Claude Code ou do Codex.

▶️ Exemplo que vem no kit: [`guia/assets/exemplo.mp4`](guia/assets/exemplo.mp4), "Como o celular sabe onde você está?"

## 📖 Guia de uso

Guia completo: **https://inematds.github.io/video-que-ensina/guia/** · Construir do zero: [PLAYBOOK.md](PLAYBOOK.md) · O estilo em números: [estilo.md](estilo.md)

## Peça para a sua IA

O pedido completo está em **[PROMPT.md](PROMPT.md)**. A versão curta:

```
Leia o repositório https://github.com/inematds/video-que-ensina (README.md, CLAUDE.md, estilo.md e aulas/gps.json).
Quero uma aula em vídeo que responda a esta pergunta: ESCREVA A SUA PERGUNTA AQUI.
Uma etapa por vez, esperando o meu sim: fatos com fonte, fala, folha de cenas, minha gravação, vídeo.
Não instale nada antes do meu sim.
```

## Quanto custa

O kit é grátis e aberto. Gerar vídeo não cobra nada: o desenho roda no seu computador e nenhum serviço pago é chamado. Você precisa já ter a assinatura do Claude Code ou do Codex, que escreve as cenas com você e gasta a cota do seu plano. Confira o preço no site oficial de cada um.

## O que vem no kit

Este kit serve para você transformar uma explicação em aula animada, com a sua voz. Para isso, você recebe:

**O que o programa faz**

- **Conferir** (`node aula.mjs conferir`): acha deixa que não está na fala, cena curta demais, tela parada e mais de um destaque.
- **Folha** (`node aula.mjs folha`): uma imagem com um quadro de cada cena e aviso de texto cortado ou por cima do rosto.
- **Gerar** (`node aula.mjs gerar`): o vídeo final, deitado (16:9) ou em pé (9:16, com legenda).
- **Tempo da fala** (`ferramentas/palavras.py`): em que segundo cada palavra foi dita.
- **Maquete 3D** (`motor/pecas.js` e o sinal em `motor/palco.js`): 22 peças prontas.
- **11 tipos de cena** (`motor/cenas.js`): maquete, capa, numero, passo, pedido, medida, compara, lista, palavra, midia e fecho.

**O que vem junto**

- **O estilo em números** (`estilo.md`): ritmo, cor, câmera e tamanho de texto.
- **Duas aulas** (`aulas/gps.json`, completa e com voz; `aulas/modelo.json`, para copiar).
- **O pedido pronto** (`PROMPT.md`), as **regras para a IA** (`CLAUDE.md`) e o **playbook** (`PLAYBOOK.md`).
- **14 testes** (`testes/`).

---

## Instalação técnica

**Testado em:** Linux (Ubuntu, ARM64), Node 24, Python 3.12 e FFmpeg 6.1, em 24/12/2026. Windows e macOS não foram testados.

```bash
git clone https://github.com/inematds/video-que-ensina && cd video-que-ensina
npm install
npx playwright install chromium
npm test
node aula.mjs folha aulas/gps.json
```

Para marcar o tempo da sua gravação: `pip install faster-whisper`. Na primeira vez ele baixa o modelo de fala (o `small` ocupa cerca de 460 MB).

## O processo, do início ao fim

🧠 você com a IA · ⚙️ programa

| # | Passo | Comando | Quem |
|---|---|---|---|
| 1 | Escolher a pergunta e conferir os fatos | o pedido do `PROMPT.md` | 🧠 |
| 2 | Escrever a fala e as cenas | copiar `aulas/modelo.json` | 🧠 |
| 3 | Conferir o roteiro | `node aula.mjs conferir aulas/minha.json` | ⚙️ |
| 4 | Ver a folha sem gravação (tempo estimado) | `node aula.mjs folha aulas/minha.json` | ⚙️ e 🧠 |
| 5 | Gravar a fala e salvar com o nome do campo `gravacao` | celular | 🧠 |
| 6 | Marcar o tempo das palavras | `python3 ferramentas/palavras.py aulas/minha-gravacao.mp4` | ⚙️ |
| 7 | Ver a folha de novo, agora no tempo da voz | `node aula.mjs folha aulas/minha.json` | ⚙️ e 🧠 |
| 8 | Gerar o vídeo em `saida/minha/video.mp4` | `node aula.mjs gerar aulas/minha.json` | ⚙️ |

## O arquivo da aula

```json
{ "formato": "16x9", "gravacao": "minha.mp4", "fala": "A fala inteira, igual à gravação.",
  "mundos": { "praça": { "objetos": [ { "tipo": "carro", "nome": "você", "cor": "heroi", "pos": [0,0,0],
      "move": [ { "em": "frase da fala", "dur": 2, "para": [4,0,0] } ] } ] } },
  "cenas": [ { "tipo": "capa", "mundo": "praça", "titulo": "A *pergunta?*", "voce": "meia" },
             { "entra": "frase da fala", "tipo": "maquete", "mundo": "praça",
               "camera": { "de": { "dist": 20, "giro": 0, "altura": 24 }, "para": { "dist": 18 }, "dur": 3 } } ] }
```

- `entra`, `em` e `surge` recebem uma frase da fala; a cena entra quando ela é dita. Número também serve: segundos depois do início.
- `voce`: `meia`, `canto` ou `fora`. `lado`: `esq` ou `dir` põe o cartão de um lado e a maquete do outro.
- `rascunho` mostra a maquete ainda cinza e passa a cor por cima.
- `luz` com o nome de um objeto faz a sombra sair dele.
- `idioma` (`en-US`, `es-MX`) muda o ponto e a vírgula dos números. A gravação pode ser em qualquer língua: o programa descobre sozinho.
- `legenda: true` liga a legenda. `trilha` recebe um arquivo de música seu.

Sem placa de vídeo também funciona, só que mais devagar. `--trabalhadores 2` usa menos memória. `CHROME=<caminho>` usa outro Chromium.

Falhas já corrigidas: [FALHAS.md](FALHAS.md). Licença MIT.
