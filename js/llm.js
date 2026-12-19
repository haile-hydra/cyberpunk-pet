/* ============================================================
   CYBERPUNK PET v3 - LLM client (BYOK, front-end)
   ============================================================ */
const LLM_KEY = 'cp2:cyberpunkpet.llm.v1';

const LLM_DEFAULTS = {
  enabled: false,
  provider: 'gemini', // gemini | openai | openrouter | groq | ollama | proxy
  model: 'gemini-2.0-flash',
  baseUrl: '',
  proxyUrl: '',
  key: '',
  keyStorage: 'local', // local | session | memory
  allowCustomEndpoint: false,
  customEndpointHost: '',
  customEndpointOrigin: '',
  temperature: 0.9,
  maxTokens: 220
};

const LLM_PRESETS = {
  gemini:     { label: 'Gemini', model: 'gemini-2.0-flash', baseUrl: 'https://generativelanguage.googleapis.com' },
  openrouter: { label: 'OpenRouter', model: 'meta-llama/llama-3.1-8b-instruct:free', baseUrl: 'https://openrouter.ai/api/v1' },
  groq:       { label: 'Groq', model: 'llama-3.1-8b-instant', baseUrl: 'https://api.groq.com/openai/v1' },
  openai:     { label: 'OpenAI-compatible', model: 'gpt-4o-mini', baseUrl: 'https://api.openai.com/v1' },
  ollama:     { label: 'Ollama (local)', model: 'llama3.1', baseUrl: 'http://localhost:11434/v1' },
  proxy:      { label: 'Proxy', model: 'default', baseUrl: '' }
};

const LLM_ALLOWED_HOSTS = {
  gemini: ['generativelanguage.googleapis.com'],
  openrouter: ['openrouter.ai'],
  groq: ['api.groq.com'],
  openai: ['api.openai.com'],
  ollama: ['localhost', '127.0.0.1', '::1'],
  proxy: []
};

