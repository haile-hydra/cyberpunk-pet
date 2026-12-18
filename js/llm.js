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

const LLM = {
  config: { ...LLM_DEFAULTS },

  load() {
    try {
      const raw = localStorage.getItem(LLM_KEY);
      if (raw) this.config = { ...LLM_DEFAULTS, ...JSON.parse(raw) };
    } catch (e) { this.config = { ...LLM_DEFAULTS }; }
    return this.config;
  },
  save() {
    try { localStorage.setItem(LLM_KEY, JSON.stringify(this.config)); } catch (e) {}
  },
  clearKey() { this.config.key = ''; this.save(); },
  isConfigured() {
    const c = this.config;
    if (!c.enabled) return false;
    if (c.provider === 'ollama') return !!(c.baseUrl || LLM_PRESETS.ollama.baseUrl);
    if (c.provider === 'proxy') return !!c.proxyUrl;
    return !!c.key;
  },
  status() {
    if (!this.config.enabled) return { mode:'local', reason:'disabled' };
    if (!this.isConfigured()) return { mode:'local', reason:'missing_key' };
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
    const base = (c.baseUrl || LLM_PRESETS.gemini.baseUrl).replace(/\/$/, '');
    const url = `${base}/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(c.key)}`;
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
    const res = await fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body), signal });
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
      url = c.proxyUrl;
      if (c.key) headers['Authorization'] = `Bearer ${c.key}`;
    } else {
      const base = (c.baseUrl || preset.baseUrl).replace(/\/$/, '');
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
