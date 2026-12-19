# Plano v2 — redesenho da tela do quarto

> Checkpoint publicado em 2026-12-18: a v2 paralela já está no ar com rig animado,
> palco novo, cards de espécie e saves isolados (`cp2:`). O que segue é o próximo
> bloco de trabalho combinado com o usuário.

## Objetivo
Redesenhar a tela do quarto (simulador) antes de acrescentar novos recursos,
seguindo estas prioridades:

1. **Mascote em destaque**
   - Maior (~55–62% da altura do palco no mobile), alinhado ao piso.
   - Animações visíveis (andar, pular, ações) e reações ao toque:
     tap = carinho (pula, coração, olha para o dedo); arrastar/segurar = pet acompanha.
   - Remover anel/linhas/scanlines sobre o corpo; manter sombra/poça de luz e rim light.
   - Passeio pelas áreas livres do cenário, contornando móveis.

2. **Quarto com cenário e propósito**
   - Parede + rodapé + piso em perspectiva, luz de ambiente suave.
   - Móveis em CSS/SVG por sala:
     - Quarto: cama, janela com skyline neon, mesa/terminal, tapete, prateleira, luminária.
     - Cozinha: pia, geladeira, tigela de comida, armário.
     - Banheiro: box/chuveiro, pia, armário de remédios.
     - Play: fliperama/console, bola, pufe.
   - Objetos interativos: cama → dormir; tigela/geladeira → alimentar;
     chuveiro → limpar; console/bola → brincar; armário → remédio;
     janela → pet olha para fora; porta → troca de sala.
   - Destaque sutil no hover/toque e rótulo curto.

3. **Interface mais simples**
   - Topo enxuto: nome + nível e 4 indicadores legíveis (fome, humor, energia, higiene)
     com mini-barras; moedas/streak vão para o menu.
   - Rodapé com 4 botões grandes (Alimentar, Brincar, Dormir, Limpar) + toque no pet
     para carinho; Remédio e Falar como contextuais/"Mais".
   - Bolsa, Missões, Status detalhado e Loja saem do palco e vão para um menu lateral único.
   - Troca de salas discreta (pills pequenas ou setas).

4. **Menos ruído visual, mais contraste**
   - Texto principal `#eef2ff`, secundário `#a9b4d0` sobre fundo escuro (AA).
   - No máximo 2–3 focos de neon: janela, terminal e rim light do pet.
   - Menos brilhos/sombras repetidos; um único estilo de ícone.
   - Cyberpunk como detalhe: letreiro neon, chuva/luzes na janela, scanline só na parede.

## Arquivos afetados
- `index.html` — estrutura do palco, móveis com `data-acao`, topo/dock simplificados, menu.
- `css/pet.css` — cenário, tamanhos responsivos, reações ao toque; ajustes em
  `css/style.css` / `css/cyberpunk.css` (contraste, overlays, layout).
- `js/main.js` / `js/ui.js` — cliques nos móveis, indicadores, roteamento do menu.
- `js/petview.js` — limites de passeio no chão, reação ao toque/drag.
- `js/i18n.js` — novos rótulos (pt/en/es/fil).

## Publicação / isolamento
- v1 intacta em `https://haile-hydra.github.io/cyberpunk-pet/` (repo `cyberpunk-pet`, branch `main`).
- v2 paralela em `https://haile-hydra.github.io/cyberpunk-pet-v2/`
  (repo `cyberpunk-pet-v2`, branch `main`).
- Saves da v2 prefixados com `cp2:`; service worker só limpa caches `cyberpunk-pet-v2-*`.
- Atualizar o site da v2: `git push preview v2:main` (remote `preview`).
- Promover a v2 para principal só quando o usuário decidir.
