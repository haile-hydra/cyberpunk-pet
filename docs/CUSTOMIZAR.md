# Como customizar o projeto

## Adicionar uma nova espécie

As espécies ficam em `js/pet.js` no objeto `ESPECIES`. Copie uma existente e ajuste:

```js
coelho: {
  nome: 'Coelho',
  cor: '#ff99cc',
  corSec: '#ff66aa',
  desc: 'Agitado e fofinho. Pula o dia todo e fica triste sozinho.',
  personalidade: 'agitado, carinhoso e um pouco medroso',
  tracos: { fome: 1.1, felicidade: 1.2, energia: 0.9, higiene: 1, brincar: 1.1, dormir: 1 },
  emoji: {
    feliz: ['🐰', '🐰✨', '🐰💕'],
    triste: ['🐰😢', '🐰🥺', '🐰💧'],
    doente: ['🐰🤒', '🐰🤕', '🐰💊'],
    sujo: ['🐰🧼', '🐰💩', '🐰😖'],
    cansado: ['🐰😴', '🐰💤', '🐰🥱'],
    neutro: ['🐰', '🐰👀', '🐰🌿'],
    morto: ['🐰💀', '🐰🪦', '🐰⚰️']
  }
}
```

- `tracos` multiplica o decaimento por segundo:
  - `fome`: quanto mais alto, mais rápido sente fome (Robô = 0.35, Dragão = 1.3).
  - `felicidade`, `energia` e `higiene`: velocidade com que caem.
  - `brincar`: bônus de felicidade ao brincar.
  - `dormir`: bônus de energia ao dormir (Gato = 1.6).
- `emoji` precisa ter todas as expressões (ou o jogo cai no `neutro`).

## Dar voz e personalidade ao novo pet

Em `js/ai.js`, adicione uma chave em `VOZES` com o mesmo id da espécie. Categorias usadas:

`saudacao`, `carinho`, `comer`, `brincar`, `dormir`, `limpar`, `remedio`, `triste`, `fome`, `cansado`, `sujo`, `doente`, `feliz`, `neutro`, `entediado`, `elogio`, `insulto`, `amigo`, `tchau`, `piada`, `pensa`, `retorno`, `fallback`.

Cada categoria é uma lista de frases; o pet sorteia uma. Também adicione preferências em `PREFERENCIAS` (comida, brincadeira e sonho).

## Ajustar a IA / conversa

Toda a compreensão de texto está em `MentePet.responder()` (`js/ai.js`). Cada intenção é um bloco com expressão regular + efeitos:

```js
return this.construirResposta(pet, texto, '💖', { felicidade: 10, vinculo: 5 }, 3);
//                                frase  ícone   efeitos nas stats         XP
```

Os efeitos aceitos são `fome`, `felicidade`, `energia`, `saude`, `higiene` e `vinculo` (valores negativos reduzem). O histórico das últimas 24 mensagens e o nome do dono são salvos junto com o pet.

## Balanceamento e morte

Em `js/pet.js`, método `decair()`:

- O decaimento base é por segundo: fome +0.4, felicidade -0.24, energia -0.2, higiene -0.15 (multiplicados pelos traços).
- A saúde só cai quando: fome > 95 (+0.07/s), higiene < 10 (+0.05/s), energia <= 0 (+0.04/s), felicidade <= 0 (+0.03/s).
- Quando os cuidados estão em dia, a saúde se recupera sozinha (+0.12/s).
- A morte só acontece com `saude <= 0`; offline (`js/simulator.js`, `aplicarDecaimentoOffline`) a morte é desativada, a saúde fica no mínimo 5 e o tempo fora conta a 25% do ritmo, com no máximo 5 minutos de decaimento efetivo.

Para deixar o pet ainda mais resistente, reduza esses valores; para deixar mais desafiador, aumente.

## Salvamento

Chave usada no navegador: `cyberpunkpet.v1` (em `js/main.js`). Guarda espécie selecionada, código do editor, estado do pet, mente (nome do dono, histórico) e timestamp.

Para resetar tudo pelo console do navegador:

```js
localStorage.removeItem('cyberpunkpet.v1');
location.reload();
```
