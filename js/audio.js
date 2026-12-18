/* ============================================================
   CYBERPUNK PET v2 - Audio (WebAudio SFX + TTS)
   No external assets; everything synthesized.
   ============================================================ */
const AudioSys = {
  ctx: null,
  enabled: true,
  tts: false,
  volume: 0.5,

  init(settings) {
    if (settings) {
      this.enabled = settings.sound !== false;
      this.tts = settings.tts === true;
      this.volume = typeof settings.volume === 'number' ? settings.volume : 0.5;
    }
  },
  ensure() {
    if (!this.enabled) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(()=>{});
    return this.ctx;
  },
  tone(freq=440, dur=0.12, type='sine', vol=0.2, slide=0) {
    const ctx = this.ensure(); if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq+slide), ctx.currentTime+dur);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(vol*this.volume, ctx.currentTime+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime+dur+0.02);
  },
  noise(dur=0.1, vol=0.08) {
    const ctx = this.ensure(); if (!ctx) return;
    const bufferSize = ctx.sampleRate * dur;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i=0;i<bufferSize;i++) data[i]=Math.random()*2-1;
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const g = ctx.createGain(); g.gain.value = vol*this.volume;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+dur);
    src.connect(g); g.connect(ctx.destination); src.start();
  },
  sfx(name) {
    if (!this.enabled) return;
    switch(name) {
      case 'click': this.tone(880,0.05,'square',0.08,-200); break;
      case 'feed': this.tone(320,0.08,'sine',0.15,120); setTimeout(()=>this.tone(520,0.1,'sine',0.12,80),70); break;
      case 'play': [440,660,880].forEach((f,i)=>setTimeout(()=>this.tone(f,0.08,'triangle',0.12,0),i*70)); break;
      case 'sleep': this.tone(300,0.3,'sine',0.08,-120); setTimeout(()=>this.tone(180,0.4,'sine',0.06,-40),180); break;
      case 'clean': this.noise(0.18,0.05); this.tone(1200,0.12,'sine',0.05,400); break;
      case 'pet': this.tone(660,0.09,'sine',0.1,120); setTimeout(()=>this.tone(880,0.12,'sine',0.1,100),80); break;
      case 'med': this.tone(520,0.08,'square',0.06,0); setTimeout(()=>this.tone(520,0.08,'square',0.06,0),120); break;
      case 'coin': this.tone(1200,0.06,'square',0.07,400); setTimeout(()=>this.tone(1600,0.1,'square',0.06,200),60); break;
      case 'level': [523,659,784,1047].forEach((f,i)=>setTimeout(()=>this.tone(f,0.14,'triangle',0.12,0),i*100)); break;
      case 'error': this.tone(180,0.18,'sawtooth',0.08,-60); break;
      case 'win': [660,880,990,1320].forEach((f,i)=>setTimeout(()=>this.tone(f,0.12,'triangle',0.1,0),i*90)); break;
      case 'lose': [300,240,180].forEach((f,i)=>setTimeout(()=>this.tone(f,0.16,'sawtooth',0.07,-20),i*110)); break;
      case 'msg': this.tone(740,0.05,'sine',0.05,120); break;
      default: this.tone(600,0.05,'sine',0.05,0);
    }
  },

  speak(text, especieId) {
    if (!this.tts || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text||'').slice(0,220));
      const lang = (typeof I18N!=='undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
      u.lang = lang === 'fil' ? 'en-US' : lang; // fil TTS voice may be absent; fallback ok
      // species voice flavor
      const v = { tamagotchi:{rate:1.1,pitch:1.4}, dragao:{rate:0.95,pitch:0.75}, robo:{rate:1.0,pitch:0.6}, gato:{rate:1.05,pitch:1.2} }[especieId] || {rate:1,pitch:1};
      u.rate = v.rate; u.pitch = v.pitch; u.volume = this.volume;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  },

  stopSpeak(){ try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){} }
};
window.AudioSys = AudioSys;
