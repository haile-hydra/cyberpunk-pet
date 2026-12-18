/* ============================================================
   CYBERPUNK PET - Lógica da Aplicação
   ============================================================ */

const STORAGE_KEY = 'cyberpunkpet.v1';
const CUSTOM_STORAGE_KEY = 'cyberpunkpet.custom.v1';
const CUSTOM_MAX = 12;
const CUSTOM_COOLDOWN_MS = 45000;

const ESTILOS_PET = {
  cyberpunk: 'cyberpunk neon digital art, glowing neon lights, dark background, highly detailed, vibrant colors',
  pixel: '16-bit pixel art, retro game sprite, crisp pixels, limited palette, dark background',
  cartoon: 'cute cartoon mascot, thick outlines, vibrant colors, sticker style, dark background',
  anime: 'anime style, studio quality, vibrant colors, detailed, dark background',
  realista: 'photorealistic, cinematic lighting, highly detailed, dark background'
};

function montarPromptPet(descricao, estilo, cor) {
  const estiloTxt = ESTILOS_PET[estilo] || ESTILOS_PET.cyberpunk;
  return `A cute virtual pet creature: ${descricao}. Main color ${cor}. ${estiloTxt}. ` +
    'Full body, centered, front view, game avatar, square composition, no text, no watermark, no logo.';
}

