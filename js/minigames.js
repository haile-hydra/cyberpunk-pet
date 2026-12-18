/* ============================================================
   CYBERPUNK PET v2 - Mini games
   ============================================================ */
const MiniGames = {
  active: null,

  stop() {
    if (this.active && this.active.stop) this.active.stop();
    this.active = null;
  },

  launch(name, opts={}) {
    this.stop();
    if (name==='catch') this.active = this._catch(opts);
    if (name==='memory') this.active = this._memory(opts);
    return this.active;
  },

  _catch(opts) {
    const wrap = opts.container;
    wrap.innerHTML = `
      <div class="mg-hud"><span>⚡ <span id="mgScore">0</span></span><span>⏱ <span id="mgTime">30</span>s</span><span>❤️ <span id="mgLives">3</span></span></div>
      <div class="mg-canvas-wrap"><canvas id="mgCanvas" width="600" height="320"></canvas></div>
      <div class="mg-controls"><button id="mgLeft">◀</button><button id="mgRight">▶</button><span style="color:#888;font-size:.7rem" id="mgHint"></span></div>`;
    const canvas = wrap.querySelector('#mgCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = wrap.querySelector('#mgScore');
    const timeEl = wrap.querySelector('#mgTime');
    const livesEl = wrap.querySelector('#mgLives');
    const hint = wrap.querySelector('#mgHint');
    hint.textContent = (typeof t==='function'?t('mg.catch.hint'):'Use ◀ ▶ or touch');
    let score=0, time=30, lives=3, running=true;
    const player = {x:270,w:60,h:14,y:290};
    const items = [];
    let left=false,right=false,spawn=0,last=0,raf=0,timer=0;

    function spawnItem(){ const bad=Math.random()<0.28; items.push({x:20+Math.random()*560,y:-10,vy:1.8+Math.random()*1.8+Math.min(2,score/20),r:12,bad}); }
    function draw(){
      ctx.clearRect(0,0,600,320);
      ctx.fillStyle='#050812'; ctx.fillRect(0,0,600,320);
      // grid
      ctx.strokeStyle='rgba(0,243,255,0.08)';
      for(let x=0;x<600;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,320);ctx.stroke();}
      // player
      ctx.fillStyle='#00f3ff'; ctx.shadowColor='#00f3ff'; ctx.shadowBlur=12;
      ctx.fillRect(player.x,player.y,player.w,player.h);
      ctx.shadowBlur=0;
      // items
      items.forEach(it=>{
        ctx.beginPath(); ctx.fillStyle = it.bad ? '#ff3355' : '#ffd700';
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur=10;
        ctx.arc(it.x,it.y,it.r,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
        ctx.fillStyle='#000'; ctx.font='12px monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(it.bad?'!':'$', it.x, it.y+1);
      });
    }
    function step(ts){
      if(!running) return;
      const dt = Math.min(32, ts-last||16); last=ts;
      if(left) player.x -= 5 * dt/16;
      if(right) player.x += 5 * dt/16;
      player.x = Math.max(0, Math.min(600-player.w, player.x));
      spawn -= dt; if(spawn<=0){ spawnItem(); spawn = 650 - Math.min(300, score*8); }
      for(let i=items.length-1;i>=0;i--){
        const it=items[i]; it.y += it.vy * dt/16;
        const hit = it.y+it.r >= player.y && it.y-it.r <= player.y+player.h && it.x >= player.x && it.x <= player.x+player.w;
        if (hit){
          items.splice(i,1);
          if(it.bad){ lives--; livesEl.textContent=lives; if(window.AudioSys) AudioSys.sfx('error'); if(lives<=0) return end(false); }
          else { score++; scoreEl.textContent=score; if(window.AudioSys) AudioSys.sfx('coin'); }
          continue;
        }
        if (it.y > 340) { items.splice(i,1); if(!it.bad){ /* miss */ } }
      }
      draw(); raf=requestAnimationFrame(step);
    }
    function end(win){
      running=false; clearInterval(timer); cancelAnimationFrame(raf);
      draw();
      ctx.fillStyle='rgba(0,0,0,0.65)'; ctx.fillRect(0,0,600,320);
      ctx.fillStyle= win?'#0aff0a':'#ff3355'; ctx.font='bold 28px Courier New'; ctx.textAlign='center';
      ctx.fillText(win?(typeof t==='function'?t('mg.win'):'YOU WIN!'):(typeof t==='function'?t('mg.over'):'GAME OVER'), 300, 150);
      ctx.fillStyle='#fff'; ctx.font='18px Courier New'; ctx.fillText(`Score: ${score}`, 300, 185);
      if (window.AudioSys) AudioSys.sfx(win?'win':'lose');
      if (opts.onEnd) opts.onEnd({score, win});
    }
    timer = setInterval(()=>{ time--; timeEl.textContent=time; if(time<=0) end(true); },1000);
    const kd=(e)=>{ if(e.key==='ArrowLeft') left=true; if(e.key==='ArrowRight') right=true; };
    const ku=(e)=>{ if(e.key==='ArrowLeft') left=false; if(e.key==='ArrowRight') right=false; };
    window.addEventListener('keydown',kd); window.addEventListener('keyup',ku);
    const btnL=wrap.querySelector('#mgLeft'), btnR=wrap.querySelector('#mgRight');
    const hold=(btn,fn)=>{ const d=(e)=>{e.preventDefault();fn(true);}; const u=(e)=>{e.preventDefault();fn(false);}; btn.addEventListener('pointerdown',d); btn.addEventListener('pointerup',u); btn.addEventListener('pointerleave',u); };
    hold(btnL,v=>left=v); hold(btnR,v=>right=v);
    raf=requestAnimationFrame(step);
    return { stop(){ running=false; clearInterval(timer); cancelAnimationFrame(raf); window.removeEventListener('keydown',kd); window.removeEventListener('keyup',ku);} };
  },

  _memory(opts) {
    const wrap = opts.container;
    const icons = ['⚡','💾','🔮','🧬'];
    wrap.innerHTML = `
      <div class="mg-hud"><span>Round: <span id="mgRound">1</span>/5</span><span>Score: <span id="mgScore">0</span></span></div>
      <div id="mgMemGrid" style="display:grid;grid-template-columns:repeat(2, minmax(80px,140px));gap:12px;justify-content:center;margin:20px 0;"></div>
      <div style="text-align:center;color:#9ab;font-size:.75rem" id="mgMsg"></div>`;
    const grid = wrap.querySelector('#mgMemGrid');
    const roundEl = wrap.querySelector('#mgRound');
    const scoreEl = wrap.querySelector('#mgScore');
    const msg = wrap.querySelector('#mgMsg');
    let seq=[], input=[], round=1, score=0, locked=true, over=false;
    const buttons = icons.map((ic,i)=>{
      const b=document.createElement('button');
      b.type='button'; b.textContent=ic; b.style.cssText='height:90px;font-size:2rem;background:#111;border:1px solid #355;color:#fff;border-radius:10px;cursor:pointer';
      b.addEventListener('click',()=>press(i));
      grid.appendChild(b); return b;
    });
    function flash(i){ const b=buttons[i]; b.style.boxShadow='0 0 25px #00f3ff'; b.style.borderColor='#00f3ff'; b.style.background='#0a2233'; if(window.AudioSys) AudioSys.tone(300+i*120,0.12,'sine',0.1); setTimeout(()=>{b.style.boxShadow=''; b.style.borderColor='#355'; b.style.background='#111';},260); }
    function playSeq(){ locked=true; input=[]; msg.textContent=(typeof t==='function'?t('mg.mem.watch'):'Watch...'); let i=0; const iv=setInterval(()=>{ flash(seq[i]); i++; if(i>=seq.length){ clearInterval(iv); locked=false; msg.textContent=(typeof t==='function'?t('mg.mem.go'):'Your turn!'); } }, 520); }
    function nextRound(){ seq.push(Math.floor(Math.random()*4)); roundEl.textContent=round; playSeq(); }
    function press(i){ if(locked||over) return; flash(i); input.push(i); const idx=input.length-1; if(input[idx]!==seq[idx]){ over=true; msg.textContent=(typeof t==='function'?t('mg.over'):'Game over!'); if(window.AudioSys) AudioSys.sfx('lose'); if(opts.onEnd) opts.onEnd({score,win:false}); return; } if(input.length===seq.length){ score+=round*10; scoreEl.textContent=score; round++; if(round>5){ over=true; msg.textContent=(typeof t==='function'?t('mg.win'):'You win!'); if(window.AudioSys) AudioSys.sfx('win'); if(opts.onEnd) opts.onEnd({score,win:true}); return; } setTimeout(nextRound,700); } }
    msg.textContent=(typeof t==='function'?t('mg.mem.ready'):'Get ready...');
    setTimeout(nextRound,700);
    return { stop(){ over=true; } };
  }
};
window.MiniGames = MiniGames;
