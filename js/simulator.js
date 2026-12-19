/* ============================================================
   CYBERPUNK PET - Simulador
   ============================================================ */

const REACOES_ACAO = {
  comer: '🍔',
  brincar: '🎮',
  dormir: '💤',
  limpar: '🧼',
  carinho: '💖',
  remedio: '💊',
  conversar: '💬'
};

function aplicarDecaimentoOffline(pet, segundosAusentes) {
  if (!pet || !pet.vivo || segundosAusentes <= 20) {
    return { efetivo: 0, ausencia: Math.max(0, segundosAusentes || 0) };
  }
  // O tempo fora conta em ritmo bem reduzido (25%), com no máximo 5 min
  // de decaimento efetivo. E offline o pet nunca morre: a saúde fica no mínimo em 5.
  const efetivo = Math.min(segundosAusentes * 0.25, 300);
  const idadeAntes = pet.idade;
  let restante = efetivo;
  while (restante > 0.001 && pet.vivo) {
    const passo = Math.min(restante, 30);
    pet.decair(passo, false, false);
    restante -= passo;
  }
  if (pet.vivo) {
    pet.idade = idadeAntes + Math.min(segundosAusentes, 7 * 86400) / 100;
    pet.saude = Math.max(pet.saude, 5);
  }
  return { efetivo, ausencia: segundosAusentes };
}

class Simulator {
  constructor(especieId = 'tamagotchi', opcoes = {}) {
    this.especieId = ESPECIES[especieId] ? especieId : 'tamagotchi';
    this.aoMudar = typeof opcoes.aoMudar === 'function' ? opcoes.aoMudar : null;
    this.interval = null;
    this.ativo = false;
    this.emojiFrame = 0;
    this.ticks = 0;
    this.morteRegistrada = false;
    this.avisoAusencia = null;
    this.falaAtual = null;
    this.falaAte = 0;
    this.pensamento = '';

    const salvo = opcoes.estadoSalvo;
    if (salvo && salvo.especie === this.especieId) {
      this.pet = Pet.fromJSON(salvo);
      const salvoEm = Number.isFinite(opcoes.salvoEm) ? opcoes.salvoEm : Date.now();
      const ausencia = Math.max(0, (Date.now() - salvoEm) / 1000);
      if (ausencia > 20) {
        const info = aplicarDecaimentoOffline(this.pet, ausencia);
        this.avisoAusencia = info;
      }
    } else {
      this.pet = new Pet({ nome: getEspecie(this.especieId).nomePet || 'Cyber', especie: this.especieId });
    }
    this.mente = new MentePet(this.especieId, opcoes.memoriaSalva || {});
    this.init();
  }

