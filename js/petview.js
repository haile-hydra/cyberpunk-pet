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

/* Paletas do rig vetorial: cada espécie tem cor própria, linha escura,
   acento neon e cor de íris. Espécies personalizadas derivam do catálogo. */
const PET_PALETTES = {
  tamagotchi: { color: '#FF9AD5', light: '#FFE8F6', dark: '#D653A8', line: '#7A2868', ink: '#3B1438', accent: '#FF5FB8', accent2: '#7CF3FF', eye: '#FF5FB0', iris: '#A81E72', belly: '#FFF0FA' },
  dragao: { color: '#4FE3CB', light: '#DBFFF9', dark: '#179087', line: '#0E5A63', ink: '#08343C', accent: '#FFC857', accent2: '#9AF7FF', eye: '#FFCE4F', iris: '#B85C00', belly: '#FFF2CF' },
  robo: { color: '#7CC9F5', light: '#E8F7FF', dark: '#2F7BB5', line: '#173C66', ink: '#0B2238', accent: '#38E8FF', accent2: '#FF5CD6', eye: '#5CF0FF', iris: '#0C7EA6', belly: '#E8F7FF' },
  gato: { color: '#A78BFA', light: '#F1E7FF', dark: '#6A4ED1', line: '#3A2185', ink: '#22124D', accent: '#FF7AD9', accent2: '#8FF7FF', eye: '#B8FF5E', iris: '#4E9E12', belly: '#F7EEFF' }
};

