/* ============================================================
   CYBERPUNK PET v2 - Game state: coins, inventory, quests, shop
   ============================================================ */
const GAME_KEY = 'cp2:cyberpunkpet.game.v2';

const SHOP_ITEMS = {
  food_basic:   { id:'food_basic',   kind:'food',   icon:'🍪', price:8,  effects:{fome:-18,felicidade:4}, nameKey:'shop.food_basic' },
  food_ramen:   { id:'food_ramen',   kind:'food',   icon:'🍜', price:16, effects:{fome:-30,felicidade:8,energia:4}, nameKey:'shop.food_ramen' },
  food_cake:    { id:'food_cake',    kind:'food',   icon:'🍰', price:24, effects:{fome:-22,felicidade:16,vinculo:2}, nameKey:'shop.food_cake' },
  toy_ball:     { id:'toy_ball',     kind:'toy',    icon:'⚽', price:14, effects:{felicidade:14,energia:-8,fome:6,vinculo:2}, nameKey:'shop.toy_ball' },
  toy_ufo:      { id:'toy_ufo',      kind:'toy',    icon:'🛸', price:28, effects:{felicidade:22,energia:-10,fome:8,vinculo:4}, nameKey:'shop.toy_ufo' },
  med_kit:      { id:'med_kit',      kind:'med',    icon:'💊', price:20, effects:{saude:30,felicidade:-4,fome:-4}, nameKey:'shop.med_kit' },
  soap:         { id:'soap',         kind:'hygiene',icon:'🫧', price:10, effects:{higiene:35,felicidade:6,energia:-2}, nameKey:'shop.soap' },
  // cosmetics
  cos_vr:       { id:'cos_vr',       kind:'cosmetic',slot:'head', icon:'🥽', price:60,  nameKey:'shop.cos_vr' },
  cos_crown:    { id:'cos_crown',    kind:'cosmetic',slot:'head', icon:'👑', price:120, nameKey:'shop.cos_crown' },
  cos_bow:      { id:'cos_bow',      kind:'cosmetic',slot:'head', icon:'🎀', price:45,  nameKey:'shop.cos_bow' },
  cos_scarf:    { id:'cos_scarf',    kind:'cosmetic',slot:'body', icon:'🧣', price:50,  nameKey:'shop.cos_scarf' },
  cos_cape:     { id:'cos_cape',     kind:'cosmetic',slot:'body', icon:'🦸', price:90,  nameKey:'shop.cos_cape' },
  cos_aura:     { id:'cos_aura',     kind:'cosmetic',slot:'aura', icon:'🌟', price:150, nameKey:'shop.cos_aura' },
  // room decor
  room_neon:    { id:'room_neon',    kind:'room',   icon:'🪩', price:70,  nameKey:'shop.room_neon' },
  room_plant:   { id:'room_plant',   kind:'room',   icon:'🪴', price:35,  nameKey:'shop.room_plant' },
  room_poster:  { id:'room_poster',  kind:'room',   icon:'🖼️', price:40,  nameKey:'shop.room_poster' }
};