  init() {
    this.render();
    if (this.pet.vivo) {
      this.iniciarLoop();
      if (this.mente.historico.length === 0) {
        const oi = this.mente.saudacaoInicial(this.pet);
        this.mente.registrar('pet', oi);
        this.adicionarMensagemChat('pet', oi, false);
        this.falar(oi, 9000);
      } else {
        this.renderizarChat();
      }
      if (this.avisoAusencia) {
        const lang = (typeof I18N !== 'undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
        const awayMsg = lang === 'en'
          ? `You were away for ${formatarDuracao(this.avisoAusencia.ausencia)}. Your pet missed you (offline decay reduced).`
          : lang === 'es-ES'
          ? `Estuviste fuera ${formatarDuracao(this.avisoAusencia.ausencia)}. Tu mascota te echó de menos (decadencia offline reducida).`
          : lang === 'fil'
          ? `Nawala ka ng ${formatarDuracao(this.avisoAusencia.ausencia)}. Na-miss ka ng pet mo (mas mabagal ang offline decay).`
          : `Você ficou ${formatarDuracao(this.avisoAusencia.ausencia)} fora. O pet sentiu sua falta (decaimento offline reduzido).`;
        this.log(awayMsg);
        this.falar(this.mente.falaRetorno(this.pet, this.avisoAusencia.ausencia), 10000);
      } else if (this.mente.mensagens === 0) {
        this.pensamento = this.mente.pensar(this.pet);
      }
    } else {
      this.renderizarChat();
    }
    this.atualizarBotoes();
    this.salvar();
  }

  iniciarLoop() {
    this.parar();
    if (!this.pet.vivo) return;
    this.ativo = true;
    this.interval = setInterval(() => this.tick(), 1000);
  }

  tick() {
    if (!this.ativo || !this.pet.vivo) return;
    this.pet.decair(1);
    this.ticks++;
    // Anima o emoji a cada 2 segundos
    if (this.ticks % 2 === 0) this.emojiFrame = (this.emojiFrame + 1) % 3;

    // A cada 5 segundos o pet tem um pensamento espontâneo
    if (this.ticks % 5 === 0) {
      if (!this.falaAtual || Date.now() >= this.falaAte) {
        this.falaAtual = null;
        this.pensamento = this.mente.pensar(this.pet);
      }
    }
    this.render();
    this.salvar();
  }

  acao(tipo) {
    if (!this.pet.vivo) {
      this.log(typeof t==='function'?t('msg.dead'):'O pet não está mais vivo. Use "Novo pet" para recomeçar.');
      return;
    }
    if (!this.ativo) return;
    const metodos = {
      comer: 'alimentar',
      brincar: 'brincar',
      dormir: 'dormir',
      limpar: 'limpar',
      carinho: 'carinho',
      remedio: 'remedio'
    };
    const m = metodos[tipo];
    if (!m || typeof this.pet[m] !== 'function') return;

    const resultado = this.pet[m]();
    if (!resultado.ok) {
      this.log(resultado.msg);
      if (typeof ui !== 'undefined' && ui.mostrarNotificacao) ui.mostrarNotificacao(resultado.msg, 'erro');
      this.agitarPet();
      if (typeof AudioSys!=='undefined') AudioSys.sfx('error');
    } else {
      this.log(`${resultado.msg}${resultado.xp ? ` (+${resultado.xp} XP)` : ''}`);
      this.animarAcao(tipo);
      this.mostrarReacao(REACOES_ACAO[tipo] || '✨');
      const fala = this.mente.reacaoAcao(tipo, this.pet);
      if (fala) {
        this.log(`💬 ${this.pet.nome}: "${fala}"`);
        this.falar(fala, 6000);
      }
      if (resultado.niveis > 0) this.avisarNivel();
      if (typeof AudioSys!=='undefined') { AudioSys.sfx(({comer:'feed',brincar:'play',dormir:'sleep',limpar:'clean',carinho:'pet',remedio:'med'})[tipo]||'click'); if(fala) AudioSys.speak(fala, this.especieId); }
      if (typeof app!=='undefined' && app.onPetAction) app.onPetAction(m, tipo);
    }
    this.render();
    this.salvar();
  }

  async conversar(textoBruto) {
    const texto = String(textoBruto || '').trim().slice(0, 500);
    if (!texto) return null;

    if (!this.pet.vivo) {
      const resposta = {
        texto: (typeof I18N !== 'undefined' && I18N.lang === 'en') ? "I'm no longer here... but thank you for remembering me. 💚" : (typeof I18N !== 'undefined' && I18N.lang === 'es-ES') ? 'Ya no estoy aquí... pero gracias por acordarte de mí. 💚' : (typeof I18N !== 'undefined' && I18N.lang === 'fil') ? 'Wala na ako dito... pero salamat sa pag-alala mo sa akin. 💚' : 'Eu já não estou mais aqui... mas obrigado por lembrar de mim. 💚',
        icone: '🕊️', efeitos: [], niveis: 0
      };
      this.adicionarMensagemChat('user', texto);
      this.adicionarMensagemChat('pet', resposta.texto);
      return resposta;
    }

    this.mente.registrar('user', texto);
    this.adicionarMensagemChat('user', texto);

    let resposta = null;
    const useLLM = typeof LLM !== 'undefined' && LLM.isConfigured();
    if (useLLM) {
      this._setTyping(true);
      try {
        resposta = await this._responderComLLM(texto);
      } catch (e) {
        console.warn('LLM fallback:', e);
        resposta = null;
      } finally {
        this._setTyping(false);
      }
    }
    if (!resposta) {
      // local fallback
      resposta = this.mente.responder(texto, this.pet);
      resposta._source = 'local';
    }

    this.mente.registrar('pet', resposta.texto);
    this.adicionarMensagemChat('pet', resposta.texto);
    if (resposta.efeitos && resposta.efeitos.length) this.adicionarEfeitosChat(resposta.efeitos);
    if (resposta.niveis > 0) this.avisarNivel();
    this.animarAcao('conversar');
    this.mostrarReacao(resposta.icone || '💬');
    this.falar(resposta.texto, 9000);
    if (typeof AudioSys!=='undefined') { AudioSys.sfx('msg'); AudioSys.speak(resposta.texto, this.especieId); }
    if (typeof app!=='undefined' && app.onPetAction) app.onPetAction('conversar', 'conversar');
    if (typeof app!=='undefined' && app.updateBrainBadge) app.updateBrainBadge(resposta._source || 'local');
    this.render();
    this.salvar();
    return resposta;
  }

  _setTyping(on) {
    const chat = document.getElementById('petChatMessages');
    if (!chat) return;
    let el = chat.querySelector('.typing-indicator');
    if (on) {
      if (!el) { el = document.createElement('div'); el.className='pet-chat-msg pet typing-indicator'; el.innerHTML='<span class="texto">...</span>'; chat.appendChild(el); }
      chat.scrollTop = chat.scrollHeight;
    } else if (el) {
      el.remove();
    }
  }

  async _responderComLLM(texto) {
    const pet = this.pet;
    const lang = (typeof I18N!=='undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    const langName = { 'pt-BR':'Brazilian Portuguese', 'es-ES':'Spanish', 'en':'English', 'fil':'Filipino/Tagalog' }[lang] || 'the user language';
    const especie = (typeof getEspecie==='function' ? getEspecie(this.especieId) : {nome:this.especieId});
    const humor = (typeof pet.getHumor==='function') ? pet.getHumor() : '';
    const fase = (typeof pet.getFase==='function') ? pet.getFase() : '';
    const stats = `hunger=${Math.round(pet.fome)} happiness=${Math.round(pet.felicidade)} energy=${Math.round(pet.energia)} health=${Math.round(pet.saude)} hygiene=${Math.round(pet.higiene)} bond=${Math.round(pet.vinculo)}`;
    const recent = (this.mente && this.mente.historico ? this.mente.historico : []).slice(-10).map(m => ({ role: m.quem === 'user' ? 'user' : 'assistant', content: m.texto }));
    const system = [
      `You are ${pet.nome}, a ${especie.nome} virtual pet in a cyberpunk Tamagotchi game.`,
      `Personality: ${especie.personalidade || 'cute and curious'}. Stage: ${fase}. Current mood: ${humor}.`,
      `Internal state (do NOT list numbers to the user): ${stats}.`,
      `Reply in ${langName}. Stay in character as the pet (not an assistant).`,
      `Keep replies short: 1-3 sentences, emotional and playful. Use at most 1 emoji.`,
      `If the user asks for status, describe how you feel in words, not numbers.`,
      `Optionally end with a mood tag like [[mood:feliz]] (feliz/triste/cansado/faminto/doente/sujo/animado/neutro). The tag will be hidden.`,
      `Never mention being an AI model or API.`
    ].join('\n');

    const messages = [{ role:'system', content: system }, ...recent, { role:'user', content: texto }];
    const raw = await LLM.chat(messages, { timeoutMs: 15000 });
    const parsed = LLM.parseMood(raw);
    // apply mood effects lightly
    const efeitos = [];
    if (texto.length > 0 && typeof pet.conversar === 'function') {
      const res = pet.conversar(texto, 120); // gives bond/xp
      if (res && res.niveis) efeitos.push(`+XP`);
    }
    return { texto: parsed.text || raw, icone: '💬', efeitos, niveis: 0, _source: 'ai', mood: parsed.mood };
  }

  avisarNivel() {
    this.log(typeof t==='function'?t('msg.levelUp',{n:this.pet.nivel}):`🎉 Subiu para o nível ${this.pet.nivel}!`);
    if (typeof ui !== 'undefined' && ui.mostrarNotificacao) {
      ui.mostrarNotificacao(typeof t==='function'?t('msg.levelUpNotif',{n:this.pet.nivel}):`Nível ${this.pet.nivel}!`, 'sucesso');
    }
    this.destacarNivel();
  }

  render() {
    const vivo = this.pet.vivo;
    const expr = vivo ? this.pet.getExpressao() : 'morto';
    const spriteEmotion = vivo ? (this.pet.getEmocao ? this.pet.getEmocao() : expr) : 'morto';
    const especie = getEspecie(this.especieId);
    const cor = especie.cor;

    const emojiEl = document.getElementById('petEmoji');
    const customImg = document.getElementById('petCustomImg');
    const svgWrap = document.getElementById('petSvgWrap');
    // Presets usam sprite da identidade visual (imagem por fase/emoção) com fallback para o rig SVG.
    // Apenas pets personalizados com imagem gerada por IA usam <img> dedicado.
    const useImage = !!(especie.custom && especie.imagem && !especie.imagemFalhou);
    if (emojiEl) {
      const keep = Array.from(emojiEl.classList).filter(c => c.startsWith('acao-') || c.startsWith('mood-') || c === 'andando' || c === 'pulando' || c === 'trocando-sala' || c === 'com-sprite');
      if (useImage) {
        if (svgWrap) svgWrap.style.display = 'none';
        const spr = emojiEl.querySelector('#petSprite'); if (spr) spr.style.display = 'none';
        if (customImg) {
          customImg.style.display = 'block';
          if (customImg.getAttribute('src') !== especie.imagem) customImg.src = especie.imagem;
          customImg.alt = especie.nome;
          customImg.style.filter = vivo ? '' : 'grayscale(1) brightness(0.45)';
          customImg.onerror = () => { especie.imagemFalhou = true; this.render(); };
        }
        emojiEl.style.color = vivo ? cor : '#ff0044';
        const keepImg = keep.filter(c=>c!=='com-sprite');
        emojiEl.className = 'pet-emoji pet-emoji-wrap com-imagem' + (vivo ? '' : ' morto') + (keepImg.length ? ' ' + keepImg.join(' ') : '');
        if (typeof PetView !== 'undefined') PetView.attachMotion(emojiEl);
      } else {
        if (customImg) customImg.style.display = 'none';
        emojiEl.style.color = vivo ? cor : '#ff0044';
        emojiEl.className = 'pet-emoji pet-emoji-wrap' + (vivo ? '' : ' morto') + (keep.length ? ' ' + keep.join(' ') : '');
        if (typeof PetView !== 'undefined' && svgWrap) {
          if (!svgWrap.dataset.mounted) { PetView.mount(svgWrap); svgWrap.dataset.mounted = '1'; }
          const acc = (typeof gameState !== 'undefined' && gameState.equipped) ? gameState.equipped : {};
          PetView.render({ especieId: this.especieId, emotion: spriteEmotion, action: this._acaoAtual || null, phase: (this.pet.getFase?this.pet.getFase():'Bebê'), accessories: acc, customImage: false, sleeping: this._dormindoVisual || false });
        } else {
          if (svgWrap) svgWrap.style.display = 'none';
          emojiEl.textContent = getEmoji(this.especieId, expr, this.emojiFrame);
        }
      }
    }
    const screen = document.getElementById('petScreen');
    if (screen) {
      screen.classList.toggle('morto', !vivo);
      screen.classList.toggle('sleeping', !!this._dormindoVisual && vivo);
      screen.dataset.fase = (this.pet.getFase ? this.pet.getFase() : 'Bebê').toLowerCase();
      screen.classList.toggle('mood-happy', vivo && this.pet.felicidade > 70 && this.pet.saude > 60);
      screen.classList.toggle('mood-sad', vivo && (this.pet.felicidade < 30 || this.pet.getHumor()==='triste'));
      screen.classList.toggle('mood-critical', vivo && (this.pet.saude < 30 || this.pet.fome > 85));
    }
    let mood = 'neutro';
    if (!vivo) mood = 'morto';
    else if (this._dormindoVisual) mood = 'dormindo';
    else if (typeof this.pet.getExpressao === 'function') mood = this.pet.getExpressao() || 'neutro';
    if (emojiEl) {
      emojiEl.classList.remove('mood-neutro','mood-feliz','mood-triste','mood-cansado','mood-doente','mood-sujo','mood-dormindo','mood-morto');
      emojiEl.classList.add('mood-' + mood);
    }
    const moodText = document.getElementById('stageMoodText');
    if (moodText) {
      if (!vivo || !mood) moodText.textContent = '';
      else {
        const map = { feliz:'✨', triste:'... precisa de carinho', doente:'precisa de cuidado', sujo:'quer um banho', cansado:'com sono', neutro:'' };
        moodText.textContent = map[mood] || '';
      }
    }

    const nomeEl = document.getElementById('petNome');
    if (nomeEl) nomeEl.textContent = this.pet.nome;

    const espEl = document.getElementById('petEspecie');
    if (espEl) espEl.textContent = especie.nome;

    const idadeEl = document.getElementById('petIdade');
    if (idadeEl) {
      const lang = (typeof I18N !== 'undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
      const d = lang === 'en' ? 'days' : lang === 'es-ES' ? 'días' : lang === 'fil' ? 'araw' : 'dias';
      idadeEl.textContent = this.pet.idade.toFixed(1) + ' ' + d;
    }

    const nivelEl = document.getElementById('petNivel');
    if (nivelEl) nivelEl.textContent = this.pet.nivel;
    const faseEl = document.getElementById('petFase');
    if (faseEl) {
      const fase = this.pet.getFase ? this.pet.getFase() : '';
      const mapa = { 'Bebê':'phase.baby','Criança':'phase.child','Jovem':'phase.teen','Adulto':'phase.adult','Lendário':'phase.legend','Lembrança':'phase.memory' };
      faseEl.textContent = (typeof t==='function' && mapa[fase]) ? t(mapa[fase]) : fase;
    }

    const xpNecessario = Math.max(1, this.pet.xpNecessario);
    const xpAtual = Math.floor(this.pet.xp);
    const xpBar = document.getElementById('xpBar');
    if (xpBar) xpBar.style.width = limitar((xpAtual / xpNecessario) * 100, 0, 100) + '%';
    const xpText = document.getElementById('petXpText');
    if (xpText) xpText.textContent = `${xpAtual}/${xpNecessario}`;

    const estatisticas = [
      { chave: 'fome', id: 'Fome', inverter: true, label: 'Fome' },
      { chave: 'felicidade', id: 'Felicidade', label: 'Felicidade' },
      { chave: 'energia', id: 'Energia', label: 'Energia' },
      { chave: 'saude', id: 'Saude', label: 'Saúde' },
      { chave: 'higiene', id: 'Higiene', label: 'Higiene' },
      { chave: 'vinculo', id: 'Vinculo', label: 'Vínculo' }
    ];
    estatisticas.forEach(({ chave, id, inverter }) => {
      const valor = this.pet[chave];
      const txt = document.getElementById('stat' + id);
      const bar = document.getElementById('bar' + id);
      if (!bar) return;
      bar.style.width = limitar(valor, 0, 100) + '%';
      // Cores semânticas fixas: verde = ok, amarelo = atenção, vermelho = crítico.
      // Para "Fome" o valor alto é ruim (invertido).
      const ruim = inverter ? valor > 70 : valor < 25;
      const medio = inverter ? valor > 40 : valor < 55;
      let corBar;
      if (ruim) {
        corBar = '#ff3355';
        bar.style.boxShadow = '0 0 8px rgba(255,51,85,0.7)';
      } else if (medio) {
        corBar = '#ffcc00';
        bar.style.boxShadow = '0 0 8px rgba(255,204,0,0.5)';
      } else {
        corBar = '#39ff7a';
        bar.style.boxShadow = '0 0 8px rgba(57,255,122,0.5)';
      }
      bar.style.background = corBar;
      if (txt) {
        txt.textContent = Math.floor(valor);
        txt.style.color = corBar;
      }
    });

    this.atualizarHumor();

    if (!vivo && !this.morteRegistrada) {
      this.tratarMorte();
    }
  }

  atualizarHumor() {
    const el = document.getElementById('petHumor');
    if (!el) return;
    if (!this.pet.vivo) {
      el.textContent = (typeof t==='function'?t('sim.deadCause',{cause:this.pet.causaMorte || '?' }):`Não está mais entre nós... (causa: ${this.pet.causaMorte || 'desconhecida'})`);
      return;
    }
    let texto = this.falaAtual && Date.now() < this.falaAte
      ? this.falaAtual
      : (this.pensamento || this.pet.getHumor());
    const curto = texto.length > 105 ? texto.slice(0, 102) + '…' : texto;
    el.textContent = curto;
    const speech = document.getElementById('petSpeech');
    if (speech) {
      const fala = this.falaAtual && Date.now() < this.falaAte ? this.falaAtual : '';
      speech.textContent = fala;
      speech.classList.toggle('show', !!fala);
    }
  }

  falar(texto, duracaoMs = 7000) {
    if (!texto) return;
    this.falaAtual = texto;
    this.falaAte = Date.now() + duracaoMs;
    this.atualizarHumor();
  }

  animarAcao(tipo) {
    const screen = document.getElementById('petScreen');
    const emoji = document.getElementById('petEmoji');
    const label = document.getElementById('petAcaoLabel');
    if (!screen) return;
    const classes = ['acao-comer', 'acao-brincar', 'acao-dormir', 'acao-limpar', 'acao-carinho', 'acao-remedio', 'acao-conversar'];
    classes.forEach(c => { screen.classList.remove(c); if (emoji) emoji.classList.remove(c); });
    const cls = 'acao-' + tipo;
    void screen.offsetWidth;
    screen.classList.add(cls);
    if (emoji) emoji.classList.add(cls);
    this._acaoAtual = ({comer:'feed',brincar:'play',dormir:'sleep',limpar:'clean',carinho:'pet',remedio:'med',conversar:'chat'})[tipo] || null;
    this._dormindoVisual = tipo === 'dormir';
    if (typeof PetView !== 'undefined') { PetView.setAction(this._acaoAtual); if(this._dormindoVisual) PetView.setEmotion('dormindo'); }

    const rotulos = {
      comer: typeof t==='function'?t('actionLabel.comer'):'🍔 COMENDO...',
      brincar: typeof t==='function'?t('actionLabel.brincar'):'🎮 BRINCANDO...',
      dormir: typeof t==='function'?t('actionLabel.dormir'):'😴 DORMINDO...',
      limpar: typeof t==='function'?t('actionLabel.limpar'):'🧼 TOMANDO BANHO...',
      carinho: typeof t==='function'?t('actionLabel.carinho'):'🤗 RECEBENDO CARINHO...',
      remedio: typeof t==='function'?t('actionLabel.remedio'):'💊 TOMANDO REMÉDIO...',
      conversar: typeof t==='function'?t('actionLabel.conversar'):'💬 CONVERSANDO...'
    };
    if (label) {
      label.textContent = rotulos[tipo] || '';
      label.classList.toggle('visivel', !!rotulos[tipo]);
    }

    const extras = {
      comer: ['🍔', '😋', '✨'],
      brincar: ['🎮', '⭐', '😄'],
      dormir: ['💤', '🌙', '💤'],
      limpar: ['🫧', '✨', '🧼'],
      carinho: ['💖', '💗', '💕'],
      remedio: ['💊', '✨', '💚'],
      conversar: ['💬', '✨']
    };
    (extras[tipo] || [REACOES_ACAO[tipo] || '✨']).forEach((e, i) => {
      setTimeout(() => this.mostrarReacao(e), i * 180);
    });

    clearTimeout(this._acaoTimer);
    this._acaoTimer = setTimeout(() => {
      screen.classList.remove(cls);
      if (emoji) emoji.classList.remove(cls);
      this._acaoAtual = null;
      this._dormindoVisual = false;
      if (typeof PetView !== 'undefined') PetView.setAction(null);
      if (label) { label.textContent = ''; label.classList.remove('visivel'); }
      this.render();
    }, 1800);
  }

  mostrarReacao(emoji) {
    const area = document.getElementById('petReacoes');
    if (!area) return;
    const span = document.createElement('span');
    span.className = 'pet-reacao';
    span.textContent = emoji;
    span.style.left = (20 + Math.random() * 60) + '%';
    area.appendChild(span);
    setTimeout(() => span.remove(), 950);
  }

  agitarPet() {
    const screen = document.getElementById('petScreen');
    if (!screen) return;
    screen.classList.remove('shake');
    void screen.offsetWidth;
    screen.classList.add('shake');
    setTimeout(() => screen.classList.remove('shake'), 450);
  }

  destacarNivel() {
    const screen = document.getElementById('petScreen');
    if (!screen) return;
    screen.classList.remove('nivel-up');
    void screen.offsetWidth;
    screen.classList.add('nivel-up');
    setTimeout(() => screen.classList.remove('nivel-up'), 950);
  }

  adicionarMensagemChat(quem, texto, rolar = true) {
    const chat = document.getElementById('petChatMessages');
    if (!chat) return;
    const div = document.createElement('div');
    div.className = 'pet-chat-msg ' + (quem === 'user' ? 'user' : 'pet');
    const strong = document.createElement('strong');
    const _l = (typeof I18N !== 'undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    const you = _l === 'en' ? 'You' : _l === 'es-ES' ? 'Tú' : _l === 'fil' ? 'Ikaw' : 'Você';
    strong.textContent = (quem === 'user' ? you : this.pet.nome) + ':';
    div.appendChild(strong);
    div.appendChild(document.createTextNode(' ' + texto));
    chat.appendChild(div);
    if (rolar) chat.scrollTop = chat.scrollHeight;
  }

  adicionarEfeitosChat(efeitos) {
    const chat = document.getElementById('petChatMessages');
    if (!chat) return;
    const div = document.createElement('div');
    div.className = 'pet-chat-efeito';
    div.textContent = '· ' + efeitos.join(' · ');
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
  }

  renderizarChat() {
    const chat = document.getElementById('petChatMessages');
    if (!chat) return;
    chat.textContent = '';
    this.mente.historico.forEach(m => this.adicionarMensagemChat(m.quem, m.texto, false));
    chat.scrollTop = chat.scrollHeight;
  }

  atualizarBotoes() {
    const vivo = this.pet.vivo;
    document.querySelectorAll('.pet-btn, .dock-btn').forEach(b => { b.disabled = !vivo; });
    const input = document.getElementById('petChatInput');
    const btn = document.getElementById('petChatEnviar');
    if (input) input.disabled = !vivo;
    if (btn) btn.disabled = !vivo;
    // suggestions
    if (vivo) {
      const p = this.pet;
      const need = {comer: p.fome>60, brincar: p.felicidade<40, dormir: p.energia<35, limpar: p.higiene<40, carinho: p.vinculo<40, remedio: p.saude<45};
      document.querySelectorAll('.dock-btn[data-acao]').forEach(b=> b.classList.toggle('suggested', !!need[b.dataset.acao]));
    }
  }

  tratarMorte() {
    if (this.morteRegistrada) return;
    this.morteRegistrada = true;
    this.parar();
    this.atualizarBotoes();
    this.log(typeof t==='function'?t('msg.dead'):`O pet morreu... ⚰️`);
    if (typeof ui !== 'undefined' && ui.mostrarNotificacao) {
      ui.mostrarNotificacao(typeof t==='function'?t('msg.dead'):'Seu pet morreu... ⚰️', 'erro');
    }
    this.salvar();
  }

  log(msg) {
    const log = document.getElementById('petLog');
    if (!log) return;
    const div = document.createElement('div');
    div.textContent = '[' + new Date().toLocaleTimeString('pt-BR', { hour12: false }) + '] ' + msg;
    log.appendChild(div);
    while (log.childElementCount > 80) log.removeChild(log.firstElementChild);
    log.scrollTop = log.scrollHeight;
  }

  parar() {
    this.ativo = false;
    if (this.interval) clearInterval(this.interval);
    this.interval = null;
  }

  salvar() {
    if (!this.aoMudar) return;
    this.aoMudar({ pet: this.pet.toJSON(), mente: this.mente.toJSON() });
  }

  reiniciar() {
    if (this.pet.vivo && typeof window !== 'undefined' && typeof window.confirm === 'function') {
      const ok = window.confirm(typeof t==='function'?t('msg.newConfirm'):'Começar um novo pet? O progresso e as conversas atuais serão perdidos.');
      if (!ok) return;
    }
    this.parar();
    this.pet = new Pet({ nome: getEspecie(this.especieId).nomePet || 'Cyber', especie: this.especieId });
    this.mente = new MentePet(this.especieId);
    this.emojiFrame = 0;
    this.ticks = 0;
    this.morteRegistrada = false;
    this.avisoAusencia = null;
    this.falaAtual = null;
    this.falaAte = 0;
    this.pensamento = '';

    const screen = document.getElementById('petScreen');
    if (screen) screen.classList.remove('morto', 'shake', 'nivel-up');
    const chat = document.getElementById('petChatMessages');
    if (chat) chat.textContent = '';

    this.log((typeof t==='function'?t('msg.newPet'):'Um novo pet nasceu! 🎉'));
    this.atualizarBotoes();
    this.render();
    const oi = this.mente.saudacaoInicial(this.pet);
    this.mente.registrar('pet', oi);
    this.adicionarMensagemChat('pet', oi, false);
    this.falar(oi, 9000);
    this.iniciarLoop();
    if (typeof ui !== 'undefined' && ui.mostrarNotificacao) {
      ui.mostrarNotificacao((typeof t==='function'?t('msg.newPet'):'Um novo pet nasceu! 🎉'), 'sucesso');
    }
    this.salvar();
  }
}

window.sim = null;
