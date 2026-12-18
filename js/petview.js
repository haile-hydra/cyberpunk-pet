/* ============================================================
   CYBERPUNK PET v4 - Animated vector pet + real locomotion
   Chibi rig: head, torso, arms, legs, tail, wings and face.
   The pet walks around the room, idles, jumps and reacts.
   ============================================================ */

const PetMotion = {
  wrap: null,
  svg: null,
  stage: null,
  active: false,
  raf: 0,
  last: 0,
  x: 0,
  targetX: 0,
  dir: 1,
  state: 'idle',
  nextThink: 0,
  speed: 64,
  maxX: 0,
  action: null,
  reduced: false,
  ro: null,

  init(wrap, svg) {
    if (!wrap) return;
    if (this.wrap === wrap) { this.svg = svg || this.svg; return; }
    this.stop();
    this.wrap = wrap;
    this.svg = svg || null;
    this.stage = wrap.closest('.pet-stage');
    this.reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.x = 0;
    this.targetX = 0;
    this.dir = 1;
    this.state = 'idle';
    this.action = null;
    this.measure();
    this.nextThink = this.now() + 900;
    if (!this.reduced) this.start();
    this.bindResize();
  },

  now() {
    return (window.performance && performance.now) ? performance.now() : Date.now();
  },

  bindResize() {
    if (this._resizeBound) return;
    this._resizeBound = true;
    window.addEventListener('resize', () => this.measure(), { passive: true });
    if (typeof ResizeObserver !== 'undefined' && this.stage) {
      try {
        this.ro = new ResizeObserver(() => this.measure());
        this.ro.observe(this.stage);
      } catch (e) { /* ignore */ }
    }
  },

  measure() {
    if (!this.wrap) return;
    if (!this.stage) this.stage = this.wrap.closest('.pet-stage');
    if (!this.stage) return;
    const sw = this.stage.clientWidth || 0;
    const ww = this.wrap.offsetWidth || 300;
    this.maxX = Math.max(0, (sw - ww) / 2 - 10);
    if (Math.abs(this.x) > this.maxX) this.x = Math.sign(this.x) * this.maxX;
    if (Math.abs(this.targetX) > this.maxX) this.targetX = Math.sign(this.targetX) * this.maxX;
    this.apply();
  },

  start() {
    if (this.active || this.reduced) return;
    this.active = true;
    this.last = this.now();
    const loop = (t) => {
      if (!this.active) return;
      this.tick(t);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  },

  stop() {
    this.active = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  },

  tick(now) {
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    if (!this.wrap || this.action) { this.apply(); return; }
    if (this.state === 'walk') {
      const dx = this.targetX - this.x;
      const step = this.speed * dt;
      if (Math.abs(dx) <= step) {
        this.x = this.targetX;
        this.endWalk(now);
      } else {
        this.x += Math.sign(dx) * step;
      }
      this.apply();
    } else if (now >= this.nextThink) {
      this.think(now);
    }
  },

  apply() {
    if (!this.wrap) return;
    const px = this.x.toFixed(1);
    this.wrap.style.setProperty('--pet-x', px + 'px');
    this.wrap.style.transform = `translate3d(${px}px,0,0)`;
    this.wrap.dataset.dir = this.dir < 0 ? 'left' : 'right';
  },

  think(now) {
    if (!this.maxX || this.maxX < 6) { this.nextThink = now + 2200; return; }
    const r = Math.random();
    if (r < 0.72) {
      // Vai para o lado oposto: caminhada visível de verdade.
      const side = this.x >= 0 ? -1 : 1;
      let target = side * this.maxX * (0.72 + Math.random() * 0.28);
      if (Math.random() < 0.18) target = this.x + (Math.random() * 2 - 1) * this.maxX * 0.55;
      target = Math.max(-this.maxX, Math.min(this.maxX, target));
      if (Math.abs(target - this.x) < 18) { this.nextThink = now + 1200; return; }
      this.walkTo(target);
    } else if (r < 0.86) {
      this.jump(now);
    } else if (r < 0.95) {
      this.lookAround(now);
    } else {
      this.nextThink = now + 1300 + Math.random() * 1700;
    }
  },

  _class(cls, on) {
    if (this.wrap) this.wrap.classList.toggle(cls, !!on);
    if (this.svg) this.svg.classList.toggle(cls, !!on);
  },

  walkTo(target) {
    if (!this.maxX) return;
    this.targetX = Math.max(-this.maxX, Math.min(this.maxX, target));
    this.dir = this.targetX >= this.x ? 1 : -1;
    this.state = 'walk';
    this.speed = 62 + Math.random() * 30;
    this._class('andando', true);
    this.apply();
  },

  endWalk(now) {
    this.state = 'idle';
    this._class('andando', false);
    this.nextThink = now + 1100 + Math.random() * 1800;
  },

  jump(now) {
    this._class('pulando', true);
    setTimeout(() => this._class('pulando', false), 720);
    this.nextThink = now + 2400 + Math.random() * 2000;
  },

  lookAround(now) {
    const d = Math.random() < 0.5 ? -1 : 1;
    this.dir = d;
    this.apply();
    setTimeout(() => { if (!this.action) { this.dir = -d; this.apply(); } }, 850);
    setTimeout(() => { if (!this.action) { this.dir = d; this.apply(); } }, 1700);
    this.nextThink = now + 2600;
  },

  setAction(action) {
    const next = action || null;
    if (this.action === next) return;
    this.action = next;
    if (action) {
      this.state = 'idle';
      this._class('andando', false);
    } else {
      this.nextThink = this.now() + 1100;
    }
  },

  setRoom(room) {
    if (this.action || !this.wrap) return;
    this.dir = 1;
    this.apply();
    this._class('trocando-sala', true);
    setTimeout(() => this._class('trocando-sala', false), 500);
  },

  attachImage(wrap) {
    if (!wrap) return;
    if (this.wrap === wrap) { this.measure(); return; }
    this.init(wrap, null);
  },

  destroy() {
    this.stop();
    if (this.ro) { try { this.ro.disconnect(); } catch (e) {} this.ro = null; }
    this.wrap = null;
    this.svg = null;
    this.stage = null;
  }
};

const PetView = {
  root: null,
  svg: null,
  wrap: null,
  pupilL: null, pupilR: null, mouth: null,
  state: { especie: 'tamagotchi', emotion: 'neutro', action: null, phase: 'Bebê', accessories: {}, lookX: 0, lookY: 0 },

  mount(container) {
    this.root = container;
    if (!this.root) return;
    this.wrap = this.root.closest('.pet-emoji-wrap');
    this.root.innerHTML = this._svgMarkup('tamagotchi');
    this._bindRefs();
    this._bindPointer();
    PetMotion.init(this.wrap, this.svg);
  },

  attachMotion(wrap) {
    if (!wrap) return;
    this.wrap = wrap;
    PetMotion.attachImage(wrap);
  },

  _bindRefs() {
    const q = (id) => this.root.querySelector('#' + id);
    this.svg = this.root.querySelector('svg');
    this.pupilL = q('pupilL'); this.pupilR = q('pupilR');
    this.mouth = q('mouth');
    this.browL = q('browL'); this.browR = q('browR');
    this.cheekL = q('cheekL'); this.cheekR = q('cheekR');
    this.zzz = q('zzz'); this.tears = q('tears'); this.spark = q('spark');
    this.aura = q('aura'); this.accHead = q('accHead'); this.accBody = q('accBody');
  },

  _svgMarkup(especie) {
    return `
<svg id="petSvg" viewBox="0 0 240 280" width="100%" height="100%" role="img" aria-label="pet" data-especie="${especie}">
  <defs>
    <radialGradient id="bodyGrad" cx="34%" cy="24%" r="82%">
      <stop offset="0%" stop-color="var(--pet-light)"/>
      <stop offset="52%" stop-color="var(--pet-color)"/>
      <stop offset="100%" stop-color="var(--pet-dark)"/>
    </radialGradient>
    <radialGradient id="headGrad" cx="36%" cy="24%" r="80%">
      <stop offset="0%" stop-color="var(--pet-light)"/>
      <stop offset="55%" stop-color="var(--pet-color)"/>
      <stop offset="100%" stop-color="var(--pet-dark)"/>
    </radialGradient>
    <radialGradient id="bellyGrad" cx="42%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.16"/>
    </radialGradient>
    <linearGradient id="hornGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--pet-light)"/>
      <stop offset="100%" stop-color="var(--pet-dark)"/>
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="softGlow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="petShadow" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#000" flood-opacity="0.35"/>
    </filter>
  </defs>
  <g id="petRoot">
    <ellipse id="shadow" cx="120" cy="262" rx="58" ry="9" fill="#000" opacity="0.32"/>
    <g id="petFloat" filter="url(#petShadow)">
      <g id="tailG"></g>
      <g id="wingL"></g>
      <g id="wingR"></g>
      <g id="legL" class="pet-leg">
        <rect x="86" y="204" width="27" height="48" rx="13.5" fill="var(--pet-dark)"/>
        <ellipse cx="99" cy="250" rx="17" ry="9" fill="var(--pet-color)" stroke="var(--pet-light)" stroke-width="1.2"/>
        <ellipse cx="99" cy="252" rx="11" ry="4" fill="rgba(0,0,0,0.18)"/>
      </g>
      <g id="legR" class="pet-leg">
        <rect x="127" y="204" width="27" height="48" rx="13.5" fill="var(--pet-dark)"/>
        <ellipse cx="141" cy="250" rx="17" ry="9" fill="var(--pet-color)" stroke="var(--pet-light)" stroke-width="1.2"/>
        <ellipse cx="141" cy="252" rx="11" ry="4" fill="rgba(0,0,0,0.18)"/>
      </g>
      <g id="torsoG">
        <ellipse id="torso" cx="120" cy="176" rx="49" ry="45" fill="url(#bodyGrad)" stroke="var(--pet-dark)" stroke-width="2.4"/>
        <ellipse id="belly" cx="120" cy="184" rx="33" ry="33" fill="url(#bellyGrad)"/>
        <ellipse cx="100" cy="158" rx="17" ry="11" fill="#fff" opacity="0.16" transform="rotate(-18 100 158)"/>
        <g id="bodyExtra"></g>
        <g id="accBody"></g>
      </g>
      <g id="armL" class="pet-arm">
        <path d="M78 154 C66 170 60 186 62 200" fill="none" stroke="var(--pet-color)" stroke-width="18" stroke-linecap="round"/>
        <path d="M78 154 C66 170 60 186 62 200" fill="none" stroke="var(--pet-light)" stroke-width="2" stroke-linecap="round" opacity="0.25"/>
        <circle cx="62" cy="202" r="10.5" fill="var(--pet-color)" stroke="var(--pet-light)" stroke-width="1.2"/>
      </g>
      <g id="armR" class="pet-arm">
        <path d="M162 154 C174 170 180 186 178 200" fill="none" stroke="var(--pet-color)" stroke-width="18" stroke-linecap="round"/>
        <path d="M162 154 C174 170 180 186 178 200" fill="none" stroke="var(--pet-light)" stroke-width="2" stroke-linecap="round" opacity="0.25"/>
        <circle cx="178" cy="202" r="10.5" fill="var(--pet-color)" stroke="var(--pet-light)" stroke-width="1.2"/>
      </g>
      <g id="headG">
        <g id="ears"></g>
        <ellipse id="headShape" cx="120" cy="104" rx="60" ry="58" fill="url(#headGrad)" stroke="var(--pet-dark)" stroke-width="2.4"/>
        <ellipse cx="98" cy="74" rx="23" ry="14" fill="#fff" opacity="0.18" transform="rotate(-20 98 74)"/>
        <g id="faceBack"></g>
        <g id="face">
          <g id="brows">
            <path id="browL" d="M82 84 Q96 78 106 83" fill="none" stroke="var(--pet-dark)" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>
            <path id="browR" d="M134 83 Q144 78 158 84" fill="none" stroke="var(--pet-dark)" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>
          </g>
          <g id="eyes">
            <g id="eyeLgrp">
              <ellipse id="eyeL" cx="98" cy="108" rx="17" ry="20" fill="#141428"/>
              <ellipse id="pupilL" cx="102" cy="112" rx="8.5" ry="9.5" fill="var(--pet-eye)"/>
              <ellipse cx="105" cy="106" rx="3.6" ry="4.2" fill="#fff"/>
              <circle cx="95" cy="116" r="1.8" fill="#fff" opacity="0.8"/>
            </g>
            <g id="eyeRgrp">
              <ellipse id="eyeR" cx="142" cy="108" rx="17" ry="20" fill="#141428"/>
              <ellipse id="pupilR" cx="146" cy="112" rx="8.5" ry="9.5" fill="var(--pet-eye)"/>
              <ellipse cx="149" cy="106" rx="3.6" ry="4.2" fill="#fff"/>
              <circle cx="139" cy="116" r="1.8" fill="#fff" opacity="0.8"/>
            </g>
          </g>
          <g id="cheeks">
            <ellipse id="cheekL" cx="72" cy="128" rx="11" ry="6" fill="rgba(255,130,170,0.0)"/>
            <ellipse id="cheekR" cx="168" cy="128" rx="11" ry="6" fill="rgba(255,130,170,0.0)"/>
          </g>
          <g id="muzzle"></g>
          <path id="mouth" d="M108 140 Q120 149 132 140" fill="none" stroke="#2a1830" stroke-width="3" stroke-linecap="round"/>
          <g id="tears" opacity="0">
            <path d="M82 118 q5 10 0 15 q-5 -5 0 -15" fill="#7dd3fc"/>
            <path d="M158 118 q5 10 0 15 q-5 -5 0 -15" fill="#7dd3fc"/>
          </g>
        </g>
        <g id="accHead"></g>
      </g>
      <g id="zzz" opacity="0" fill="var(--pet-light)" font-family="monospace" font-weight="bold">
        <text x="170" y="78" font-size="16">z</text>
        <text x="184" y="58" font-size="22">Z</text>
        <text x="200" y="36" font-size="28">Z</text>
      </g>
      <g id="spark" opacity="0"></g>
    </g>
    <g id="aura" opacity="0.9"></g>
  </g>
</svg>`;
  },

  _bindPointer() {
    if (this._pointerBound) return;
    this._pointerBound = true;
    window.addEventListener('pointermove', (e) => {
      if (!this.svg) return;
      const r = this.svg.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      this.lookAt(x, y);
    }, { passive: true });
  },

  lookAt(x, y) {
    this.state.lookX = Math.max(-1, Math.min(1, x));
    this.state.lookY = Math.max(-1, Math.min(1, y));
    const dx = this.state.lookX * 4.5;
    const dy = this.state.lookY * 3.5;
    if (this.pupilL) { this.pupilL.setAttribute('cx', 102 + dx); this.pupilL.setAttribute('cy', 112 + dy); }
    if (this.pupilR) { this.pupilR.setAttribute('cx', 146 + dx); this.pupilR.setAttribute('cy', 112 + dy); }
  },

  setSpecies(especieId) {
    this.state.especie = especieId;
    if (!this.svg) return;
    this.svg.dataset.especie = especieId;
    const esp = (typeof getEspecie === 'function') ? getEspecie(especieId) : { cor: '#7cffb2', corSec: '#d1ffe6' };
    const c = esp.cor || '#7cffb2';
    const light = esp.corSec || this._shade(c, 40);
    const dark = this._shade(c, -52);
    this.svg.style.setProperty('--pet-color', c);
    this.svg.style.setProperty('--pet-light', light);
    this.svg.style.setProperty('--pet-dark', dark);
    const eye = { tamagotchi: '#ff5fb0', dragao: '#ffd36a', robo: '#67e8f9', gato: '#a3ff6b' }[especieId] || light;
    this.svg.style.setProperty('--pet-eye', eye);
    if (this.wrap) this.wrap.style.setProperty('--pet-glow', c);
    this._applySpeciesParts(especieId);
  },

  _shade(hex, amt) {
    try {
      const h = String(hex).replace('#', '');
      const full = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
      const n = parseInt(full, 16);
      let r = (n >> 16) + amt;
      let g = ((n >> 8) & 255) + amt;
      let b = (n & 255) + amt;
      r = Math.max(0, Math.min(255, r));
      g = Math.max(0, Math.min(255, g));
      b = Math.max(0, Math.min(255, b));
      return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
    } catch (e) { return hex; }
  },

  _applySpeciesParts(id) {
    const ears = this.root.querySelector('#ears');
    const tailG = this.root.querySelector('#tailG');
    const wingL = this.root.querySelector('#wingL');
    const wingR = this.root.querySelector('#wingR');
    const faceBack = this.root.querySelector('#faceBack');
    const muzzle = this.root.querySelector('#muzzle');
    const bodyExtra = this.root.querySelector('#bodyExtra');
    const head = this.root.querySelector('#headShape');
    const torso = this.root.querySelector('#torso');
    const legs = this.root.querySelectorAll('.pet-leg');
    if (!ears || !tailG || !head || !torso) return;

    ears.innerHTML = '';
    tailG.innerHTML = '';
    wingL.innerHTML = '';
    wingR.innerHTML = '';
    faceBack.innerHTML = '';
    muzzle.innerHTML = '';
    bodyExtra.innerHTML = '';

    head.setAttribute('cx', '120');
    head.setAttribute('cy', '104');
    head.setAttribute('rx', '60');
    head.setAttribute('ry', '58');
    torso.setAttribute('rx', '49');
    torso.setAttribute('ry', '45');
    legs.forEach((l) => l.style.opacity = '1');

    if (id === 'dragao') {
      ears.innerHTML = `
        <path d="M78 58 C64 36 58 20 66 12 C78 22 86 36 92 50 Z" fill="url(#hornGrad)" stroke="var(--pet-dark)" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M162 58 C176 36 182 20 174 12 C162 22 154 36 148 50 Z" fill="url(#hornGrad)" stroke="var(--pet-dark)" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M104 46 L120 22 L136 46 Z" fill="var(--pet-light)" stroke="var(--pet-dark)" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M62 96 C46 92 42 104 54 112 C48 118 56 126 66 120 Z" fill="rgba(120,255,220,0.22)" stroke="var(--pet-light)" stroke-width="1.4"/>
        <path d="M178 96 C194 92 198 104 186 112 C192 118 184 126 174 120 Z" fill="rgba(120,255,220,0.22)" stroke="var(--pet-light)" stroke-width="1.4"/>`;
      tailG.innerHTML = `
        <path d="M160 200 C198 204 216 180 206 158" fill="none" stroke="var(--pet-color)" stroke-width="15" stroke-linecap="round"/>
        <path d="M206 158 L224 146 L219 168 L204 173 Z" fill="var(--pet-light)" stroke="var(--pet-dark)" stroke-width="1.6" stroke-linejoin="round"/>`;
      wingL.innerHTML = `
        <path d="M84 152 C56 134 34 112 28 84 C52 90 74 108 88 130 Z" fill="rgba(120,255,220,0.24)" stroke="var(--pet-light)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M88 130 C70 126 54 118 40 104" fill="none" stroke="var(--pet-light)" stroke-width="1.5" opacity="0.8"/>`;
      wingR.innerHTML = `
        <path d="M156 152 C184 134 206 112 212 84 C188 90 166 108 152 130 Z" fill="rgba(120,255,220,0.24)" stroke="var(--pet-light)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M152 130 C170 126 186 118 200 104" fill="none" stroke="var(--pet-light)" stroke-width="1.5" opacity="0.8"/>`;
      muzzle.innerHTML = `
        <ellipse cx="120" cy="140" rx="29" ry="17" fill="var(--pet-light)" opacity="0.42"/>
        <ellipse cx="111" cy="134" rx="2.6" ry="2" fill="var(--pet-dark)"/>
        <ellipse cx="129" cy="134" rx="2.6" ry="2" fill="var(--pet-dark)"/>
        <path d="M108 146 L112 152 L116 146 M124 146 L128 152 L132 146" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
      bodyExtra.innerHTML = `
        <path d="M96 170 Q120 182 144 170" fill="none" stroke="var(--pet-light)" stroke-width="2" opacity="0.55"/>
        <path d="M100 182 Q120 193 140 182" fill="none" stroke="var(--pet-light)" stroke-width="2" opacity="0.45"/>
        <path d="M106 194 Q120 203 134 194" fill="none" stroke="var(--pet-light)" stroke-width="2" opacity="0.35"/>`;
      torso.setAttribute('rx', '47');
    } else if (id === 'gato') {
      ears.innerHTML = `
        <path d="M72 66 L52 24 L100 46 Z" fill="var(--pet-color)" stroke="var(--pet-light)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M168 66 L188 24 L140 46 Z" fill="var(--pet-color)" stroke="var(--pet-light)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M76 62 L62 36 L94 50 Z" fill="rgba(255,170,220,0.55)"/>
        <path d="M164 62 L178 36 L146 50 Z" fill="rgba(255,170,220,0.55)"/>`;
      tailG.innerHTML = `
        <path d="M160 198 C200 196 218 166 202 144" fill="none" stroke="var(--pet-color)" stroke-width="13" stroke-linecap="round"/>
        <circle cx="202" cy="144" r="8" fill="var(--pet-light)" filter="url(#glow)"/>`;
      faceBack.innerHTML = `
        <path d="M96 74 L104 82 M120 70 L120 82 M144 74 L136 82" fill="none" stroke="var(--pet-light)" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>`;
      muzzle.innerHTML = `
        <ellipse cx="112" cy="139" rx="10" ry="7" fill="var(--pet-light)" opacity="0.35"/>
        <ellipse cx="128" cy="139" rx="10" ry="7" fill="var(--pet-light)" opacity="0.35"/>
        <path d="M117 135 L123 135 L120 139 Z" fill="var(--pet-dark)"/>
        <g stroke="rgba(255,255,255,0.55)" stroke-width="1.3" stroke-linecap="round">
          <line x1="70" y1="126" x2="98" y2="132"/><line x1="68" y1="136" x2="98" y2="137"/><line x1="70" y1="146" x2="98" y2="142"/>
          <line x1="170" y1="126" x2="142" y2="132"/><line x1="172" y1="136" x2="142" y2="137"/><line x1="170" y1="146" x2="142" y2="142"/>
        </g>`;
      bodyExtra.innerHTML = `
        <path d="M96 154 Q108 146 120 154 Q132 146 144 154 Q140 172 120 176 Q100 172 96 154 Z" fill="rgba(255,255,255,0.16)"/>`;
      torso.setAttribute('rx', '47');
    } else if (id === 'robo') {
      ears.innerHTML = `
        <line x1="120" y1="46" x2="120" y2="20" stroke="var(--pet-dark)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="120" cy="17" r="7.5" fill="var(--pet-light)" filter="url(#glow)"/>
        <circle cx="118" cy="15" r="2" fill="#fff" opacity="0.9"/>
        <rect x="52" y="92" width="14" height="30" rx="7" fill="var(--pet-dark)" stroke="var(--pet-light)" stroke-width="1.5"/>
        <rect x="174" y="92" width="14" height="30" rx="7" fill="var(--pet-dark)" stroke="var(--pet-light)" stroke-width="1.5"/>`;
      faceBack.innerHTML = `
        <rect x="66" y="86" width="108" height="46" rx="22" fill="#0b1220" stroke="var(--pet-light)" stroke-width="2" opacity="0.92"/>
        <path d="M74 96 H166" stroke="var(--pet-light)" stroke-width="1" opacity="0.25"/>`;
      tailG.innerHTML = `
        <path d="M162 200 C188 204 198 188 190 174" fill="none" stroke="var(--pet-dark)" stroke-width="6" stroke-linecap="round"/>
        <rect x="184" y="166" width="13" height="13" rx="3" fill="var(--pet-light)"/>`;
      bodyExtra.innerHTML = `
        <rect x="96" y="158" width="48" height="34" rx="8" fill="rgba(0,0,0,0.22)" stroke="var(--pet-light)" stroke-width="1.5"/>
        <circle cx="108" cy="175" r="3" fill="var(--pet-light)"/>
        <circle cx="120" cy="175" r="3" fill="var(--pet-light)" opacity="0.6"/>
        <circle cx="132" cy="175" r="3" fill="var(--pet-light)"/>
        <path d="M86 210 H112 M128 210 H154" stroke="var(--pet-light)" stroke-width="2" opacity="0.35"/>`;
      head.setAttribute('rx', '58');
      head.setAttribute('ry', '54');
    } else {
      ears.innerHTML = `
        <line x1="120" y1="48" x2="120" y2="20" stroke="var(--pet-light)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="120" cy="16" r="8" fill="var(--pet-light)" filter="url(#glow)"/>
        <circle cx="117" cy="13" r="2.4" fill="#fff" opacity="0.9"/>
        <path d="M64 92 C50 90 46 102 58 110 C52 116 60 124 70 118 Z" fill="rgba(255,255,255,0.14)" stroke="var(--pet-light)" stroke-width="1.4"/>
        <path d="M176 92 C190 90 194 102 182 110 C188 116 180 124 170 118 Z" fill="rgba(255,255,255,0.14)" stroke="var(--pet-light)" stroke-width="1.4"/>`;
      tailG.innerHTML = `
        <path d="M162 202 C184 206 192 192 186 180" fill="none" stroke="var(--pet-color)" stroke-width="9" stroke-linecap="round"/>`;
      bodyExtra.innerHTML = `
        <rect x="98" y="158" width="44" height="38" rx="9" fill="#151a2e" stroke="var(--pet-light)" stroke-width="2" opacity="0.94"/>
        <g fill="#ff7ad9">
          <rect x="112" y="168" width="4" height="4"/><rect x="124" y="168" width="4" height="4"/>
          <rect x="108" y="172" width="4" height="4"/><rect x="116" y="172" width="4" height="4"/><rect x="120" y="172" width="4" height="4"/><rect x="128" y="172" width="4" height="4"/>
          <rect x="108" y="176" width="4" height="4"/><rect x="116" y="176" width="4" height="4"/><rect x="120" y="176" width="4" height="4"/><rect x="128" y="176" width="4" height="4"/>
          <rect x="112" y="180" width="4" height="4"/><rect x="124" y="180" width="4" height="4"/>
          <rect x="116" y="184" width="4" height="4"/><rect x="120" y="184" width="4" height="4"/>
        </g>
        <circle cx="108" cy="189" r="1.6" fill="var(--pet-light)" opacity="0.7"/>
        <circle cx="132" cy="189" r="1.6" fill="var(--pet-light)" opacity="0.7"/>`;
    }
  },

  setEmotion(emotion) {
    if (this.state.emotion === emotion && this._emotionApplied) return;
    this.state.emotion = emotion;
    this._emotionApplied = true;
    if (!this.mouth || !this.svg) return;
    const M = this.mouth, bL = this.browL, bR = this.browR, cL = this.cheekL, cR = this.cheekR;
    const tears = this.root.querySelector('#tears');
    const zzz = this.root.querySelector('#zzz');
    M.setAttribute('d', 'M108 140 Q120 149 132 140');
    M.setAttribute('fill', 'none');
    bL.setAttribute('d', 'M82 84 Q96 78 106 83');
    bR.setAttribute('d', 'M134 83 Q144 78 158 84');
    cL.setAttribute('fill', 'rgba(255,130,170,0.0)');
    cR.setAttribute('fill', 'rgba(255,130,170,0.0)');
    if (tears) tears.style.opacity = '0';
    if (zzz) zzz.style.opacity = (emotion === 'cansado' || emotion === 'dormindo') ? '1' : '0';
    this.svg.dataset.emotion = emotion;
    this._setEyes('normal');

    switch (emotion) {
      case 'feliz':
        M.setAttribute('d', 'M104 138 Q120 154 136 138');
        cL.setAttribute('fill', 'rgba(255,130,170,0.55)');
        cR.setAttribute('fill', 'rgba(255,130,170,0.55)');
        bL.setAttribute('d', 'M82 82 Q96 76 106 81');
        bR.setAttribute('d', 'M134 81 Q144 76 158 82');
        this._setEyes('happy');
        break;
      case 'triste':
        M.setAttribute('d', 'M108 148 Q120 138 132 148');
        bL.setAttribute('d', 'M82 90 Q96 86 106 90');
        bR.setAttribute('d', 'M134 90 Q144 86 158 90');
        if (tears) tears.style.opacity = '0.8';
        this._setEyes('sad');
        break;
      case 'doente':
        M.setAttribute('d', 'M110 145 Q120 140 130 145');
        bL.setAttribute('d', 'M82 90 Q96 93 106 90');
        bR.setAttribute('d', 'M134 90 Q144 93 158 90');
        this._setEyes('sick');
        break;
      case 'faminto':
        M.setAttribute('d', 'M110 138 Q120 152 130 138 Q120 146 110 138 Z');
        M.setAttribute('fill', 'rgba(50,20,40,0.4)');
        cL.setAttribute('fill', 'rgba(255,130,170,0.25)');
        cR.setAttribute('fill', 'rgba(255,130,170,0.25)');
        break;
      case 'cansado':
        M.setAttribute('d', 'M110 145 Q120 147 130 145');
        this._setEyes('sleepy');
        break;
      case 'sujo':
        M.setAttribute('d', 'M108 145 Q116 140 124 145');
        bL.setAttribute('d', 'M82 90 Q96 88 106 93');
        bR.setAttribute('d', 'M134 88 Q144 90 158 93');
        this._setEyes('flat');
        break;
      case 'entediado':
        M.setAttribute('d', 'M110 145 L130 145');
        bL.setAttribute('d', 'M82 90 Q96 90 106 90');
        bR.setAttribute('d', 'M134 90 Q144 90 158 90');
        this._setEyes('flat');
        break;
      case 'morto':
        M.setAttribute('d', 'M108 148 Q120 138 132 148');
        this._setEyes('dead');
        if (zzz) zzz.style.opacity = '0';
        break;
      case 'dormindo':
        M.setAttribute('d', 'M110 145 Q120 150 130 145');
        this._setEyes('closed');
        if (zzz) zzz.style.opacity = '1';
        break;
      default:
        M.setAttribute('d', 'M108 141 Q120 147 132 141');
        cL.setAttribute('fill', 'rgba(255,130,170,0.2)');
        cR.setAttribute('fill', 'rgba(255,130,170,0.2)');
    }
  },

  _setEyes(mode) {
    const pL = this.root.querySelector('#pupilL');
    const pR = this.root.querySelector('#pupilR');
    const eL = this.root.querySelector('#eyeL');
    const eR = this.root.querySelector('#eyeR');
    if (!eL || !eR) return;
    const set = (el, attrs) => { if (el) Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k])); };
    [pL, pR].forEach((p) => {
      if (!p) return;
      p.style.opacity = '1';
      set(p, { rx: 8.5, ry: 9.5, cx: p === pL ? 102 : 146, cy: 112 });
    });
    set(eL, { rx: 17, ry: 20 });
    set(eR, { rx: 17, ry: 20 });
    if (mode === 'happy') {
      set(eL, { ry: 16 }); set(eR, { ry: 16 });
      [pL, pR].forEach((p) => p && p.setAttribute('ry', '8'));
    }
    if (mode === 'sleepy') {
      set(eL, { ry: 8 }); set(eR, { ry: 8 });
      [pL, pR].forEach((p) => p && p.setAttribute('ry', '4'));
    }
    if (mode === 'closed') {
      set(eL, { ry: 2 }); set(eR, { ry: 2 });
      [pL, pR].forEach((p) => { if (p) p.style.opacity = '0'; });
    }
    if (mode === 'dead') {
      [pL, pR].forEach((p) => { if (p) p.style.opacity = '0'; });
      set(eL, { ry: 2 }); set(eR, { ry: 2 });
    }
    if (mode === 'sick') {
      [pL, pR].forEach((p) => { if (p) set(p, { rx: 5, ry: 5 }); });
    }
    if (mode === 'flat') {
      set(eL, { ry: 15 }); set(eR, { ry: 15 });
    }
    if (mode === 'sad') {
      [pL, pR].forEach((p) => { if (p) p.setAttribute('cy', '115'); });
    }
  },

  setAction(action) {
    const next = action || null;
    if (this.state.action === next) return;
    this.state.action = next;
    if (!this.svg) return;
    const acts = ['act-feed', 'act-play', 'act-sleep', 'act-clean', 'act-pet', 'act-med', 'act-chat'];
    acts.forEach((c) => this.svg.classList.remove(c));
    if (action) this.svg.classList.add('act-' + action);
    PetMotion.setAction(action);
  },

  setAccessories(acc) {
    this.state.accessories = acc || {};
    const accKey = JSON.stringify(this.state.accessories);
    if (this._accKey === accKey) return;
    this._accKey = accKey;
    const head = this.root && this.root.querySelector('#accHead');
    const body = this.root && this.root.querySelector('#accBody');
    const aura = this.root && this.root.querySelector('#aura');
    if (!head || !body || !aura) return;
    head.innerHTML = '';
    body.innerHTML = '';
    aura.innerHTML = '';
    const h = this.state.accessories.head;
    if (h === 'cos_vr') head.innerHTML = `<rect x="70" y="94" width="100" height="24" rx="10" fill="#111" stroke="var(--pet-light)" stroke-width="2"/><rect x="78" y="99" width="30" height="14" rx="4" fill="#00f3ff" opacity="0.7"/><rect x="132" y="99" width="30" height="14" rx="4" fill="#ff00ff" opacity="0.7"/>`;
    if (h === 'cos_crown') head.innerHTML = `<path d="M88 44 L98 22 L110 40 L120 16 L130 40 L142 22 L152 44 Z" fill="#ffd700" stroke="#ffec8b" stroke-width="1.5" stroke-linejoin="round"/>`;
    if (h === 'cos_bow') head.innerHTML = `<path d="M120 44 L98 30 L98 58 Z" fill="#ff4fd8"/><path d="M120 44 L142 30 L142 58 Z" fill="#ff4fd8"/><circle cx="120" cy="44" r="5" fill="#fff"/>`;
    const b = this.state.accessories.body;
    if (b === 'cos_scarf') body.innerHTML = `<path d="M80 146 Q120 164 160 146 Q160 158 120 168 Q80 158 80 146 Z" fill="#ff3366"/><rect x="144" y="156" width="11" height="26" rx="5" fill="#ff3366"/>`;
    if (b === 'cos_cape') body.innerHTML = `<path d="M78 138 Q120 150 162 138 L174 196 Q120 212 66 196 Z" fill="rgba(120,0,255,0.42)" stroke="#a855f7" stroke-width="1.4"/>`;
    const a = this.state.accessories.aura;
    if (a === 'cos_aura') aura.innerHTML = `<ellipse cx="120" cy="150" rx="96" ry="108" fill="none" stroke="#ffd700" stroke-width="2" stroke-dasharray="9 7" filter="url(#softGlow)"><animateTransform attributeName="transform" type="rotate" from="0 120 150" to="360 120 150" dur="7s" repeatCount="indefinite"/></ellipse>`;
  },

  setPhase(phase) {
    this.state.phase = phase;
    if (!this.svg) return;
    const scale = { 'Bebê': 0.84, 'Criança': 0.91, 'Jovem': 1, 'Adulto': 1.06, 'Lendário': 1.12, 'Lembrança': 1 }[phase] || 1;
    const root = this.root.querySelector('#petRoot');
    if (root) root.setAttribute('transform', `translate(${120 * (1 - scale)} ${262 * (1 - scale)}) scale(${scale})`);
    this.svg.dataset.phase = phase;
  },

  render(state) {
    if (!this.root) return;
    const especieId = state.especieId || 'tamagotchi';
    if (this.state.especie !== especieId || !this.svg.style.getPropertyValue('--pet-color')) this.setSpecies(especieId);
    const em = state.sleeping ? 'dormindo' : (state.emotion || 'neutro');
    this.setEmotion(em);
    this.setAction(state.action || null);
    this.setPhase(state.phase || 'Bebê');
    this.setAccessories(state.accessories || {});
  },

  setRoom(room) {
    PetMotion.setRoom(room);
  }
};

window.PetView = PetView;
window.PetMotion = PetMotion;