const PetView = {
  root: null,
  svg: null,
  wrap: null, pupilL: null, pupilR: null, mouth: null,
  sprite: null,
  _spriteKey: '',
  _preloaded: {},
  state: { especie: 'tamagotchi', emotion: 'neutro', action: null, phase: 'Bebê', accessories: {}, lookX: 0, lookY: 0, sleeping: false },

  mount(container) {
    this.root = container;
    if (!this.root) return;
    this.wrap = this.root.closest('.pet-emoji-wrap');
    this.root.innerHTML = this._svgMarkup('tamagotchi');
    this._bindRefs();
    this._bindPointer();
    this._ensureSprite();
    PetMotion.init(this.wrap, this.svg);
  },

  attachMotion(wrap) {
    if (!wrap) return;
    this.wrap = wrap;
    PetMotion.attachImage(wrap);
  },

  _ensureSprite() {
    if (!this.wrap) return;
    this.sprite = this.wrap.querySelector('#petSprite');
    if (!this.sprite) {
      this.sprite = document.createElement('img');
      this.sprite.id = 'petSprite';
      this.sprite.className = 'pet-sprite';
      this.sprite.alt = '';
      this.sprite.decoding = 'async';
      this.sprite.loading = 'eager';
      this.sprite.draggable = false;
      this.sprite.style.display = 'none';
      // insert before svgWrap so FX overlay remains on top
      const svgWrap = this.wrap.querySelector('#petSvgWrap');
      if (svgWrap) this.wrap.insertBefore(this.sprite, svgWrap);
      else this.wrap.appendChild(this.sprite);
      this.sprite.addEventListener('error', () => this._onSpriteError());
      this.sprite.addEventListener('load', () => { if (this.sprite) this.sprite.dataset.loaded = '1'; });
    }
    return this.sprite;
  },

  _phaseFile(phase) {
    const p = { 'Bebê':'bebe', 'Criança':'jovem', 'Jovem':'jovem', 'Adulto':'adulto', 'Lendário':'lendario', 'Lembrança':'adulto' };
    return p[phase] || 'bebe';
  },

  _emotionFile(emotion, sleeping) {
    const e = sleeping ? 'dormindo' : (emotion || 'neutro');
    const map = {
      feliz: 'feliz',
      triste: 'triste',
      entediado: 'triste',
      doente: null, // sem sprite próprio: usa base da fase
      sujo: null,
      cansado: 'dormindo',
      faminto: 'fome',
      dormindo: 'dormindo',
      morto: null,
      neutro: 'neutro',
      bravo: 'bravo',
      apaixonado: 'apaixonado',
      carinho: 'apaixonado'
    };
    return Object.prototype.hasOwnProperty.call(map, e) ? map[e] : null;
  },

  spritePath(especieId, phase, emotion, sleeping) {
    const esp = especieId || this.state.especie || 'tamagotchi';
    const fase = this._phaseFile(phase || this.state.phase);
    const emo = this._emotionFile(emotion || this.state.emotion, sleeping);
    // Emoções só existem para fases com arquivos; bebê tem neutro, outros têm base <fase>.webp
    if (emo === 'neutro' && fase === 'bebe') return `assets/images/pets/${esp}/bebe-neutro.webp`;
    if (emo && emo !== 'neutro') return `assets/images/pets/${esp}/${fase}-${emo}.webp`;
    // neutro/outros: usar arte base da fase
    return `assets/images/pets/${esp}/${fase}.webp`;
  },

  fallbackSpritePath(especieId) {
    const esp = especieId || this.state.especie || 'tamagotchi';
    return `assets/images/pets/${esp}/bebe-neutro.webp`;
  },

  preloadSpecies(especieId) {
    const esp = especieId || this.state.especie || 'tamagotchi';
    if (this._preloaded[esp]) return;
    this._preloaded[esp] = true;
    const fases = ['bebe','jovem','adulto','lendario'];
    const emos = ['neutro','feliz','triste','dormindo','fome','bravo','apaixonado'];
    const urls = [];
    fases.forEach(f => { urls.push(`assets/images/pets/${esp}/${f}.webp`); emos.forEach(e => urls.push(`assets/images/pets/${esp}/${f}-${e}.webp`)); });
    urls.forEach(u => { const im = new Image(); im.decoding='async'; im.src = u; });
  },

  _onSpriteError() {
    if (!this.sprite) return;
    const fb = this.fallbackSpritePath(this.state.especie);
    if (this.sprite.dataset.fallbackTried === '1') {
      // fallback also failed: show SVG
      this.sprite.style.display = 'none';
      const svgWrap = this.wrap && this.wrap.querySelector('#petSvgWrap');
      if (svgWrap) svgWrap.style.display = 'block';
      if (this.wrap) this.wrap.classList.remove('com-sprite');
      return;
    }
    this.sprite.dataset.fallbackTried = '1';
    this.sprite.src = fb;
  },

  _syncSprite() {
    if (!this.wrap) return;
    this._ensureSprite();
    if (!this.sprite) return;
    const path = this.spritePath(this.state.especie, this.state.phase, this.state.emotion, this.state.sleeping);
    if (this._spriteKey === path && this.sprite.dataset.fallbackTried !== '1') {
      this._applySpriteMode(true);
      return;
    }
    this._spriteKey = path;
    this.sprite.dataset.fallbackTried = '0';
    this.sprite.alt = this._spriteAlt();
    // only swap src when changed
    if (this.sprite.getAttribute('src') !== path) this.sprite.src = path;
    this._applySpriteMode(true);
  },

  _spriteAlt() {
    const esp = (typeof getEspecie === 'function') ? getEspecie(this.state.especie) : null;
    const nome = esp ? esp.nome : this.state.especie;
    const fase = this.state.phase || 'Bebê';
    const emo = this.state.sleeping ? 'dormindo' : (this.state.emotion || 'neutro');
    return `${nome} ${fase} ${emo}`;
  },

  _applySpriteMode(on) {
    if (!this.wrap || !this.sprite) return;
    const svgWrap = this.wrap.querySelector('#petSvgWrap');
    if (on) {
      this.sprite.style.display = 'block';
      if (svgWrap) svgWrap.style.display = 'none';
      this.wrap.classList.add('com-sprite');
      this.wrap.classList.remove('com-imagem');
    } else {
      this.sprite.style.display = 'none';
      if (svgWrap) svgWrap.style.display = 'block';
      this.wrap.classList.remove('com-sprite');
    }
  },

  _bindRefs() {
    const q = (part) => this.root.querySelector('[data-part="' + part + '"]');
    this.svg = this.root.querySelector('svg.pet-rig');
    this.mouth = q('mouth');
    this.browL = q('browL'); this.browR = q('browR');
    this.cheeks = q('cheeks');
    this.tears = q('tears'); this.zzz = q('zzz');
    this.gazeL = q('gazeL'); this.gazeR = q('gazeR');
    this.pupilL = q('pupilL'); this.pupilR = q('pupilR');
  },

  _svgMarkup(especie, P = '') {
    const u = (n) => P + n;
    return `
<svg id="${u('petSvg')}" class="pet-rig" viewBox="0 0 240 280" width="100%" height="100%" role="img" aria-label="pet" data-especie="${especie}" data-emotion="neutro" data-eyes="normal">
  <defs>
    <radialGradient id="${u('bodyGrad')}" cx="34%" cy="20%" r="88%">
      <stop offset="0%" stop-color="var(--pet-light)"/>
      <stop offset="46%" stop-color="var(--pet-color)"/>
      <stop offset="100%" stop-color="var(--pet-dark)"/>
    </radialGradient>
    <radialGradient id="${u('headGrad')}" cx="34%" cy="18%" r="88%">
      <stop offset="0%" stop-color="var(--pet-light)"/>
      <stop offset="48%" stop-color="var(--pet-color)"/>
      <stop offset="100%" stop-color="var(--pet-dark)"/>
    </radialGradient>
    <radialGradient id="${u('bellyGrad')}" cx="42%" cy="24%" r="84%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
      <stop offset="56%" stop-color="var(--pet-belly)" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="var(--pet-belly)" stop-opacity="0.32"/>
    </radialGradient>
    <linearGradient id="${u('hornGrad')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--pet-light)"/>
      <stop offset="52%" stop-color="var(--pet-accent)"/>
      <stop offset="100%" stop-color="var(--pet-accent2)"/>
    </linearGradient>
    <linearGradient id="${u('wingGrad')}" x1="1" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="var(--pet-color)" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="var(--pet-accent2)" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="var(--pet-accent)" stop-opacity="0.92"/>
    </linearGradient>
    <linearGradient id="${u('windowGrad')}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#101c36"/>
      <stop offset="55%" stop-color="#0a1326"/>
      <stop offset="100%" stop-color="#152a4e"/>
    </linearGradient>
    <radialGradient id="${u('eyeBaseGrad')}" cx="50%" cy="40%" r="64%">
      <stop offset="0%" stop-color="#2c225e"/>
      <stop offset="70%" stop-color="#160f38"/>
      <stop offset="100%" stop-color="#0c0722"/>
    </radialGradient>
    <radialGradient id="${u('irisGrad')}" cx="50%" cy="66%" r="68%">
      <stop offset="0%" stop-color="var(--pet-light)"/>
      <stop offset="38%" stop-color="var(--pet-eye)"/>
      <stop offset="100%" stop-color="var(--pet-iris-dark)"/>
    </radialGradient>
    <radialGradient id="${u('blushGrad')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="var(--pet-blush)" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="var(--pet-blush)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${u('shadowGrad')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.6"/>
      <stop offset="60%" stop-color="#000000" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <filter id="${u('glow')}" filterUnits="userSpaceOnUse" x="0" y="0" width="240" height="280">
      <feGaussianBlur stdDeviation="2.4" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="${u('softGlow')}" filterUnits="userSpaceOnUse" x="0" y="0" width="240" height="280">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="${u('petShadow')}" x="-30%" y="-30%" width="160%" height="170%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#04010c" flood-opacity="0.4"/>
    </filter>
    <clipPath id="${u('eyeClipL')}"><ellipse cx="94" cy="106" rx="16.5" ry="19.5"/></clipPath>
    <clipPath id="${u('eyeClipR')}"><ellipse cx="146" cy="106" rx="16.5" ry="19.5"/></clipPath>
  </defs>
  <g id="${u('petRoot')}" data-part="root">
    <ellipse id="${u('shadow')}" class="pet-shadow" data-part="shadow" cx="120" cy="262" rx="64" ry="10" fill="url(#${u('shadowGrad')})"/>
    <g id="${u('petFloat')}" class="pet-float" data-part="float" filter="url(#${u('petShadow')})">
      <g id="${u('accBack')}" data-part="accBack"></g>
      <g id="${u('tailG')}" class="pet-tail" data-part="tail"></g>
      <g id="${u('wingL')}" class="pet-wing-l" data-part="wingL"></g>
      <g id="${u('wingR')}" class="pet-wing-r" data-part="wingR"></g>

      <g id="${u('legL')}" class="pet-leg pet-leg-l" data-part="legL">
        <rect x="86" y="206" width="27" height="34" rx="13" fill="url(#${u('bodyGrad')})" stroke="var(--pet-line)" stroke-width="3"/>
        <ellipse cx="99" cy="246" rx="19" ry="10.5" fill="url(#${u('bodyGrad')})" stroke="var(--pet-line)" stroke-width="3"/>
        <ellipse cx="99" cy="249" rx="11" ry="4" fill="rgba(0,0,0,0.14)"/>
        <ellipse cx="91" cy="241" rx="6" ry="3" fill="#fff" opacity="0.28" transform="rotate(-18 91 241)"/>
        <g class="sp-toes" fill="none" stroke="var(--pet-line)" stroke-width="2" stroke-linecap="round" opacity="0.35">
          <path d="M92 244 v8 M99 245 v8 M106 244 v8"/>
        </g>
        <g class="sp-claws" fill="#fff8e1" stroke="var(--pet-line)" stroke-width="1.3" stroke-linejoin="round">
          <path d="M88 246 l3.5 6 l3.5 -6 z M95.5 247 l3.5 6 l3.5 -6 z M103 246 l3 5.5 l3 -6 z"/>
        </g>
      </g>
      <g id="${u('legR')}" class="pet-leg pet-leg-r" data-part="legR">
        <rect x="127" y="206" width="27" height="34" rx="13" fill="url(#${u('bodyGrad')})" stroke="var(--pet-line)" stroke-width="3"/>
        <ellipse cx="141" cy="246" rx="19" ry="10.5" fill="url(#${u('bodyGrad')})" stroke="var(--pet-line)" stroke-width="3"/>
        <ellipse cx="141" cy="249" rx="11" ry="4" fill="rgba(0,0,0,0.14)"/>
        <ellipse cx="133" cy="241" rx="6" ry="3" fill="#fff" opacity="0.28" transform="rotate(-18 133 241)"/>
        <g class="sp-toes" fill="none" stroke="var(--pet-line)" stroke-width="2" stroke-linecap="round" opacity="0.35">
          <path d="M134 244 v8 M141 245 v8 M148 244 v8"/>
        </g>
        <g class="sp-claws" fill="#fff8e1" stroke="var(--pet-line)" stroke-width="1.3" stroke-linejoin="round">
          <path d="M130 246 l3.5 5.5 l3 -6 z M137.5 247 l3.5 6 l3.5 -6 z M145 246 l3.5 6 l3.5 -6 z"/>
        </g>
      </g>

      <g id="${u('torsoG')}" class="pet-torso" data-part="torso">
        <ellipse id="${u('torso')}" class="pet-torso-ellipse" data-part="torsoShape" cx="120" cy="188" rx="46" ry="42" fill="url(#${u('bodyGrad')})" stroke="var(--pet-line)" stroke-width="3"/>
        <rect id="${u('torsoBox')}" class="pet-torso-box" x="76" y="152" width="88" height="78" rx="30" fill="url(#${u('bodyGrad')})" stroke="var(--pet-line)" stroke-width="3"/>
        <ellipse id="${u('belly')}" class="pet-belly" data-part="belly" cx="120" cy="196" rx="29" ry="27" fill="url(#${u('bellyGrad')})"/>
        <path class="pet-torso-shade" d="M82 204 Q120 232 158 204 Q156 223 120 228 Q84 223 82 204 Z" fill="rgba(0,0,0,0.08)"/>
        <ellipse cx="99" cy="166" rx="15" ry="8" fill="#fff" opacity="0.18" transform="rotate(-24 99 166)"/>
        <g id="${u('bodyExtra')}" data-part="bodyExtra"></g>
        <g id="${u('accBody')}" data-part="accBody"></g>
      </g>

      <g id="${u('armL')}" class="pet-arm pet-arm-l" data-part="armL">
        <path d="M84 166 C70 172 61 185 61 197" fill="none" stroke="var(--pet-line)" stroke-width="21" stroke-linecap="round"/>
        <path d="M84 166 C70 172 61 185 61 197" fill="none" stroke="var(--pet-color)" stroke-width="15" stroke-linecap="round"/>
        <path d="M82 162 C71 168 63 179 61 190" fill="none" stroke="var(--pet-light)" stroke-width="3.2" stroke-linecap="round" opacity="0.55"/>
        <circle cx="59" cy="200" r="11.5" fill="url(#${u('bodyGrad')})" stroke="var(--pet-line)" stroke-width="3"/>
        <circle cx="55.5" cy="196.5" r="3" fill="#fff" opacity="0.3"/>
        <g class="sp-claws" fill="#fff8e1" stroke="var(--pet-line)" stroke-width="1.3" stroke-linejoin="round">
          <path d="M50 206 l-4 5 l5 1 z M56 210 l-2 6 l5 -1 z M64 209 l2 5 l4 -4 z"/>
        </g>
      </g>
      <g id="${u('armR')}" class="pet-arm pet-arm-r" data-part="armR">
        <path d="M156 166 C170 172 179 185 179 197" fill="none" stroke="var(--pet-line)" stroke-width="21" stroke-linecap="round"/>
        <path d="M156 166 C170 172 179 185 179 197" fill="none" stroke="var(--pet-color)" stroke-width="15" stroke-linecap="round"/>
        <path d="M156 162 C167 168 176 179 179 190" fill="none" stroke="var(--pet-light)" stroke-width="3.2" stroke-linecap="round" opacity="0.55"/>
        <circle cx="181" cy="200" r="11.5" fill="url(#${u('bodyGrad')})" stroke="var(--pet-line)" stroke-width="3"/>
        <circle cx="177.5" cy="196.5" r="3" fill="#fff" opacity="0.3"/>
        <g class="sp-claws" fill="#fff8e1" stroke="var(--pet-line)" stroke-width="1.3" stroke-linejoin="round">
          <path d="M190 206 l4 5 l-5 1 z M184 210 l2 6 l-5 -1 z M176 209 l-2 5 l-4 -4 z"/>
        </g>
      </g>

      <g id="${u('headG')}" class="pet-head" data-part="head">
        <g id="${u('ears')}" data-part="ears"></g>
        <ellipse id="${u('headShape')}" class="pet-head-shape" data-part="headShape" cx="120" cy="104" rx="62" ry="57" fill="url(#${u('headGrad')})" stroke="var(--pet-line)" stroke-width="3"/>
        <rect id="${u('headShapeBox')}" class="pet-head-box" x="54" y="42" width="132" height="120" rx="46" fill="url(#${u('headGrad')})" stroke="var(--pet-line)" stroke-width="3"/>
        <ellipse class="pet-head-gloss" cx="95" cy="70" rx="25" ry="12" fill="#fff" opacity="0.22" transform="rotate(-24 95 70)"/>
        <ellipse class="pet-head-gloss2" cx="80" cy="86" rx="6.5" ry="4" fill="#fff" opacity="0.2" transform="rotate(-38 80 86)"/>
        <path class="pet-head-rim" d="M74 134 Q120 160 166 134" fill="none" stroke="var(--pet-light)" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
        <g class="sp-metal">
          <circle cx="70" cy="56" r="3.2" fill="var(--pet-dark)" stroke="var(--pet-line)" stroke-width="1.5"/>
          <circle cx="170" cy="56" r="3.2" fill="var(--pet-dark)" stroke="var(--pet-line)" stroke-width="1.5"/>
          <path d="M74 60 Q94 49 114 47" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.35" fill="none"/>
          <path d="M120 46 v9" stroke="var(--pet-line)" stroke-width="2.2" stroke-linecap="round" opacity="0.4"/>
        </g>
        <g id="${u('faceBack')}" data-part="faceBack"></g>
        <g id="${u('face')}" data-part="face">
          <g class="pet-brows">
            <path id="${u('browL')}" class="pet-brow" data-part="browL" d="M80 81 Q92 75 104 79" fill="none" stroke="var(--pet-ink)" stroke-width="3.2" stroke-linecap="round" opacity="0.6"/>
            <path id="${u('browR')}" class="pet-brow" data-part="browR" d="M136 79 Q148 75 160 81" fill="none" stroke="var(--pet-ink)" stroke-width="3.2" stroke-linecap="round" opacity="0.6"/>
          </g>
          <g id="${u('eyeLgrp')}" class="pet-eye pet-eye-l" data-part="eyeL">
            <g class="eye-squash">
              <ellipse id="${u('eyeL')}" class="eye-base" cx="94" cy="106" rx="16.5" ry="19.5" fill="url(#${u('eyeBaseGrad')})"/>
              <g id="${u('gazeL')}" class="eye-gaze" data-part="gazeL" clip-path="url(#${u('eyeClipL')})">
                <ellipse id="${u('pupilL')}" class="eye-iris" data-part="pupilL" cx="95" cy="108" rx="14.8" ry="17.6" fill="url(#${u('irisGrad')})"/>
                <ellipse class="eye-pupil" cx="95" cy="109" rx="7.8" ry="9.6" fill="#170d33"/>
                <ellipse class="eye-pupil-hi" cx="95" cy="113.5" rx="4.2" ry="3.4" fill="var(--pet-accent2)" opacity="0.55"/>
                <circle class="eye-glint" cx="89.6" cy="100.4" r="5.2" fill="#fff"/>
                <circle class="eye-glint2" cx="100.4" cy="115.4" r="2.4" fill="#fff" opacity="0.88"/>
              </g>
            </g>
            <path class="eye-smile" d="M78 111 Q94 93 110 111" fill="none" stroke="var(--pet-ink)" stroke-width="4.2" stroke-linecap="round"/>
            <path class="eye-closed-line" d="M79 107 Q94 115 109 107" fill="none" stroke="var(--pet-ink)" stroke-width="4" stroke-linecap="round"/>
            <g class="eye-dead" stroke="var(--pet-ink)" stroke-width="4.2" stroke-linecap="round">
              <path d="M80 98 L108 114 M108 98 L80 114"/>
            </g>
          </g>
          <g id="${u('eyeRgrp')}" class="pet-eye pet-eye-r" data-part="eyeR">
            <g class="eye-squash">
              <ellipse id="${u('eyeR')}" class="eye-base" cx="146" cy="106" rx="16.5" ry="19.5" fill="url(#${u('eyeBaseGrad')})"/>
              <g id="${u('gazeR')}" class="eye-gaze" data-part="gazeR" clip-path="url(#${u('eyeClipR')})">
                <ellipse id="${u('pupilR')}" class="eye-iris" data-part="pupilR" cx="145" cy="108" rx="14.8" ry="17.6" fill="url(#${u('irisGrad')})"/>
                <ellipse class="eye-pupil" cx="145" cy="109" rx="7.8" ry="9.6" fill="#170d33"/>
                <ellipse class="eye-pupil-hi" cx="145" cy="113.5" rx="4.2" ry="3.4" fill="var(--pet-accent2)" opacity="0.55"/>
                <circle class="eye-glint" cx="141.6" cy="100.4" r="5.2" fill="#fff"/>
                <circle class="eye-glint2" cx="150.4" cy="115.4" r="2.4" fill="#fff" opacity="0.88"/>
              </g>
            </g>
            <path class="eye-smile" d="M130 111 Q146 93 162 111" fill="none" stroke="var(--pet-ink)" stroke-width="4.2" stroke-linecap="round"/>
            <path class="eye-closed-line" d="M131 107 Q146 115 161 107" fill="none" stroke="var(--pet-ink)" stroke-width="4" stroke-linecap="round"/>
            <g class="eye-dead" stroke="var(--pet-ink)" stroke-width="4.2" stroke-linecap="round">
              <path d="M132 98 L160 114 M160 98 L132 114"/>
            </g>
          </g>
          <g id="${u('cheeks')}" class="pet-cheeks" data-part="cheeks">
            <ellipse id="${u('cheekL')}" cx="68" cy="129" rx="12.5" ry="6.5" fill="url(#${u('blushGrad')})"/>
            <ellipse id="${u('cheekR')}" cx="172" cy="129" rx="12.5" ry="6.5" fill="url(#${u('blushGrad')})"/>
          </g>
          <g class="pet-dirt" data-part="dirt">
            <ellipse cx="76" cy="104" rx="7" ry="5" fill="#7c5a3a" opacity="0.55" transform="rotate(-20 76 104)"/>
            <ellipse cx="164" cy="118" rx="6" ry="4.5" fill="#7c5a3a" opacity="0.5" transform="rotate(15 164 118)"/>
            <ellipse cx="146" cy="76" rx="5" ry="3.5" fill="#7c5a3a" opacity="0.45" transform="rotate(-12 146 76)"/>
            <circle cx="70" cy="88" r="2.6" fill="#7c5a3a" opacity="0.5"/>
          </g>
          <g id="${u('muzzle')}" data-part="muzzle"></g>
          <path id="${u('mouth')}" class="pet-mouth" data-part="mouth" d="M110 140 Q120 147 130 140" fill="none" stroke="var(--pet-ink)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path class="mouth-tongue" d="M112 144.5 Q120 140.5 128 144.5 Q124 151 120 151 Q116 151 112 144.5 Z" fill="#ff7fb8"/>
          <path class="mouth-drool" d="M131 145 q3 6 0 9 q-3 -3 0 -9" fill="#8ee7ff"/>
          <g id="${u('tears')}" class="pet-tears" data-part="tears">
            <path d="M76 122 q4 9 0 13 q-4 -4 0 -13" fill="#8fd8ff"/>
            <path d="M164 122 q4 9 0 13 q-4 -4 0 -13" fill="#8fd8ff"/>
          </g>
        </g>
        <g id="${u('accHead')}" data-part="accHead"></g>
      </g>
      <g id="${u('zzz')}" class="pet-zzz" data-part="zzz" fill="var(--pet-light)" font-family="monospace" font-weight="bold">
        <text class="zzz-1" x="166" y="78" font-size="15">z</text>
        <text class="zzz-2" x="182" y="58" font-size="20">z</text>
        <text class="zzz-3" x="200" y="34" font-size="26">Z</text>
      </g>
      <g id="${u('spark')}" class="pet-spark" data-part="spark"></g>
    </g>
    <g id="${u('aura')}" data-part="aura"></g>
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
    const mode = (this.svg && this.svg.dataset.eyes) || 'normal';
    this._applyGaze(mode === 'sad' ? 1.6 : 0);
  },

  _applyGaze(extraY = 0) {
    const flip = (this.wrap && this.wrap.dataset.dir === 'left') ? -1 : 1;
    const dx = (this.state.lookX * 3.6 * flip).toFixed(2);
    const dy = (this.state.lookY * 2.8 + extraY).toFixed(2);
    const t = 'translate(' + dx + ' ' + dy + ')';
    if (this.gazeL) this.gazeL.setAttribute('transform', t);
    if (this.gazeR) this.gazeR.setAttribute('transform', t);
  },

  _applyPalette(el, especieId) {
    const p = PET_PALETTES[especieId];
    let pal;
    if (p) {
      pal = p;
    } else {
      const esp = (typeof getEspecie === 'function') ? getEspecie(especieId) : null;
      const c = (esp && esp.cor) || '#7cffb2';
      const light = (esp && esp.corSec) || this._mix(c, '#ffffff', 0.65);
      pal = {
        color: c, light,
        dark: this._shade(c, -62),
        line: this._shade(c, -105),
        ink: '#241435',
        accent: this._mix(c, '#ff5fb8', 0.5),
        accent2: this._mix(c, '#7cf3ff', 0.55),
        eye: this._mix(c, '#ffffff', 0.2),
        iris: this._shade(this._mix(c, '#ffffff', 0.2), -85),
        belly: this._mix(c, '#ffffff', 0.82)
      };
    }
    if (!el || !el.style) return;
    const set = (k, v) => el.style.setProperty(k, v);
    set('--pet-color', pal.color);
    set('--pet-light', pal.light);
    set('--pet-dark', pal.dark);
    set('--pet-line', pal.line);
    set('--pet-ink', pal.ink);
    set('--pet-accent', pal.accent);
    set('--pet-accent2', pal.accent2);
    set('--pet-eye', pal.eye);
    set('--pet-iris-dark', pal.iris);
    set('--pet-belly', pal.belly);
    set('--pet-blush', '#ff6fae');
  },

  setSpecies(especieId) {
    this.state.especie = especieId;
    if (!this.svg) return;
    this.svg.dataset.especie = especieId;
    const esp = (typeof getEspecie === 'function') ? getEspecie(especieId) : { cor: '#7cffb2', corSec: '#d1ffe6' };
    this._applyPalette(this.svg, especieId);
    if (this.wrap) this.wrap.style.setProperty('--pet-glow', (esp && esp.cor) || PET_PALETTES[especieId] && PET_PALETTES[especieId].color || '#7cffb2');
    this._applySpeciesParts(especieId, this.root, '');
    this.preloadSpecies(especieId);
    this._syncSprite();
  },

  _mix(a, b, t) {
    try {
      const pa = this._rgb(a), pb = this._rgb(b);
      if (!pa || !pb) return a;
      const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
      return '#' + c.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
    } catch (e) { return a; }
  },

  _rgb(hex) {
    const h = String(hex || '').replace('#', '');
    const full = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    if (!/^[0-9a-f]{6}$/i.test(full)) return null;
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  },

  _shade(hex, amt) {
    try {
      const c = this._rgb(hex);
      if (!c) return hex;
      return '#' + c.map((v) => Math.max(0, Math.min(255, v + amt)).toString(16).padStart(2, '0')).join('');
    } catch (e) { return hex; }
  },

  _applySpeciesParts(id, root = this.root, P = '') {
    if (!root) return;
    const part = (name) => root.querySelector('[data-part="' + name + '"]');
    const ears = part('ears');
    const tailG = part('tail');
    const wingL = part('wingL');
    const wingR = part('wingR');
    const faceBack = part('faceBack');
    const muzzle = part('muzzle');
    const bodyExtra = part('bodyExtra');
    const head = part('headShape');
    const torso = part('torsoShape');
    if (!ears || !tailG || !head || !torso) return;

    ears.innerHTML = '';
    tailG.innerHTML = '';
    if (wingL) wingL.innerHTML = '';
    if (wingR) wingR.innerHTML = '';
    if (faceBack) faceBack.innerHTML = '';
    if (muzzle) muzzle.innerHTML = '';
    if (bodyExtra) bodyExtra.innerHTML = '';

    head.setAttribute('cx', '120');
    head.setAttribute('cy', '104');
    head.setAttribute('rx', '62');
    head.setAttribute('ry', '57');
    torso.setAttribute('cx', '120');
    torso.setAttribute('cy', '188');
    torso.setAttribute('rx', '46');
    torso.setAttribute('ry', '42');

    if (id === 'dragao') {
      head.setAttribute('rx', '60');
      head.setAttribute('ry', '56');
      torso.setAttribute('rx', '44');
      torso.setAttribute('ry', '41');
      ears.innerHTML = `
        <path d="M85 59 C78 50 70 42 61 34 C76 36 89 45 98 55 Z" fill="url(#${P}hornGrad)" stroke="var(--pet-line)" stroke-width="3" stroke-linejoin="round"/>
        <path d="M155 59 C162 50 170 42 179 34 C164 36 151 45 142 55 Z" fill="url(#${P}hornGrad)" stroke="var(--pet-line)" stroke-width="3" stroke-linejoin="round"/>
        <path d="M110 53 L120 26 L130 53 Z" fill="url(#${P}hornGrad)" stroke="var(--pet-line)" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M84 52 Q75 44 69 39 M156 52 Q165 44 171 39 M116 48 L120 35" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity="0.5"/>`;
      if (faceBack) faceBack.innerHTML = `<path d="M120 62 l5 6 -5 6 -5 -6 z" fill="var(--pet-light)" opacity="0.6"/>`;
      if (muzzle) muzzle.innerHTML = `
        <ellipse cx="120" cy="137" rx="27" ry="16" fill="var(--pet-light)" opacity="0.34"/>
        <ellipse cx="111" cy="132" rx="2.6" ry="1.9" fill="var(--pet-ink)" opacity="0.62"/>
        <ellipse cx="129" cy="132" rx="2.6" ry="1.9" fill="var(--pet-ink)" opacity="0.62"/>
        <path d="M103 141 l4 9 l4.5 -8 z" fill="#fffdf4" stroke="var(--pet-line)" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M137 141 l-4 9 l-4.5 -8 z" fill="#fffdf4" stroke="var(--pet-line)" stroke-width="1.3" stroke-linejoin="round"/>`;
      tailG.innerHTML = `
        <path d="M160 204 C196 208 214 188 202 164" fill="none" stroke="var(--pet-line)" stroke-width="17" stroke-linecap="round"/>
        <path d="M160 204 C196 208 214 188 202 164" fill="none" stroke="var(--pet-color)" stroke-width="11.5" stroke-linecap="round"/>
        <path d="M202 164 L220 148 L218 172 L203 176 Z" fill="var(--pet-accent)" stroke="var(--pet-line)" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M206 164 L215 156" stroke="#fff" stroke-width="2" opacity="0.5" stroke-linecap="round"/>`;
      if (wingL) wingL.innerHTML = `
        <path d="M92 154 C66 142 40 112 22 66 C48 74 64 88 78 106 C74 94 70 82 64 70 C82 84 92 108 96 136 Z" fill="url(#${P}wingGrad)" fill-opacity="0.82" stroke="var(--pet-line)" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M88 146 Q56 112 30 78 M84 136 Q72 110 64 84 M90 148 Q76 138 64 124" fill="none" stroke="var(--pet-light)" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>`;
      if (wingR) wingR.innerHTML = `
        <path d="M148 154 C174 142 200 112 218 66 C192 74 176 88 162 106 C166 94 170 82 176 70 C158 84 148 108 144 136 Z" fill="url(#${P}wingGrad)" fill-opacity="0.82" stroke="var(--pet-line)" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M152 146 Q184 112 210 78 M156 136 Q168 110 176 84 M150 148 Q164 138 176 124" fill="none" stroke="var(--pet-light)" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>`;
      if (bodyExtra) bodyExtra.innerHTML = `
        <path d="M100 178 Q120 188 140 178 M97 190 Q120 201 143 190 M101 202 Q120 211 139 202" fill="none" stroke="var(--pet-light)" stroke-width="2.4" stroke-linecap="round" opacity="0.75"/>`;
    } else if (id === 'gato') {
      head.setAttribute('rx', '61');
      head.setAttribute('ry', '56');
      torso.setAttribute('rx', '44');
      torso.setAttribute('ry', '41');
      ears.innerHTML = `
        <path d="M76 72 C68 54 58 34 54 14 C74 24 92 38 104 54 Z" fill="url(#${P}bodyGrad)" stroke="var(--pet-line)" stroke-width="3" stroke-linejoin="round"/>
        <path d="M164 72 C172 54 182 34 186 14 C166 24 148 38 136 54 Z" fill="url(#${P}bodyGrad)" stroke="var(--pet-line)" stroke-width="3" stroke-linejoin="round"/>
        <path d="M78 62 C72 49 66 36 62 25 C75 32 87 42 95 52 Z" fill="#ffb7e6" opacity="0.7"/>
        <path d="M162 62 C168 49 174 36 178 25 C165 32 153 42 145 52 Z" fill="#ffb7e6" opacity="0.7"/>
        <path d="M170 45 L177 29" stroke="var(--pet-accent)" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="178" cy="27" r="5" fill="var(--pet-accent2)" opacity="0.3"/>
        <circle cx="178" cy="27" r="2.8" fill="var(--pet-accent2)"/>`;
      if (faceBack) faceBack.innerHTML = `
        <path d="M110 64 L120 73 L130 64" fill="none" stroke="var(--pet-accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
        <path d="M120 51 l4 5 -4 5 -4 -5 z" fill="var(--pet-accent2)" opacity="0.9"/>`;
      if (muzzle) muzzle.innerHTML = `
        <ellipse cx="107" cy="138" rx="11.5" ry="8.5" fill="var(--pet-light)" opacity="0.62"/>
        <ellipse cx="133" cy="138" rx="11.5" ry="8.5" fill="var(--pet-light)" opacity="0.62"/>
        <g stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="0.8">
          <line x1="92" y1="128" x2="56" y2="121"/>
          <line x1="91" y1="136" x2="52" y2="136"/>
          <line x1="92" y1="144" x2="56" y2="151"/>
          <line x1="148" y1="128" x2="184" y2="121"/>
          <line x1="149" y1="136" x2="188" y2="136"/>
          <line x1="148" y1="144" x2="184" y2="151"/>
        </g>
        <path d="M112 130 Q120 126.5 128 130 Q124 136 120 137.5 Q116 136 112 130 Z" fill="#ff8fce" stroke="var(--pet-line)" stroke-width="1.8" stroke-linejoin="round"/>`;
      tailG.innerHTML = `
        <path d="M160 204 C196 208 214 182 200 158 C194 147 202 138 212 142" fill="none" stroke="var(--pet-line)" stroke-width="15" stroke-linecap="round"/>
        <path d="M160 204 C196 208 214 182 200 158 C194 147 202 138 212 142" fill="none" stroke="var(--pet-color)" stroke-width="9.5" stroke-linecap="round"/>
        <path d="M195 185 l6 1 M203 162 l6 1" stroke="var(--pet-accent)" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>
        <circle cx="212" cy="142" r="9" fill="var(--pet-accent2)" opacity="0.3"/>
        <circle cx="212" cy="142" r="5.5" fill="var(--pet-accent2)" stroke="var(--pet-line)" stroke-width="2"/>
        <circle cx="210.5" cy="140.5" r="1.8" fill="#fff" opacity="0.9"/>`;
      if (bodyExtra) bodyExtra.innerHTML = `
        <path d="M82 152 Q120 170 158 152 L156 163 Q120 181 84 163 Z" fill="var(--pet-accent)" stroke="var(--pet-line)" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M90 158 Q120 172 150 158" fill="none" stroke="#fff" stroke-width="1.6" opacity="0.35" stroke-linecap="round"/>
        <circle cx="120" cy="172" r="6.5" fill="var(--pet-accent2)" stroke="var(--pet-line)" stroke-width="2.2"/>
        <circle cx="118" cy="170" r="2" fill="#fff" opacity="0.9"/>`;
    } else if (id === 'robo') {
      ears.innerHTML = `
        <rect x="42" y="84" width="20" height="38" rx="10" fill="var(--pet-dark)" stroke="var(--pet-line)" stroke-width="3"/>
        <rect x="46" y="92" width="10" height="22" rx="5" fill="var(--pet-accent)" opacity="0.35"/>
        <rect x="178" y="84" width="20" height="38" rx="10" fill="var(--pet-dark)" stroke="var(--pet-line)" stroke-width="3"/>
        <rect x="184" y="92" width="10" height="22" rx="5" fill="var(--pet-accent)" opacity="0.35"/>
        <line x1="120" y1="44" x2="120" y2="20" stroke="var(--pet-line)" stroke-width="4.5" stroke-linecap="round"/>
        <circle class="antenna-halo" cx="120" cy="16" r="13" fill="var(--pet-accent)" opacity="0.3"/>
        <circle class="antenna-bulb" cx="120" cy="16" r="7.2" fill="var(--pet-accent)" stroke="var(--pet-line)" stroke-width="2.2"/>
        <circle cx="117.6" cy="13.6" r="2.2" fill="#fff" opacity="0.85"/>`;
      if (faceBack) faceBack.innerHTML = `
        <rect x="60" y="68" width="120" height="88" rx="28" fill="url(#${P}windowGrad)" stroke="var(--pet-accent)" stroke-width="2.6"/>
        <rect x="65" y="73" width="110" height="78" rx="23" fill="none" stroke="#fff" stroke-width="1" opacity="0.08"/>
        <path d="M76 82 Q102 76 128 78" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.2"/>
        <g stroke="var(--pet-accent)" stroke-width="1" opacity="0.1">
          <line x1="70" y1="128" x2="170" y2="128"/>
          <line x1="70" y1="137" x2="170" y2="137"/>
        </g>`;
      tailG.innerHTML = `
        <path d="M162 204 C188 210 202 194 192 180" fill="none" stroke="var(--pet-line)" stroke-width="12" stroke-linecap="round"/>
        <path d="M162 204 C188 210 202 194 192 180" fill="none" stroke="var(--pet-dark)" stroke-width="7" stroke-linecap="round"/>
        <rect x="184" y="168" width="14" height="15" rx="4" fill="var(--pet-accent)" stroke="var(--pet-line)" stroke-width="2.4"/>
        <circle cx="189" cy="175" r="2" fill="#fff" opacity="0.8"/>`;
      if (bodyExtra) bodyExtra.innerHTML = `
        <rect x="96" y="163" width="48" height="42" rx="12" fill="url(#${P}windowGrad)" stroke="var(--pet-accent)" stroke-width="2.4"/>
        <circle cx="106" cy="172" r="2.6" fill="var(--pet-accent2)"/>
        <circle cx="120" cy="172" r="2.6" fill="var(--pet-accent)" filter="url(#${P}glow)"/>
        <circle cx="134" cy="172" r="2.6" fill="var(--pet-accent2)" opacity="0.45"/>
        <circle cx="120" cy="187" r="10" fill="var(--pet-accent)" opacity="0.2"/>
        <circle cx="120" cy="187" r="6.5" fill="none" stroke="var(--pet-accent)" stroke-width="2.4"/>
        <circle cx="120" cy="187" r="2.6" fill="var(--pet-light)"/>
        <path d="M104 197 h32" stroke="var(--pet-accent)" stroke-width="2" stroke-linecap="round" opacity="0.45"/>`;
    } else {
      ears.innerHTML = `
        <line x1="120" y1="52" x2="120" y2="26" stroke="var(--pet-line)" stroke-width="4.5" stroke-linecap="round"/>
        <circle class="antenna-halo" cx="120" cy="18" r="15" fill="var(--pet-accent)" opacity="0.25"/>
        <circle class="antenna-bulb" cx="120" cy="18" r="8.5" fill="var(--pet-light)" stroke="var(--pet-line)" stroke-width="2.5"/>
        <circle cx="117.5" cy="15.5" r="2.6" fill="#fff" opacity="0.9"/>
        <circle cx="64" cy="64" r="16" fill="url(#${P}bodyGrad)" stroke="var(--pet-line)" stroke-width="3"/>
        <circle cx="176" cy="64" r="16" fill="url(#${P}bodyGrad)" stroke="var(--pet-line)" stroke-width="3"/>
        <circle cx="64" cy="62" r="7.5" fill="var(--pet-accent)" opacity="0.28"/>
        <circle cx="176" cy="62" r="7.5" fill="var(--pet-accent)" opacity="0.28"/>`;
      tailG.innerHTML = `
        <path d="M160 206 C194 210 208 192 198 174" fill="none" stroke="var(--pet-line)" stroke-width="15" stroke-linecap="round"/>
        <path d="M160 206 C194 210 208 192 198 174" fill="none" stroke="var(--pet-color)" stroke-width="9.5" stroke-linecap="round"/>
        <circle cx="198" cy="172" r="10" fill="var(--pet-accent)" opacity="0.3"/>
        <circle cx="198" cy="172" r="6.5" fill="var(--pet-light)" stroke="var(--pet-line)" stroke-width="2.2"/>
        <circle cx="196" cy="170" r="2" fill="#fff" opacity="0.9"/>`;
      if (muzzle) muzzle.innerHTML = `
        <ellipse cx="120" cy="139" rx="21" ry="13" fill="var(--pet-light)" opacity="0.3"/>
        <ellipse cx="112" cy="134" rx="2.2" ry="1.6" fill="var(--pet-ink)" opacity="0.32"/>
        <ellipse cx="128" cy="134" rx="2.2" ry="1.6" fill="var(--pet-ink)" opacity="0.32"/>`;
      if (bodyExtra) bodyExtra.innerHTML = `
        <rect x="97" y="165" width="46" height="40" rx="11" fill="url(#${P}windowGrad)" stroke="var(--pet-light)" stroke-width="2.4"/>
        <rect x="101" y="169" width="38" height="32" rx="7" fill="#160c2e" opacity="0.85"/>
        <g class="pixel-heart" fill="var(--pet-accent)" filter="url(#${P}glow)">
          <rect x="110" y="173" width="4" height="4"/><rect x="126" y="173" width="4" height="4"/>
          <rect x="106" y="177" width="28" height="8"/>
          <rect x="110" y="185" width="20" height="4"/>
          <rect x="114" y="189" width="12" height="4"/>
          <rect x="118" y="193" width="4" height="4"/>
        </g>
        <rect x="110" y="179" width="4" height="4" fill="#fff" opacity="0.55"/>
        <circle cx="104" cy="199" r="1.6" fill="var(--pet-accent2)" opacity="0.8"/>
        <circle cx="135" cy="199" r="1.6" fill="var(--pet-accent2)" opacity="0.8"/>`;
    }
  },

  setEmotion(emotion) {
    if (this.state.emotion === emotion && this._emotionApplied) { this._syncSprite(); return; }
    this.state.emotion = emotion;
    this._emotionApplied = true;
    if (!this.mouth || !this.svg) { this._syncSprite(); return; }
    const M = this.mouth, bL = this.browL, bR = this.browR;
    const cheeks = this.cheeks, tears = this.tears, zzz = this.zzz;
    this.svg.dataset.emotion = emotion;

    const mouths = {
      neutro: ['M110 140 Q120 147 130 140', 'none'],
      feliz: ['M105 137 Q120 162 135 137 Q120 145 105 137 Z', '#24102e'],
      triste: ['M109 147 Q120 139 131 147', 'none'],
      doente: ['M108 144 Q114 139 120 144 Q126 149 132 144', 'none'],
      faminto: ['M104 138 Q120 164 136 138 Q120 146 104 138 Z', '#24102e'],
      cansado: ['M113 141 Q120 150 127 141 Q120 147 113 141 Z', '#24102e'],
      sujo: ['M110 142 Q116 148 120 143 Q124 148 130 142', 'none'],
      entediado: ['M111 142 L129 142', 'none'],
      morto: ['M110 147 Q120 140 130 147', 'none'],
      dormindo: ['M114 141 Q120 149 126 141 Q120 147 114 141 Z', '#24102e']
    };
    const mouth = mouths[emotion] || mouths.neutro;
    M.setAttribute('d', mouth[0]);
    M.setAttribute('fill', mouth[1]);
    M.setAttribute('stroke', 'var(--pet-ink)');

    const brows = {
      neutro: ['M80 81 Q92 75 104 79', 'M136 79 Q148 75 160 81', 0.6],
      feliz: ['M80 78 Q92 72 104 76', 'M136 76 Q148 72 160 78', 0.55],
      triste: ['M80 85 Q94 85 105 78', 'M135 78 Q146 85 160 85', 0.65],
      doente: ['M80 84 Q94 84 104 79', 'M136 79 Q146 84 160 84', 0.6],
      faminto: ['M80 80 Q92 74 104 78', 'M136 78 Q148 74 160 80', 0.55],
      cansado: ['M80 83 Q92 80 104 84', 'M136 84 Q148 80 160 83', 0.5],
      sujo: ['M80 80 Q92 83 104 86', 'M136 86 Q148 83 160 80', 0.7],
      entediado: ['M80 82 L104 82', 'M136 82 L160 82', 0.55],
      morto: ['M80 82 L104 82', 'M136 82 L160 82', 0.25],
      dormindo: ['M80 81 Q92 77 104 80', 'M136 80 Q148 77 160 81', 0.45]
    };
    const brow = brows[emotion] || brows.neutro;
    if (bL) { bL.setAttribute('d', brow[0]); bL.setAttribute('opacity', brow[2]); }
    if (bR) { bR.setAttribute('d', brow[1]); bR.setAttribute('opacity', brow[2]); }

    const blush = { feliz: 0.85, faminto: 0.55, neutro: 0.42, dormindo: 0.4, triste: 0.25, cansado: 0.25, doente: 0.15, sujo: 0.2, entediado: 0.2, morto: 0 }[emotion];
    if (cheeks) cheeks.style.opacity = String(blush !== undefined ? blush : 0.35);
    if (tears) tears.style.opacity = emotion === 'triste' ? '0.9' : '0';
    if (zzz) zzz.style.opacity = (emotion === 'dormindo') ? '1' : (emotion === 'cansado' ? '0.75' : '0');

    const eyeMode = { feliz: 'happy', triste: 'sad', doente: 'sick', cansado: 'sleepy', sujo: 'flat', entediado: 'flat', morto: 'dead', dormindo: 'closed' }[emotion] || 'normal';
    this._setEyes(eyeMode);
    this._syncSprite();
  },

  _setEyes(mode) {
    if (!this.svg) return;
    this.svg.dataset.eyes = mode;
    if (mode !== 'happy' && mode !== 'closed' && mode !== 'dead') {
      this._applyGaze(mode === 'sad' ? 1.6 : 0);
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
    if (!this.root) return;
    const part = (name) => this.root.querySelector('[data-part="' + name + '"]');
    const back = part('accBack');
    const head = part('accHead');
    const body = part('accBody');
    const aura = part('aura');
    if (!head || !body || !aura) return;
    if (back) back.innerHTML = '';
    head.innerHTML = '';
    body.innerHTML = '';
    aura.innerHTML = '';

    const h = this.state.accessories.head;
    if (h === 'cos_vr') {
      head.innerHTML = `<g class="acc-vr">
        <path d="M68 104 L54 98 M172 104 L186 98" stroke="#1a1030" stroke-width="6" stroke-linecap="round"/>
        <rect x="64" y="86" width="112" height="38" rx="16" fill="#0b1022" fill-opacity="0.88" stroke="var(--pet-accent)" stroke-width="2.6"/>
        <rect x="72" y="93" width="42" height="24" rx="9" fill="var(--pet-accent)" opacity="0.5"/>
        <rect x="126" y="93" width="42" height="24" rx="9" fill="var(--pet-accent2)" opacity="0.5"/>
        <path d="M76 98 Q90 95 104 98" stroke="#fff" stroke-width="2" opacity="0.4" fill="none" stroke-linecap="round"/>
        <path d="M130 98 Q144 95 158 98" stroke="#fff" stroke-width="2" opacity="0.4" fill="none" stroke-linecap="round"/>
      </g>`;
    }
    if (h === 'cos_crown') {
      head.innerHTML = `<g class="acc-crown">
        <path d="M86 52 L92 22 L107 41 L120 14 L133 41 L148 22 L154 52 Z" fill="#ffd75e" stroke="#a87a08" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M88 46 Q120 56 152 46" fill="none" stroke="#fff3b0" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
        <circle cx="120" cy="30" r="4" fill="var(--pet-accent2)" stroke="#a87a08" stroke-width="1.4"/>
        <circle cx="99" cy="34" r="2.8" fill="var(--pet-accent)" stroke="#a87a08" stroke-width="1.2"/>
        <circle cx="141" cy="34" r="2.8" fill="var(--pet-accent)" stroke="#a87a08" stroke-width="1.2"/>
      </g>`;
    }
    if (h === 'cos_bow') {
      head.innerHTML = `<g class="acc-bow" transform="translate(152 46) rotate(14)">
        <path d="M0 0 L-19 -13 Q-24 0 -19 13 Z" fill="#ff5fb8" stroke="#7a1f5e" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M0 0 L19 -13 Q24 0 19 13 Z" fill="#ff5fb8" stroke="#7a1f5e" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="6" fill="#fff" stroke="#7a1f5e" stroke-width="2.2"/>
      </g>`;
    }
    const b = this.state.accessories.body;
    if (b === 'cos_scarf') {
      body.innerHTML = `<g class="acc-scarf">
        <path d="M80 146 Q120 168 160 146 Q162 160 120 174 Q78 160 80 146 Z" fill="#ff3366" stroke="#7d1634" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M86 153 Q120 170 154 153" fill="none" stroke="#fff" stroke-width="2" opacity="0.3" stroke-linecap="round"/>
        <path d="M146 164 q11 2 13 11 l-5 22 q-2 6 -10 4 q-6 -2 -5 -8 l4 -22 z" fill="#ff3366" stroke="#7d1634" stroke-width="2.6" stroke-linejoin="round"/>
      </g>`;
    }
    if (b === 'cos_cape' && back) {
      back.innerHTML = `<g class="acc-cape">
        <path d="M82 148 Q120 160 158 148 C182 176 188 214 172 238 Q120 250 68 238 C52 214 58 176 82 148 Z" fill="rgba(122,40,220,0.55)" stroke="#c084fc" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M84 156 Q120 168 156 156" fill="none" stroke="#e9d5ff" stroke-width="2" opacity="0.45" stroke-linecap="round"/>
      </g>`;
    }
    const a = this.state.accessories.aura;
    if (a === 'cos_aura') {
      aura.innerHTML = `<g class="acc-aura" fill="none" stroke="#ffd75e" stroke-linecap="round" opacity="0.9">
        <ellipse cx="120" cy="152" rx="96" ry="112" stroke-width="2.4" stroke-dasharray="10 9" opacity="0.85"/>
        <ellipse cx="120" cy="152" rx="82" ry="98" stroke-width="1.8" stroke-dasharray="5 12" opacity="0.6"/>
      </g>`;
    }
  },

  setPhase(phase) {
    this.state.phase = phase;
    if (!this.svg) return;
    const scale = { 'Bebê': 0.84, 'Criança': 0.91, 'Jovem': 1, 'Adulto': 1.06, 'Lendário': 1.12, 'Lembrança': 1 }[phase] || 1;
    const root = this.root.querySelector('[data-part="root"]');
    if (root) root.setAttribute('transform', `translate(${120 * (1 - scale)} ${262 * (1 - scale)}) scale(${scale})`);
    this.svg.dataset.phase = phase;
    this._syncSprite();
  },

  render(state) {
    if (!this.root) return;
    const especieId = state.especieId || 'tamagotchi';
    const prevEsp = this.state.especie;
    this.state.sleeping = !!state.sleeping;
    if (prevEsp !== especieId || !this.svg.style.getPropertyValue('--pet-color')) this.setSpecies(especieId);
    const em = state.sleeping ? 'dormindo' : (state.emotion || 'neutro');
    this.setEmotion(em);
    this.setAction(state.action || null);
    this.setPhase(state.phase || 'Bebê');
    this.setAccessories(state.accessories || {});
    this._syncSprite();
  },

  setRoom(room) {
    PetMotion.setRoom(room);
  },

  // Cria um rig estático (com animações CSS) para previsualizar a espécie nos cards.
  buildPreview(especieId) {
    if (typeof document === 'undefined') return null;
    const id = especieId || 'tamagotchi';
    const safe = String(id).replace(/[^a-z0-9]/gi, '').slice(0, 20) || 'pet';
    const P = 'pv' + safe + '-';
    const holder = document.createElement('div');
    holder.innerHTML = this._svgMarkup(id, P);
    const svg = holder.firstElementChild;
    if (!svg) return null;
    svg.removeAttribute('id');
    svg.setAttribute('class', 'pet-rig pet-preview');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    this._applyPalette(svg, id);
    this._applySpeciesParts(id, svg, P);
    return svg;
  }
};

window.PetView = PetView;
window.PetMotion = PetMotion;
// rebuild test
