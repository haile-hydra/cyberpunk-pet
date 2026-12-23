# CyberPunk Pet 🐾

> ⚠️ **Versão antiga — ver [cyberpunk-pet-v2](https://github.com/haile-hydra/cyberpunk-pet-v2).** A versão atual está em https://haile-hydra.github.io/cyberpunk-pet-v2/.

Chaveiro virtual cyberpunk com bichinhos digitais que **pensam, sentem, conversam e lembram de você** — feito em HTML, CSS e JavaScript puro, sem build. O núcleo funciona offline, mas há serviços externos opcionais (ver nota no fim).

## Como rodar

Abra `index.html` direto no navegador ou sirva a pasta localmente:

```bash
cd ~/projetos/cyberpunk-pet
python3 -m http.server 8000
# acesse http://localhost:8000
```

## O que o projeto tem

- **4 espécies com personalidade própria:** Tamagotchi, Dragão, Robô e Gato Cibernético — cada uma com traços de decaimento, voz e jeito de conversar diferentes.
- **Mente do pet (`js/ai.js`):** IA local que entende carinho, comida, brincadeira, elogios, ofensas, tristeza do dono, piadas e perguntas sobre si mesma. O pet lembra do seu nome, guarda histórico de mensagens e tem pensamentos espontâneos.
- **Chat integrado no simulador:** converse com o pet e veja os efeitos na felicidade, vínculo e XP.
- **Sentimentos e vínculo:** barra de Vínculo, humor, expressões e reações visuais.
- **Morte difícil:** o pet só adoece com negligência prolongada; a saúde cai devagar e se recupera com cuidados. Offline ele nunca morre (o decaimento é reduzido).
- **Salvamento automático:** pet, vínculo, espécie, histórico de conversa e código ficam no `localStorage`.
- **Troca de espécie:** escolha outro bichinho na aba Início (com confirmação antes de recomeçar).
- **Simulador:** alimentar, brincar, dormir, limpar, carinho, remédio — com atalhos de teclado `1` a `6`.
- **Editor de código:** validação básica de sintaxe C++/Arduino, contador de linhas, restaurar exemplo e upload simulado.
- **Aba IA assistente:** status do pet em tempo real, dicas, explicações e gerador de código.
- **Visual:** chuva Matrix em canvas, grid animado, scanlines, toasts e suporte a `prefers-reduced-motion`.

## Estrutura

```
virtual-pet/
├── index.html
├── css/
│   ├── style.css
│   └── cyberpunk.css
├── js/
│   ├── matrix.js      # fundo Matrix em canvas
│   ├── pet.js         # classe Pet, espécies e traços
│   ├── ai.js          # MentePet: personalidade, emoções e memória
│   ├── simulator.js   # loop do simulador, chat e persistência
│   ├── ui.js          # notificações, logs e helpers de DOM
│   └── main.js        # navegação, editor, IA assistente e localStorage
├── hardware/esp32/    # código de referência para o chaveiro físico
├── docs/
│   ├── MONTAGEM.md
│   └── CUSTOMIZAR.md
└── assets/            # imagens/vídeos da montagem real
```

## Personalizando

Veja `docs/CUSTOMIZAR.md` para adicionar espécies, mudar a personalidade/falas do pet, ajustar o balanceamento e resetar o salvamento.

> A IA do pet é local e baseada em regras + memória (não precisa de chave de API nem internet).
> Serviços externos opcionais: o chat pode usar um provedor de IA com a tua própria chave (BYOK, desligado por padrão) e o gerador de imagens pode enviar a descrição que escreveres ao Pollinations ou ao Gemini, sempre com aviso antes do primeiro uso. O consentimento pode ser revogado nas definições (Dados) ou no reset. Não incluas dados pessoais nas descrições.