const app = {
  sim: null,
  especieSelecionada: 'tamagotchi',
  dados: null,
  codigoPadrao: '',
  compilando: false,
  _timerCodigo: null,
  customPets: [],
  _petGerado: null,
  _previewUrl: null,
  _gerandoPet: false,
  _cooldownAte: 0,
  _cooldownTimer: null,

  init() {
    if (typeof initI18n === 'function') initI18n();
    // As espécies personalizadas precisam existir antes de validar o pet salvo.
    this.customPets = this.carregarPetsCustom();
    this.customPets.forEach(registrarEspecieCustom);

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
    this.setupGeradorPet();
    this.setupAtalhos();
    this.setupIdioma();
    if (typeof applyI18n === 'function') applyI18n();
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

  setupIdioma() {
    const sel = document.getElementById('langSelect');
    if (!sel) return;
    sel.value = (typeof I18N !== 'undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    sel.addEventListener('change', () => {
      if (typeof setLanguage === 'function') setLanguage(sel.value);
      this.setupSelecaoEspecie();
      if (window.sim && typeof window.sim.render === 'function') window.sim.render();
      this.atualizarCooldownPet();
    });
  },

  /* ---------- Pets personalizados ---------- */
  carregarPetsCustom() {
    try {
      const bruto = localStorage.getItem(CUSTOM_STORAGE_KEY);
      if (!bruto) return [];
      const lista = JSON.parse(bruto);
      if (!Array.isArray(lista)) return [];
      return lista
        .filter(e => e && typeof e.id === 'string' && e.id.startsWith('custom_') && typeof e.imagem === 'string' && e.imagem)
        .slice(-CUSTOM_MAX);
    } catch (e) {
      return [];
    }
  },

  persistirPetsCustom() {
    try {
      localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(this.customPets));
    } catch (e) {
      ui.mostrarNotificacao(typeof t==='function'?t('msg.saveFail'):'Não foi possível salvar o pet no navegador.', 'erro');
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
    for (const [id] of Object.entries(ESPECIES)) {
      const esp = getEspecie(id);
      const selecionado = id === this.especieSelecionada;
      const card = document.createElement('div');
      card.className = 'especie-card' + (selecionado ? ' selecionado' : '') + (esp.custom ? ' custom' : '');
      card.style.borderColor = selecionado ? esp.cor : '#333';
      card.dataset.especie = id;

      const emoji = document.createElement('div');
      emoji.className = 'especie-emoji';
      emoji.style.color = esp.cor;
      if (esp.imagem) {
        const img = document.createElement('img');
        img.className = 'especie-img';
        img.src = esp.imagem;
        img.alt = esp.nome;
        img.loading = 'lazy';
        img.onerror = () => {
          img.remove();
          emoji.textContent = getEmoji(id, 'neutro');
        };
        emoji.appendChild(img);
      } else {
        emoji.textContent = getEmoji(id, 'neutro');
      }

      const nome = document.createElement('div');
      nome.className = 'especie-nome';
      nome.style.color = esp.cor;
      nome.textContent = esp.nome;

      const desc = document.createElement('div');
      desc.className = 'especie-desc';
      desc.textContent = esp.desc;

      const perso = document.createElement('div');
      perso.className = 'especie-perso';
      const persoLabel = (typeof I18N!=='undefined' && I18N.lang==='en') ? 'Personality: ' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'Personalidad: ' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Ugali: ' : 'Personalidade: ';
      perso.textContent = persoLabel + esp.personalidade;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn escolher-btn';
      btn.style.marginTop = '10px';
      btn.style.fontSize = '0.75rem';
      btn.textContent = selecionado ? (typeof t==='function'?t('common.selected'):'✔ Selecionado') : (typeof t==='function'?t('common.select',{name:esp.nome}):('Escolher ' + esp.nome));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.escolherEspecie(id);
      });
      card.addEventListener('click', () => this.escolherEspecie(id));

      card.append(emoji, nome, desc, perso, btn);

      if (esp.custom) {
        const badge = document.createElement('div');
        badge.className = 'especie-badge';
        badge.textContent = typeof t==='function'?t('common.yourPet'):'SEU PET';
        card.appendChild(badge);

        const remover = document.createElement('button');
        remover.type = 'button';
        remover.className = 'especie-remover';
        remover.title = typeof t==='function'?t('common.remove'):'Remover';
        remover.setAttribute('aria-label', (typeof t==='function'?t('common.remove'):'Remover') + ' ' + esp.nome);
        remover.textContent = '✕';
        remover.addEventListener('click', (e) => {
          e.stopPropagation();
          this.removerPetCustom(id);
        });
        card.appendChild(remover);
      }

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

  /* ---------- Gerador de pet personalizado ---------- */
  setupGeradorPet() {
    const btnGerar = document.getElementById('btnGerarPet');
    const btnVariar = document.getElementById('btnVariarPet');
    const btnUsar = document.getElementById('btnUsarPet');
    const inputDesc = document.getElementById('customPetDesc');
    if (!btnGerar || !inputDesc) return;

    btnGerar.addEventListener('click', () => this.gerarImagemPet(false));
    if (btnVariar) btnVariar.addEventListener('click', () => this.gerarImagemPet(true));
    if (btnUsar) btnUsar.addEventListener('click', () => this.usarPetGerado());
    inputDesc.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        this.gerarImagemPet(false);
      }
    });
    this.atualizarCooldownPet();
  },

  async gerarImagemPet(variar = false) {
    if (this._gerandoPet) return;
    const inputDesc = document.getElementById('customPetDesc');
    const inputNome = document.getElementById('customPetNome');
    const selectEstilo = document.getElementById('customPetEstilo');
    const inputCor = document.getElementById('customPetCor');
    const img = document.getElementById('customPetImg');
    const placeholder = document.getElementById('customPetPlaceholder');
    const loading = document.getElementById('customPetLoading');
    const actions = document.getElementById('customPetActions');
    const status = document.getElementById('customPetStatus');
    if (!inputDesc || !img || !status) return;

    const descricao = inputDesc.value.trim();
    if (!descricao) {
      status.textContent = typeof t==='function'?t('msg.genNeedDesc'):'Descreva o pet antes de gerar.';
      inputDesc.focus();
      return;
    }

    const restante = Math.ceil((this._cooldownAte - Date.now()) / 1000);
    if (restante > 0) {
      status.textContent = typeof t==='function'?t('msg.genCooldown',{s:restante}):`Aguarde ${restante}s para gerar outra imagem.`;
      return;
    }

    const estilo = selectEstilo ? selectEstilo.value : 'cyberpunk';
    const cor = inputCor ? inputCor.value : '#ff00ff';
    const prompt = montarPromptPet(descricao, estilo, cor);
    const seed = Math.floor(Math.random() * 1000000000);
    const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) +
      `?width=512&height=512&nologo=true&safe=true&seed=${seed}`;

    this._gerandoPet = true;
    this._petGerado = null;
    if (actions) actions.hidden = true;
    if (placeholder) placeholder.hidden = true;
    if (loading) loading.hidden = false;
    img.hidden = true;
    status.textContent = variar ? (typeof t==='function'?t('msg.genVarying'):'Variando a imagem...') : (typeof t==='function'?t('msg.genBusy'):'Gerando imagem...');
    this.iniciarCooldownPet();

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeout = controller ? setTimeout(() => controller.abort(), 90000) : null;

    try {
      const resposta = await fetch(url, {
        signal: controller ? controller.signal : undefined,
        cache: 'no-store'
      });
      if (!resposta.ok) {
        if (resposta.status === 429 || resposta.status === 402) {
          throw new Error(typeof t==='function'?t('msg.genLimit'):'O serviço gratuito limita 1 imagem a cada 45 segundos. Tente de novo em instantes.');
        }
        throw new Error(typeof t==='function'?t('msg.genHttp',{status:resposta.status}):`Não consegui gerar a imagem agora (HTTP ${resposta.status}).`);
      }
      const blob = await resposta.blob();
      if (!blob.type || !blob.type.startsWith('image/')) {
        throw new Error(typeof t==='function'?t('msg.genUnexpected'):'O serviço devolveu uma resposta inesperada. Tente novamente.');
      }

      if (this._previewUrl) URL.revokeObjectURL(this._previewUrl);
      this._previewUrl = URL.createObjectURL(blob);
      img.src = this._previewUrl;
      img.hidden = false;
      if (typeof img.decode === 'function') await img.decode().catch(() => {});
      if (placeholder) placeholder.hidden = true;
      if (actions) actions.hidden = false;
      this._petGerado = { imagem: url, prompt, seed, estilo, cor, descricao };
      status.textContent = typeof t==='function'?t('msg.genDone'):'Imagem gerada!';
      if (inputNome && !inputNome.value.trim()) {
        const sugestao = descricao.split(/[,.;]/)[0].trim().split(/\s+/).slice(0, 2).join(' ');
        inputNome.placeholder = sugestao ? `Ex.: ${sugestao}` : 'Ex.: Neon, Pixel, Luna';
      }
    } catch (erro) {
      const mensagem = erro && erro.name === 'AbortError'
        ? (typeof t==='function'?t('msg.genSlow'):'A geração demorou demais. Tente novamente.')
        : (erro && erro.message ? erro.message : (typeof t==='function'?t('msg.genFail'):'Falha ao gerar a imagem.'));
      status.textContent = mensagem;
      if (placeholder) placeholder.hidden = false;
      if (actions) actions.hidden = true;
      // Erros de rede/HTTP não devem prender o usuário no cooldown de 45s.
      if (!/429|45 segundos|limita/i.test(mensagem)) {
        this._cooldownAte = 0;
        this.atualizarCooldownPet();
      }
    } finally {
      if (timeout) clearTimeout(timeout);
      this._gerandoPet = false;
      if (loading) loading.hidden = true;
      this.atualizarCooldownPet();
    }
  },

  iniciarCooldownPet() {
    this._cooldownAte = Date.now() + CUSTOM_COOLDOWN_MS;
    if (this._cooldownTimer) clearInterval(this._cooldownTimer);
    this.atualizarCooldownPet();
    this._cooldownTimer = setInterval(() => {
      this.atualizarCooldownPet();
      if (Date.now() >= this._cooldownAte) {
        clearInterval(this._cooldownTimer);
        this._cooldownTimer = null;
      }
    }, 1000);
  },

  atualizarCooldownPet() {
    const btnGerar = document.getElementById('btnGerarPet');
    const btnVariar = document.getElementById('btnVariarPet');
    const hint = document.getElementById('customPetHint');
    const restante = Math.max(0, Math.ceil((this._cooldownAte - Date.now()) / 1000));
    const ocupado = this._gerandoPet || restante > 0;
    if (btnGerar) btnGerar.disabled = ocupado;
    if (btnVariar) btnVariar.disabled = ocupado;
    if (!hint) return;
    if (this._gerandoPet) {
      hint.textContent = typeof t==='function'?t('msg.genBusy'):'Gerando imagem...';
    } else if (restante > 0) {
      hint.textContent = typeof t==='function'?t('msg.genCooldown',{s:restante}):`Aguarde ${restante}s.`;
    } else {
      hint.textContent = typeof t==='function'?t('custom.hintIdle'):'Grátis, sem cadastro.';
    }
  },

  usarPetGerado() {
    const status = document.getElementById('customPetStatus');
    if (!this._petGerado) {
      if (status) status.textContent = typeof t==='function'?t('msg.genNeedFirst'):'Gere uma imagem primeiro.';
      return;
    }
    const inputNome = document.getElementById('customPetNome');
    const inputDesc = document.getElementById('customPetDesc');
    const inputCor = document.getElementById('customPetCor');
    const nome = ((inputNome && inputNome.value) || '').trim().slice(0, 24) || 'Meu Pet';
    const descricao = ((inputDesc && inputDesc.value) || '').trim().slice(0, 180) || 'Pet personalizado criado por você.';
    const cor = (inputCor && inputCor.value) || this._petGerado.cor || '#ff00ff';
    const id = 'custom_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const esp = {
      id,
      nome,
      nomePet: nome,
      cor,
      corSec: cor,
      desc: descricao,
      personalidade: (typeof I18N!=='undefined' && I18N.lang==='en') ? 'custom, unique and full of style' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'personalizado, único y con mucho estilo' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'custom, kakaiba, at punong-puno ng style' : 'personalizado, único e cheio de estilo',
      tracos: { fome: 1, felicidade: 1, energia: 1, higiene: 1, brincar: 1.1, dormir: 1 },
      imagem: this._petGerado.imagem,
      prompt: this._petGerado.prompt,
      criadoEm: Date.now()
    };

    registrarEspecieCustom(esp);
    this.customPets.push(esp);
    if (this.customPets.length > CUSTOM_MAX) {
      const excedentes = this.customPets.splice(0, this.customPets.length - CUSTOM_MAX);
      excedentes.forEach(item => {
        if (item.id !== id) delete ESPECIES[item.id];
      });
    }
    this.persistirPetsCustom();
    this.setupSelecaoEspecie();

    // Se o usuário já tem um pet vivo, escolherEspecie pede confirmação.
    this.escolherEspecie(id);
    const criado = this.especieSelecionada === id;
    if (criado) {
      this.show('simulador');
      ui.mostrarNotificacao(typeof t==='function'?t('msg.created',{name:nome}):`Pet "${nome}" criado! 🎉`, 'sucesso');
    } else {
      ui.mostrarNotificacao(typeof t==='function'?t('msg.savedGallery',{name:nome}):`Pet "${nome}" salvo na galeria.`, 'sucesso');
    }

    this._petGerado = null;
    const actions = document.getElementById('customPetActions');
    if (actions) actions.hidden = true;
    if (status) status.textContent = typeof t==='function'?t('msg.createdGallery'):'Pet criado!';
  },

  removerPetCustom(id) {
    const esp = ESPECIES[id];
    if (!esp || !esp.custom) return;
    if (!window.confirm(typeof t==='function'?t('msg.removeConfirm',{name:esp.nome}):`Remover o pet "${esp.nome}"?`)) return;

    if (window.sim && window.sim.especieId === id) {
      window.sim.parar();
      window.sim = null;
      this.sim = null;
    }
    if (this.dados.pet && this.dados.pet.especie === id) {
      this.dados.pet = null;
      this.dados.mente = null;
      this.dados.salvoEm = null;
    }
    delete ESPECIES[id];
    this.customPets = this.customPets.filter(item => item.id !== id);
    this.persistirPetsCustom();
    if (this.especieSelecionada === id) {
      this.especieSelecionada = 'tamagotchi';
      this.dados.especieSelecionada = 'tamagotchi';
    }
    this.persistir();
    this.setupSelecaoEspecie();
    ui.mostrarNotificacao(typeof t==='function'?t('msg.removed'):'Pet removido.', 'info');
    if (document.getElementById('simulador').classList.contains('active')) {
      this.iniciarSimulador(this.especieSelecionada);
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
      out.appendChild(montarBloco((typeof I18N!=='undefined' && I18N.lang==='en') ? '✖ Compilation error:' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? '✖ Error de compilación:' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? '✖ Error sa pag-compile:' : '✖ Erro de compilação:', '#ff0044', erros));
      ui.logTerminal(((typeof I18N!=='undefined' && I18N.lang==='en') ? 'Compilation error: ' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'Error de compilación: ' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Error sa pag-compile: ' : 'Erro de compilação: ') + erros[0], 'erro');
      ui.mostrarNotificacao((typeof I18N!=='undefined' && I18N.lang==='en') ? 'Compilation error. Check the output panel.' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'Error de compilación. Revisa el panel de salida.' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'May error sa pag-compile. Tingnan ang output panel.' : 'Erro de compilação. Confira o painel de saída.', 'erro');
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
      escrever((typeof I18N!=='undefined' && I18N.lang==='en') ? '> Compiling code...' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? '> Compilando código...' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? '> Kino-compile ang code...' : '> Compilando código...', '#00f3ff');
      ui.logTerminal((typeof I18N!=='undefined' && I18N.lang==='en') ? 'Compiling code...' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'Compilando código...' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Kino-compile ang code...' : 'Compilando código...');
      await this.esperar(700);
      if (avisos.length) out.appendChild(montarBloco((typeof I18N!=='undefined' && I18N.lang==='en') ? '⚠ Compiler warnings:' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? '⚠ Avisos del compilador:' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? '⚠ Mga babala ng compiler:' : '⚠ Avisos do compilador:', '#ffcc00', avisos));
      escrever((typeof I18N!=='undefined' && I18N.lang==='en') ? '✔ Compilation successful.' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? '✔ Compilación completada con éxito.' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? '✔ Matagumpay ang pag-compile.' : '✔ Compilação concluída com sucesso.', '#0aff0a');
      ui.logTerminal((typeof I18N!=='undefined' && I18N.lang==='en') ? 'Compilation successful.' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'Compilación completada con éxito.' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Matagumpay ang pag-compile.' : 'Compilação concluída com sucesso.', 'ok');
      await this.esperar(600);
      escrever((typeof I18N!=='undefined' && I18N.lang==='en') ? '> Uploading to virtual keychain via OTA...' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? '> Enviando al llavero virtual por OTA...' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? '> Ina-upload sa virtual keychain via OTA...' : '> Enviando para chaveiro virtual via OTA...', '#00f3ff');
      ui.logTerminal((typeof I18N!=='undefined' && I18N.lang==='en') ? 'Uploading to virtual keychain via OTA...' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'Enviando al llavero virtual por OTA...' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Ina-upload sa virtual keychain via OTA...' : 'Enviando para chaveiro virtual via OTA...');
      await this.esperar(800);
      escrever((typeof I18N!=='undefined' && I18N.lang==='en') ? '✔ Upload complete. Pet updated!' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? '✔ Subida completada. ¡Mascota actualizada!' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? '✔ Tapos na ang upload. Na-update ang pet!' : '✔ Upload concluído. Pet atualizado!', '#0aff0a');
      escrever((typeof I18N!=='undefined' && I18N.lang==='en') ? 'Your pet is now running the new behavior. Go to the SIMULATOR to interact.' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'Tu mascota ahora ejecuta el nuevo comportamiento. Ve al SIMULADOR para interactuar.' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Tumatakbo na ang bagong ugali ng pet mo. Pumunta sa SIMULATOR para makipag-interact.' : 'O pet agora está rodando o novo comportamento. Vá para o SIMULADOR para interagir.', '#0aff0a');
      ui.logTerminal((typeof I18N!=='undefined' && I18N.lang==='en') ? 'Upload complete. Pet updated!' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'Subida completada. ¡Mascota actualizada!' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Tapos na ang upload. Na-update ang pet!' : 'Upload concluído. Pet atualizado!', 'ok');
      ui.adicionarLogPet((typeof I18N!=='undefined' && I18N.lang==='en') ? 'New firmware installed! 🤖' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? '¡Nuevo firmware instalado! 🤖' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Na-install ang bagong firmware! 🤖' : 'Novo firmware instalado! 🤖');
      ui.mostrarNotificacao((typeof I18N!=='undefined' && I18N.lang==='en') ? 'Code uploaded successfully!' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? '¡Código enviado con éxito!' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Matagumpay na na-upload ang code!' : 'Código enviado com sucesso!', 'sucesso');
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
      div.textContent = (typeof I18N!=='undefined' && I18N.lang==='en') ? '> Editor cleared.' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? '> Editor limpio.' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? '> Nalinis ang editor.' : '> Editor limpo.';
      out.appendChild(div);
    }
    this.atualizarEstatisticasCodigo();
    this.dados.codigo = '';
    this.persistir();
    ui.logTerminal((typeof I18N!=='undefined' && I18N.lang==='en') ? 'Editor cleared.' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'Editor limpio.' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Nalinis ang editor.' : 'Editor limpo.');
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
      div.textContent = typeof t==='function' ? (I18N.lang==='en' ? '> Example restored. Click UPLOAD to send.' : I18N.lang==='es-ES' ? '> Ejemplo restaurado. Haz clic en UPLOAD para enviar.' : '> Exemplo restaurado. Clique em UPLOAD para enviar.') : '> Exemplo restaurado. Clique em UPLOAD para enviar.';
      out.appendChild(div);
    }
    ui.logTerminal((typeof I18N!=='undefined' && I18N.lang==='en') ? 'Example code restored.' : (typeof I18N!=='undefined' && I18N.lang==='es-ES') ? 'Código de ejemplo restaurado.' : (typeof I18N!=='undefined' && I18N.lang==='fil') ? 'Naibalik ang halimbawang code.' : 'Código de exemplo restaurado.');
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
    const lang = (typeof I18N!=='undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    const labels = lang==='en' ? {level:'Level',days:'days',bond:'Bond',hunger:'Hunger',happy:'Happiness',energy:'Energy',health:'Health',hygiene:'Hygiene'}
      : lang==='es-ES' ? {level:'Nivel',days:'días',bond:'Vínculo',hunger:'Hambre',happy:'Felicidad',energy:'Energía',health:'Salud',hygiene:'Higiene'}
      : {level:'Nível',days:'dias',bond:'Vínculo',hunger:'Fome',happy:'Felicidade',energy:'Energia',health:'Saúde',hygiene:'Higiene'};
    return `🐾 ${pet.nome} — ${esp.nome} • ${labels.level} ${pet.nivel} • ${pet.idade.toFixed(1)} ${labels.days} • ${labels.bond} ${Math.round(pet.vinculo)}%\n` +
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
      { chave: ['bicho', 'bichinho', 'escolher', 'qual escolher'], resp: 'Você pode escolher entre Tamagotchi, Dragão, Robô e Gato Cibernético na aba Início — ou criar o seu próprio pet personalizado com imagem gerada por IA. Cada um tem traços, personalidade e jeito de conversar diferentes!' }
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
      l2.textContent = typeof I18N!=='undefined' ? (I18N.lang==='en' ? 'Click UPLOAD in the Code tab to send to the virtual keychain.' : I18N.lang==='es-ES' ? 'Haz clic en UPLOAD en la pestaña Código para enviarlo al llavero virtual.' : 'Clique em UPLOAD na aba Código para enviar ao chaveiro virtual.') : 'Clique em UPLOAD na aba Código para enviar ao chaveiro virtual.';
      out.append(l1, l2);
    }
    ui.logTerminal('IA gerou um novo comportamento para o pet.');
    ui.adicionarMsgChat('ai', typeof I18N!=='undefined' ? (I18N.lang==='en' ? 'Here is generated code for you! It was placed in the Code tab. Click UPLOAD to send to the virtual keychain.' : I18N.lang==='es-ES' ? '¡Aquí tienes un código generado! Ya se colocó en la pestaña Código. Haz clic en UPLOAD para enviarlo al llavero virtual.' : 'Aqui está um código gerado para você! Ele já foi colocado na aba Código. Clique em UPLOAD para enviar ao chaveiro virtual.') : 'Aqui está um código gerado para você! Ele já foi colocado na aba Código. Clique em UPLOAD para enviar ao chaveiro virtual.');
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