const DAILY_QUESTS = [
  { id:'feed2',    type:'action', action:'alimentar', target:2, reward:15, nameKey:'quest.feed2' },
  { id:'play2',    type:'action', action:'brincar',   target:2, reward:15, nameKey:'quest.play2' },
  { id:'clean1',   type:'action', action:'limpar',    target:1, reward:10, nameKey:'quest.clean1' },
  { id:'pet2',     type:'action', action:'carinho',   target:2, reward:10, nameKey:'quest.pet2' },
  { id:'chat2',    type:'action', action:'conversar', target:2, reward:12, nameKey:'quest.chat2' },
  { id:'sleep1',   type:'action', action:'dormir',    target:1, reward:10, nameKey:'quest.sleep1' },
  { id:'game1',    type:'game',   action:'game',      target:1, reward:20, nameKey:'quest.game1' }
];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function yesterdayKey() {
  const d = new Date(); d.setDate(d.getDate()-1);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

class GameState {
  constructor(raw) {
    const d = raw && typeof raw === 'object' ? raw : {};
    this.coins = Number.isFinite(d.coins) ? Math.max(0, Math.floor(d.coins)) : 30;
    this.inventory = (d.inventory && typeof d.inventory === 'object') ? { ...d.inventory } : { food_basic: 2, soap: 1 };
    this.owned = Array.isArray(d.owned) ? d.owned.filter(x => SHOP_ITEMS[x]) : [];
    this.equipped = { head: null, body: null, aura: null, room: [] , ...(d.equipped || {}) };
    if (!Array.isArray(this.equipped.room)) this.equipped.room = [];
    this.stats = { totalActions:0, gamesPlayed:0, minigameScore:0, ...(d.stats||{}) };
    this.streak = { lastDay:null, count:0, ...(d.streak||{}) };
    this.achievements = Array.isArray(d.achievements) ? d.achievements : [];
    this.settings = {
      sound: true, tts: false, volume: 0.5, motion: true, contrast: false, mic: false,
      ...(d.settings || {})
    };
    this.daily = (d.daily && typeof d.daily === 'object') ? d.daily : null;
    this._listeners = [];
    this.ensureDaily();
    this.checkStreak();
  }

  static load() {
    try {
      const raw = localStorage.getItem(GAME_KEY);
      if (raw) return new GameState(JSON.parse(raw));
      // migrate from v1
      const v1 = localStorage.getItem('cp2:cyberpunkpet.v1');
      if (v1) {
        const old = JSON.parse(v1);
        const g = new GameState({});
        g._migratedFromV1 = true;
        g._v1 = old;
        g.save();
        return g;
      }
    } catch (e) {}
    return new GameState({});
  }

  save() {
    try { localStorage.setItem(GAME_KEY, JSON.stringify(this.toJSON())); } catch (e) {}
  }
  toJSON() {
    return { version:2, coins:this.coins, inventory:this.inventory, owned:this.owned, equipped:this.equipped,
      stats:this.stats, streak:this.streak, achievements:this.achievements, settings:this.settings, daily:this.daily };
  }

  onChange(fn){ this._listeners.push(fn); }
  emit(){ this.save(); this._listeners.forEach(fn=>{ try{fn(this);}catch(e){} }); }

  ensureDaily() {
    const tk = todayKey();
    if (this.daily && this.daily.date === tk && Array.isArray(this.daily.quests)) return;
    // pick 3 deterministic-ish random
    const pool = [...DAILY_QUESTS].sort(()=>Math.random()-0.5).slice(0,3);
    this.daily = { date: tk, claimed:false, quests: pool.map(q=>({ ...q, progress:0, done:false, claimed:false })) };
  }

  checkStreak() {
    const tk = todayKey();
    if (this.streak.lastDay === tk) return;
    if (this.streak.lastDay === yesterdayKey()) {
      this.streak.count = (this.streak.count||0) + 1;
    } else if (this.streak.lastDay) {
      this.streak.count = 1;
    } else {
      this.streak.count = 1;
    }
    this.streak.lastDay = tk;
    // daily login bonus
    const bonus = 10 + Math.min(this.streak.count, 7) * 2;
    this.coins += bonus;
    this._loginBonus = bonus;
  }

  addCoins(n, reason) {
    const v = Math.max(0, Math.floor(n));
    if (!v) return 0;
    this.coins += v;
    this.emit();
    return v;
  }
  spendCoins(n) {
    const v = Math.max(0, Math.floor(n));
    if (this.coins < v) return false;
    this.coins -= v;
    this.emit();
    return true;
  }

  addItem(id, qty=1) {
    const item = SHOP_ITEMS[id]; if (!item) return false;
    this.inventory[id] = (this.inventory[id]||0) + Math.max(1,Math.floor(qty));
    this.emit(); return true;
  }
  countItem(id){ return this.inventory[id]||0; }
  useItem(id) {
    const item = SHOP_ITEMS[id];
    if (!item || (this.inventory[id]||0) <= 0) return null;
    this.inventory[id] -= 1;
    if (this.inventory[id] <= 0) delete this.inventory[id];
    this.emit();
    return { ...item };
  }

  buy(id) {
    const item = SHOP_ITEMS[id];
    if (!item) return {ok:false, reason:'not_found'};
    if (item.kind === 'cosmetic' || item.kind === 'room') {
      if (this.owned.includes(id)) return {ok:false, reason:'owned'};
      if (!this.spendCoins(item.price)) return {ok:false, reason:'coins'};
      this.owned.push(id);
      this.emit();
      return {ok:true, item};
    }
    if (!this.spendCoins(item.price)) return {ok:false, reason:'coins'};
    this.addItem(id, 1);
    return {ok:true, item};
  }

  equip(id) {
    const item = SHOP_ITEMS[id];
    if (!item) return false;
    if (!this.owned.includes(id) && !(this.inventory[id]>0)) return false;
    if (item.kind === 'cosmetic') { this.equipped[item.slot] = id; this.emit(); return true; }
    if (item.kind === 'room') {
      if (!this.equipped.room.includes(id)) this.equipped.room.push(id);
      this.emit(); return true;
    }
    return false;
  }
  unequip(slot) { if (this.equipped[slot] !== undefined) { this.equipped[slot]=null; this.emit(); return true; } return false; }
  toggleRoom(id) {
    if (!this.owned.includes(id)) return false;
    const i = this.equipped.room.indexOf(id);
    if (i>=0) this.equipped.room.splice(i,1); else this.equipped.room.push(id);
    this.emit(); return true;
  }

  trackAction(actionName) {
    this.stats.totalActions = (this.stats.totalActions||0)+1;
    let reward = 0;
    const map = {alimentar:3, brincar:4, dormir:2, limpar:3, carinho:2, remedio:3, conversar:1};
    reward += map[actionName] || 1;
    this.coins += reward;
    this.ensureDaily();
    (this.daily.quests||[]).forEach(q=>{
      if (q.done) return;
      if (q.type==='action' && q.action===actionName) { q.progress = Math.min(q.target, (q.progress||0)+1); if (q.progress>=q.target) q.done=true; }
    });
    this._lastActionReward = reward;
    this.emit();
    return reward;
  }

  trackGame(score) {
    this.stats.gamesPlayed = (this.stats.gamesPlayed||0)+1;
    this.stats.minigameScore = Math.max(this.stats.minigameScore||0, score||0);
    this.ensureDaily();
    (this.daily.quests||[]).forEach(q=>{ if(!q.done && q.type==='game'){ q.progress=Math.min(q.target,(q.progress||0)+1); if(q.progress>=q.target) q.done=true; } });
    this.emit();
  }

  claimQuest(id) {
    this.ensureDaily();
    const q = (this.daily.quests||[]).find(x=>x.id===id);
    if (!q || !q.done || q.claimed) return 0;
    q.claimed = true;
    this.coins += q.reward;
    this.emit();
    return q.reward;
  }
  allDailyClaimed() { return (this.daily?.quests||[]).length>0 && (this.daily.quests||[]).every(q=>q.claimed); }

  unlockAchievement(id) {
    if (this.achievements.includes(id)) return false;
    this.achievements.push(id);
    this.emit();
    return true;
  }
  hasAchievement(id){ return this.achievements.includes(id); }

  exportData() {
    const payload = {
      version:2, exportedAt: new Date().toISOString(),
      game: this.toJSON(),
      pet: (typeof app!=='undefined' && app.dados) ? app.dados : null,
      customPets: (typeof app!=='undefined' && app.customPets) ? app.customPets : null
    };
    return JSON.stringify(payload, null, 2);
  }

  importData(jsonStr) {
    const data = JSON.parse(jsonStr);
    if (!data || typeof data !== 'object') throw new Error('invalid');
    if (data.game) {
      const g = new GameState(data.game);
      Object.assign(this, g);
      this._listeners = this._listeners || [];
    }
    if (data.pet && typeof app!=='undefined') {
      app.dados = { ...app.dados, ...data.pet };
      app.persistir();
    }
    if (Array.isArray(data.customPets) && typeof app!=='undefined') {
      app.customPets = data.customPets;
      app.persistirPetsCustom();
      app.customPets.forEach(registrarEspecieCustom);
      app.setupSelecaoEspecie();
    }
    this.save();
    this.emit();
    return true;
  }
}

window.GameState = GameState;
window.SHOP_ITEMS = SHOP_ITEMS;
window.GAME_KEY = GAME_KEY;
