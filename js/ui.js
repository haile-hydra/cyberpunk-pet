/* ============================================================
   CYBERPUNK PET - Interface do Usuário
   ============================================================ */

const ui = {
  _notifTimer: null,

  logTerminal(msg, tipo = 'info') {
    const t = document.getElementById('terminalLog');
    if (!t) return;
    const d = document.createElement('div');
    d.className = 'terminal-line';
    const tag = document.createElement('span');
    tag.className = tipo === 'erro' ? 'log-erro' : tipo === 'ok' ? 'log-ok' : 'log-info';
    tag.textContent = tipo === 'erro' ? '[ERRO]' : tipo === 'aviso' ? '[AVISO]' : '[LOG]';
    d.appendChild(tag);
    d.appendChild(document.createTextNode(' ' + msg));
    t.appendChild(d);
    while (t.childElementCount > 100) t.removeChild(t.firstElementChild);
    t.scrollTop = t.scrollHeight;
  },

  adicionarLogPet(msg) {
    const log = document.getElementById('petLog');
    if (!log) return;
    const div = document.createElement('div');
    div.textContent = '[' + new Date().toLocaleTimeString('pt-BR', { hour12: false }) + '] ' + msg;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  },

  adicionarMsgChat(quem, texto) {
    const chat = document.getElementById('chatMessages');
    if (!chat) return;
    const div = document.createElement('div');
    div.className = 'chat-msg ' + (quem === 'user' ? 'user' : 'ai');
    const strong = document.createElement('strong');
    const lang = (typeof I18N!=='undefined' && I18N.lang) ? I18N.lang : 'pt-BR';
    const you = lang==='en' ? 'You:' : lang==='es-ES' ? 'Tú:' : lang==='fil' ? 'Ikaw:' : 'Você:';
    strong.textContent = quem === 'user' ? you : 'IA:';
    div.appendChild(strong);
    div.appendChild(document.createTextNode(' ' + texto));
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
  },

  mostrarNotificacao(msg, tipo = 'info') {
    let el = document.getElementById('notificacao');
    if (!el) {
      el = document.createElement('div');
      el.id = 'notificacao';
      el.className = 'notificacao';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = 'notificacao ' + tipo + ' visivel';
    clearTimeout(this._notifTimer);
    this._notifTimer = setTimeout(() => { el.classList.remove('visivel'); }, 3200);
  }
};
