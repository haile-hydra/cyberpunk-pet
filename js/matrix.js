/* ============================================================
   CYBERPUNK PET - Chuva Matrix no fundo
   ============================================================ */
(function iniciarMatrix() {
  const canvas = document.getElementById('matrix');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduzirMovimento = typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const caracteres = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ01<>{}[]#$%&*+=?';
  const tamanhoFonte = 14;
  const passoX = 16;
  let colunas = 0;
  let gotas = [];
  let largura = 0;
  let altura = 0;

  function redimensionar() {
    largura = window.innerWidth || 1024;
    altura = window.innerHeight || 768;
    canvas.width = largura;
    canvas.height = altura;
    colunas = Math.max(1, Math.ceil(largura / passoX));
    gotas = new Array(colunas).fill(0).map(() => Math.random() * -40);
  }

  function desenhar() {
    ctx.fillStyle = 'rgba(5, 5, 8, 0.08)';
    ctx.fillRect(0, 0, largura, altura);
    ctx.font = tamanhoFonte + 'px monospace';
    for (let i = 0; i < colunas; i++) {
      const x = i * passoX;
      const y = gotas[i] * tamanhoFonte;
      const ch = caracteres.charAt(Math.floor(Math.random() * caracteres.length));
      ctx.fillStyle = Math.random() < 0.04 ? '#ff00ff' : (Math.random() < 0.12 ? '#ffffff' : '#00f3ff');
      ctx.fillText(ch, x, y);
      if (y > altura && Math.random() > 0.975) gotas[i] = Math.random() * -10;
      else gotas[i] += 0.75;
    }
  }

  redimensionar();
  window.addEventListener('resize', redimensionar);

  if (reduzirMovimento) {
    ctx.fillStyle = 'rgba(5, 5, 8, 0.2)';
    ctx.fillRect(0, 0, largura, altura);
    desenhar();
    return;
  }

  let ultimo = 0;
  let pausado = false;
  function loop(tempo) {
    if (!pausado) {
      if (tempo - ultimo > 70) {
        desenhar();
        ultimo = tempo;
      }
      requestAnimationFrame(loop);
    }
  }
  document.addEventListener('visibilitychange', () => {
    pausado = document.hidden;
    if (!pausado) {
      ultimo = 0;
      requestAnimationFrame(loop);
    }
  });
  requestAnimationFrame(loop);
})();
