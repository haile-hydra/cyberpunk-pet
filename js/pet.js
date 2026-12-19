/* ============================================================
   CYBERPUNK PET - Classe Pet e Espécies
   ============================================================ */

function limitar(valor, min = 0, max = 100) {
  return Math.max(min, Math.min(max, valor));
}

function formatarDuracao(segundos) {
  const s = Math.max(0, Math.round(segundos));
  const lang = (typeof I18N !== 'undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
  const d = lang === 'en' ? { min: 'min', h: 'h', day: 'days', day1: 'day' }
    : lang === 'es-ES' ? { min: 'min', h: 'h', day: 'días', day1: 'día' }
    : lang === 'fil' ? { min: 'min', h: 'oras', day: 'araw', day1: 'araw' }
    : { min: 'min', h: 'h', day: 'dias', day1: 'dia' };
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.round(s / 60)} ${d.min}`;
  if (s < 86400) return `${(s / 3600).toFixed(1)} ${d.h}`;
  const days = s / 86400;
  return `${days.toFixed(1)} ${days < 2 ? d.day1 : d.day}`;
}

const TRACOS_PADRAO = {
  fome: 1,
  felicidade: 1,
  energia: 1,
  higiene: 1,
  brincar: 1,
  dormir: 1
};

const ESPECIES = {
  tamagotchi: {
    nome: 'Tamagotchi',
    nomePet: 'Mochi',
    cor: '#FF9AD5',
    corSec: '#FFE3F2',
    imagem: 'assets/images/pets/tamagotchi/bebe-neutro.webp',
    desc: 'O clássico bichinho digital. Fofo, equilibrado e fácil de cuidar.',
    personalidade: 'curioso, doce e um pouco nostálgico',
    tracos: { fome: 1, felicidade: 1, energia: 1, higiene: 1, brincar: 1, dormir: 1 },
    emoji: {
      feliz: ['^_^', '<(｡◕‿◕｡)>', '(ᵔᴥᵔ)'],
      triste: ['T_T', '(｡•́︿•̀｡)', '(╥﹏╥)'],
      doente: ['x_x', '(╥﹏╥)', '(≧Д≦)'],
      sujo: ['(¬_¬)', '(°_°)', '(ー_ー;)'],
      cansado: ['-_-', 'o_o', '(｡-_-｡)'],
      neutro: ['-_-', 'o_o', '(¬_¬)'],
      morto: ['x_x', '†_†']
    }
  },
  dragao: {
    nome: 'Dragão',
    nomePet: 'Ember',
    cor: '#5EEAD4',
    corSec: '#D1FFF7',
    imagem: 'assets/images/pets/dragao/bebe-neutro.webp',
    desc: 'Um dragãozinho fofinho de bolso. Come muito, mas ama demais.',
    personalidade: 'orgulhoso, carinhoso e dramático',
    tracos: { fome: 1.3, felicidade: 1.15, energia: 0.8, higiene: 1, brincar: 1.25, dormir: 1 },
    emoji: {
      feliz: ['🐉', '🐉🔥', '🐉✨'],
      triste: ['🐉💤', '🐉😢', '🐉😞'],
      doente: ['🐉🤒', '🐉🤕', '🐉🤧'],
      sujo: ['🐉💩', '🐉😒', '🐉🙄'],
      cansado: ['🐉😴', '🐉💤', '🐉😪'],
      neutro: ['🐉', '🐉👀', '🐉🧊'],
      morto: ['🐉💀', '🐉🪦', '🐉⚰️']
    }
  },
  robo: {
    nome: 'Robô',
    nomePet: 'Bit',
    cor: '#7DD3FC',
    corSec: '#E0F2FE',
    imagem: 'assets/images/pets/robo/bebe-neutro.webp',
    desc: 'Um robozinho fofo e eficiente. Pouca energia, muito charme.',
    personalidade: 'lógico, literal e secretamente carinhoso',
    tracos: { fome: 0.35, felicidade: 0.85, energia: 1.4, higiene: 0.7, brincar: 1, dormir: 1.2 },
    emoji: {
      feliz: ['🤖', '🤖⚡', '🤖✨'],
      triste: ['🤖🔋', '🤖😐', '🤖📉'],
      doente: ['🤖⚠️', '🤖🛠️', '🤖🔴'],
      sujo: ['🤖🧼', '🤖🧽', '🤖🧹'],
      cansado: ['🤖🔌', '🤖💤', '🤖🔋'],
      neutro: ['🤖', '🤖🔧', '🤖⚙️'],
      morto: ['🤖💀', '🤖💥', '🤖📴']
    }
  },
  gato: {
    nome: 'Gato Cibernético',
    nomePet: 'Neko',
    cor: '#A78BFA',
    corSec: '#F5D0FE',
    imagem: 'assets/images/pets/gato/bebe-neutro.webp',
    desc: 'Um gato cibernético fofo. Dorme muito e adora brincar.',
    personalidade: 'manhoso, brincalhão e carente do seu jeito',
    tracos: { fome: 1, felicidade: 1.1, energia: 0.7, higiene: 0.9, brincar: 1, dormir: 1.6 },
    emoji: {
      feliz: ['😺', '😸', '😻'],
      triste: ['🙀', '😾', '😿'],
      doente: ['😽', '😿', '😺🤒'],
      sujo: ['😿', '😾', '😼'],
      cansado: ['😺💤', '😸😴', '😴'],
      neutro: ['😺', '😸', '😐'],
      morto: ['😿💀', '😾💀', '😺💀']
    }
  }
};

/* Emojis de reserva para pets personalizados. Eles aparecem no chat e viram
   fallback quando a imagem gerada não carrega (offline, serviço fora do ar etc.). */
const EMOJI_PET_CUSTOM = {
  feliz: ['✨', '💖', '🌟'],
  triste: ['😢', '💧', '🥺'],
  doente: ['🤒', '💊', '😵'],
  sujo: ['🧼', '💩', '😖'],
  cansado: ['😴', '💤', '🥱'],
  neutro: ['🐾', '👀', '✨'],
  morto: ['💀', '🪦', '⚰️']
};

/**
 * Registra (ou atualiza) uma espécie personalizada no catálogo em memória.
 * A definição completa fica no localStorage; aqui montamos o objeto usado
 * pelo simulador, pela grade de espécies e pela mente do pet.
 */
function registrarEspecieCustom(esp) {
  if (!esp || typeof esp.id !== 'string' || !esp.id.startsWith('custom_')) return false;
  ESPECIES[esp.id] = {
    nome: String(esp.nome || 'Pet Custom').slice(0, 24),
    nomePet: String(esp.nomePet || esp.nome || 'Cyber').slice(0, 24),
    cor: typeof esp.cor === 'string' ? esp.cor : '#ff00ff',
    corSec: typeof esp.corSec === 'string' ? esp.corSec : '#00f3ff',
    desc: String(esp.desc || 'Pet personalizado criado por você.').slice(0, 180),
    personalidade: String(esp.personalidade || 'personalizado, único e cheio de estilo').slice(0, 120),
    tracos: { ...TRACOS_PADRAO, ...(esp.tracos || {}) },
    emoji: { ...EMOJI_PET_CUSTOM, ...(esp.emoji || {}) },
    imagem: typeof esp.imagem === 'string' ? esp.imagem : null,
    custom: true
  };
  return true;
}

function getEspecie(id) {
  const base = ESPECIES[id] || ESPECIES.tamagotchi;
  if (typeof t !== 'function' || base.custom) return base;
  const key = id;
  const nome = t('species.' + key + '.name', null);
  const desc = t('species.' + key + '.desc', null);
  const personalidade = t('species.' + key + '.personality', null);
  // t() returns the key when missing; only overlay when translation exists
  return {
    ...base,
    nome: (nome && nome !== 'species.' + key + '.name') ? nome : base.nome,
    nomePet: (nome && nome !== 'species.' + key + '.name') ? nome : base.nomePet || base.nome,
    desc: (desc && desc !== 'species.' + key + '.desc') ? desc : base.desc,
    personalidade: (personalidade && personalidade !== 'species.' + key + '.personality') ? personalidade : base.personalidade
  };
}

function getTracos(id) {
  return { ...TRACOS_PADRAO, ...(getEspecie(id).tracos || {}) };
}

class Pet {
  constructor({
    nome = 'Cyber',
    especie = 'tamagotchi',
    fome = 50,
    felicidade = 60,
    energia = 60,
    saude = 100,
    higiene = 60,
    vinculo = 10
  } = {}) {
    this.nome = nome;
    this.especie = ESPECIES[especie] ? especie : 'tamagotchi';
    this.fome = limitar(fome);           // 0 = cheio, 100 = faminto
    this.felicidade = limitar(felicidade); // 0 = triste, 100 = feliz
    this.energia = limitar(energia);     // 0 = cansado, 100 = cheio de energia
    this.saude = limitar(saude);         // 0 = doente, 100 = saudável
    this.higiene = limitar(higiene);     // 0 = sujo, 100 = limpo
    this.vinculo = limitar(vinculo);     // 0 = distante, 100 = melhor amigo
    this.vivo = true;
    this.idade = 0;
    this.nivel = 1;
    this.xp = 0;
    this.causaMorte = null;
    this.acoes = { alimentar: 0, brincar: 0, dormir: 0, limpar: 0, carinho: 0, remedio: 0, conversar: 0 };
    this.ultimaInteracao = Date.now();
  }

  get tracos() {
    return getTracos(this.especie);
  }

  get xpNecessario() {
    return this.nivel * 100;
  }

  /* O pet é resistente: só adoece com negligência prolongada.
     A saúde cai devagar e volta sozinha quando os cuidados estão em dia.
     O decaimento é calculado em passos de 1s para que decair(600) seja
     equivalente a 600 chamadas de decair(1). */
  decair(segundos = 1, envelhecer = true, permitirMorte = true) {
    if (!this.vivo || segundos <= 0) return;
    const t = this.tracos;
    if (envelhecer) this.idade += 0.01 * segundos;

    let restante = segundos;
    while (restante > 0 && this.vivo) {
      const s = Math.min(restante, 1);
      restante -= s;

      this.fome = limitar(this.fome + 0.4 * t.fome * s);
      this.felicidade = limitar(this.felicidade - 0.24 * t.felicidade * s);
      this.energia = limitar(this.energia - 0.2 * t.energia * s);
      this.higiene = limitar(this.higiene - 0.15 * t.higiene * s);

      let dano = 0;
      if (this.fome > 95) dano += 0.07;
      if (this.higiene < 10) dano += 0.05;
      if (this.energia <= 0) dano += 0.04;
      if (this.felicidade <= 0) dano += 0.03;

      if (dano > 0) {
        this.saude = limitar(this.saude - dano * s);
      } else if (this.saude < 100 && this.fome < 55 && this.felicidade > 45 && this.energia > 25 && this.higiene > 45) {
        this.saude = limitar(this.saude + 0.12 * s);
      }

      if (this.saude <= 0) {
        if (!permitirMorte) {
          // Offline o pet nunca morre: fica no limite e precisa de cuidados ao voltar.
          this.saude = 5;
          return;
        }
        this.saude = 0;
        this.vivo = false;
        if (this.fome > 95) this.causaMorte = 'fome';
        else if (this.energia <= 0) this.causaMorte = 'exaustão';
        else if (this.higiene < 10) this.causaMorte = 'falta de higiene';
        else if (this.felicidade <= 0) this.causaMorte = 'tristeza';
        else this.causaMorte = 'doença';
        return;
      }
    }
  }

  registrarAcao(nome) {
    this.acoes[nome] = (this.acoes[nome] || 0) + 1;
    this.ultimaInteracao = Date.now();
  }

  ganharXP(qtd = 0) {
    if (qtd <= 0) return 0;
    this.xp += qtd;
    let subiu = 0;
    while (this.xp >= this.xpNecessario) {
      this.xp -= this.xpNecessario;
      this.nivel++;
      subiu++;
      // Bônus de nível
      this.fome = limitar(this.fome - 10);
      this.felicidade = limitar(this.felicidade + 10);
      this.energia = limitar(this.energia + 10);
    }
    return subiu;
  }

  sucesso(msg, xp = 0, vinculo = 0) {
    if (vinculo) this.vinculo = limitar(this.vinculo + vinculo);
    const niveis = this.ganharXP(xp);
    return { ok: true, msg, xp, niveis };
  }

  falha(msg) {
    return { ok: false, msg, xp: 0, niveis: 0 };
  }

  alimentar() {
    if (!this.vivo) return this.falha(typeof t==='function'?t('pet.dead'):'O pet não está mais vivo.');
    if (this.fome <= 2) return this.falha(typeof t==='function'?t('pet.full'):'O pet já está de barriga cheia. 🥴');
    this.fome = limitar(this.fome - 30);
    this.felicidade = limitar(this.felicidade + 8);
    this.registrarAcao('alimentar');
    return this.sucesso(typeof t==='function'?t('pet.fed'):'🍔 Alimentado! Fome -30, Felicidade +8', 5, 2);
  }

  brincar() {
    if (!this.vivo) return this.falha(typeof t==='function'?t('pet.dead'):'O pet não está mais vivo.');
    if (this.energia < 15) return this.falha(typeof t==='function'?t('pet.tooTired'):'Cansado demais para brincar. Tente dormir antes. 😴');
    const bonus = Math.round(18 * this.tracos.brincar);
    this.felicidade = limitar(this.felicidade + bonus);
    this.fome = limitar(this.fome + 12);
    this.energia = limitar(this.energia - 15);
    this.higiene = limitar(this.higiene - 5);
    this.registrarAcao('brincar');
    return this.sucesso(typeof t==='function'?t('pet.played',{bonus}):`🎮 Brincou bastante! Felicidade +${bonus}, Fome +12, Energia -15`, 10, 4);
  }

  dormir() {
    if (!this.vivo) return this.falha(typeof t==='function'?t('pet.dead'):'O pet não está mais vivo.');
    if (this.energia >= 98) return this.falha(typeof t==='function'?t('pet.notSleepy'):'O pet não está com sono agora.');
    const bonus = Math.round(40 * this.tracos.dormir);
    this.energia = limitar(this.energia + bonus);
    this.fome = limitar(this.fome + 8);
    this.felicidade = limitar(this.felicidade + 5);
    this.registrarAcao('dormir');
    return this.sucesso(typeof t==='function'?t('pet.slept',{bonus}):`😴 Cochilo revigorante! Energia +${bonus}`, 2, 1);
  }

  limpar() {
    if (!this.vivo) return this.falha(typeof t==='function'?t('pet.dead'):'O pet não está mais vivo.');
    if (this.higiene >= 98) return this.falha(typeof t==='function'?t('pet.alreadyClean'):'O pet já está limpinho. 🧼');
    this.higiene = limitar(this.higiene + 40);
    this.felicidade = limitar(this.felicidade + 8);
    this.energia = limitar(this.energia - 5);
    this.registrarAcao('limpar');
    return this.sucesso(typeof t==='function'?t('pet.cleaned'):'🧼 Banho tomado! Higiene +40, Felicidade +8', 4, 2);
  }

  carinho() {
    if (!this.vivo) return this.falha(typeof t==='function'?t('pet.dead'):'O pet não está mais vivo.');
    if (this.felicidade >= 100) return this.falha(typeof t==='function'?t('pet.veryHappy'):'O pet já está transbordando de felicidade! 💖');
    this.felicidade = limitar(this.felicidade + 15);
    this.registrarAcao('carinho');
    return this.sucesso(typeof t==='function'?t('pet.petted'):'🤗 Carinho recebido! Felicidade +15', 3, 4);
  }

  remedio() {
    if (!this.vivo) return this.falha(typeof t==='function'?t('pet.dead'):'O pet não está mais vivo.');
    const precisa = this.saude < 98 || this.fome > 95 || this.higiene < 10 || this.energia <= 0 || this.felicidade <= 0;
    if (!precisa) return this.falha(typeof t==='function'?t('pet.noMed'):'O pet não precisa de remédio agora.');
    this.saude = limitar(this.saude + 25);
    this.felicidade = limitar(this.felicidade - 8); // não gosta de remédio
    this.fome = limitar(this.fome - 5);
    this.registrarAcao('remedio');
    return this.sucesso(typeof t==='function'?t('pet.medicated'):'💊 Remédio tomado! Saúde +25 (ele não gostou muito... Felicidade -8)', 3, 0);
  }

  /* Ajusta estatísticas de forma genérica (usado pela conversa com a IA). */
  ajustar(efeitos = {}) {
    const aplicados = {};
    ['fome', 'felicidade', 'energia', 'saude', 'higiene', 'vinculo'].forEach(chave => {
      const delta = efeitos[chave];
      if (typeof delta !== 'number' || !delta) return;
      const antes = this[chave];
      this[chave] = limitar(this[chave] + delta);
      const real = this[chave] - antes;
      if (real !== 0) aplicados[chave] = real;
    });
    return aplicados;
  }

  getEmocao() {
    if (!this.vivo) return 'morto';
    if (this.saude < 35) return 'doente';
    if (this.fome > 80) return 'faminto';
    if (this.energia < 22) return 'cansado';
    if (this.higiene < 25) return 'sujo';
    if (this.felicidade < 30) return 'triste';
    if (this.felicidade < 50) return 'entediado';
    if (this.felicidade > 72 && this.fome < 65 && this.energia > 45) return 'feliz';
    return 'neutro';
  }

  getFase() {
    if (!this.vivo) return 'Lembrança';
    if (this.nivel >= 15) return 'Lendário';
    if (this.nivel >= 10) return 'Adulto';
    if (this.nivel >= 6) return 'Jovem';
    if (this.nivel >= 3) return 'Criança';
    return 'Bebê';
  }

  getExpressao() {
    if (!this.vivo) return 'morto';
    if (this.saude < 35 || this.fome > 85) return 'doente';
    if (this.higiene < 25) return 'sujo';
    if (this.energia < 22) return 'cansado';
    if (this.felicidade < 30) return 'triste';
    if (this.felicidade > 70 && this.energia > 50 && this.saude > 65 && this.fome < 65) return 'feliz';
    return 'neutro';
  }

  getHumor() {
    const lang = (typeof I18N !== 'undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    if (!this.vivo) {
      return lang === 'en' ? 'No longer with us...' : lang === 'es-ES' ? 'Ya no está entre nosotros...' : lang === 'fil' ? 'Wala na siya...' : 'Não está mais entre nós...';
    }
    const maps = {
      'pt-BR': { feliz: 'Feliz da vida! ✨', triste: 'Meio triste... precisa de carinho.', doente: 'Não está se sentindo bem...', sujo: 'Precisa de um banho! 🧼', cansado: 'Com sono... que tal dormir? 😴', neutro: 'Tranquilo, só curtindo a companhia.' },
      'en':    { feliz: 'So happy! ✨', triste: 'A bit sad... needs some affection.', doente: 'Not feeling well...', sujo: 'Needs a bath! 🧼', cansado: 'Sleepy... how about a nap? 😴', neutro: 'Chilling, just enjoying your company.' },
      'es-ES': { feliz: '¡Feliz de la vida! ✨', triste: 'Un poco triste... necesita mimos.', doente: 'No se siente bien...', sujo: '¡Necesita un baño! 🧼', cansado: 'Con sueño... ¿y si duerme un poco? 😴', neutro: 'Tranquilo, disfrutando de tu compañía.' },
      'fil':   { feliz: 'Sobrang saya! ✨', triste: 'Medyo malungkot... kailangan ng lambing.', doente: 'Hindi maganda ang pakiramdam...', sujo: 'Kailangan maligo! 🧼', cansado: 'Antok na... tulog muna? 😴', neutro: 'Chill lang, masaya kasama ka.' }
    };
    const humores = maps[lang] || maps['pt-BR'];
    return humores[this.getExpressao()] || humores.neutro;
  }

  toJSON() {
    return {
      nome: this.nome,
      especie: this.especie,
      fome: +this.fome.toFixed(2),
      felicidade: +this.felicidade.toFixed(2),
      energia: +this.energia.toFixed(2),
      saude: +this.saude.toFixed(2),
      higiene: +this.higiene.toFixed(2),
      vinculo: +this.vinculo.toFixed(2),
      vivo: this.vivo,
      idade: +this.idade.toFixed(3),
      nivel: this.nivel,
      xp: +this.xp.toFixed(2),
      causaMorte: this.causaMorte,
      acoes: { ...this.acoes }
    };
  }

  static fromJSON(obj) {
    if (!obj || typeof obj !== 'object') return new Pet();
    const pet = new Pet({
      nome: typeof obj.nome === 'string' && obj.nome.trim() ? obj.nome.trim().slice(0, 20) : 'Cyber',
      especie: obj.especie
    });
    ['fome', 'felicidade', 'energia', 'saude', 'higiene', 'vinculo'].forEach(k => {
      if (Number.isFinite(obj[k])) pet[k] = limitar(obj[k]);
    });
    if (Number.isFinite(obj.idade) && obj.idade >= 0) pet.idade = obj.idade;
    if (Number.isFinite(obj.nivel) && obj.nivel >= 1) pet.nivel = Math.floor(obj.nivel);
    if (Number.isFinite(obj.xp) && obj.xp >= 0) pet.xp = obj.xp;
    pet.vivo = obj.vivo !== false && pet.saude > 0;
    pet.causaMorte = typeof obj.causaMorte === 'string' ? obj.causaMorte : null;
    if (obj.acoes && typeof obj.acoes === 'object') {
      Object.keys(pet.acoes).forEach(k => {
        if (Number.isFinite(obj.acoes[k]) && obj.acoes[k] >= 0) pet.acoes[k] = Math.floor(obj.acoes[k]);
      });
    }
    return pet;
  }
}

/**
 * Retorna o emoji da expressão. frame é um índice opcional para animação.
 * Sem frame, retorna sempre o primeiro (estável, não piscando).
 */
function getEmoji(especieId, expressao, frame = 0) {
  const especie = getEspecie(especieId);
  const lista = especie.emoji[expressao] || especie.emoji.neutro;
  return lista[frame % lista.length];
}