const LLM = {
  config: { ...LLM_DEFAULTS },

  load() {
    try {
      const raw = localStorage.getItem(LLM_KEY);
      if (raw) this.config = { ...LLM_DEFAULTS, ...JSON.parse(raw) };
    } catch (e) { this.config = { ...LLM_DEFAULTS }; }
    // Chave guardada só na sessão: vive no sessionStorage, nunca no localStorage.
    try {
      const sessionKey = sessionStorage.getItem(LLM_KEY + '.key');
      if (sessionKey) {
        this.config.key = sessionKey;
        if (this.config.keyStorage === 'local') this.config.keyStorage = 'session';
      }
    } catch (e) {}
    return this.config;
  },
  save() {
    const mode = ['local', 'session', 'memory'].includes(this.config.keyStorage)
      ? this.config.keyStorage : 'local';
    this.config.keyStorage = mode;
    try {
      const persisted = { ...this.config, key: mode === 'local' ? this.config.key : '' };
      localStorage.setItem(LLM_KEY, JSON.stringify(persisted));
    } catch (e) {}
    try {
      if (mode === 'session' && this.config.key) sessionStorage.setItem(LLM_KEY + '.key', this.config.key);
      else sessionStorage.removeItem(LLM_KEY + '.key');
    } catch (e) {}
  },
  clearKey() {
    this.config.key = '';
    try { sessionStorage.removeItem(LLM_KEY + '.key'); } catch (e) {}
    this.save();
  },

  // Valida baseUrl/proxyUrl. Devolve { url, custom } ou lança Error.
  // custom=true significa host fora da lista do provedor: a interface deve
  // pedir confirmação explícita e só então gravar allowCustomEndpoint.
  validateEndpoint(provider, rawUrl, allowCustom) {
    const value = String(rawUrl || '').trim();
    if (!value) throw new Error('URL do endpoint em falta.');
    let url;
    try { url = new URL(value); } catch (e) { throw new Error('URL do endpoint inválida.'); }
    if (url.username || url.password) throw new Error('URL do endpoint não pode conter credenciais.');
    // URL.hostname devolve IPv6 com parênteses retos ("[::1]"); normalizar.
    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1';
    if (url.protocol === 'http:') {
      // A CSP do projeto só autoriza HTTP por hostname/IPv4 (host-source da CSP
      // não suporta literais IPv6): usar http://localhost:<porta> para local.
      if (host === '::1') throw new Error('HTTP em IPv6 literal ([::1]) não é suportado pela CSP; use http://localhost:<porta>.');
      if (!isLocal) throw new Error('Endpoint tem de usar HTTPS (HTTP só é permitido em localhost).');
    } else if (url.protocol !== 'https:') {
      throw new Error('Endpoint tem de usar HTTPS (HTTP só é permitido em localhost).');
    }
    const allowed = LLM_ALLOWED_HOSTS[provider] || [];
    const custom = !allowed.includes(host);
    // Ollama fora de localhost cai no mesmo fluxo de confirmação explícita
    // dos outros provedores (code 'custom-endpoint'), sem mensagem enganadora.
    if (custom && !allowCustom) {
      const err = new Error('Endpoint personalizado fora da lista do provedor: ' + host);
      err.code = 'custom-endpoint';
      err.host = host;
      err.origin = url.origin;
      throw err;
    }
    return { url: url.toString().replace(/\/$/, ''), custom };
  },
  _customAllowed(c, rawUrl) {
    // Fail-closed: sem host confirmado guardado, nada é permitido. A
    // confirmação vale só para o host (e origem esquema+porta, quando
    // guardada) que o utilizador aprovou explicitamente.
    if (!c || !c.allowCustomEndpoint || !c.customEndpointHost) return false;
    try {
      const url = new URL(String(rawUrl || ''));
      const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
      if (host !== c.customEndpointHost) return false;
      if (c.customEndpointOrigin && url.origin !== c.customEndpointOrigin) return false;
      return true;
    } catch (e) { return false; }
  },
  // Config antiga (anterior à confirmação de endpoints) ou endpoint inválido
  // (ex.: HTTP não-local, IPv6 literal, URL em falta): precisa de correção ou
  // reconfirmação na UI em vez de falhar em silêncio como "missing_key".
  needsEndpointConfirmation() {
    const c = this.config;
    if (!c.enabled) return false;
    const raw = c.provider === 'proxy' ? c.proxyUrl : (c.baseUrl || (LLM_PRESETS[c.provider] || {}).baseUrl);
    try { this.validateEndpoint(c.provider, raw, this._customAllowed(c, raw)); return false; }
    catch (e) { return true; }
  },
  isConfigured() {
    const c = this.config;
    if (!c.enabled) return false;
    try {
      if (c.provider === 'proxy') this.validateEndpoint('proxy', c.proxyUrl, this._customAllowed(c, c.proxyUrl));
      else { const u = c.baseUrl || (LLM_PRESETS[c.provider] || {}).baseUrl; this.validateEndpoint(c.provider, u, this._customAllowed(c, u)); }
    } catch (e) { return false; }
    if (c.provider === 'ollama' || c.provider === 'proxy') return true;
    return !!c.key;
  },
  status() {
    if (!this.config.enabled) return { mode:'local', reason:'disabled' };
    if (!this.isConfigured()) return { mode:'local', reason: this.needsEndpointConfirmation() ? 'endpoint_confirmation' : 'missing_key' };
    return { mode:'ai', reason:'ready' };
  },

  async chat(messages, opts = {}) {
    const c = { ...this.config, ...opts };
    if (!c.enabled) throw new Error('LLM disabled');
    const provider = c.provider || 'gemini';
    const timeoutMs = opts.timeoutMs || 15000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      if (provider === 'gemini') return await this._gemini(messages, c, controller.signal);
      return await this._openaiCompat(messages, c, controller.signal);
    } finally {
      clearTimeout(timer);
    }
  },

  async _gemini(messages, c, signal) {
    const model = c.model || LLM_PRESETS.gemini.model;
    const geminiUrl = c.baseUrl || LLM_PRESETS.gemini.baseUrl;
    const base = this.validateEndpoint('gemini', geminiUrl, this._customAllowed(c, geminiUrl)).url;
    const url = `${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const system = messages.filter(m=>m.role==='system').map(m=>m.content).join('\n\n');
    const contents = messages.filter(m=>m.role!=='system').map(m=>({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));
    const body = {
      contents,
      systemInstruction: system ? { parts: [{ text: system }] } : undefined,
      generationConfig: { temperature: c.temperature ?? 0.9, maxOutputTokens: c.maxTokens ?? 220 }
    };
    const res = await fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json', 'x-goog-api-key': c.key }, body: JSON.stringify(body), signal });
    if (!res.ok) {
      const txt = await res.text().catch(()=> '');
      throw new Error(`Gemini ${res.status}: ${txt.slice(0,180)}`);
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('') || '';
    if (!text) throw new Error('Empty Gemini response');
    return text.trim();
  },

  async _openaiCompat(messages, c, signal) {
    const provider = c.provider || 'openai';
    const preset = LLM_PRESETS[provider] || LLM_PRESETS.openai;
    let url;
    const headers = { 'Content-Type':'application/json' };
    if (provider === 'proxy') {
      url = this.validateEndpoint('proxy', c.proxyUrl, this._customAllowed(c, c.proxyUrl)).url;
      if (c.key) headers['Authorization'] = `Bearer ${c.key}`;
    } else {
      const baseRaw = c.baseUrl || preset.baseUrl;
      const base = this.validateEndpoint(provider, baseRaw, this._customAllowed(c, baseRaw)).url;
      url = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
      if (c.key) headers['Authorization'] = `Bearer ${c.key}`;
      if (provider === 'openrouter') {
        headers['HTTP-Referer'] = location.origin;
        headers['X-Title'] = 'Cyberpunk Pet';
      }
    }
    const body = {
      model: c.model || preset.model,
      messages: messages.map(m=>({ role: m.role, content: m.content })),
      temperature: c.temperature ?? 0.9,
      max_tokens: c.maxTokens ?? 220
    };
    const res = await fetch(url, { method:'POST', headers, body: JSON.stringify(body), signal });
    if (!res.ok) {
      const txt = await res.text().catch(()=> '');
      throw new Error(`LLM ${res.status}: ${txt.slice(0,180)}`);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || '';
    if (!text) throw new Error('Empty LLM response');
    return text.trim();
  },

  parseMood(text) {
    // allows model to tag mood: [[mood:feliz]] or [[mood:sad]]
    const m = String(text||'').match(/\[\[\s*mood\s*:\s*([a-zA-Z_\-]+)\s*\]\]/i);
    const mood = m ? m[1].toLowerCase() : null;
    const clean = String(text||'').replace(/\[\[\s*mood\s*:\s*[a-zA-Z_\-]+\s*\]\]/ig,'').trim();
    return { text: clean, mood };
  }
};

window.LLM = LLM;
window.LLM_PRESETS = LLM_PRESETS;
window.LLM_KEY = LLM_KEY;
