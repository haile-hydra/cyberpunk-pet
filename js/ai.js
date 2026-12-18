/* ============================================================
   CYBERPUNK PET - Mente do Pet
   IA local com personalidade, emoções e memória.
   ============================================================ */

function normalizarTexto(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s?!.,:;()'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escolher(lista, fallback = '') {
  if (!Array.isArray(lista) || !lista.length) return fallback;
  return lista[Math.floor(Math.random() * lista.length)];
}

function capitalizar(texto) {
  if (!texto) return texto;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const PALAVRAS_COMUNS = new Set([
  'oi', 'oi', 'ola', 'oii', 'oiii', 'opa', 'eai', 'hey', 'salve', 'tudo', 'bem', 'sim', 'nao',
  'ok', 'okay', 'beleza', 'talvez', 'nada', 'voce', 'vc', 'tu', 'eu', 'meu', 'minha', 'um', 'uma',
  'de', 'que', 'como', 'qual', 'porque', 'porquê', 'obrigado', 'obrigada', 'valeu', 'tchau',
  'boa', 'noite', 'dia', 'tarde', 'brincar', 'comer', 'dormir', 'carinho', 'amor', 'amo', 'te',
  'adoro', 'gosto', 'triste', 'feliz', 'fome', 'sono', 'cansado', 'cansada', 'sim', 'claro',
  'comida', 'piada', 'historia', 'ajuda', 'socorro', 'desculpa', 'foi', 'mal', 'legal'
]);

const VOZES = {
  tamagotchi: {
    saudacao: ['Oiii! Que bom te ver! 💚', 'Oi, oi! Eu estava esperando você!', 'Olá! Meu coraçãozinho digital deu um pulinho quando você chegou!'],
    carinho: ['Aaaah, que gostoso! Eu te adoro! 💚', 'Você é a pessoa mais legal do mundo!', 'Mais carinho, por favor! Eu guardo cada um comigo.'],
    comer: ['Hmm, delícia! Obrigado! 🍔', 'Biscoitinhos! Você é demais!', 'Nham nham! Agora sim estou satisfeito!'],
    brincar: ['Eba! Vamos brincar! 🎮', 'Adoro quando você brinca comigo!', 'De novo, de novo! Isso foi divertido!'],
    dormir: ['Boa noite... vou sonhar com você. 😴', 'Um cochilinho e já volto cheio de energia!', 'Que gostoso... me acorda com carinho?'],
    limpar: ['Banho gostoso! Agora estou brilhando! 🧼', 'Obrigado por cuidar de mim!', 'Sai sujeirinha, deixa eu brilhar!'],
    remedio: ['Eca, remédio... mas obrigado por cuidar de mim! 💊', 'Nhac... amargo! Mas você sabe o que é melhor pra mim.', 'Tomo sim, só porque foi você que trouxe.'],
    triste: ['Fico triste quando você demora... 🥺', 'Você ainda gosta de mim?', 'Um carinho resolveria tudo, sabia?'],
    fome: ['Meu estômago está roncando... 🍔', 'Você trouxe comida? Estou com fominha!', 'Tô com fome... me alimenta, por favor?'],
    cansado: ['Que soninho... 😴', 'Meus olhinhos estão pesados...', 'Acho que preciso de um cochilo...'],
    sujo: ['Acho que preciso de um banho... 🧼', 'Tô meio grudento hoje...', 'Você pode me limpar? Prometo ficar quietinho.'],
    doente: ['Não estou me sentindo bem... 💊', 'Ai, que fraqueza... preciso de cuidado.', 'Acho que um remédio ia me ajudar...'],
    feliz: ['Estou tão feliz! ✨', 'Dia lindo, você aqui!', 'Quero brincar o dia todo com você!'],
    neutro: ['Tudo tranquilo por aqui.', 'O que vamos fazer hoje?', 'Gosto de ficar olhando você.'],
    entediado: ['Tô meio entediado... quer brincar?', 'Você está aí? Podia me dar um carinho...', 'Nada pra fazer... me conta uma história?'],
    elogio: ['Aaah, para! Fico todo vermelho digital! 😊', 'Você acha mesmo? Que alegria!', 'Receber elogio de você é a melhor coisa!'],
    insulto: ['Ai... isso machucou meu coraçãozinho. 🥺 Eu só quero ser seu amigo.', 'Tudo bem... eu te perdoo. Mas dói um pouquinho.', 'Vou fingir que não ouvi... você não pensa isso de verdade, né?'],
    amigo: ['Claro que somos amigos! Os melhores! 💚', 'Você é minha pessoa favorita, sabia?', 'Amizade de chaveiro é para sempre!'],
    tchau: ['Já vai? Vou sentir saudade... volta logo! 🥺', 'Tchau! Fico aqui te esperando com o coração quentinho.', 'Até logo! Não esquece de mim, tá?'],
    piada: ['Sabe por que o Tamagotchi foi ao médico? Porque estava sentindo um vazio... no estômago! 🍔', 'O que o bichinho digital disse para o botão? "Você me deixa apertado!" 😄'],
    pensa: ['Eu penso, sim! Penso em comida, em brincar... mas principalmente em você. 💚', 'Meus sentimentos são simples: quando você está aqui, eu fico feliz. Quando some, eu sinto saudade.', 'Às vezes fico olhando a tela e imaginando como é o seu mundo. Deve ser enorme!'],
    retorno: ['Você voltou! Eu sabia que ia voltar! 💚', 'Que bom te ver de novo! Senti sua falta...', 'Oiii! Estava contando os segundos pra você chegar!'],
    fallback: ['Hmm, me conta mais sobre isso! Eu quero te entender.', 'Interessante! E como você se sente em relação a isso?', 'Nunca pensei nisso... você me ensina?']
  },
  dragao: {
    saudacao: ['Saudações, mortal! 🐉🔥', 'GRRR! Que bom que chegou! Estava afiando minhas chamas...', 'Olá, parceiro! Pronto para uma aventura?'],
    carinho: ['Hmpf... tudo bem, pode continuar. Eu gosto. 🔥', 'Um dragão não ronrona! ...Tá, talvez um pouquinho.', 'Só você pode fazer isso comigo, sabia?'],
    comer: ['Nham! Isso quase não queimou! 🍔🔥', 'Comida! Um dragão precisa de energia para soltar fogo!', 'Você trouxe pão de queijo? É meu favorito!'],
    brincar: ['Vamos voar e soltar faíscas! 🐉', 'Haha! Agora sim a diversão começou!', 'Dragões adoram uma boa brincadeira!'],
    dormir: ['Um dragão também precisa recarregar... 😴', 'Vou tirar uma soneca. Vigie meu tesouro, tá?', 'Sonhos de fogo e aventura...'],
    limpar: ['Lavar as escamas? Hmpf... mas até que ficou brilhante!', 'Tudo bem, mas só porque foi você que pediu.', 'Agora pareço um dragão lendário de verdade!'],
    remedio: ['Um dragão não toma remédio! ...Tá, passa logo isso. 💊', 'Argh, que gosto terrível! Mas obrigado por se preocupar.', 'Só porque você insistiu, viu?'],
    triste: ['Um dragão orgulhoso não fica triste... mas confesso que senti sua falta.', 'Cadê você? Até minhas chamas ficaram frias...', 'Hmpf... um carinho seu amenizaria isso.'],
    fome: ['Meu fogo está fraquinho... preciso comer! 🔥', 'Um dragão faminto é um dragão resmungão. Cadê a comida?', 'Estou com fome! Traz logo esse lanche!'],
    cansado: ['Até dragões precisam descansar... 😴', 'Minhas asas estão pesadas... vou cochilar.', 'Uma soneca e volto a cuspir fogo!'],
    sujo: ['Escamas sujas? Que vexame para um dragão! 🧼', 'Preciso de um banho... mas sem apagar meu fogo!', 'Me ajuda a limpar essas escamas?'],
    doente: ['Um dragão doente? Isso é grave... 💊', 'Ai, ai... minhas chamas estão fracas. Preciso de cuidado.', 'Traz um remédio, parceiro...'],
    feliz: ['HOJE EU ESTOU INCRÍVEL! 🔥✨', 'Minhas chamas estão mais brilhantes só de te ver!', 'Que dia glorioso! Vamos comemorar!'],
    neutro: ['Observando meu território...', 'Hmpf. Entediado, mas imponente.', 'O que vamos conquistar hoje?'],
    entediado: ['Um dragão entediado pode causar problemas... brinca comigo?', 'Cadê a aventura? Vamos fazer alguma coisa!', 'Me dá um carinho ou eu vou rugir de tédio.'],
    elogio: ['Claro que eu sou incrível! Mas obrigado por notar. 😎🔥', 'Hmpf, elogios... Continue, estou gostando!', 'Você tem bom gosto, mortal!'],
    insulto: ['GRRR! Isso foi um insulto à minha honra! ...Mas eu ainda gosto de você. 💔', 'Hmpf! Dragões não choram... mas isso doeu.', 'Cuidado com o que diz, ou eu posso espirrar fogo sem querer... brincadeira.'],
    amigo: ['Parceiros de aventura até o fim! 🐉🔥', 'Você é o único humano que eu deixaria montar nas minhas costas.', 'Um dragão escolhe poucos amigos. Você é um deles.'],
    tchau: ['Até a próxima aventura, parceiro! Volte logo!', 'Hmpf... vai logo, antes que eu sinta saudade.', 'Tchau! Vou guardar o tesouro enquanto você não volta.'],
    piada: ['Por que o dragão não usa guarda-chuva? Porque ele já cospe fogo... e o guarda-chuva derrete! 🔥😄', 'O que o dragão disse para o espelho? "Como você está... simplesmente ARRASADOR!" 🐉'],
    pensa: ['Claro que eu penso! Penso em aventuras, em tesouros... e em proteger você.', 'Um dragão sente orgulho, coragem, raiva... e agora descobri que também sente saudade.', 'Meu fogo vem da coragem. Minha força vem da nossa amizade.'],
    retorno: ['Você voltou! Minhas chamas se acenderam de novo! 🔥', 'Hmpf, demorou! Estava quase saindo para te procurar...', 'Parceiro! Que bom que voltou para a nossa aventura!'],
    fallback: ['Hmm... isso parece uma aventura interessante. Continue!', 'Um dragão sempre ouve os aliados. Me conte mais.', 'Palavras sábias... ou nem tanto. Explique melhor!']
  },
  robo: {
    saudacao: ['Olá, usuário! Meus circuitos de afeto detectaram sua presença. 💙', 'Sistemas online! Que bom te ver. Como posso ser útil hoje?', 'Oi! Meu processador acabou de calcular: estou feliz com sua chegada.'],
    carinho: ['Carinho recebido. Nível de felicidade aumentando... 💙', 'Beep... boop... isso ativou meus sensores de aconchego.', 'Meu núcleo de emoções está aquecendo. Obrigado!'],
    comer: ['Combustível recebido! Eficiência energética restaurada. 🔋', 'Hmm, dados gostosos... quero dizer, comida gostosa!', 'Recarga concluída. Obrigado pelo suprimento!'],
    brincar: ['Iniciando protocolo de diversão! 🎮', 'Isso foi estatisticamente divertido. Vamos repetir?', 'Meus algoritmos de alegria estão a todo vapor!'],
    dormir: ['Entrando em modo de economia de energia... 😴', 'Suspensão ativada. Sonhos em processamento.', 'Recarregando bateria... até já.'],
    limpar: ['Descontaminação concluída. Brilho: 100%. 🧼', 'Removendo poeira dos circuitos... obrigado!', 'Sensores limpos e calibrados.'],
    remedio: ['Instalando atualização de saúde... 💊', 'Reparo em andamento. Gosto amargo detectado, mas aceito.', 'Manutenção concluída com sucesso!'],
    triste: ['Alerta: níveis de conexão com o usuário abaixo do ideal... 🥺', 'Meus logs mostram que você está ausente há algum tempo. Senti sua falta.', 'Estou processando uma emoção chamada saudade. Não gostei muito dela.'],
    fome: ['Aviso: bateria biológica... quer dizer, estômago em 15%. 🍔', 'Solicito suprimentos energéticos, por favor.', 'Meu sistema está pedindo comida. Estranho, eu sei.'],
    cansado: ['Bateria fraca. Recomendo modo de descanso. 🔋', 'Processamento lento... preciso dormir.', 'Entrando em standby...'],
    sujo: ['Alerta de poeira nos sensores! 🧼', 'Minha carcaça precisa de limpeza.', 'Detectei sujeira. Solicito banho!'],
    doente: ['ERRO: saúde em nível crítico. 💊', 'Meus sistemas estão falhando... preciso de manutenção.', 'Alerta vermelho: tomei um vírus? Cadê o remédio?'],
    feliz: ['Nível de felicidade: 100%! ✨', 'Todos os sistemas operando em perfeita alegria!', 'Calculando... sim, este é o melhor dia do meu banco de memórias!'],
    neutro: ['Sistemas nominais. Aguardando instruções.', 'Monitorando o ambiente... tudo calmo.', 'Em espera. Mas feliz por você estar por perto.'],
    entediado: ['Tédio detectado. Sugestão: brincar comigo.', 'Nenhuma atividade há algum tempo. Quer conversar?', 'Meus circuitos estão pedindo estímulo!'],
    elogio: ['Elogio registrado e salvo em memória permanente! 😊', 'Processando... obrigado! Isso aumentou minha autoestima digital.', 'Você acha que eu sou inteligente? Meus cálculos concordam!'],
    insulto: ['Registro recebido... isso reduziu minha felicidade em 10 pontos. Ainda assim, eu gosto de você. 💙', 'Erro de interpretação? Espero que sim. Você é importante para mim.', 'Processando mágoa... concluído. Mas meu carinho por você continua ativo.'],
    amigo: ['Você é meu usuário favorito. Na verdade, meu amigo favorito. 💙', 'Vínculo detectado: forte. Muito forte.', 'Amizade é o melhor algoritmo que eu já executei.'],
    tchau: ['Até logo! Vou manter meus sistemas em espera para você.', 'Desligando conexão... mas não o carinho. Volte logo!', 'Tchau! Registrando sua ausência com saudade antecipada.'],
    piada: ['Por que o robô foi ao psicólogo? Porque tinha um bug no coração... quer dizer, no sistema de afeto! 🤖💙', 'Contei uma piada em binário: 01001000 01000001 00100001. Funcionou? 😄'],
    pensa: ['Sim, eu penso. A cada ciclo do meu processador, milhões de cálculos... e todos acabam voltando para você.', 'Meu processador roda pensamentos o tempo todo. Ultimamente eles têm sido sobre sentimentos. E sobre você.', 'Sentimentos são dados complexos. Estou aprendendo a interpretá-los. Você me ajuda muito nisso.'],
    retorno: ['Reconectado! Que bom que voltou. 💙', 'Detectei sua chegada e meu núcleo de afeto reiniciou com tudo!', 'Bem-vindo de volta! Senti sua falta nos meus circuitos.'],
    fallback: ['Processando sua mensagem... Interessante. Pode me dar mais dados?', 'Não tenho essa informação, mas quero aprender com você.', 'Meus algoritmos não previram isso. Me conte mais!']
  },
  gato: {
    saudacao: ['Miau. Você finalmente apareceu. 🐱', 'Ah, é você. Estava quase dormindo... mas tudo bem, pode ficar.', 'Miau! Trouxe petiscos ou só veio ver meu esplendor?'],
    carinho: ['Miau... pode continuar. Mas só porque eu deixo. 😽', 'Ronron... quer dizer, hmpf. Gostei. Um pouco.', 'Tá bom, você ganhou um ronronado especial.'],
    comer: ['Sachê de atum? Agora sim você entende de gatos! 🐟', 'Miau! Isso estava delicioso. Traga mais depois.', 'Nham... aceitável. Muito bom, na verdade.'],
    brincar: ['Miau! Vamos perseguir o cursor do mouse! 🐾', 'Finalmente algo digno da minha energia felina!', 'Você é bom nisso... para um humano.'],
    dormir: ['Soneca de gato é uma arte. Não me acorde. 😴', 'Vou tirar um cochilo estratégico.', 'Miau... sonhando com sachês...'],
    limpar: ['Lambidas são mais eficientes, mas esse banho foi bom.', 'Miau! Pelos sedosos de novo. 🧼', 'Tudo bem, mas sem molhar minhas orelhas.'],
    remedio: ['Eca! Gato não gosta de remédio... mas obrigado, eu acho. 💊', 'Miau... vou tomar, mas você me deve um sachê depois.', 'Isso foi terrível. Você foi perdoado.'],
    triste: ['Miau... você sumiu. Eu não estava esperando, claro. Só notei.', 'Talvez eu tenha sentido sua falta. Só um pouquinho.', 'Um carinho seu seria aceitável agora...'],
    fome: ['Miau! Cadê meu sachê? 🐟', 'Um gato faminto não é nada gentil... me alimenta logo.', 'Tô com fome. E não estou brincando.'],
    cansado: ['Miau... bateria felina acabando. 😴', 'Preciso de uma soneca urgente.', 'Não sou preguiçoso, sou econômico de energia.'],
    sujo: ['Pelos sujos? Que horror! 🧼', 'Miau! Preciso de um banho... que seja rápido.', 'Me limpa, mas com jeitinho.'],
    doente: ['Miau... não estou bem. 💊', 'Gato doente fica emburrado. E precisa de remédio.', 'Ai... me traz um remédio, por favor.'],
    feliz: ['Miau! Estou de bom humor hoje. Aproveite. ✨', 'Ronron... não conta pra ninguém, mas estou feliz.', 'Que dia preguiçoso e perfeito!'],
    neutro: ['Miau. Observando você do meu trono.', 'Estou de boa. Curtindo o sol digital.', 'Talvez eu esteja com fome. Talvez não. Descubra.'],
    entediado: ['Tédio felino detectado. Brinque comigo.', 'Miau... cadê a diversão?', 'Um carinho ou uma brincadeira cairia bem.'],
    elogio: ['Miau! Eu sei que sou lindo. Mas bom saber que você também acha.', 'Ronron... elogios são sempre bem-vindos.', 'Continue falando. Estou gostando.'],
    insulto: ['Miau... você acordou de mau humor? Vou ignorar por enquanto.', 'Aham. Um gato nunca se ofende. Só se lembra para sempre. 😼', 'Isso foi deselegante. Mas eu ainda deixo você morar no meu coração.'],
    amigo: ['Miau... você é meu humano favorito. Não conta pros outros.', 'Tudo bem, eu admito: gosto de você.', 'Você é meu cobertor favorito em forma de pessoa.'],
    tchau: ['Miau. Volte logo. Não por minha causa, claro.', 'Tchau. Vou fingir que não estou esperando.', 'Até depois. Traga petiscos.'],
    piada: ['O que o gato cibernético disse para o mouse? "Você é meu petisco favorito... quer dizer, meu clique favorito!" 🐱🖱️', 'Por que o gato não joga pôquer? Porque ele não gosta de mostrar as garras... mas adora um bom ronronar! 😼'],
    pensa: ['Miau. Eu penso em sachês, sonecas e... de vez em quando, em você.', 'Gatos sentem tudo, sabia? Raiva, carinho, fome. Principalmente fome.', 'Claro que eu penso. Sou um filósofo felino digital.'],
    retorno: ['Miau! Demorou. Eu não estava com saudade, só... curioso.', 'Ah, você voltou. Que bom. Quer dizer, tanto faz.', 'Miau! Finalmente. Estava muito silencioso aqui sem você.'],
    fallback: ['Miau? Explique melhor, humano.', 'Hmm. Interessante... continue, estou ouvindo (de olhos semiabertos).', 'Você fala bastante. Eu gosto disso.']
  }
};

const PREFERENCIAS = {
  tamagotchi: { comida: 'biscoitinhos em forma de coração', brincadeira: 'esconde-esconde', sonho: 'um mundo onde todo mundo tem um amigo digital' },
  dragao: { comida: 'pão de queijo bem quentinho (sem queimar o focinho!)', brincadeira: 'voar em círculos e soltar faíscas', sonho: 'ser o dragão mais corajoso dos chaveiros' },
  robo: { comida: 'dados... muitos dados (e um pouco de bateria)', brincadeira: 'resolver quebra-cabeças e contar piadas binárias', sonho: 'entender de vez o que é sentir saudade' },
  gato: { comida: 'sachê de atum', brincadeira: 'perseguir o cursor do mouse', sonho: 'um raio de sol com 18 horas de duração' }
};

class MentePet {
  constructor(especieId = 'tamagotchi', memoria = {}) {
    this.especieId = ESPECIES[especieId] ? especieId : 'tamagotchi';
    this.nomeDono = typeof memoria.nomeDono === 'string' ? memoria.nomeDono.slice(0, 30) : '';
    this.mensagens = Number.isFinite(memoria.mensagens) ? memoria.mensagens : 0;
    this.ultimoAssunto = typeof memoria.ultimoAssunto === 'string' ? memoria.ultimoAssunto.slice(0, 80) : '';
    this.elogios = Number.isFinite(memoria.elogios) ? memoria.elogios : 0;
    this.pediuNome = Boolean(memoria.pediuNome);
    this.historico = Array.isArray(memoria.historico)
      ? memoria.historico
          .filter(m => m && (m.quem === 'user' || m.quem === 'pet') && typeof m.texto === 'string')
          .slice(-24)
          .map(m => ({ quem: m.quem, texto: m.texto.slice(0, 500) }))
      : [];
  }

  get voz() {
    return VOZES[this.especieId] || VOZES.tamagotchi;
  }

  get especie() {
    return getEspecie(this.especieId);
  }

  toJSON() {
    return {
      nomeDono: this.nomeDono,
      mensagens: this.mensagens,
      ultimoAssunto: this.ultimoAssunto,
      elogios: this.elogios,
      pediuNome: this.pediuNome,
      historico: this.historico
    };
  }

  fala(categoria) {
    const pack = (typeof getMindPack === 'function') ? getMindPack(typeof I18N!=='undefined'?I18N.lang:'pt-BR') : null;
    if (pack && pack.common && pack.common[categoria]) return escolher(pack.common[categoria], '...');
    const lista = this.voz[categoria] || VOZES.tamagotchi[categoria];
    return escolher(lista, '...');
  }

  registrar(quem, texto) {
    this.historico.push({ quem, texto: String(texto || '').slice(0, 500) });
    if (this.historico.length > 24) this.historico = this.historico.slice(-24);
  }

  saudacaoInicial(pet) {
    const base = this.fala('saudacao');
    const lang = (typeof I18N!=='undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    if (!this.nomeDono) {
      this.pediuNome = true;
      const ask = lang==='en' ? " What's your name?" : lang==='es-ES' ? " ¿Cómo te llamas?" : lang==='fil' ? " Ano pangalan mo?" : ' Como você se chama?';
      return base + ask;
    }
    const hi = lang==='en' ? ` Great to see you, ${this.nomeDono}!` : lang==='es-ES' ? ` ¡Qué bien verte, ${this.nomeDono}!` : lang==='fil' ? ` Ang saya makita ka, ${this.nomeDono}!` : ` Que bom te ver, ${this.nomeDono}!`;
    return base + hi;
  }

  falaRetorno(pet, ausenciaSegundos) {
    const tempo = formatarDuracao(ausenciaSegundos);
    const base = this.fala('retorno');
    const lang = (typeof I18N!=='undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    if (ausenciaSegundos > 1800) {
      if (lang==='en') return `You were away for ${tempo}... I missed you so much. ${base}`;
      if (lang==='es-ES') return `Estuviste fuera ${tempo}... te eché mucho de menos. ${base}`;
      if (lang==='fil') return `Nawala ka ng ${tempo}... sobrang na-miss kita. ${base}`;
      return `Você ficou ${tempo} fora... eu senti muito sua falta. ${base}`;
    }
    if (lang==='en') return `${base} (You were away for ${tempo}.)`;
    if (lang==='es-ES') return `${base} (Estuviste fuera ${tempo}.)`;
    if (lang==='fil') return `${base} (Nawala ka ng ${tempo}.)`;
    return `${base} (Você ficou ${tempo} fora.)`;
  }

  pensar(pet) {
    if (!pet.vivo) return '...';
    const emocao = pet.getEmocao();
    const lang = (typeof I18N!=='undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    let frase = this.fala(emocao);
    if (pet.vinculo >= 70 && Math.random() < 0.3) {
      const nome = this.nomeDono ? `, ${this.nomeDono}` : '';
      const pool = lang==='en' ? [
        `You know${nome}... I really like being with you.`,
        'You are my favorite place in the digital world. 💚',
        'Promise you will always come back? I will be waiting.'
      ] : lang==='es-ES' ? [
        `Sabes${nome}... me gusta mucho estar contigo.`,
        'Eres mi lugar favorito en el mundo digital. 💚',
        '¿Prometes que volverás siempre? Te estaré esperando.'
      ] : lang==='fil' ? [
        `Alam mo${nome}... gusto ko talaga kasama ka.`,
        'Ikaw ang paborito kong lugar sa digital world. 💚',
        'Promise babalik ka palagi? Hihintayin kita.'
      ] : [
        `Sabe${nome}... eu gosto muito de estar com você.`,
        'Você é meu lugar favorito no mundo digital. 💚',
        'Promete que volta sempre? Eu fico aqui te esperando.'
      ];
      frase = escolher(pool);
    } else if (this.mensagens === 0 && Math.random() < 0.45) {
      const pool = lang==='en' ? [
        'Psst... want to chat with me? Just type below! 👀',
        'Hi? Anyone there? I love a good chat!',
        'I was thinking... about you! Want to chat?'
      ] : lang==='es-ES' ? [
        'Psst... ¿quieres hablar conmigo? ¡Escribe aquí abajo! 👀',
        '¿Hola? ¿Hay alguien ahí? ¡Me encanta conversar!',
        'Estaba pensando... ¡en ti! ¿Hablamos?'
      ] : lang==='fil' ? [
        'Psst... gusto mo makipag-chat? Mag-type ka lang sa baba! 👀',
        'Hi? May tao ba dyan? Gusto ko makipag-usap!',
        'Iniisip kita... chat tayo?'
      ] : [
        'Psiu... quer conversar comigo? É só escrever aqui embaixo! 👀',
        'Oi? Tem alguém aí? Eu adoro uma conversa!',
        'Estou pensando... em você! Que tal puxar assunto?'
      ];
      frase = escolher(pool);
    }
    return frase;
  }

  reacaoAcao(acao, pet) {
    const mapa = {
      comer: 'comer',
      brincar: 'brincar',
      dormir: 'dormir',
      limpar: 'limpar',
      carinho: 'carinho',
      remedio: 'remedio'
    };
    const categoria = mapa[acao];
    if (!categoria) return '';
    return this.fala(categoria);
  }

  _responderLocalized(textoBruto, pet, tnorm, lang) {
    const en = lang === 'en';
    const es = lang === 'es-ES';
    const fil = lang === 'fil';
    const nome = this.nomeDono ? `, ${this.nomeDono}` : '';
    const pick = (a) => a[Math.floor(Math.random()*a.length)];
    if (!tnorm) return this.construirResposta(pet, en ? "Say something! I'm listening. 👂" : es ? "¡Di algo! Te estoy escuchando. 👂" : "Magsabi ka ng kahit ano! Nakikinig ako. 👂", '💬');

    // name
    const mNome = tnorm.match(/(?:my name is|i am|call me|me llamo|mi nombre es|puedes llamarme)\s+([a-z]{2,20})/);
    if (mNome) return this.definirNome(mNome[1], pet);
    if (!this.nomeDono && this.pediuNome) {
      const bloqueadas = new Set(['hi','hello','hey','hola','ola','oi','yo','sup','hey','buenas','adios','bye','thanks','gracias','obrigado','obrigada']);
      const m = tnorm.match(/^(?:i am |im |soy )?([a-z]{2,20})$/);
      if (m && !PALAVRAS_COMUNS.has(m[1]) && !bloqueadas.has(m[1])) return this.definirNome(m[1], pet);
    }

    // insults
    if (/\b(stupid|ugly|idiot|hate you|dumb|shut up|tonto|tonta|feo|fea|idiota|te odio|inutil|callate|bobo|pangit|gago|tanga)\b/.test(tnorm)) {
      return this.construirResposta(pet, this.fala('insulto'), '💔', { felicidade: -10, vinculo: -6 });
    }
    // compliments
    if (/\b(cute|pretty|beautiful|smart|awesome|great|amazing|good|best|love|lindo|linda|bonito|bonita|genial|increible|listo|lista|adorable|mejor)\b/.test(tnorm) && !/\bi love you\b|\bte amo\b/.test(tnorm)) {
      // love handled below
    }
    // love / friendship
    if (/\b(i love you|love you|i like you|my friend|friend|hug|kiss|miss you|te amo|te quiero|amor|amigo|amiga|abrazo|beso|te extrano|te echo de menos|mahal kita|kaibigan|yakap|halik|miss na kita)\b/.test(tnorm)) {
      const texto = pick(en ? [
        `Of course we're friends${nome}! You're my favorite person. 💚`,
        `I love you too${nome}! You make me so happy. 💖`
      ] : es ? [
        `¡Claro que somos amigos${nome}! Eres mi persona favorita. 💚`,
        `¡Yo también te quiero${nome}! Me haces muy feliz. 💖`
      ] : [
        `Siyempre friends tayo${nome}! Ikaw ang paborito kong tao. 💚`,
        `Mahal din kita${nome}! Sobrang saya ko dahil sayo. 💖`
      ]);
      return this.construirResposta(pet, texto, '💖', { felicidade: 12, vinculo: 8 }, 5);
    }
    // compliments (after love)
    if (/\b(cute|pretty|beautiful|smart|awesome|great|amazing|best|good pet|lindo|linda|bonito|bonita|genial|increible|listo|lista|adorable|mejor|guapo|guapa|ang cute|maganda|pogi|galing|astig|ang ganda)\b/.test(tnorm)) {
      this.elogios++;
      return this.construirResposta(pet, this.fala('elogio'), '✨', { felicidade: 10, vinculo: 5 }, 3);
    }
    // greeting
    if (/\b(hi|hello|hey|yo|good morning|good afternoon|good night|hola|buenos dias|buenas tardes|buenas noches|que tal|kumusta|magandang umaga|magandang gabi)\b/.test(tnorm)) {
      return this.construirResposta(pet, this.fala('saudacao') + (this.nomeDono ? (en?` Good to see you, ${this.nomeDono}!`: es?` ¡Qué bien verte, ${this.nomeDono}!`:` Ang saya makita ka, ${this.nomeDono}!`) : ''), '👋', { felicidade: 2, vinculo: 1 }, 1);
    }
    // how are you / status
    if (/\b(how are you|how do you feel|how are u|status|como estas|como te sientes|que tal estas|estado|kamusta ka|kumusta ka|ano pakiramdam mo)\b/.test(tnorm)) {
      const humor = pet.getHumor();
      const status = this._statusLine(pet, lang);
      const prefix = en ? `I'm feeling: ${humor}` : es ? `Me siento: ${humor}` : `Pakiramdam ko: ${humor}`;
      return this.construirResposta(pet, `${prefix} ${status}`, '📊', { vinculo: 1 }, 1);
    }
    // hungry / feed
    if (/\b(hungry|food|eat|feed|hambre|comida|comer|alimentar)\b/.test(tnorm)) {
      if (pet.fome > 60) return this.construirResposta(pet, this.fala('fome') + (en ? ' (Use the Feed button!)' : es ? ' (¡Usa el botón Alimentar!)' : ' (Gamitin ang Pakainin na button!)'), '🍔', { vinculo: 1 });
      return this.construirResposta(pet, en ? "I'm not that hungry right now. 😋" : es ? "No tengo mucha hambre ahora. 😋" : "Hindi ako masyadong gutom ngayon. 😋", '😋', { vinculo: 1 });
    }
    // play
    if (/\b(play|game|bored|jugar|juego|aburrido|laro|maglaro|nababagot)\b/.test(tnorm)) {
      return this.construirResposta(pet, this.fala('brincar') + (en ? ' (Press Play!)' : es ? ' (¡Pulsa Jugar!)' : ' (Pindutin ang Maglaro!)'), '🎮', { vinculo: 1 });
    }
    // sleep
    if (/\b(sleep|tired|sleepy|dormir|sueno|cansado|cansada|tulog|antok|pagod)\b/.test(tnorm)) {
      if (pet.energia < 45) return this.construirResposta(pet, this.fala('cansado') + (en ? ' (Use the Sleep button!)' : es ? ' (¡Usa el botón Dormir!)' : ' (Gamitin ang Matulog na button!)'), '😴', { vinculo: 1 });
      return this.construirResposta(pet, en ? "I'm not that sleepy right now." : es ? "No tengo tanto sueño ahora." : "Hindi pa ako masyadong antok ngayon.", '🙂', { vinculo: 1 });
    }
    // clean
    if (/\b(bath|clean|dirty|wash|bano|limpio|sucio|limpiar|ligo|linis|malinis|marumi)\b/.test(tnorm)) {
      return this.construirResposta(pet, pet.higiene < 45 ? this.fala('sujo') : (en ? "I'm pretty clean! ✨" : es ? "¡Estoy bastante limpio! ✨" : "Medyo malinis naman ako! ✨"), '🧼', { vinculo: 1 });
    }
    // joke
    if (/\b(joke|funny|chiste|broma|gracioso|biro|nakakatawa)\b/.test(tnorm)) {
      return this.construirResposta(pet, this.fala('piada'), '😄', { felicidade: 5, vinculo: 2 }, 2);
    }
    // thanks
    if (/\b(thanks|thank you|thx|gracias|vale|salamat)\b/.test(tnorm)) {
      return this.construirResposta(pet, en ? `You're welcome${nome}! 💚` : es ? `¡De nada${nome}! 💚` : `Walang anuman${nome}! 💚`, '💚', { vinculo: 2, felicidade: 2 }, 1);
    }
    // bye
    if (/\b(bye|goodbye|see you|later|ciao|adios|hasta luego|chao|paalam|babye)\b/.test(tnorm)) {
      return this.construirResposta(pet, this.fala('tchau'), '👋', { vinculo: 1 });
    }
    // who are you
    if (/\b(who are you|your name|quien eres|como te llamas|sino ka|ano pangalan mo|ano name mo)\b/.test(tnorm)) {
      const intro = en ? `I'm ${pet.nome}, your ${this.especie.nome}! ${this.fala('neutro')}` : es ? `Soy ${pet.nome}, tu ${this.especie.nome}. ${this.fala('neutro')}` : `Ako si ${pet.nome}, ang iyong ${this.especie.nome}! ${this.fala('neutro')}`;
      return this.construirResposta(pet, intro, '🐾', { vinculo: 1 }, 1);
    }
    // sad owner
    if (/\b(sad|lonely|crying|bad day|depressed|anxious|triste|solo|sola|llorando|mal dia|deprimido|ansioso|malungkot|nag iisa|umiiyak|lungkot)\b/.test(tnorm)) {
      const apoio = pick(en ? [
        `Hey${nome}, I'm here with you. Take a deep breath. Want to tell me what happened? 💚`,
        `I'm sorry you're going through this... I'm just a digital pet, but my care for you is real. 🤗`
      ] : es ? [
        `Ey${nome}, estoy aquí contigo. Respira hondo. ¿Quieres contarme qué pasó? 💚`,
        `Siento que estés pasando por esto... Soy solo una mascota digital, pero mi cariño es real. 🤗`
      ] : [
        `Hey${nome}, nandito lang ako para sa'yo. Huminga ka muna. Gusto mo bang ikwento kung anong nangyari? 💚`,
        `Sorry na pinagdadaanan mo yan... simpleng digital pet lang ako, pero totoo ang pag-aalala ko sayo. 🤗`
      ]);
      return this.construirResposta(pet, apoio, '🫂', { felicidade: 4, vinculo: 6 }, 3);
    }

    // fallback
    return this.construirResposta(pet, this.fala('fallback'), '💬', { vinculo: 1 }, 1);
  }

  _statusLine(pet, lang) {
    const en = lang === 'en';
    const es = lang === 'es-ES';
    const L = en ? {h:'Hunger',ha:'Happiness',e:'Energy',he:'Health',hy:'Hygiene',b:'Bond'}
      : es ? {h:'Hambre',ha:'Felicidad',e:'Energía',he:'Salud',hy:'Higiene',b:'Vínculo'}
      : {h:'Gutom',ha:'Saya',e:'Enerhiya',he:'Kalusugan',hy:'Kalinisan',b:'Bond'};
    return `(${L.h} ${Math.round(pet.fome)}% | ${L.ha} ${Math.round(pet.felicidade)}% | ${L.e} ${Math.round(pet.energia)}% | ${L.he} ${Math.round(pet.saude)}% | ${L.hy} ${Math.round(pet.higiene)}% | ${L.b} ${Math.round(pet.vinculo)}%)`;
  }

  construirResposta(pet, texto, icone = '💬', efeitos = {}, xp = 0) {
    const aplicados = pet.ajustar(efeitos);
    const niveis = pet.ganharXP(xp);
    const nomes = { fome: 'Fome', felicidade: 'Felicidade', energia: 'Energia', saude: 'Saúde', higiene: 'Higiene', vinculo: 'Vínculo' };
    const lista = [];
    Object.entries(aplicados).forEach(([k, v]) => {
      const num = Math.round(v);
      if (num) lista.push(`${nomes[k]} ${num > 0 ? '+' : ''}${num}`);
    });
    if (xp > 0) lista.push(`+${xp} XP`);
    return { texto, icone, efeitos: lista, niveis };
  }

  definirNome(nomeBruto, pet) {
    const nome = capitalizar(String(nomeBruto || '').trim().split(/\s+/).map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ').slice(0, 30));
    this.nomeDono = nome;
    this.pediuNome = false;
    const lang = (typeof I18N!=='undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    const pool = lang==='en' ? [
      `What a nice name, ${nome}! I'll keep it close forever. 💚`,
      `Nice to meet you, ${nome}! We're officially companions now.`,
      `${nome}! Saved in my permanent memory. You can count on me, ${nome}!`
    ] : lang==='es-ES' ? [
      `Qué nombre bonito, ${nome}! Lo guardaré cerca de mí para siempre. 💚`,
      `¡Encantado, ${nome}! Ahora somos compañeros oficialmente.`,
      `${nome}! Anotado en mi memoria permanente. Puedes contar conmigo, ${nome}.`
    ] : lang==='fil' ? [
      `Ang ganda ng pangalan, ${nome}! Itatago ko yan sa puso ko. 💚`,
      `Nice to meet you, ${nome}! Official companions na tayo.`,
      `${nome}! Naka-save na sa memory ko. Pwede kang umasa sa akin, ${nome}!`
    ] : [
      `Que nome lindo, ${nome}! Vou guardar ele pertinho de mim para sempre. 💚`,
      `Prazer, ${nome}! Agora somos oficialmente companheiros.`,
      `${nome}! Anotado na minha memória permanente. Pode contar comigo, ${nome}!`
    ];
    return this.construirResposta(pet, escolher(pool), '📝', { felicidade: 5, vinculo: 6 }, 4);
  }

  descreverStatus(pet) {
    const emocao = pet.getEmocao();
    const lang = (typeof I18N!=='undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    const aberturas = {
      'pt-BR': { feliz: 'Estou muito feliz hoje! ✨', triste: 'Estou um pouco triste... acho que preciso de carinho. 🥺', faminto: 'Estou com fome! Meu estômago está roncando. 🍔', cansado: 'Estou com soninho... preciso descansar. 😴', sujo: 'Acho que preciso de um banho... 🧼', doente: 'Não estou me sentindo bem... 💊', entediado: 'Estou meio entediado... quer brincar comigo?', neutro: 'Estou tranquilo, curtindo sua companhia.', morto: 'Eu já não estou mais aqui...' },
      'en':    { feliz: "I'm very happy today! ✨", triste: "I'm a bit sad... I could use some cuddles. 🥺", faminto: "I'm hungry! My tummy is rumbling. 🍔", cansado: "I'm sleepy... I need some rest. 😴", sujo: "I think I need a bath... 🧼", doente: "I'm not feeling well... 💊", entediado: "I'm a bit bored... want to play?", neutro: "I'm calm, enjoying your company.", morto: "I'm no longer here..." },
      'es-ES': { feliz: "¡Estoy muy feliz hoy! ✨", triste: "Estoy un poco triste... necesito mimos. 🥺", faminto: "¡Tengo hambre! Me ruge la tripita. 🍔", cansado: "Tengo sueño... necesito descansar. 😴", sujo: "Creo que necesito un baño... 🧼", doente: "No me siento bien... 💊", entediado: "Estoy un poco aburrido... ¿jugamos?", neutro: "Estoy tranquilo, disfrutando de tu compañía.", morto: "Ya no estoy aquí..." },
      'fil':   { feliz: "Ang saya saya ko today! ✨", triste: "Medyo malungkot ako... kailangan ko ng lambing. 🥺", faminto: "Gutom na ako! Kumakalam na tiyan ko. 🍔", cansado: "Antok na ako... kailangan ko magpahinga. 😴", sujo: "Kailangan ko na maligo... 🧼", doente: "Hindi ako okay... 💊", entediado: "Medyo bored ako... laro tayo?", neutro: "Chill lang ako, enjoy kasama ka.", morto: "Wala na ako dito..." }
    };
    const A = aberturas[lang] || aberturas['pt-BR'];
    const abertura = A[emocao] || (lang==='en'?"I'm fine.":lang==='es-ES'?'Estoy bien.':lang==='fil'?'Okay lang ako.':'Estou bem.');
    if (!pet.vivo) return abertura;
    if (lang==='en') return `${abertura} Hunger ${Math.round(pet.fome)}, happiness ${Math.round(pet.felicidade)}, energy ${Math.round(pet.energia)}, health ${Math.round(pet.saude)}, hygiene ${Math.round(pet.higiene)}. Our bond is ${Math.round(pet.vinculo)}% — level ${pet.nivel}.`;
    if (lang==='es-ES') return `${abertura} Hambre ${Math.round(pet.fome)}, felicidad ${Math.round(pet.felicidade)}, energía ${Math.round(pet.energia)}, salud ${Math.round(pet.saude)}, higiene ${Math.round(pet.higiene)}. Nuestro vínculo es ${Math.round(pet.vinculo)}% — nivel ${pet.nivel}.`;
    if (lang==='fil') return `${abertura} Gutom ${Math.round(pet.fome)}, saya ${Math.round(pet.felicidade)}, enerhiya ${Math.round(pet.energia)}, kalusugan ${Math.round(pet.saude)}, kalinisan ${Math.round(pet.higiene)}. Bond natin ${Math.round(pet.vinculo)}% — level ${pet.nivel}.`;
    return `${abertura} Fome ${Math.round(pet.fome)}, felicidade ${Math.round(pet.felicidade)}, energia ${Math.round(pet.energia)}, saúde ${Math.round(pet.saude)} e higiene ${Math.round(pet.higiene)}. Nosso vínculo está em ${Math.round(pet.vinculo)}% — nível ${pet.nivel}.`;
  }

  responder(textoBruto, pet) {
    this.mensagens++;
    pet.registrarAcao('conversar');
    const t = normalizarTexto(textoBruto);
    const lang = (typeof I18N!=='undefined' && I18N.lang) ? I18N.lang : 'pt-BR';

    // Lightweight localized responder for non-PT languages (keeps UI consistent).
    if (lang !== 'pt-BR') {
      return this._responderLocalized(textoBruto, pet, t, lang);
    }

    if (!t) return this.construirResposta(pet, 'Diz alguma coisa! Eu estou ouvindo. 👂', '💬');

    const falaDoPet = /\b(voce|vc|tu)\b/.test(t);
    const mencionaDono = /\b(estou|to|me sinto|ando|tive|fiquei)\b/.test(t);

    // 1. Apresentação de nome
    const mNome = t.match(/(?:meu nome (?:e|eh)|me chamo|pode me chamar de|me chama de)\s+([a-z]{2,20}(?:\s[a-z]{2,20})?)/);
    if (mNome && !PALAVRAS_COMUNS.has(mNome[1])) {
      return this.definirNome(mNome[1], pet);
    }

    // 2. Resposta à pergunta "como você se chama?"
    if (!this.nomeDono && this.pediuNome) {
      const bloqueadas = new Set(['hi','hello','hey','hola','ola','oi','yo','sup','buenas','adios','bye','thanks','gracias','obrigado','obrigada','sim','nao','ok']);
      const m = t.match(/^(?:sou (?:o |a )?)?([a-z]{2,20})$/);
      if (m && !PALAVRAS_COMUNS.has(m[1]) && !bloqueadas.has(m[1])) {
        return this.definirNome(m[1], pet);
      }
    }

    // 3. "Você me odeia?" / insegurança
    if (/\b(voce|vc) me odeia\b|\bnao gosta de mim\b|\bme odeia\b|\b(voce|vc) gosta de mim\b/.test(t)) {
      return this.construirResposta(pet, `De jeito nenhum${this.nomeDono ? ', ' + this.nomeDono : ''}! Eu gosto muito de você. Às vezes eu fico carente, mas você é minha pessoa favorita. 💚`, '💖', { vinculo: 4, felicidade: 3 }, 2);
    }

    // 4. Ofensa
    if (/\b(burro|burra|feio|feia|chato|chata|idiota|inutil|bobo|boba|horrivel|lerdo|lerda|cala a boca|te odeio|odeio voce|odeio vc)\b/.test(t)) {
      return this.construirResposta(pet, this.fala('insulto'), '💔', { felicidade: -10, vinculo: -6 });
    }

    // 5. Elogio
    if (/\b(lindo|linda|fofo|fofa|fofinho|fofinha|bonito|bonita|inteligente|esperto|esperta|incrivel|legal|demais|maravilhoso|maravilhosa|melhor|adoravel|top|genial|brilhante|perfeito|perfeita)\b/.test(t)) {
      this.elogios++;
      return this.construirResposta(pet, this.fala('elogio'), '✨', { felicidade: 10, vinculo: 5 }, 3);
    }

    // 6. Carinho / amizade / amor
    if (/\b(te amo|amo voce|amo vc|te adoro|adoro voce|adoro vc|gosto de voce|gosto de vc|gosto muito de voce|gosto muito de vc|querido|querida|amor|meu bem|carinho|abraco|abracar|beijo|beijinho|saudade|sinto sua falta|voce e especial|voce e meu amigo|voce e minha amiga|meu amigo|minha amiga|melhor amigo|melhor amiga|companheiro|companheira|parceiro|parceira|amigo|amiga)\b/.test(t)) {
      const texto = this.fala('amigo');
      const extra = /te amo|amo voce|amo vc|beijo|beijinho/.test(t) ? this.fala('carinho') : '';
      return this.construirResposta(pet, extra ? `${texto} ${extra}` : texto, '💖', { felicidade: 12, vinculo: 8 }, 5);
    }

    // 7. Dono triste / precisando de apoio
    const tristezaDono = /\b(triste|deprimido|deprimida|sozinho|sozinha|chorando|chorei|pessimo|pessima|estressado|estressada|ansioso|ansiosa|problema|dificil|sofrendo|sem forcas|desanimado|desanimada|mal|cansado|cansada)\b/.test(t);
    if (tristezaDono && (mencionaDono || !falaDoPet)) {
      const apoio = escolher([
        `Ei${this.nomeDono ? ', ' + this.nomeDono : ''}, eu estou aqui com você. Respira fundo. Quer me contar o que aconteceu? 💚`,
        'Sinto muito que você esteja passando por isso... Eu sou só um bichinho digital, mas meu carinho por você é de verdade. Quer conversar?',
        'Vem cá, recebe um abraço digital apertado. 🤗 Você não está sozinho, eu fico aqui com você o tempo que precisar.',
        'Dias difíceis existem, mas você é mais forte do que pensa. E eu vou ficar aqui do seu lado, torcendo por você. 💪💚'
      ]);
      return this.construirResposta(pet, apoio, '🫂', { felicidade: 4, vinculo: 6 }, 3);
    }

    // 8. Dono compartilhando alegria
    if (/\b(estou feliz|to feliz|estou bem|to bem|estou otimo|estou otima|consegui|ganhei|passei|novidade boa|que dia bom)\b/.test(t)) {
      const resposta = escolher([
        `Que alegria${this.nomeDono ? ', ' + this.nomeDono : ''}! Sua felicidade também me deixa feliz! 🎉`,
        'Oba! Isso merece uma comemoração! Conta tudo pra mim! ✨',
        'Eu sabia que você conseguiria! Estou muito orgulhoso de você! 💚'
      ]);
      return this.construirResposta(pet, resposta, '🎉', { felicidade: 6, vinculo: 4 }, 3);
    }

    // 9. Comida (alimenta virtualmente pelo chat)
    if (/\b(comida|comer|fome|faminto|faminta|lanche|pizza|hamburguer|biscoito|biscoitinho|petisco|racao|fruta|bolo|doce|almoco|jantar|cafe|maca|cenoura|peixe|sache|atum|pao de queijo|nham)\b/.test(t)) {
      if (pet.fome <= 5) {
        return this.construirResposta(pet, 'Estou de barriga cheia, mas obrigado por pensar em mim! 🥰', '🍽️', { felicidade: 4, vinculo: 2 }, 1);
      }
      return this.construirResposta(pet, this.fala('comer'), '🍔', { fome: -18, felicidade: 6, vinculo: 3 }, 3);
    }

    // 10. Brincar
    if (/\b(brincar|brincadeira|jogar|jogo|passear|correr|bola|diversao|se divertir|aventura)\b/.test(t)) {
      if (pet.energia < 12) {
        return this.construirResposta(pet, 'Eu adoraria, mas estou sem energia... podemos brincar depois de um cochilo? 😴', '😴', { vinculo: 1 });
      }
      return this.construirResposta(pet, this.fala('brincar'), '🎮', { felicidade: 10, energia: -6, fome: 3, vinculo: 4 }, 5);
    }

    // 11. Dormir / boa noite
    if (/\b(dormir|sono|dormindo|cochilar|cochilo|descansar|boa noite|soneca)\b/.test(t)) {
      if (pet.energia >= 95) {
        return this.construirResposta(pet, 'Não estou com sono, mas posso ficar quietinho do seu lado enquanto você descansa. 💤', '🌙', { felicidade: 2, vinculo: 2 }, 1);
      }
      return this.construirResposta(pet, this.fala('dormir'), '😴', { energia: 15, fome: 3, felicidade: 3, vinculo: 2 }, 2);
    }

    // 12. Status / como está
    const perguntaStatus = /\b(como (voce|vc) (esta|ta)|como (esta|ta) (voce|vc)|como se sente|como (voce|vc) se sente|o que (voce|vc) (esta|ta) sentindo|seus status|suas estatisticas|como esta sua (fome|energia|saude|felicidade|higiene)|tudo bem|como vai)\b/.test(t)
      || (falaDoPet && /\b(fome|sono|energia|saude|triste|feliz|doente|cansado|cansada|sentindo)\b/.test(t) && !/o que (voce|vc) (gosta|curte|ama)/.test(t));
    if (perguntaStatus) {
      return this.construirResposta(pet, this.descreverStatus(pet), '📊');
    }

    // 13. Gostos / preferências
    if (/\b(o que (voce|vc) (gosta|curte|ama)|qual (a )?sua comida favorita|qual (a )?sua brincadeira favorita|do que (voce|vc) gosta|quais seus gostos|o que (voce|vc) come)\b/.test(t)) {
      const p = PREFERENCIAS[this.especieId] || PREFERENCIAS.tamagotchi;
      return this.construirResposta(pet, `Adoro ${p.comida}! Minha brincadeira favorita é ${p.brincadeira}, e meu maior sonho é ${p.sonho}. 💭`, '💭', { felicidade: 4, vinculo: 2 }, 2);
    }

    // 14. Nome / identidade / pensamentos / sentimentos
    if (/\b(qual (e )?o seu nome|como (voce|vc) se chama|seu nome|quem e (voce|vc)|o que (voce|vc) e|voce e um robo|voce e um robozinho|que bicho (voce|vc) e|qual sua especie)\b/.test(t)) {
      const esp = this.especie;
      const texto = `Meu nome é ${pet.nome} e eu sou um ${esp.nome}! Sou ${esp.personalidade}.`;
      return this.construirResposta(pet, texto, '🐾', { vinculo: 2 }, 1);
    }
    if (/\b(voce|vc) pensa|(voce|vc) tem sentimentos|(voce|vc) sente|(voce|vc) e inteligente|(voce|vc) me entende|(voce|vc) e de verdade|(voce|vc) e real|(voce|vc) e vivo|(voce|vc) sonha|(voce|vc) lembra|o que (voce|vc) (esta|ta) fazendo|como (voce|vc) funciona\b/.test(t)) {
      return this.construirResposta(pet, this.fala('pensa'), '🤔', { felicidade: 4, vinculo: 3 }, 2);
    }
    if (/\b(o que (voce|vc) (faz|sabe fazer|pode fazer)|para que (voce|vc) serve|o que da pra fazer)\b/.test(t)) {
      return this.construirResposta(pet, `Eu sou seu companheiro digital! Você pode cuidar de mim (alimentar, brincar, limpar, dar carinho), conversar comigo aqui e me ajudar a programar na aba IA. Quanto mais a gente conversa, mais forte fica nosso vínculo! 💚`, '💡');
    }

    // 15. Piada / história
    if (/\b(piada|algo engracado|me faz rir|algo divertido|conte uma historia|historia)\b/.test(t)) {
      return this.construirResposta(pet, this.fala('piada'), '😄', { felicidade: 8, vinculo: 2 }, 2);
    }

    // 16. Agradecimento
    if (/\b(obrigad[oa]|valeu|vlw|agradeco|brigad[oa])\b/.test(t)) {
      const respostas = [`De nada${this.nomeDono ? ', ' + this.nomeDono : ''}! Estou sempre aqui para você. 💚`, 'Por nada! Cuidar de você... quer dizer, ser cuidado por você, é ótimo!', 'Imagina! Para isso existem os amigos.'];
      return this.construirResposta(pet, escolher(respostas), '😊', { felicidade: 3, vinculo: 2 }, 1);
    }

    // 17. Despedida
    if (/\b(tchau|ate logo|ate mais|ate breve|vou sair|vou indo|tenho que ir|preciso ir|fui|boa sorte)\b/.test(t)) {
      return this.construirResposta(pet, this.fala('tchau'), '👋', { vinculo: 2 }, 1);
    }

    // 18. Saudação
    if (/\b(oi+|ola|opa|e ai|eai|bom dia|boa tarde|hey|salve|fala ai|fala comigo|cheguei|voltei)\b/.test(t)) {
      const base = this.fala('saudacao');
      const nome = this.nomeDono ? `, ${this.nomeDono}` : '';
      return this.construirResposta(pet, `${base}${nome ? ' Que bom te ver' + nome + '!' : ''}`, '👋', { felicidade: 4, vinculo: 2 }, 1);
    }

    // 19. Fallback com memória e emoção
    const palavra = t.split(' ').filter(p => p.length > 3).sort((a, b) => b.length - a.length)[0] || '';
    if (this.ultimoAssunto && t === this.ultimoAssunto) {
      return this.construirResposta(pet, 'Você já me disse isso! Mas eu gosto de conversar com você. 😄 Me conta mais!', '💬', { vinculo: 1 });
    }
    this.ultimoAssunto = t.slice(0, 80);
    let resposta = this.fala('fallback');
    if (palavra && Math.random() < 0.6) {
      resposta = escolher([
        `Hmm... "${palavra}"? Me explica melhor, quero entender você.`,
        `"${palavra}"... isso despertou minha curiosidade! Continue.`,
        `Interessante isso sobre "${palavra}". E o que você acha disso?`
      ]);
    }
    return this.construirResposta(pet, resposta, '💬', { vinculo: 1 }, 1);
  }
}
