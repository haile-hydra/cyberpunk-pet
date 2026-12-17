/* ============================================================
   CYBERPUNK PET - Lógica da Aplicação
   ============================================================ */

const STORAGE_KEY = 'cyberpunkpet.v1';

const app = {
  sim: null,
  especieSelecionada: 'tamagotchi',
  dados: null,
  codigoPadrao: '',
  compilando: false,
  _timerCodigo: null,

  init() {
    this.dados = this.carregarDados();
    this.especieSelecionada = this.dados.especieSelecionada;

    const codeInput = document.getElementById('codeInput');
    if (codeInput) {
      this.codigoPadrao = codeInput.value;
      if (typeof this.dados.codigo === 'string') codeInput.value = this.dados.codigo;
      this.atualizarEstatisticasCodigo();
    }

    this.setupNavegacao();
    this.setupSelecaoEspecie();
    this.setupSimulador();
    this.setupEditor();
    this.setupChat();
    this.setupAtalhos();
    window.sim = null;
  },

  /* ---------- Persistência ---------- */
  carregarDados() {
    const padrao = { versao: 1, especieSelecionada: 'tamagotchi', codigo: null, pet: null, mente: null, salvoEm: null };
    try {
      const bruto = localStorage.getItem(STORAGE_KEY);
      if (!bruto) return padrao;
      const salvo = JSON.parse(bruto);
      if (!salvo || typeof salvo !== 'object') return padrao;
      const dados = { ...padrao, ...salvo };
      if (!ESPECIES[dados.especieSelecionada]) dados.especieSelecionada = 'tamagotchi';
      if (dados.pet && !ESPECIES[dados.pet.especie]) {
        dados.pet = null;
        dados.mente = null;
      }
      return dados;
    } catch (e) {
      return padrao;
    }
  },

  persistir() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.dados));
    } catch (e) {
      /* localStorage indisponível (modo privado etc.) */
    }
  },

  salvarSimulador(estado) {
    if (!this.dados) return;
    this.dados.pet = estado.pet;
    this.dados.mente = estado.mente || null;
    this.dados.salvoEm = Date.now();
    this.dados.especieSelecionada = this.especieSelecionada;
    this.persistir();
  },

  /* ---------- Navegação ---------- */
  setupNavegacao() {
    document.querySelectorAll('[data-show]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        this.show(el.dataset.show);
      });
    });
  },

  show(id) {
    const sec = document.getElementById(id);
    if (!sec) return;
    document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(a => a.classList.remove('active'));
    sec.classList.add('active');
    const nav = document.getElementById('nav-' + id);
    if (nav) nav.classList.add('active');
    window.scrollTo(0, 0);
    if (id === 'simulador' && window.sim === null) {
      this.iniciarSimulador(this.especieSelecionada);
    }
  },

  /* ---------- Seleção de espécie ---------- */
  setupSelecaoEspecie() {
    const container = document.getElementById('especieGrid');
    if (!container) return;
    container.innerHTML = '';
    for (const [id, esp] of Object.entries(ESPECIES)) {
      const selecionado = id === this.especieSelecionada;
      const card = document.createElement('div');
      card.className = 'especie-card' + (selecionado ? ' selecionado' : '');
      card.style.borderColor = selecionado ? esp.cor : '#333';
      card.dataset.especie = id;

      const emoji = document.createElement('div');
      emoji.className = 'especie-emoji';
      emoji.textContent = getEmoji(id, 'neutro');

      const nome = document.createElement('div');
      nome.className = 'especie-nome';
      nome.style.color = esp.cor;
      nome.textContent = esp.nome;

      const desc = document.createElement('div');
      desc.className = 'especie-desc';
      desc.textContent = esp.desc;

      const perso = document.createElement('div');
      perso.className = 'especie-perso';
      perso.textContent = 'Personalidade: ' + esp.personalidade;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn escolher-btn';
      btn.style.marginTop = '10px';
      btn.style.fontSize = '0.75rem';
      btn.textContent = selecionado ? '✔ Selecionado' : 'Escolher ' + esp.nome;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.escolherEspecie(id);
      });
      card.addEventListener('click', () => this.escolherEspecie(id));

      card.append(emoji, nome, desc, perso, btn);
      container.appendChild(card);
    }
  },

  escolherEspecie(id) {
    if (!ESPECIES[id]) return;
    if (id === this.especieSelecionada) {
      ui.mostrarNotificacao(getEspecie(id).nome + ' já está selecionado.');
      if (document.getElementById('simulador').classList.contains('active') && !window.sim) {
        this.iniciarSimulador(id);
      }
      return;
    }
    const petAtual = window.sim ? window.sim.pet : (this.dados.pet ? Pet.fromJSON(this.dados.pet) : null);
    if (petAtual && petAtual.vivo) {
      const ok = window.confirm(`Trocar para ${getEspecie(id).nome} vai começar um novo pet e perder o progresso atual. Continuar?`);
      if (!ok) return;
    }
    if (window.sim) {
      window.sim.parar();
      window.sim = null;
      this.sim = null;
    }
    this.especieSelecionada = id;
    this.dados.especieSelecionada = id;
    this.dados.pet = null;
    this.dados.mente = null;
    this.dados.salvoEm = null;
    this.persistir();
    this.setupSelecaoEspecie();
    ui.mostrarNotificacao('Espécie selecionada: ' + getEspecie(id).nome, 'sucesso');
    if (document.getElementById('simulador').classList.contains('active')) {
      this.iniciarSimulador(id);
    }
  },

  iniciarSimulador(especieId) {
    if (window.sim) window.sim.parar();
    const salvo = this.dados.pet;
    const opcoes = {
      aoMudar: (estado) => this.salvarSimulador(estado)
    };
    if (salvo && salvo.especie === especieId) {
      opcoes.estadoSalvo = salvo;
      opcoes.memoriaSalva = this.dados.mente || {};
      opcoes.salvoEm = this.dados.salvoEm || Date.now();
    }
    window.sim = new Simulator(especieId, opcoes);
    this.sim = window.sim;
  },

  /* ---------- Simulador (botões e chat do pet) ---------- */
  setupSimulador() {
    document.querySelectorAll('.pet-btn[data-acao]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.sim) window.sim.acao(btn.dataset.acao);
      });
    });

    const btnNovo = document.getElementById('btnNovoPet');
    if (btnNovo) {
      btnNovo.addEventListener('click', () => {
        if (window.sim) window.sim.reiniciar();
      });
    }

    const input = document.getElementById('petChatInput');
    const btnEnviar = document.getElementById('petChatEnviar');
    const enviar = (textoForcado) => {
      if (!window.sim) return;
      const texto = (typeof textoForcado === 'string' ? textoForcado : (input ? input.value : '')).trim();
      if (!texto) return;
      if (input && typeof textoForcado !== 'string') input.value = '';
      window.sim.conversar(texto);
      if (input && !input.disabled) input.focus();
    };
    if (btnEnviar) btnEnviar.addEventListener('click', () => enviar());
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          enviar();
        }
      });
    }
    document.querySelectorAll('[data-pet-sugestao]').forEach(chip => {
      chip.addEventListener('click', () => enviar(chip.dataset.petSugestao));
    });
  },

  setupAtalhos() {
    const acoes = ['comer', 'brincar', 'dormir', 'limpar', 'carinho', 'remedio'];
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const alvo = e.target || {};
      const tag = (alvo.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || alvo.isContentEditable) return;
      const sec = document.getElementById('simulador');
      if (!sec || !sec.classList.contains('active')) return;
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < acoes.length && window.sim) {
        e.preventDefault();
        window.sim.acao(acoes[idx]);
      }
    });
  },

  /* ---------- Editor de código ---------- */
  setupEditor() {
    const codeInput = document.getElementById('codeInput');
    const btnUpload = document.getElementById('btnUpload');
    const btnLimpar = document.getElementById('btnLimpar');
    const btnExemplo = document.getElementById('btnExemplo');

    if (codeInput) {
      codeInput.addEventListener('input', () => {
        this.atualizarEstatisticasCodigo();
        clearTimeout(this._timerCodigo);
        this._timerCodigo = setTimeout(() => {
          this.dados.codigo = codeInput.value;
          this.persistir();
        }, 300);
      });
      codeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const inicio = codeInput.selectionStart;
          const fim = codeInput.selectionEnd;
          codeInput.value = codeInput.value.slice(0, inicio) + '  ' + codeInput.value.slice(fim);
          codeInput.selectionStart = codeInput.selectionEnd = inicio + 2;
          codeInput.dispatchEvent(new Event('input'));
        }
      });
    }
    if (btnUpload) btnUpload.addEventListener('click', () => this.upload());
    if (btnLimpar) btnLimpar.addEventListener('click', () => this.limparCodigo());
    if (btnExemplo) btnExemplo.addEventListener('click', () => this.restaurarExemplo());
  },

  atualizarEstatisticasCodigo() {
    const codeInput = document.getElementById('codeInput');
    const stats = document.getElementById('codeStats');
    if (!codeInput || !stats) return;
    const texto = codeInput.value;
    const linhas = texto ? texto.split('\n').length : 0;
    stats.textContent = `${linhas} linha${linhas === 1 ? '' : 's'} • ${texto.length} caractere${texto.length === 1 ? '' : 's'}`;
  },

  async esperar(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  validarCodigo(codigo) {
    const erros = [];
    const avisos = [];
    if (!codigo || !codigo.trim()) {
      erros.push('O editor está vazio. Escreva algum código antes do upload.');
      return { erros, avisos };
    }

    const pilha = [];
    let linha = 1;
    let i = 0;
    let modo = 'codigo'; // codigo | linha | bloco | aspas1 | aspas2
    while (i < codigo.length) {
      const c = codigo[i];
      const prox = codigo[i + 1];
      if (c === '\n') {
        linha++;
        if (modo === 'linha') modo = 'codigo';
        i++;
        continue;
      }
      if (modo === 'linha') { i++; continue; }
      if (modo === 'bloco') {
        if (c === '*' && prox === '/') { modo = 'codigo'; i += 2; continue; }
        i++;
        continue;
      }
      if (modo === 'aspas1' || modo === 'aspas2') {
        if (c === '\\') { i += 2; continue; }
        if ((modo === 'aspas1' && c === "'") || (modo === 'aspas2' && c === '"')) modo = 'codigo';
        i++;
        continue;
      }
      if (c === '/' && prox === '/') { modo = 'linha'; i += 2; continue; }
      if (c === '/' && prox === '*') { modo = 'bloco'; i += 2; continue; }
      if (c === "'") { modo = 'aspas1'; i++; continue; }
      if (c === '"') { modo = 'aspas2'; i++; continue; }
      if (c === '{' || c === '(' || c === '[') {
        pilha.push({ c, linha });
      } else if (c === '}' || c === ')' || c === ']') {
        const par = { '}': '{', ')': '(', ']': '[' }[c];
        const topo = pilha.pop();
        if (!topo) erros.push(`Linha ${linha}: '${c}' fechado sem abertura correspondente.`);
        else if (topo.c !== par) erros.push(`Linha ${linha}: '${c}' não corresponde a '${topo.c}' aberto na linha ${topo.linha}.`);
      }
      i++;
    }
    if (modo === 'bloco') erros.push('Comentário /* ... */ não foi fechado.');
    if (modo === 'aspas1' || modo === 'aspas2') erros.push('Há uma string sem aspas de fechamento.');
    pilha.forEach(item => erros.push(`Linha ${item.linha}: '${item.c}' aberto não foi fechado.`));

    if (!/\bvoid\s+setup\s*\(/.test(codigo)) avisos.push('Função setup() não encontrada — o Arduino chama setup() uma vez ao ligar.');
    if (!/\bvoid\s+loop\s*\(/.test(codigo)) avisos.push('Função loop() não encontrada — o Arduino repete loop() continuamente.');
    if (!/#\s*include\s*[<"]/.test(codigo)) avisos.push('Nenhum #include encontrado. Você vai precisar das bibliotecas do display?');
    return { erros, avisos };
  },

  async upload() {
    if (this.compilando) return;
    const codeInput = document.getElementById('codeInput');
    const out = document.getElementById('codeOutput');
    const btn = document.getElementById('btnUpload');
    if (!codeInput || !out) return;

    const codigo = codeInput.value;
    const { erros, avisos } = this.validarCodigo(codigo);

    const montarBloco = (titulo, cor, itens) => {
      const bloco = document.createElement('div');
      bloco.className = 'code-msg-bloco';
      const h = document.createElement('div');
      h.style.color = cor;
      h.textContent = titulo;
      bloco.appendChild(h);
      itens.forEach(item => {
        const l = document.createElement('div');
        l.style.color = cor;
        l.textContent = '• ' + item;
        bloco.appendChild(l);
      });
      return bloco;
    };

    if (erros.length) {
      out.textContent = '';
      out.appendChild(montarBloco('✖ Erro de compilação:', '#ff0044', erros));
      ui.logTerminal('Erro de compilação: ' + erros[0], 'erro');
      ui.mostrarNotificacao('Erro de compilação. Confira o painel de saída.', 'erro');
      return;
    }

    this.compilando = true;
    if (btn) btn.disabled = true;
    out.textContent = '';
    const escrever = (texto, cor = '#0aff0a') => {
      const div = document.createElement('div');
      div.style.color = cor;
      div.textContent = texto;
      out.appendChild(div);
      out.scrollTop = out.scrollHeight;
    };

    try {
      escrever('> Compilando código...', '#00f3ff');
      ui.logTerminal('Compilando código...');
      await this.esperar(700);
      if (avisos.length) out.appendChild(montarBloco('⚠ Avisos do compilador:', '#ffcc00', avisos));
      escrever('✔ Compilação concluída com sucesso.', '#0aff0a');
      ui.logTerminal('Compilação concluída com sucesso.', 'ok');
      await this.esperar(600);
      escrever('> Enviando para chaveiro virtual via OTA...', '#00f3ff');
      ui.logTerminal('Enviando para chaveiro virtual via OTA...');
      await this.esperar(800);
      escrever('✔ Upload concluído. Pet atualizado!', '#0aff0a');
      escrever('O pet agora está rodando o novo comportamento. Vá para o SIMULADOR para interagir.', '#0aff0a');
      ui.logTerminal('Upload concluído. Pet atualizado!', 'ok');
      ui.adicionarLogPet('Novo firmware instalado! 🤖');
      ui.mostrarNotificacao('Código enviado com sucesso!', 'sucesso');
      this.dados.codigo = codigo;
      this.persistir();
    } finally {
      this.compilando = false;
      if (btn) btn.disabled = false;
    }
  },

  limparCodigo() {
    const codeInput = document.getElementById('codeInput');
    const out = document.getElementById('codeOutput');
    if (codeInput) codeInput.value = '';
    if (out) {
      out.textContent = '';
      const div = document.createElement('div');
      div.style.color = '#00f3ff';
      div.textContent = '> Editor limpo.';
      out.appendChild(div);
    }
    this.atualizarEstatisticasCodigo();
    this.dados.codigo = '';
    this.persistir();
    ui.logTerminal('Editor limpo.');
  },

  restaurarExemplo() {
    const codeInput = document.getElementById('codeInput');
    const out = document.getElementById('codeOutput');
    if (!codeInput) return;
    codeInput.value = this.codigoPadrao;
    codeInput.dispatchEvent(new Event('input'));
    if (out) {
      out.textContent = '';
      const div = document.createElement('div');
      div.style.color = '#0aff0a';
      div.textContent = '> Exemplo restaurado. Clique em UPLOAD para enviar.';
      out.appendChild(div);
    }
    ui.logTerminal('Código de exemplo restaurado.');
  },

  /* ---------- Chat da IA (assistente) ---------- */
  setupChat() {
    const input = document.getElementById('chatInput');
    const btnEnviar = document.getElementById('btnEnviarChatIA');
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.enviarChat();
        }
      });
    }
    if (btnEnviar) btnEnviar.addEventListener('click', () => this.enviarChat());
    document.querySelectorAll('[data-sugestao]').forEach(chip => {
      chip.addEventListener('click', () => {
        const texto = chip.dataset.sugestao || '';
        if (!texto) return;
        if (input) input.value = texto;
        this.enviarChat();
      });
    });
    document.querySelectorAll('[data-gerar-codigo]').forEach(btn => {
      btn.addEventListener('click', () => this.gerarCodigoIA());
    });
    const btnGerar = document.getElementById('btnGerarCodigo');
    const btnLimpar = document.getElementById('btnLimparChat');
    if (btnGerar) btnGerar.addEventListener('click', () => this.gerarCodigoIA());
    if (btnLimpar) btnLimpar.addEventListener('click', () => this.limparChat());
  },

  enviarChat() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    const texto = input.value.trim();
    if (!texto) return;
    ui.adicionarMsgChat('user', texto);
    input.value = '';
    setTimeout(() => {
      const resposta = this.respostaIA(texto);
      ui.adicionarMsgChat('ai', resposta);
    }, 450);
  },

  obterPetAtual() {
    if (window.sim && window.sim.pet) return window.sim.pet;
    if (this.dados && this.dados.pet) {
      const pet = Pet.fromJSON(this.dados.pet);
      if (pet.vivo && this.dados.salvoEm) {
        const ausencia = Math.max(0, (Date.now() - this.dados.salvoEm) / 1000);
        if (typeof aplicarDecaimentoOffline === 'function') aplicarDecaimentoOffline(pet, ausencia);
      }
      return pet;
    }
    return null;
  },

  resumoPetIA() {
    const pet = this.obterPetAtual();
    if (!pet) return 'Você ainda não tem um pet ativo. Escolha uma espécie na aba Início e abra o Simulador para começar! 🐣';
    const esp = getEspecie(pet.especie);
    if (!pet.vivo) {
      return `😢 ${pet.nome} (${esp.nome}) não está mais vivo... A causa foi ${pet.causaMorte || 'cuidados insuficientes'}. Abra o Simulador e clique em "Novo pet" para recomeçar.`;
    }
    return `🐾 ${pet.nome} — ${esp.nome} • Nível ${pet.nivel} • ${pet.idade.toFixed(1)} dias • Vínculo ${Math.round(pet.vinculo)}%\n` +
      `Fome ${Math.round(pet.fome)} | Felicidade ${Math.round(pet.felicidade)} | Energia ${Math.round(pet.energia)} | Saúde ${Math.round(pet.saude)} | Higiene ${Math.round(pet.higiene)}\n` +
      `Humor: ${pet.getHumor()}`;
  },

  dicaIA() {
    const pet = this.obterPetAtual();
    if (!pet) return 'Comece escolhendo uma espécie na aba Início e abrindo o Simulador. Depois use os botões (ou as teclas 1–6) para cuidar dele — e converse com ele pelo chat do simulador!';
    if (!pet.vivo) return 'Seu pet morreu... Abra o Simulador e clique em "Novo pet" para começar de novo. Dica: fique de olho na Saúde e não deixe a Fome passar de 95 por muito tempo!';
    const dicas = [];
    if (pet.fome > 75) dicas.push('🍔 Fome alta: use Alimentar (tecla 1) ou ofereça comida no chat.');
    if (pet.energia < 30) dicas.push('😴 Energia baixa: use Dormir (tecla 3) ou diga "vamos dormir" para ele.');
    if (pet.higiene < 40) dicas.push('🧼 Higiene baixa: use Limpar (tecla 4).');
    if (pet.saude < 60) dicas.push('💊 Saúde baixa: use Remédio (tecla 6) ou mantenha os outros cuidados em dia.');
    if (pet.felicidade < 45) dicas.push('🎮 Felicidade baixa: use Brincar (tecla 2), Carinho (tecla 5) ou converse com ele!');
    if (!dicas.length) {
      const falta = Math.max(0, pet.xpNecessario - Math.floor(pet.xp));
      return `✨ ${pet.nome} está indo muito bem! Continue conversando e cuidando dele para fortalecer o vínculo. Faltam ${falta} XP para o nível ${pet.nivel + 1}.`;
    }
    return `Dicas para ${pet.nome}:\n` + dicas.slice(0, 3).map(d => '• ' + d).join('\n');
  },

  respostaIA(texto) {
    const t = normalizarTexto(texto);

    if (/\b(dica|dicas|o que (fazer|falta)|preciso|como cuidar|cuidados|o que ele precisa|o que ela precisa)\b/.test(t)) {
      return this.dicaIA();
    }
    if (/\b(como (esta|ta) (meu|o|a)? ?(pet|bichinho|ele|ela)|status|estado|situacao|resumo|meu pet)\b/.test(t)) {
      return this.resumoPetIA();
    }
    if (/\b(obrigad[oa]|valeu|vlw)\b/.test(t)) {
      return 'De nada! Estou aqui para ajudar no seu CyberPunkPet. 🐾';
    }
    if (/\b(salvar|salvo|fechar|offline|reiniciar|perd[ie]|memoria|localstorage)\b/.test(t)) {
      return 'Seu progresso é salvo automaticamente no navegador (localStorage): pet, vínculo, conversas e código. Se fechar a aba, o pet continua vivo e sente um pouco sua falta ao voltar — o decaimento offline é reduzido e nunca mata o pet. Para recomeçar, use "Novo pet" no simulador ou escolha outra espécie na aba Início.';
    }
    if (/\b(nivel|xp)\b/.test(t)) {
      return 'Você ganha XP cuidando e conversando com o pet: alimentar (+5), brincar (+10), carinho (+3), limpar (+4), remédio (+3), dormir (+2) e cada mensagem no chat (+1 a +5). Cada nível exige 100 × nível de XP e dá um bônus nas estatísticas.';
    }
    if (/\b(especie|especies|diferenca|diferencas|dragao|robo|gato|personalidade|trocar de pet)\b/.test(t)) {
      return Object.values(ESPECIES).map(e => `• ${e.nome}: ${e.desc}`).join('\n') +
        '\nCada um tem personalidade, voz e necessidades diferentes no chat do simulador! Para trocar, escolha outra espécie na aba Início.';
    }
    if (/\b(conversar|conversa|chat do pet|falar com (ele|ela|o pet)|como falo)\b/.test(t)) {
      return 'O pet conversa com você dentro do Simulador, no chat "Converse com seu pet"! Ele entende carinho, comida, brincadeira, elogios, tristeza, piadas, e lembra do seu nome e do que vocês conversaram. As conversas também afetam felicidade e vínculo. 💬';
    }

    const base = [
      { chave: ['codigo', 'codigo', 'esp32', 'arduino', 'programar', 'biblioteca', 'compilar'], resp: 'Use C++ no Arduino IDE com as funções setup() e loop(). O código base está na aba Código e em hardware/esp32/main.ino; o botão UPLOAD valida a sintaxe básica e simula o envio. Quer um exemplo? Clique em "Gerar código com IA".' },
      { chave: ['montar', 'hardware', 'pecas', 'componentes', 'display', 'oled', 'ligacao', 'ligacoes'], resp: 'Você precisa de ESP32, display OLED 0.96" I2C, 2 botões, LED, buzzer e bateria 18650 com TP4056. As ligações e a lista de peças estão em docs/MONTAGEM.md; o código do hardware está em hardware/esp32/main.ino.' },
      { chave: ['ia', 'inteligencia', 'treinar', 'cerebro', 'pensa', 'sentimentos'], resp: 'A mente do pet é uma IA local com regras de personalidade, emoção e memória: cada espécie tem sua voz, o pet reage ao seu humor e lembra do seu nome e das conversas. Tudo roda no navegador, sem internet. Você pode estender as falas em js/ai.js!' },
      { chave: ['ola', 'oi', 'bom dia', 'boa noite', 'boa tarde', 'e ai'], resp: 'Olá! Sou a IA assistente do CyberPunkPet. Posso te ajudar com programação ESP32, montagem do hardware, status e dicas do seu pet. 🐾' },
      { chave: ['ajuda', 'socorro', 'erro', 'nao sei', 'como funciona'], resp: 'Escolha seu bichinho na aba Início, cuide e converse com ele no Simulador, programe o comportamento na aba Código e tire dúvidas aqui na aba IA. Seu progresso é salvo automaticamente.' },
      { chave: ['preco', 'custo', 'quanto', 'barato', 'valor'], resp: 'O chaveiro físico completo sai por volta de R$ 80 a R$ 100, dependendo de onde comprar. Veja a lista completa em docs/MONTAGEM.md.' },
      { chave: ['bicho', 'bichinho', 'escolher', 'qual escolher'], resp: 'Você pode escolher entre Tamagotchi, Dragão, Robô e Gato Cibernético na aba Início. Cada um tem traços, personalidade e jeito de conversar diferentes!' }
    ];
    for (const r of base) {
      if (r.chave.some(k => t.includes(k))) return r.resp;
    }
    return 'Interessante! Pode me contar mais? Posso ajudar com programação ESP32, montagem do hardware, status e dicas do seu pet — ou você pode conversar diretamente com ele no Simulador. 💬';
  },

  gerarCodigoIA() {
    const nomePet = ((document.getElementById('petNome') || {}).textContent || 'Cyber').replace(/[^\w\sÀ-ú-]/g, '').trim() || 'Cyber';
    const exemplos = [
`// Código gerado pela IA — ${nomePet} feliz 🐾
#include <Adafruit_SSD1306.h>
#include <Wire.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);

const int BTN_CARINHO = 2;
float felicidade = 50;

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  pinMode(BTN_CARINHO, INPUT_PULLUP);
  Serial.begin(115200);
}

void loop() {
  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(WHITE);
  display.setCursor(30, 20);
  display.println(felicidade > 60 ? "^_^" : "-_-");
  display.display();

  if (digitalRead(BTN_CARINHO) == LOW) {
    felicidade = min(100.0, felicidade + 10);
    Serial.println("${nomePet}: adoro carinho!");
    delay(250);
  }

  felicidade = max(0.0, felicidade - 0.3);
  delay(1000);
}`,
`// Código gerado pela IA — Sistema de fome e humor
#include <Adafruit_SSD1306.h>
#include <Wire.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);

const int LED = 5;
const int BUZZER = 18;
float fome = 50;

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  pinMode(LED, OUTPUT);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(WHITE);
  display.setCursor(20, 20);

  if (fome > 80) {
    display.println("T_T");
    digitalWrite(LED, HIGH);
    tone(BUZZER, 400, 120);
  } else {
    display.println("^_^");
    digitalWrite(LED, LOW);
  }

  display.display();
  fome = min(100.0, fome + 0.5);
  delay(1000);
}`,
`// Código gerado pela IA — Modo sono inteligente
#include <Adafruit_SSD1306.h>
#include <Wire.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);

const int BTN_SONO = 4;
float energia = 50;

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  pinMode(BTN_SONO, INPUT_PULLUP);
  Serial.begin(115200);
}

void loop() {
  bool dormindo = (digitalRead(BTN_SONO) == LOW);

  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(WHITE);
  display.setCursor(30, 20);
  display.println(dormindo ? "ZzZ" : "o_o");
  display.display();

  if (dormindo) {
    energia = min(100.0, energia + 2.0);
    Serial.println("${nomePet}: recarregando...");
  } else {
    energia = max(0.0, energia - 0.25);
  }
  delay(1000);
}`
    ];
    const codigo = exemplos[Math.floor(Math.random() * exemplos.length)];
    const codeInput = document.getElementById('codeInput');
    const out = document.getElementById('codeOutput');
    if (codeInput) {
      codeInput.value = codigo;
      codeInput.dispatchEvent(new Event('input'));
    }
    if (out) {
      out.textContent = '';
      const l1 = document.createElement('div');
      l1.style.color = '#ff00ff';
      l1.textContent = '> IA gerou código automaticamente.';
      const l2 = document.createElement('div');
      l2.textContent = 'Clique em UPLOAD na aba Código para enviar ao chaveiro virtual.';
      out.append(l1, l2);
    }
    ui.logTerminal('IA gerou um novo comportamento para o pet.');
    ui.adicionarMsgChat('ai', 'Aqui está um código gerado para você! Ele já foi colocado na aba Código. Clique em UPLOAD para enviar ao chaveiro virtual.');
    ui.mostrarNotificacao('Código gerado pela IA! Veja a aba Código.', 'sucesso');
  },

  limparChat() {
    const chat = document.getElementById('chatMessages');
    if (!chat) return;
    chat.textContent = '';
    ui.adicionarMsgChat('ai', 'Chat limpo. Em que posso ajudar?');
  }
};

window.app = app;
document.addEventListener('DOMContentLoaded', () => app.init());
