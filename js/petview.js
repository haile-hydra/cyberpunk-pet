/* ============================================================
   CYBERPUNK PET v2 - Animated SVG pet view
   ============================================================ */
const PetView = {
  root: null, svg: null, eyeL:null, eyeR:null, pupilL:null, pupilR:null, mouth:null, body:null, extra:null,
  state: { especie:'tamagotchi', emotion:'neutro', action:null, phase:'Bebê', accessories:{}, speaking:false, lookX:0, lookY:0 },

  mount(container) {
    this.root = container;
    if (!this.root) return;
    this.root.innerHTML = this._svgMarkup('tamagotchi');
    this._bindRefs();
    this._bindPointer();
  },

  _bindRefs() {
    const q = (id)=>this.root.querySelector('#'+id);
    this.svg = this.root.querySelector('svg');
    this.eyeL=q('eyeL'); this.eyeR=q('eyeR'); this.pupilL=q('pupilL'); this.pupilR=q('pupilR');
    this.mouth=q('mouth'); this.body=q('petBody'); this.extra=q('extra');
    this.browL=q('browL'); this.browR=q('browR'); this.cheekL=q('cheekL'); this.cheekR=q('cheekR');
    this.armL=q('armL'); this.armR=q('armR'); this.zzz=q('zzz'); this.tears=q('tears'); this.spark=q('spark');
    this.aura=q('aura'); this.accHead=q('accHead'); this.accBody=q('accBody');
  },

  _svgMarkup(especie) {
    // base cyber creature; species details adjusted via classes/data
    return `
<svg id="petSvg" viewBox="0 0 220 220" width="100%" height="100%" role="img" aria-label="pet" data-especie="${especie}">
  <defs>
    <radialGradient id="bodyG" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="var(--pet-light)" />
      <stop offset="100%" stop-color="var(--pet-color)" />
    </radialGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="softGlow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <g id="petRoot">
    <ellipse id="shadow" cx="110" cy="188" rx="52" ry="10" fill="rgba(0,0,0,0.35)"/>
    <g id="aura" opacity="0.9"></g>
    <g id="petFloat">
      <g id="tailG"></g>
      <g id="armL" class="arm"><path d="M62 128 C42 132, 36 148, 48 156" fill="none" stroke="var(--pet-color)" stroke-width="10" stroke-linecap="round"/></g>
      <g id="armR" class="arm"><path d="M158 128 C178 132, 184 148, 172 156" fill="none" stroke="var(--pet-color)" stroke-width="10" stroke-linecap="round"/></g>
      <g id="legs">
        <ellipse cx="92" cy="172" rx="14" ry="10" fill="var(--pet-dark)"/>
        <ellipse cx="128" cy="172" rx="14" ry="10" fill="var(--pet-dark)"/>
      </g>
      <g id="bodyG">
        <path id="petBody" d="M70 95 C60 60, 78 38, 110 35 C142 38, 160 60, 150 95 L150 138 C150 165, 136 178, 110 178 C84 178, 70 165, 70 138 Z" fill="url(#bodyG)" stroke="var(--pet-light)" stroke-width="2.5"/>
        <path id="belly" d="M88 118 C88 100, 98 92, 110 92 C122 92, 132 100, 132 118 C132 145, 124 156, 110 156 C96 156, 88 145, 88 118 Z" fill="rgba(255,255,255,0.16)"/>
        <g id="ears"></g>
        <g id="accBody"></g>
        <g id="face" transform="translate(0,0)">
          <g id="brows">
            <path id="browL" d="M86 84 Q96 78 104 82" fill="none" stroke="var(--pet-dark)" stroke-width="2.5" stroke-linecap="round"/>
            <path id="browR" d="M116 82 Q124 78 134 84" fill="none" stroke="var(--pet-dark)" stroke-width="2.5" stroke-linecap="round"/>
          </g>
          <g id="eyes">
            <g id="eyeLgrp">
              <ellipse id="eyeL" cx="95" cy="100" rx="12" ry="14" fill="#0b1020"/>
              <ellipse id="pupilL" cx="98" cy="103" rx="5.5" ry="6.5" fill="var(--pet-eye)"/>
              <circle cx="100" cy="99" r="2.2" fill="#fff"/>
            </g>
            <g id="eyeRgrp">
              <ellipse id="eyeR" cx="125" cy="100" rx="12" ry="14" fill="#0b1020"/>
              <ellipse id="pupilR" cx="128" cy="103" rx="5.5" ry="6.5" fill="var(--pet-eye)"/>
              <circle cx="130" cy="99" r="2.2" fill="#fff"/>
            </g>
          </g>
          <g id="cheeks">
            <ellipse id="cheekL" cx="82" cy="118" rx="7" ry="4.5" fill="rgba(255,120,170,0.0)"/>
            <ellipse id="cheekR" cx="138" cy="118" rx="7" ry="4.5" fill="rgba(255,120,170,0.0)"/>
          </g>
          <path id="mouth" d="M100 126 Q110 134 120 126" fill="none" stroke="#1a0a1f" stroke-width="3" stroke-linecap="round"/>
          <g id="tears" opacity="0">
            <path d="M83 112 q4 8 0 12 q-4 -4 0 -12" fill="#7dd3fc"/>
            <path d="M137 112 q4 8 0 12 q-4 -4 0 -12" fill="#7dd3fc"/>
          </g>
        </g>
        <g id="accHead"></g>
      </g>
      <g id="zzz" opacity="0" fill="var(--pet-light)" font-family="monospace" font-weight="bold">
        <text x="150" y="70" font-size="16">z</text>
        <text x="164" y="56" font-size="22">Z</text>
        <text x="182" y="40" font-size="28">Z</text>
      </g>
      <g id="spark" opacity="0"></g>
    </g>
  </g>
</svg>`;
  },

  _bindPointer() {
    if (this._pointerBound) return;
    this._pointerBound = true;
    const handler = (e) => {
      if (!this.svg) return;
      const r = this.svg.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      this.lookAt(x, y);
    };
    window.addEventListener('pointermove', handler, {passive:true});
  },

  lookAt(x,y) {
    this.state.lookX = Math.max(-1,Math.min(1,x));
    this.state.lookY = Math.max(-1,Math.min(1,y));
    const dx = this.state.lookX * 4;
    const dy = this.state.lookY * 3;
    if (this.pupilL) { this.pupilL.setAttribute('cx', 98+dx); this.pupilL.setAttribute('cy', 103+dy); }
    if (this.pupilR) { this.pupilR.setAttribute('cx', 128+dx); this.pupilR.setAttribute('cy', 103+dy); }
  },

  setSpecies(especieId) {
    this.state.especie = especieId;
    if (!this.svg) return;
    this.svg.dataset.especie = especieId;
    const esp = (typeof getEspecie==='function') ? getEspecie(especieId) : {cor:'#0aff0a', corSec:'#00f3ff'};
    const c = esp.cor || '#0aff0a';
    const light = esp.corSec || '#7dffb2';
    const dark = this._shade(c, -40);
    this.svg.style.setProperty('--pet-color', c);
    this.svg.style.setProperty('--pet-light', light);
    this.svg.style.setProperty('--pet-dark', dark);
    this.svg.style.setProperty('--pet-eye', light);
    this._applySpeciesParts(especieId);
  },

  _shade(hex, amt) {
    try {
      const h = hex.replace('#','');
      const full = h.length===3 ? h.split('').map(x=>x+x).join('') : h;
      const n = parseInt(full,16);
      let r=(n>>16)+amt, g=((n>>8)&255)+amt, b=(n&255)+amt;
      r=Math.max(0,Math.min(255,r)); g=Math.max(0,Math.min(255,g)); b=Math.max(0,Math.min(255,b));
      return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
    } catch(e){ return hex; }
  },

  _applySpeciesParts(id) {
    const ears = this.root.querySelector('#ears');
    const tailG = this.root.querySelector('#tailG');
    const body = this.root.querySelector('#petBody');
    if (!ears || !tailG || !body) return;
    ears.innerHTML=''; tailG.innerHTML='';
    // default body
    body.setAttribute('d', "M70 95 C60 60, 78 38, 110 35 C142 38, 160 60, 150 95 L150 138 C150 165, 136 178, 110 178 C84 178, 70 165, 70 138 Z");
    if (id === 'dragao') {
      ears.innerHTML = `
        <path d="M78 52 L58 22 L92 42 Z" fill="var(--pet-dark)" stroke="var(--pet-light)" stroke-width="1.5"/>
        <path d="M142 52 L162 22 L128 42 Z" fill="var(--pet-dark)" stroke="var(--pet-light)" stroke-width="1.5"/>
        <path d="M98 40 L110 18 L122 40 Z" fill="var(--pet-light)" opacity="0.8"/>`;
      tailG.innerHTML = `<path d="M150 150 C175 150, 185 165, 178 180 C170 190, 155 185, 160 175" fill="none" stroke="var(--pet-color)" stroke-width="8" stroke-linecap="round"/>
        <path d="M178 180 L188 172 L184 188 Z" fill="var(--pet-light)"/>`;
      body.setAttribute('d', "M72 95 C62 58, 80 38, 110 34 C140 38, 158 58, 148 95 L150 136 C150 166, 136 178, 110 178 C84 178, 70 166, 70 136 Z");
    } else if (id === 'robo') {
      ears.innerHTML = `
        <rect x="56" y="72" width="10" height="26" rx="3" fill="var(--pet-dark)" stroke="var(--pet-light)" stroke-width="1"/>
        <rect x="154" y="72" width="10" height="26" rx="3" fill="var(--pet-dark)" stroke="var(--pet-light)" stroke-width="1"/>
        <line x1="110" y1="35" x2="110" y2="18" stroke="var(--pet-light)" stroke-width="3"/>
        <circle cx="110" cy="15" r="5" fill="var(--pet-light)" filter="url(#glow)"/>`;
      body.setAttribute('d', "M72 92 L72 58 Q72 40 92 38 L128 38 Q148 40 148 58 L148 92 L152 138 Q152 172 130 178 L90 178 Q68 172 68 138 Z");
      tailG.innerHTML = `<line x1="110" y1="130" x2="110" y2="150" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>`;
    } else if (id === 'gato') {
      ears.innerHTML = `
        <path d="M74 60 L60 28 L98 46 Z" fill="var(--pet-color)" stroke="var(--pet-light)" stroke-width="1.5"/>
        <path d="M146 60 L160 28 L122 46 Z" fill="var(--pet-color)" stroke="var(--pet-light)" stroke-width="1.5"/>
        <path d="M76 58 L68 38 L92 50 Z" fill="rgba(255,180,200,0.5)"/>
        <path d="M144 58 L152 38 L128 50 Z" fill="rgba(255,180,200,0.5)"/>`;
      tailG.innerHTML = `<path d="M150 152 C178 145, 192 130, 184 115" fill="none" stroke="var(--pet-color)" stroke-width="8" stroke-linecap="round"/>`;
      // whiskers
      ears.innerHTML += `
        <line x1="58" y1="106" x2="82" y2="110" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>
        <line x1="58" y1="116" x2="82" y2="116" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>
        <line x1="162" y1="106" x2="138" y2="110" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>
        <line x1="162" y1="116" x2="138" y2="116" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>`;
    } else {
      // tamagotchi/blob - antenna
      ears.innerHTML = `
        <line x1="110" y1="36" x2="110" y2="16" stroke="var(--pet-light)" stroke-width="3"/>
        <circle cx="110" cy="13" r="5" fill="#ff00ff" filter="url(#glow)"/>`;
      tailG.innerHTML = '';
    }
  },

  setEmotion(emotion) {
    this.state.emotion = emotion;
    if (!this.mouth || !this.eyeL) return;
    const M = this.mouth, bL=this.browL, bR=this.browR, cL=this.cheekL, cR=this.cheekR;
    const tears=this.tears, zzz=this.zzz;
    // defaults
    M.setAttribute('d', "M100 126 Q110 134 120 126"); // smile
    M.setAttribute('fill','none');
    bL.setAttribute('d',"M86 84 Q96 78 104 82"); bR.setAttribute('d',"M116 82 Q124 78 134 84");
    cL.setAttribute('fill','rgba(255,120,170,0.0)'); cR.setAttribute('fill','rgba(255,120,170,0.0)');
    tears.style.opacity = '0';
    zzz.style.opacity = emotion === 'cansado' || emotion === 'dormindo' ? '1' : '0';
    this._setEyes('normal');

    switch(emotion) {
      case 'feliz':
        M.setAttribute('d',"M98 124 Q110 138 122 124"); cL.setAttribute('fill','rgba(255,120,170,0.55)'); cR.setAttribute('fill','rgba(255,120,170,0.55)');
        bL.setAttribute('d',"M86 82 Q96 76 104 80"); bR.setAttribute('d',"M116 80 Q124 76 134 82");
        break;
      case 'triste':
        M.setAttribute('d',"M100 132 Q110 124 120 132"); bL.setAttribute('d',"M86 86 Q96 82 104 86"); bR.setAttribute('d',"M116 86 Q124 82 134 86");
        tears.style.opacity = '0.7';
        break;
      case 'doente':
        M.setAttribute('d',"M102 130 Q110 126 118 130"); bL.setAttribute('d',"M86 86 Q96 88 104 86"); bR.setAttribute('d',"M116 86 Q124 88 134 86");
        this._setEyes('sick');
        break;
      case 'faminto':
        M.setAttribute('d',"M104 124 Q110 134 116 124 Q110 128 104 124 Z"); M.setAttribute('fill','rgba(0,0,0,0.35)');
        break;
      case 'cansado':
        M.setAttribute('d',"M104 130 Q110 132 116 130"); this._setEyes('sleepy');
        break;
      case 'sujo':
        M.setAttribute('d',"M100 130 Q108 126 116 130"); bL.setAttribute('d',"M86 86 Q96 84 104 88"); bR.setAttribute('d',"M116 84 Q124 86 134 84");
        break;
      case 'entediado':
        M.setAttribute('d',"M102 129 L118 129"); bL.setAttribute('d',"M86 86 Q96 86 104 86"); bR.setAttribute('d',"M116 86 Q124 86 134 86");
        this._setEyes('flat');
        break;
      case 'morto':
        M.setAttribute('d',"M100 134 Q110 126 120 134"); this._setEyes('dead'); zzz.style.opacity='0';
        break;
      case 'dormindo':
        M.setAttribute('d',"M104 130 Q110 134 116 130"); this._setEyes('closed'); zzz.style.opacity='1';
        break;
      default: // neutro
        M.setAttribute('d',"M102 128 Q110 132 118 128");
    }
  },

  _setEyes(mode) {
    const set = (el, rx, ry) => { if(!el) return; el.setAttribute('rx',rx); el.setAttribute('ry',ry); };
    const pL=this.pupilL, pR=this.pupilR, eL=this.eyeL, eR=this.eyeR;
    [pL,pR].forEach(p=>{ if(p){p.style.opacity='1'; p.setAttribute('rx','5.5'); p.setAttribute('ry','6.5'); }});
    set(eL,12,14); set(eR,12,14);
    if (mode==='sleepy') { set(eL,12,5); set(eR,12,5); [pL,pR].forEach(p=>p&&p.setAttribute('ry','2.5')); }
    if (mode==='closed') { set(eL,12,2); set(eR,12,2); [pL,pR].forEach(p=>{ if(p) p.style.opacity='0'; }); }
    if (mode==='dead') { [pL,pR].forEach(p=>{ if(p) p.style.opacity='0'; }); set(eL,12,2); set(eR,12,2); }
    if (mode==='sick') { [pL,pR].forEach(p=>{ if(p){p.setAttribute('ry','4'); p.setAttribute('rx','4'); }}); }
    if (mode==='flat') { set(eL,12,10); set(eR,12,10); }
  },

  setAction(action) {
    const root = this.root && this.root.querySelector('#petFloat');
    if (!root) return;
    root.classList.remove('act-feed','act-play','act-sleep','act-clean','act-pet','act-med','act-chat');
    if (action) root.classList.add('act-'+action);
    // mouth talking
    if (action === 'chat') this.setEmotion(this.state.emotion);
  },

  setAccessories(acc) {
    this.state.accessories = acc || {};
    const head = this.root && this.root.querySelector('#accHead');
    const body = this.root && this.root.querySelector('#accBody');
    const aura = this.root && this.root.querySelector('#aura');
    if (!head||!body||!aura) return;
    head.innerHTML=''; body.innerHTML=''; aura.innerHTML='';
    const h = this.state.accessories.head;
    if (h==='cos_vr') head.innerHTML = `<rect x="78" y="92" width="64" height="18" rx="6" fill="#111" stroke="var(--pet-light)" stroke-width="2"/><rect x="84" y="96" width="18" height="10" rx="2" fill="#00f3ff" opacity="0.7"/><rect x="118" y="96" width="18" height="10" rx="2" fill="#ff00ff" opacity="0.7"/>`;
    if (h==='cos_crown') head.innerHTML = `<path d="M86 46 L94 28 L104 42 L110 22 L116 42 L126 28 L134 46 Z" fill="#ffd700" stroke="#ffec8b" stroke-width="1.5"/>`;
    if (h==='cos_bow') head.innerHTML = `<path d="M110 44 L92 34 L92 52 Z" fill="#ff4fd8"/><path d="M110 44 L128 34 L128 52 Z" fill="#ff4fd8"/><circle cx="110" cy="44" r="4" fill="#fff"/>`;
    const b = this.state.accessories.body;
    if (b==='cos_scarf') body.innerHTML = `<path d="M82 132 Q110 148 138 132 Q138 144 110 152 Q82 144 82 132 Z" fill="#ff3366"/><rect x="126" y="142" width="10" height="22" rx="3" fill="#ff3366"/>`;
    if (b==='cos_cape') body.innerHTML = `<path d="M78 120 Q110 130 142 120 L154 175 Q110 188 66 175 Z" fill="rgba(120,0,255,0.45)" stroke="#a855f7"/>`;
    const a = this.state.accessories.aura;
    if (a==='cos_aura') aura.innerHTML = `<ellipse cx="110" cy="110" rx="78" ry="86" fill="none" stroke="url(#none)" stroke-width="2" opacity="0.6"/><ellipse cx="110" cy="110" rx="78" ry="86" fill="none" stroke="#ffd700" stroke-width="2" stroke-dasharray="8 6" filter="url(#softGlow)"><animateTransform attributeName="transform" type="rotate" from="0 110 110" to="360 110 110" dur="6s" repeatCount="indefinite"/></ellipse>`;
  },

  setPhase(phase) {
    this.state.phase = phase;
    if (!this.svg) return;
    const scale = { 'Bebê':0.82, 'Criança':0.9, 'Jovem':1, 'Adulto':1.06, 'Lendário':1.12, 'Lembrança':1 }[phase] || 1;
    const root = this.root.querySelector('#petRoot');
    if (root) root.setAttribute('transform', `translate(${110*(1-scale)}, ${120*(1-scale)}) scale(${scale})`);
    this.svg.dataset.phase = phase;
  },

  render(state) {
    // state: {especieId, emotion, action, phase, accessories, sleeping}
    if (!this.root) return;
    const especieId = state.especieId || 'tamagotchi';
    const isCustomImg = state.customImage && !state.customImageFailed;
    const container = this.root;
    const svgWrap = container.querySelector('.pet-svg-wrap');
    const img = container.querySelector('img.pet-emoji-img');
    if (isCustomImg) {
      if (svgWrap) svgWrap.style.display = 'none';
      if (img) { img.style.display='block'; img.src = state.customImage; }
    } else {
      if (img) img.style.display='none';
      if (svgWrap) svgWrap.style.display='block';
    }
    if (this.state.especie !== especieId) this.setSpecies(especieId);
    const em = state.sleeping ? 'dormindo' : (state.emotion || 'neutro');
    this.setEmotion(em);
    this.setAction(state.action || null);
    this.setPhase(state.phase || 'Bebê');
    this.setAccessories(state.accessories || {});
  }
};
window.PetView = PetView;
