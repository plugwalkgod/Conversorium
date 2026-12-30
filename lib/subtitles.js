// Subtitles: transcription with Whisper, caption templates and export (runs only in the browser).
// mountSubtitles(element) draws the tool inside the element and returns { refresh, destroy }.
import { decodeAudio, downloadBlob, esc, makeBuf, sleep, toast } from './engine';
import { getLang, tr as t } from './i18n';

export function mountSubtitles(root0) {
  const $ = sel => root0.querySelector(sel);
  const ui = { tab: 'subs' };
  const formatBytes = b => (b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB');
  const fmtDur = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };

  const TF_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0/dist/transformers.min.js';
  const MB_URL = 'https://cdn.jsdelivr.net/npm/mediabunny@1.66.8/dist/bundles/mediabunny.min.mjs';
  const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Inter:wght@600;700&family=Anton&family=Bangers&family=Bebas+Neue&family=Montserrat:wght@700;900&family=Playfair+Display:ital,wght@1,600&family=Poppins:wght@600;800&display=swap';
  let mbP = null;
  const loadMB = () => mbP || (mbP = import(/* webpackIgnore: true */ MB_URL).catch(() => { mbP = null; throw new Error(t('Could not load the video module. Check your internet connection.', 'No se pudo cargar el módulo de vídeo. Comprueba tu conexión a internet.')); }));

  // Plantillas. size: fracción del lado corto · y: posición vertical (0 arriba, 1 abajo) · words/chars: tamaño de cada bloque
  // mode: none | color | box | fill (karaoke) | word (solo la palabra actual)
  const TPL_BASE = { font:'Inter', weight:700, italic:false, size:.058, upper:false, color:'#ffffff', hi:'#ffe600', stroke:null, strokeW:0, shadow:null, glow:null, box:null, bar:null, grad:null, mode:'none', y:.86, words:14, chars:64, lines:2, anim:'none' };
  const TPLS = [
    { id:'clasico',  name:['Classic', 'Clásico'],       stroke:'#000000', strokeW:.16, weight:600 },
    { id:'cine',     name:['Cinema', 'Cine'],          font:'Playfair Display', weight:600, italic:true, color:'#ffe9a8', shadow:'rgba(0,0,0,.95)', size:.062, anim:'fade' },
    { id:'caja',     name:['Black box', 'Caja negra'],    weight:600, size:.052, box:'rgba(0,0,0,.78)', y:.87 },
    { id:'viral',    name:['Viral', 'Viral'],         font:'Montserrat', weight:900, size:.095, upper:true, stroke:'#000000', strokeW:.24, mode:'color', hi:'#ffe600', y:.7, words:3, chars:20, anim:'pop' },
    { id:'karaoke',  name:['Karaoke', 'Karaoke'],       font:'Poppins', weight:800, size:.074, stroke:'#000000', strokeW:.18, mode:'fill', hi:'#22d3ee', y:.8, words:7, chars:36 },
    { id:'marcador', name:['Highlighter', 'Marcador'],      font:'Poppins', weight:800, size:.076, stroke:'#000000', strokeW:.14, mode:'box', hi:'#7c3aed', y:.74, words:5, chars:28 },
    { id:'palabra',  name:['One by one', 'Una a una'],     font:'Anton', weight:400, size:.16, upper:true, stroke:'#000000', strokeW:.12, mode:'word', y:.55, words:1, chars:30, lines:1, anim:'pop' },
    { id:'neon',     name:['Neon', 'Neón'],          font:'Bebas Neue', weight:400, size:.105, upper:true, color:'#ffffff', glow:'#ff2bd6', mode:'color', hi:'#5ef2ff', y:.76, words:5, chars:28, anim:'fade' },
    { id:'comic',    name:['Comic', 'Cómic'],         font:'Bangers', weight:400, size:.105, color:'#ffd60a', hi:'#ff4d4d', stroke:'#000000', strokeW:.22, mode:'color', y:.74, words:4, chars:24, anim:'pop' },
    { id:'degradado',name:['Gradient', 'Degradado'],     font:'Montserrat', weight:900, size:.082, grad:['#ff8a00','#ff2d87'], stroke:'#ffffff', strokeW:.16, y:.76, words:4, chars:26, anim:'up' },
    { id:'noticias', name:['News', 'Noticias'],      font:'Montserrat', weight:700, size:.05, box:'rgba(10,20,48,.92)', bar:'#ef4444', y:.88, words:12, chars:56, anim:'up' },
    { id:'minimal',  name:['Minimal', 'Minimal'],       font:'Poppins', weight:600, size:.045, shadow:'rgba(0,0,0,.7)', y:.9, words:9, chars:42, anim:'fade' },
  ].map(t => Object.assign({}, TPL_BASE, t));

  const LANGS_ALL = [['auto', 'Detect automatically', 'Detectar automáticamente'],['es', 'Spanish', 'Español'],['en', 'English', 'Inglés'],['ca', 'Catalan', 'Catalán'],['gl', 'Galician', 'Gallego'],['eu', 'Basque', 'Euskera'],['fr', 'French', 'Francés'],['de', 'German', 'Alemán'],['it', 'Italian', 'Italiano'],['pt', 'Portuguese', 'Portugués'],['ro', 'Romanian', 'Rumano'],['nl', 'Dutch', 'Neerlandés'],['pl', 'Polish', 'Polaco'],['ru', 'Russian', 'Ruso'],['uk', 'Ukrainian', 'Ucraniano'],['ar', 'Arabic', 'Árabe'],['tr', 'Turkish', 'Turco'],['hi', 'Hindi', 'Hindi'],['zh', 'Chinese', 'Chino'],['ja', 'Japanese', 'Japonés'],['ko', 'Korean', 'Coreano']];
  const MODELS_ALL = [['small', 'Accurate (recommended)', 'Preciso (recomendado)'], ['base', 'Balanced', 'Equilibrado'], ['tiny', 'Fast (many mistakes)', 'Rápido (muchos fallos)']];
  const pick = list => list.map(([v, en, es]) => [v, t(en, es)]);
  const FORMATS = { v:[1080,1920], c:[1080,1080], h:[1920,1080] };

  const S = { file:null, kind:'video', url:null, media:null, dur:0, vw:1920, vh:1080, fmt:'v', env:null, cues:[], tplId:'viral', st:null,
              lang:getLang() === 'es' ? 'es' : 'auto', model:'small', translate:false, blocks:'screen', job:null, worker:null, conv:null, raf:0, sel:-1, note:'', gen:0 };
  S.st = Object.assign({}, TPLS.find(t => t.id === S.tplId));

  // --- Texto y bloques. Una palabra es {t, s, e, j}; j = va pegada a la anterior (chino, japonés…)
  const joinWords = ws => ws.map((w, i) => (i && !w.j ? ' ' : '') + w.t).join('');
  function groupWords(words, st){
    const out = []; let cur = [], n = 0;
    const flush = () => { if (cur.length) out.push({ s:cur[0].s, e:cur[cur.length - 1].e, words:cur }); cur = []; n = 0; };
    for (const w of words){
      const p = cur[cur.length - 1];
      if (p && (cur.length >= st.words || n + 1 + w.t.length > st.chars || w.s - p.e > .7 || /[.?!…。？！]$/.test(p.t) || w.e - cur[0].s > 7 || (/[,;:]$/.test(p.t) && n > st.chars * .6))) flush();
      cur.push(w); n += w.t.length + 1;
    }
    flush();
    out.forEach((c, i) => { const nx = out[i + 1], room = nx ? nx.s - c.e : 1; if (room > 0) c.e += room < .35 ? room : .25; });
    return out;
  }
  const allWords = () => S.cues.flatMap(c => c.words);
  function regroup(){ S.cues = groupWords(allWords(), S.st); S.sel = -1; }
  function spread(text, s, e){
    const parts = text.trim().split(/\s+/).filter(Boolean), tot = parts.reduce((a, p) => a + p.length + 1, 0) || 1;
    let t = s;
    return parts.map(p => { const d = (e - s) * (p.length + 1) / tot, w = { t:p, s:t, e:t + d }; t += d; return w; });
  }
  function setCueText(c, text){
    const parts = text.trim().split(/\s+/).filter(Boolean);
    if (parts.length === c.words.length) c.words.forEach((w, i) => { w.t = parts[i]; w.j = false; });
    else c.words = spread(text, c.s, c.e);
  }
  function setCueTime(c, s, e){
    const k = (e - s) / Math.max(.01, c.e - c.s), s0 = c.s;
    c.words.forEach(w => { w.s = s + (w.s - s0) * k; w.e = s + (w.e - s0) * k; });
    c.s = s; c.e = e;
  }

  // --- SRT / VTT / TXT
  const stamp = (t, sep) => { const ms = Math.max(0, Math.round(t * 1000)), p = (n, l) => String(n).padStart(l, '0'); return p(Math.floor(ms / 3600000), 2) + ':' + p(Math.floor(ms / 60000) % 60, 2) + ':' + p(Math.floor(ms / 1000) % 60, 2) + sep + p(ms % 1000, 3); };
  function twoLines(s){
    if (s.length <= 42) return s;
    let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - s.length / 2) < Math.abs(best - s.length / 2))) best = i;
    return best < 0 ? s : s.slice(0, best) + '\n' + s.slice(best + 1);
  }
  const exportCues = () => (S.blocks === 'full' ? groupWords(allWords(), { words:18, chars:80 }) : S.cues).filter(c => c.words.length);
  const toSrt = cs => cs.map((c, i) => (i + 1) + '\n' + stamp(c.s, ',') + ' --> ' + stamp(c.e, ',') + '\n' + twoLines(joinWords(c.words)) + '\n').join('\n');
  const toVtt = cs => 'WEBVTT\n\n' + cs.map(c => stamp(c.s, '.') + ' --> ' + stamp(c.e, '.') + '\n' + twoLines(joinWords(c.words)).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '\n').join('\n');
  function toTxt(){
    let out = '', p = null;
    for (const w of allWords()){ out += (p ? (w.s - p.e > 1.5 ? '\n\n' : (w.j ? '' : ' ')) : '') + w.t; p = w; }
    return out + '\n';
  }
  function parseSubs(txt){
    const T = x => { const m = x.trim().match(/(?:(\d+):)?(\d+):(\d+)[.,](\d+)/); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + parseFloat('0.' + m[4]) : NaN; };
    const out = [];
    txt.replace(/^\uFEFF/, '').replace(/\r/g, '').split(/\n{2,}/).forEach(b => {
      const L = b.split('\n'), i = L.findIndex(l => l.includes('-->')); if (i < 0) return;
      const [a, z] = L[i].split('-->'), s = T(a), e = T(z);
      const t = L.slice(i + 1).join(' ').replace(/<[^>]*>|\{\\[^}]*\}/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      if (t.trim() && e > s) out.push({ s, e, words:spread(t, s, e) });
    });
    return out.sort((x, y) => x.s - y.s);
  }

  // --- Dibujo: el mismo código pinta la vista previa y el vídeo exportado
  function cueAt(cues, t){
    let a = 0, b = cues.length - 1, r = null;
    while (a <= b){ const m = (a + b) >> 1; if (cues[m].s <= t){ r = cues[m]; a = m + 1; } else b = m - 1; }
    return r && t < r.e ? r : null;
  }
  function layoutCue(ctx, W, st, ws, unit){
    let fs = st.size * unit;
    const txt = ws.map(w => st.upper ? w.t.toLocaleUpperCase() : w.t), maxW = W * .88;
    for (let tries = 0; ; tries++){
      ctx.font = (st.italic ? 'italic ' : '') + st.weight + ' ' + fs + 'px "' + st.font + '", Inter, sans-serif';
      const sp = ctx.measureText(' ').width * (st.mode === 'box' ? 1.5 : 1), wd = txt.map(t => ctx.measureText(t).width);
      const wrap = lim => {
        const L = []; let l = null;
        wd.forEach((w, i) => { const g = ws[i].j ? 0 : sp; if (l && l.w + g + w <= lim){ l.it.push([i, l.w + g]); l.w += g + w; } else L.push(l = { w, it:[[i, 0]] }); });
        return L;
      };
      let lines = wrap(maxW);
      if ((lines.length > st.lines || Math.max(...lines.map(l => l.w)) > maxW) && tries < 14){ fs *= .92; continue; }
      if (lines.length > 1){ let lo = Math.max(...wd), hi = maxW; for (let k = 0; k < 9; k++){ const m = (lo + hi) / 2; if (wrap(m).length <= lines.length) hi = m; else lo = m; } lines = wrap(hi); }
      return { fs, lines, wd, txt };
    }
  }
  function rr(ctx, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawSubs(ctx, W, H, st, cues, t){
    const c = cueAt(cues, t); if (!c || !c.words.length) return;
    let k = 0; c.words.forEach((w, i) => { if (w.s <= t) k = i; });
    const one = st.mode === 'word', ws = one ? [c.words[k]] : c.words, act = one ? 0 : k, t0 = one ? c.words[k].s : c.s;
    ctx.save();
    const unit = Math.min(W, H) * (H > W ? 1.12 : 1);
    const { fs, lines, wd, txt } = layoutCue(ctx, W, st, ws, unit);
    const lh = fs * (st.box ? 1.32 : 1.2), bh = lh * lines.length, cy = Math.max(bh / 2 + H * .03, Math.min(H * .97 - bh / 2, H * st.y));
    const p = Math.min(1, Math.max(0, (t - t0) / .16)), ease = 1 - Math.pow(1 - p, 3);
    ctx.translate(W / 2, cy);
    if (st.anim === 'pop'){ const z = .78 + .22 * ease + Math.sin(p * Math.PI) * .06; ctx.scale(z, z); }
    if (st.anim === 'up'){ ctx.translate(0, (1 - ease) * fs * .5); ctx.globalAlpha = ease; }
    if (st.anim === 'fade') ctx.globalAlpha = Math.min(ease, Math.max(.0, Math.min(1, (c.e - t) / .12)));
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    if (st.box){
      const bw = Math.max(...lines.map(l => l.w)) + fs * 1.1, h2 = bh + fs * .45;
      ctx.fillStyle = st.box; rr(ctx, -bw / 2, -h2 / 2, bw, h2, st.bar ? fs * .1 : fs * .28); ctx.fill();
      if (st.bar){ ctx.fillStyle = st.bar; ctx.fillRect(-bw / 2 - fs * .22, -h2 / 2, fs * .22, h2); }
    }
    const pos = [];
    lines.forEach((l, li) => l.it.forEach(([i, x]) => { pos[i] = [-l.w / 2 + x, -bh / 2 + lh * (li + .5)]; }));
    const each = f => pos.forEach(([x, y], i) => f(i, x, y));
    if (st.mode === 'box') { const [x, y] = pos[act]; ctx.fillStyle = st.hi; rr(ctx, x - fs * .2, y - fs * .62, wd[act] + fs * .4, fs * 1.2, fs * .22); ctx.fill(); }
    if (st.stroke && st.strokeW){ ctx.strokeStyle = st.stroke; ctx.lineWidth = fs * st.strokeW; each((i, x, y) => { if (!(st.mode === 'box' && i === act)) ctx.strokeText(txt[i], x, y); }); }
    if (st.shadow){ ctx.shadowColor = st.shadow; ctx.shadowBlur = fs * .22; ctx.shadowOffsetY = fs * .05; }
    const paint = (i, x, y, col) => {
      ctx.fillStyle = col;
      if (st.glow){ ctx.shadowColor = i === act && st.mode === 'color' ? st.hi : st.glow; ctx.shadowBlur = fs * .5; ctx.fillText(txt[i], x, y); ctx.shadowBlur = fs * .18; }
      ctx.fillText(txt[i], x, y);
    };
    let base = st.color;
    if (st.grad){ base = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2); base.addColorStop(0, st.grad[0]); base.addColorStop(1, st.grad[1]); }
    each((i, x, y) => {
      paint(i, x, y, st.mode === 'color' && i === act ? st.hi : base);
      if (st.mode === 'fill' && i <= act){
        const w = ws[i], f = i < act ? 1 : Math.min(1, (t - w.s) / Math.max(.05, w.e - w.s));
        if (f > 0){ ctx.save(); ctx.beginPath(); ctx.rect(x, y - fs, wd[i] * f, fs * 2); ctx.clip(); ctx.fillStyle = st.hi; ctx.fillText(txt[i], x, y); ctx.restore(); }
      }
    });
    ctx.restore();
  }
  function drawAudioBg(ctx, W, H, t){
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1e1b4b'); g.addColorStop(.55, '#4c1d95'); g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!S.env) return;
    const n = 41, bw = W * .7 / n, cy = H * .36;
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < n; i++){
      const d = Math.abs(i - (n - 1) / 2), v = S.env[Math.round((t - d * .035) * 50)] || 0, h = Math.max(bw * .5, v * H * .24 * (1 - d / n));
      rr(ctx, W * .15 + i * bw + bw * .2, cy - h / 2, bw * .6, h, bw * .3); ctx.fill();
    }
  }

  // --- Audio a 16 kHz mono, que es lo que espera Whisper
  async function audio16k(file){
    try {
      const M = await loadMB();
      const input = new M.Input({ formats:M.ALL_FORMATS, source:new M.BlobSource(file) });
      if (!(await input.getPrimaryAudioTrack())) throw Object.assign(new Error(t('This file has no audio track.', 'Este archivo no tiene pista de audio.')), { final:true });
      const output = new M.Output({ format:new M.WavOutputFormat(), target:new M.BufferTarget() });
      const conv = await M.Conversion.init({ input, output, video:{ discard:true }, audio:{ codec:'pcm-s16', sampleRate:16000, numberOfChannels:1, forceTranscode:true }, showWarnings:false });
      if (!conv.isValid) throw new Error('no compatible');
      await conv.execute();
      const dv = new DataView(output.target.buffer);
      let o = 12; while (o + 8 < dv.byteLength && dv.getUint32(o, false) !== 0x64617461) o += 8 + dv.getUint32(o + 4, true) + (dv.getUint32(o + 4, true) & 1);
      const n = (dv.byteLength - o - 8) >> 1, f = new Float32Array(n);
      for (let i = 0; i < n; i++) f[i] = dv.getInt16(o + 8 + i * 2, true) / 32768;
      if (!n) throw new Error('vacío');
      return f;
    } catch (e){
      if (e && e.final) throw e;
      try {
        const b = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(await file.arrayBuffer());
        const f = new Float32Array(b.length);
        for (let c = 0; c < b.numberOfChannels; c++){ const d = b.getChannelData(c); for (let i = 0; i < f.length; i++) f[i] += d[i] / b.numberOfChannels; }
        return f;
      } catch (e2){ throw new Error(t('Could not read the audio: the file has no audio track or your browser does not support its format.', 'No se pudo leer el audio: el archivo no tiene pista de audio o tu navegador no admite su formato.')); }
    }
  }
  function envelope(pcm){
    const n = Math.ceil(pcm.length / 320), v = new Float32Array(n); let mx = .001;
    for (let i = 0; i < n; i++){ let s = 0; const z = Math.min(pcm.length, i * 320 + 320); for (let j = i * 320; j < z; j++) s += pcm[j] * pcm[j]; v[i] = Math.sqrt(s / 320); if (v[i] > mx) mx = v[i]; }
    return { v, norm:v.map(x => Math.min(1, x / mx * 1.2)) };
  }
  // Trozos de 28 s como máximo, cortados en el punto más silencioso para no partir palabras
  function splitSpeech(pcm, v){
    const segs = [], F = 50, N = v.length; let a = 0;
    while (a < N){
      let b = N;
      if (N - a > 28 * F){
        let best = Infinity; b = a + 28 * F;
        for (let i = a + 14 * F; i < a + 28 * F; i++){ let s = 0; for (let j = -7; j <= 7; j++) s += v[i + j] || 0; if (s < best){ best = s; b = i; } }
      }
      let pk = 0; for (let i = a; i < b; i++) if (v[i] > pk) pk = v[i];
      if (pk > .003 && b - a > 10) segs.push([a * 320, Math.min(pcm.length, b * 320)]);
      a = b;
    }
    return segs;
  }

  const WORKER_SRC = `
  let pipeline, Tensor;
  const say = (type, o) => postMessage(Object.assign({ type }, o));
  async function load(name, gpu){
    const files = {};
    return pipeline('automatic-speech-recognition', 'onnx-community/whisper-' + name + '_timestamped', {
      device: gpu ? 'webgpu' : 'wasm',
      dtype: gpu ? { encoder_model:'fp32', decoder_model_merged:'q4' } : 'q8',
      progress_callback: p => {
        if (p.status !== 'progress' || !p.file) return;
        files[p.file] = [p.loaded || 0, p.total || 0];
        let l = 0, t = 0; for (const k in files){ l += files[k][0]; t += files[k][1]; }
        say('dl', { loaded:l, total:t });
      },
    });
  }
  async function detect(pipe, audio){
    const { input_features } = await pipe.processor(audio);
    const g = pipe.model.generation_config, ids = Object.entries(g.lang_to_id);
    const { logits } = await pipe.model({ input_features, decoder_input_ids:new Tensor('int64', [BigInt(g.decoder_start_token_id)], [1, 1]) });
    const d = logits.data, off = d.length - logits.dims[2];
    let best = 'es', bv = -Infinity;
    for (const [k, id] of ids) if (d[off + id] > bv){ bv = d[off + id]; best = k.replace(/[<|>]/g, ''); }
    return best;
  }
  onmessage = async ({ data }) => {
    const { pcm, segs, model, translate } = data; let lang = data.lang;
    let gpu = false;
    try { const T = await import('${TF_URL}'); T.env.allowLocalModels = false; pipeline = T.pipeline; Tensor = T.Tensor; }
    catch (e){ return say('error', { msg:'load: ' + String(e && e.message || e) }); }
    try { gpu = !!(navigator.gpu && await navigator.gpu.requestAdapter()); } catch (e){}
    let pipe = null, words = true, i = 0;
    const start = async () => { say('state', { msg:'Cargando el modelo…' }); pipe = await load(model, gpu); say('ready', { gpu }); };
    try {
      try { await start(); } catch (e){ if (!gpu) throw e; gpu = false; await start(); }
      while (i < segs.length){
        const [a, b] = segs[i], audio = pcm.slice(a, b);
        try {
          if (lang === 'auto'){ lang = await detect(pipe, audio); say('lang', { lang }); }
          const o = { language:lang, task:translate ? 'translate' : 'transcribe', no_repeat_ngram_size:8 };
          let r;
          if (words){
            try { r = await pipe(audio, Object.assign({ return_timestamps:'word' }, o)); }
            catch (e){ if (!/attention|timestamp/i.test(String(e && e.message))) throw e; words = false; }
          }
          if (!words) r = await pipe(audio, Object.assign({ return_timestamps:true }, o));
          i++;
          say('part', { chunks:r.chunks || [], words, off:a / 16000, len:(b - a) / 16000, done:i, total:segs.length });
        } catch (e){ if (!gpu) throw e; gpu = false; await start(); }
      }
      say('done');
    } catch (e){ say('error', { msg:String(e && e.message || e) }); }
  };`;

  function partToWords(m){
    const out = []; let last = m.off, br = false;
    for (const c of m.chunks){
      const raw = (c.text || '').replace(/\uFFFD/g, ''), t = raw.trim(); if (!t) continue;
      if (/^\[/.test(t)) br = true;
      const skip = br || /^[♪♫]+$/.test(t);
      if (br && /\][.,]?$/.test(t)) br = false;
      if (skip) continue;
      const end = m.off + m.len, ts = c.timestamp || [null, null];
      const s = Math.min(end, Math.max(last, ts[0] == null ? last : m.off + ts[0]));
      let e = ts[1] == null ? Math.min(end, s + .4) : Math.min(end, m.off + ts[1]);
      e = Math.max(s + .05, e);
      if (m.words){
        // la puntuación suelta se une a la palabra anterior
        if (out.length && /^[^\p{L}\p{N}]+$/u.test(t) && !/^\s/.test(raw)){ out[out.length - 1].t += t; out[out.length - 1].e = e; }
        else out.push({ t, s, e, j: out.length > 0 && !/^\s/.test(raw) });
      } else out.push(...spread(t, s, e));
      last = e;
    }
    return dropLoops(out);
  }
  // Whisper a veces se atasca con ruido y repite: se dejan como mucho 3 repeticiones seguidas
  function dropLoops(ws){
    const k = w => w.t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), out = [];
    for (const w of ws){
      out.push(w);
      for (let n = 1; n <= 4; n++){
        if (out.length < n * 4) continue;
        const z = out.slice(-n * 4).map(k);
        if (z.every((x, i) => x === z[i % n])){ out.length -= n; break; }
      }
    }
    return out;
  }

  async function transcribe(){
    if (S.job || !S.file) return;
    if (S.cues.length && !confirm(t('This replaces the current subtitles and your corrections. Continue?', 'Se reemplazarán los subtítulos actuales y tus correcciones. ¿Continuar?'))) return;
    const gen = S.gen;
    const job = S.job = { type:'asr', pct:0, msg:t('Extracting the audio…', 'Extrayendo el audio…') }; S.note = ''; renderJob();
    const live = () => gen === S.gen && S.job === job;
    const fail = e => { if (!live()) return; stopWorker(); S.job = null; S.note = '⚠ ' + ((e && e.message) || t('Could not transcribe.', 'No se pudo transcribir.')); renderSubsPanel(); };
    try {
      const pcm = await audio16k(S.file); if (!live()) return;
      const { v, norm } = envelope(pcm); S.env = norm;
      const segs = splitSpeech(pcm, v);
      if (!segs.length) throw new Error(t('No sound was detected in this file.', 'No se ha detectado sonido en este archivo.'));
      const wurl = URL.createObjectURL(new Blob([WORKER_SRC], { type:'text/javascript' }));
      const w = S.worker = new Worker(wurl);
      const words = []; let hw = '';
      w.onerror = () => fail(new Error(t('Could not load Whisper. Check your internet connection and use an up-to-date Chrome or Edge.', 'No se pudo cargar Whisper. Comprueba tu conexión a internet y usa Chrome o Edge actualizado.')));
      w.onmessage = ({ data:m }) => {
        if (!live()) return;
        if (m.type === 'state') Object.assign(S.job, { msg:t('Loading the model…', m.msg) });
        if (m.type === 'dl' && m.total) Object.assign(S.job, { pct:Math.round(m.loaded / m.total * 30), msg:t('Downloading the model… ', 'Descargando el modelo… ') + Math.round(m.loaded / 1048576) + t(' of ', ' de ') + Math.round(m.total / 1048576) + ' MB' });
        if (m.type === 'ready'){ hw = m.gpu ? t('with the graphics card', 'con la tarjeta gráfica') : t('with the processor', 'con el procesador'); Object.assign(S.job, { pct:30, msg:t('Transcribing ', 'Transcribiendo ') + hw + '…' }); }
        if (m.type === 'lang'){ const l = pick(LANGS_ALL).find(x => x[0] === m.lang); S.note = t('Detected language: ', 'Idioma detectado: ') + (l ? l[1] : m.lang) + '.'; }
        if (m.type === 'part'){
          words.push(...partToWords(m)); S.cues = groupWords(words, S.st);
          Object.assign(S.job, { pct:30 + Math.round(m.done / m.total * 70), msg:t('Transcribing ', 'Transcribiendo ') + hw + '… ' + m.done + t(' of ', ' de ') + m.total }); renderCues();
        }
        if (m.type === 'error') return fail(new Error(/fetch|network|load/i.test(m.msg) ? t('Could not download the model. Check your internet connection. (', 'No se pudo descargar el modelo. Comprueba tu conexión a internet. (') + m.msg + ')' : m.msg));
        if (m.type === 'done'){
          stopWorker(); S.job = null;
          S.note = (words.length ? '✓ ' + words.length + t(' words. ', ' palabras. ') : t('No voice was recognized. ', 'No se ha reconocido ninguna voz. ')) + S.note + (words.length ? t(' Check the text before exporting.', ' Repasa el texto antes de exportar.') : '');
          renderSubsPanel(); return;
        }
        renderJob();
      };
      w.postMessage({ pcm, segs, model:S.model, lang:S.lang, translate:S.translate }, [pcm.buffer]);
      setTimeout(() => URL.revokeObjectURL(wurl), 30000);
    } catch (e){ fail(e); }
  }
  function stopWorker(){ if (S.worker){ S.worker.terminate(); S.worker = null; } }
  function cancelJob(){
    if (!S.job) return;
    const asr = S.job.type === 'asr'; stopWorker();
    if (S.conv) { S.job.cancel = true; S.conv(); }
    S.job = null; S.note = asr ? t('Transcription canceled.', 'Transcripción cancelada.') : t('Export canceled.', 'Exportación cancelada.'); renderSubsPanel();
  }

  // --- Exportar vídeo con los subtítulos dentro
  const loadTplFonts = async () => { try { await Promise.all(TPLS.map(t => document.fonts.load((t.italic ? 'italic ' : '') + t.weight + ' 40px "' + t.font + '"', 'Aáñ¿'))); } catch (e){} };
  async function exportVideo(){
    if (S.job || !S.cues.length) return;
    const job = S.job = { type:'video', pct:0, msg:t('Preparing the video…', 'Preparando el vídeo…') }; S.note = ''; if (S.media) S.media.pause(); renderSubsPanel();
    $('#sjob').scrollIntoView({ block:'center' }); // the progress and Cancel are far above the export button
    const st = Object.assign({}, S.st), cues = S.cues, base = S.file.name.replace(/\.[^.]+$/, '');
    try {
      if (!('VideoEncoder' in window)) throw new Error(t('Your browser cannot create video. Use an up-to-date Chrome, Edge or Safari.', 'Tu navegador no puede crear vídeo. Usa Chrome, Edge o Safari actualizado.'));
      const M = await loadMB(); await loadTplFonts();
      const make = async (w, h) => {
        const q = { width:w, height:h };
        const v = await M.getFirstEncodableVideoCodec(['avc'], q);
        if (v) return [new M.Mp4OutputFormat({ fastStart:'in-memory' }), v, 'mp4'];
        const x = await M.getFirstEncodableVideoCodec(['vp9', 'vp8'], q);
        if (!x) throw new Error(t('Your browser cannot encode a video of this size.', 'Tu navegador no puede codificar un vídeo de este tamaño.'));
        return [new M.WebMOutputFormat(), x, 'webm'];
      };
      let output, ext, warn = '';
      const prog = f => { if (S.job === job){ job.pct = Math.min(99, Math.round(f * 100)); job.msg = t('Creating the video…', 'Creando el vídeo…'); renderJob(); } };
      if (S.kind === 'video'){
        const input = new M.Input({ formats:M.ALL_FORMATS, source:new M.BlobSource(S.file) });
        const tr = await input.getPrimaryVideoTrack(); if (!tr) throw new Error(t('The file has no video track.', 'El archivo no tiene pista de vídeo.'));
        // los vídeos muy pequeños se amplían para que la letra se lea
        const up = Math.max(1, 720 / Math.min(S.vw, S.vh)), W = Math.round(S.vw * up / 2) * 2, H = Math.round(S.vh * up / 2) * 2, cv = new OffscreenCanvas(W, H), ctx = cv.getContext('2d');
        const [format, codec, x] = await make(W, H); ext = x;
        output = new M.Output({ format, target:new M.BufferTarget() });
        const aac = ext === 'mp4' && await M.canEncodeAudio('aac').catch(() => false);
        const conv = await M.Conversion.init({ input, output, showWarnings:false, tracks:'primary',
          audio: aac ? { codec:'aac' } : {},
          video:{ codec, width:W, height:H, fit:'fill', forceTranscode:true, allowRotationMetadata:false, bitrate:M.QUALITY_HIGH,
            process: s => { ctx.clearRect(0, 0, W, H); s.draw(ctx, 0, 0, W, H); drawSubs(ctx, W, H, st, cues, s.timestamp); return cv; } } });
        if (!conv.isValid || !conv.utilizedTracks.some(t => t.type === 'video')) throw new Error(t('Your browser cannot read the video in this file.', 'Tu navegador no puede leer el vídeo de este archivo.'));
        if (await input.getPrimaryAudioTrack() && !conv.utilizedTracks.some(t => t.type === 'audio')) warn = t(' ⚠ The browser could not include the original audio: the video has no sound.', ' ⚠ El navegador no ha podido incluir el audio original: el vídeo sale sin sonido.');
        if (job.cancel) return;
        S.conv = () => conv.cancel().catch(() => {});
        conv.onProgress = prog;
        await conv.execute();
      } else {
        const [W, H] = FORMATS[S.fmt], [format, codec, x] = await make(W, H); ext = x;
        const buf = await decodeAudio(S.file), cv = new OffscreenCanvas(W, H), ctx = cv.getContext('2d');
        const ac = await M.getFirstEncodableAudioCodec(ext === 'mp4' ? ['aac', 'opus', 'mp3'] : ['opus'], { numberOfChannels:Math.min(2, buf.numberOfChannels), sampleRate:buf.sampleRate });
        output = new M.Output({ format, target:new M.BufferTarget() });
        const vs = new M.CanvasSource(cv, { codec, bitrate:M.QUALITY_HIGH }); output.addVideoTrack(vs, { frameRate:30 });
        const as = ac ? new M.AudioBufferSource({ codec:ac, bitrate:M.QUALITY_HIGH }) : null; if (as) output.addAudioTrack(as);
        if (!as) warn = t(' ⚠ Your browser cannot encode the audio: the video has no sound.', ' ⚠ Tu navegador no puede codificar el audio: el vídeo sale sin sonido.');
        S.conv = () => output.cancel().catch(() => {});
        await output.start();
        const aud = as ? (async () => {
          const step = buf.sampleRate * 5, ch = Math.min(2, buf.numberOfChannels);
          for (let o = 0; o < buf.length && !job.cancel; o += step){ const n = Math.min(step, buf.length - o), b = makeBuf(ch, n, buf.sampleRate); for (let c = 0; c < ch; c++) b.copyToChannel(buf.getChannelData(c).subarray(o, o + n), c); await as.add(b); }
          as.close();
        })() : null;
        const vid = (async () => {
          const n = Math.ceil(buf.duration * 30);
          for (let i = 0; i < n && !job.cancel; i++){ drawAudioBg(ctx, W, H, i / 30); drawSubs(ctx, W, H, st, cues, i / 30); await vs.add(i / 30, 1 / 30); if (i % 15 === 0){ prog(i / n); await sleep(0); } }
          vs.close();
        })();
        await Promise.all([vid, aud]);
        if (job.cancel) return;
        await output.finalize();
      }
      if (job.cancel) return;
      const blob = new Blob([output.target.buffer], { type:'video/' + ext });
      S.job = null; S.conv = null; S.note = t('✓ Video created (', '✓ Vídeo creado (') + formatBytes(blob.size) + ').' + warn;
      downloadBlob(blob, base + t('-subtitled.', '-subtitulado.') + ext);
    } catch (e){
      if (job.cancel) return;
      console.error(e); S.job = null; S.conv = null; S.note = '⚠ ' + ((e && e.message) || t('Could not create the video.', 'No se pudo crear el vídeo.'));
    }
    if (ui.tab === 'subs') renderSubsPanel();
  }

  // --- Interfaz
  function loadSubsFile(file){
    if (/\.(srt|vtt)$/i.test(file.name)){ importSubs(file); return; }
    if (!(/^(video|audio)\//.test(file.type) || /\.(webm|mp4|mov|ogv|ogg|m4a|mp3|wav|mkv|opus|flac|aac)$/i.test(file.name))){ toast(t('Choose a video, an audio file or an .srt.', 'Elige un archivo de vídeo, de audio o un .srt.')); return; }
    closeSubsFile();
    const gen = S.gen;
    S.file = file; S.url = URL.createObjectURL(file);
    S.kind = /^audio\//.test(file.type) || /\.(mp3|wav|m4a|flac|opus|aac)$/i.test(file.name) ? 'audio' : 'video';
    const v = S.media = document.createElement('video');
    v.playsInline = true; v.preload = 'auto'; v.src = S.url;
    v.onloadedmetadata = () => { if (gen !== S.gen) return; S.dur = isFinite(v.duration) ? v.duration : 0; if (v.videoWidth){ S.vw = v.videoWidth; S.vh = v.videoHeight; } else S.kind = 'audio'; if (ui.tab === 'subs') renderSubsPanel(); };
    v.ondurationchange = () => { if (gen === S.gen && isFinite(v.duration)) S.dur = v.duration; };
    v.onerror = () => { if (gen === S.gen){ S.note = t('⚠ Your browser cannot play this format, so there will be no preview.', '⚠ Tu navegador no puede reproducir este formato, así que no habrá vista previa.'); renderSubsPanel(); } };
    if (S.kind === 'audio') audio16k(file).then(p => { if (gen === S.gen) S.env = envelope(p).norm; }).catch(() => {});
    renderSubsPanel();
  }
  function closeSubsFile(){
    S.gen++; stopWorker(); if (S.job) S.job.cancel = true; if (S.conv) S.conv(); S.conv = null; S.job = null;
    if (S.media){ S.media.pause(); S.media.removeAttribute('src'); }
    if (S.url) URL.revokeObjectURL(S.url);
    Object.assign(S, { file:null, url:null, media:null, env:null, cues:[], note:'', dur:0, sel:-1 });
  }
  async function importSubs(file){
    if (!S.file){ toast(t('Choose the video or audio first, then the .srt.', 'Primero elige el vídeo o audio y después el .srt.')); return; }
    const c = parseSubs(await file.text());
    if (!c.length){ toast(t('No subtitles were found in that file.', 'No he encontrado subtítulos en ese archivo.')); return; }
    S.cues = c; S.sel = -1; S.note = '✓ ' + c.length + t(' subtitles imported.', ' subtítulos importados.'); renderSubsPanel();
  }
  function renderJob(){
    const b = $('#sjob'); if (!b) return;
    // While a job runs only the text and the bar change: redrawing the button would swallow clicks on it
    if (S.job && b.querySelector('[data-s=cancel]')){
      b.querySelector('[data-j=msg]').textContent = S.job.msg;
      b.querySelector('[data-j=pct]').textContent = S.job.pct + '%';
      b.querySelector('.bar > i').style.width = S.job.pct + '%';
      return;
    }
    b.innerHTML = S.job ? '<div class="flex items-center justify-between gap-3 text-xs"><span class="t-a" data-j="msg">' + esc(S.job.msg) + '</span><span class="flex items-center gap-2"><span class="font-mono2 text-white/50" data-j="pct">' + S.job.pct + '%</span><button type="button" class="btn-ghost" style="padding:.25rem .6rem;font-size:.7rem" data-s="cancel">' + t('Cancel', 'Cancelar') + '</button></span></div><div class="bar mt-2"><i style="width:' + S.job.pct + '%"></i></div>'
      : (S.note ? '<p class="rounded-xl ' + (/⚠/.test(S.note) ? 'bg-amber-400/10 text-amber-200' : 'bg-white/5 text-white/75') + ' p-3 text-sm">' + esc(S.note) + '</p>' : '');
  }
  const tShort = t => { const m = Math.floor(t / 60), s = (t - m * 60).toFixed(2); return m + ':' + (s.length < 5 ? '0' : '') + s; };
  const tParse = x => { const p = String(x).trim().replace(',', '.').split(':').map(Number); return p.some(isNaN) || !p.length ? NaN : p.reduce((a, b) => a * 60 + b, 0); };
  function renderCues(){
    const b = $('#scues'); if (!b) return;
    const top = b.scrollTop;
    b.innerHTML = S.cues.map((c, i) => '<div class="cue" data-i="' + i + '"><div class="space-y-1"><input class="tm" data-f="s" aria-label="' + t('Start', 'Inicio') + '" value="' + tShort(c.s) + '"><input class="tm" data-f="e" aria-label="' + t('End', 'Fin') + '" value="' + tShort(c.e) + '"></div>' +
      '<input data-f="t" aria-label="' + t('Text', 'Texto') + '" value="' + esc(joinWords(c.words)) + '"><div class="flex"><button data-c="join" title="' + t('Join with the next one', 'Unir con el siguiente') + '">⤵</button><button data-c="del" title="' + t('Delete', 'Borrar') + '">✕</button></div></div>').join('');
    b.scrollTop = top; S.sel = -1;
  }
  function seekTo(t){ if (S.media) try { S.media.currentTime = Math.max(0, t); } catch (e){} }
  function sizeStage(){
    const st = $('#stage'); if (!st) return;
    const [w, h] = S.kind === 'video' ? [S.vw, S.vh] : FORMATS[S.fmt];
    st.style.aspectRatio = w + '/' + h; st.style.width = 'min(100%, ' + (58 * w / h).toFixed(1) + 'vh)';
  }
  let DEMO, DEMO_SHORT;
  function makeDemo(){
    DEMO = groupWords((getLang() === 'es' ? [['Así',0,.45],['se',.45,.7],['verán',.7,1.25],['tus',1.25,1.6],['subtítulos',1.6,2.6]] : [['This',0,.45],['is',.45,.7],['how',.7,1.25],['they',1.25,1.6],['look',1.6,2.6]]).map(([t, s, e]) => ({ t, s, e })), { words:9, chars:99 });
    DEMO_SHORT = groupWords(DEMO[0].words.map(w => Object.assign({}, w)), { words:3, chars:99 });
  }
  function loopSubs(){
    cancelAnimationFrame(S.raf);
    const still = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    let lastT = 0;
    const tick = now => {
      const cv = $('#scv'); if (ui.tab !== 'subs' || !cv) return;
      S.raf = requestAnimationFrame(tick);
      const v = S.media, t = v ? v.currentTime : 0, r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      if (W && H){
        if (cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; }
        const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, W, H);
        if (S.kind === 'audio') drawAudioBg(ctx, W, H, t);
        drawSubs(ctx, W, H, S.st, S.cues.length || (S.job && S.job.type === 'asr') ? S.cues : DEMO, S.cues.length || (v && !v.paused) ? t : (still ? 1.5 : now / 1000 % 3));
      }
      const sk = $('#sseek'); if (sk && document.activeElement !== sk) sk.value = S.dur ? t / S.dur * 1000 : 0;
      const tm = $('#stime'); if (tm) tm.textContent = fmtDur(t) + ' / ' + fmtDur(S.dur);
      const pb = $('#splay'); if (pb && v) pb.textContent = v.paused ? '▶' : '❚❚';
      const c = cueAt(S.cues, t), i = c ? S.cues.indexOf(c) : -1;
      if (i !== S.sel){
        const box = $('#scues'), o = box.querySelector('.now'); if (o) o.classList.remove('now');
        const n = box.children[i]; if (n){ n.classList.add('now'); if (v && !v.paused) box.scrollTop = n.offsetTop - box.offsetTop - box.clientHeight / 2 + 30; }
        S.sel = i;
      }
      if (now - lastT > 50){
        lastT = now;
        root0.querySelectorAll('.tpl canvas').forEach((c2, k) => {
          const x = c2.getContext('2d'), g = x.createLinearGradient(0, 0, 320, 200); g.addColorStop(0, '#475569'); g.addColorStop(1, '#1e293b');
          x.fillStyle = g; x.fillRect(0, 0, 320, 200);
          const tp = TPLS[k]; drawSubs(x, 320, 200, Object.assign({}, tp, { y:.5, size:Math.max(.16, tp.size * 1.7) }), tp.words < 5 && tp.mode !== 'word' ? DEMO_SHORT : DEMO, still ? 1.5 : (now / 1000 + k * .13) % 3);
        });
      }
    };
    S.raf = requestAnimationFrame(tick);
  }

  function renderSubsPanel(){
    if (ui.tab !== 'subs') return;
    if (!$('#subsfonts')){ const l = document.createElement('link'); l.id = 'subsfonts'; l.rel = 'stylesheet'; l.href = FONTS_URL; l.onload = loadTplFonts; document.head.appendChild(l); }
    const box = (l, inner) => '<div class="min-w-[8.5rem]"><div class="lbl">' + l + '</div>' + inner + '</div>';
    const selc = (k, l, opts, v, dis) => box(l, '<select data-o="' + k + '" class="sel w-full"' + (dis ? ' disabled' : '') + '>' + opts.map(([a, b]) => '<option value="' + a + '"' + (String(a) === String(v) ? ' selected' : '') + '>' + b + '</option>').join('') + '</select>');
    const head = '';
    if (!S.file){
      root0.innerHTML = head + '<label id="sdrop" class="dz" tabindex="0"><div class="dzi mb-2 inline-block text-4xl">📝</div><div class="font-semibold">' + t('Drop a video or an audio file', 'Suelta un vídeo o un audio') + '</div><div class="mt-1 text-xs text-white/50">' + t('or click to choose it · MP4, WebM, MOV, MP3, WAV, M4A…', 'o haz clic para elegirlo · MP4, WebM, MOV, MP3, WAV, M4A…') + '</div><input id="sfile" type="file" class="hidden" accept="video/*,audio/*,.mkv,.webm,.mp4,.mov,.mp3,.wav,.m4a,.ogg"></label><div class="lbl mt-6">' + t('Included templates', 'Plantillas incluidas') + '</div>' + tplGrid() + '<canvas id="scv" class="hidden"></canvas><div id="scues"></div>';
    } else {
      const on = !!S.job, has = S.cues.length > 0, s = S.st;
      root0.innerHTML = head +
        '<div class="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-2"><div class="min-w-0 flex-1 truncate text-sm font-semibold">' + esc(S.file.name) + '</div><span class="font-mono2 text-xs text-white/50">' + formatBytes(S.file.size) + '</span><button type="button" data-s="close" class="rounded-lg px-2 py-1 text-white/50 hover:bg-white/10 hover:text-white" title="' + t('Remove file', 'Quitar archivo') + '">✕</button></div>' +
        '<div id="stage" class="stage mt-4"><canvas id="scv"></canvas></div>' +
        '<div class="mt-3 flex items-center gap-3"><button id="splay" class="btn btn-sm" data-s="play" aria-label="' + t('Play or pause', 'Reproducir o pausar') + '" style="min-width:2.6rem">▶</button><input id="sseek" type="range" min="0" max="1000" value="0" class="min-w-0 flex-1" aria-label="' + t('Position', 'Posición') + '"><span id="stime" class="font-mono2 text-xs text-white/60"></span></div>' +
        '<div class="mt-5 flex flex-wrap items-end gap-4">' + selc('lang', t('Audio language', 'Idioma del audio'), pick(LANGS_ALL), S.lang, on) + selc('model', t('Model', 'Modelo'), pick(MODELS_ALL), S.model, on) +
        '<label class="flex cursor-pointer select-none items-center gap-2 pb-2 text-sm"><input type="checkbox" data-o="translate"' + (S.translate ? ' checked' : '') + (on ? ' disabled' : '') + '> ' + t('Translate to English', 'Traducir al inglés') + '</label>' +
        '<div class="ml-auto flex flex-wrap gap-2"><label class="btn-ghost">' + t('Import .srt', 'Importar .srt') + '<input id="ssrt" type="file" accept=".srt,.vtt" class="hidden"' + (on ? ' disabled' : '') + '></label><button class="' + (has ? 'btn-ghost' : 'btn') + '" data-s="go"' + (on ? ' disabled' : '') + '>' + (has ? t('Transcribe again', 'Transcribir de nuevo') : t('🎙 Transcribe', '🎙 Transcribir')) + '</button></div></div>' +
        (has ? '' : '<p class="mt-2 text-xs text-white/45">' + t('The audio never leaves your device. The first time, the model is downloaded; it can take several hundred MB.', 'El audio no sale de tu ordenador. La primera vez se descarga el modelo, que puede ocupar varios cientos de MB.') + '</p>') +
        '<div id="sjob" class="mt-4"></div>' +
        '<div class="lbl mt-6">' + t('Template', 'Plantilla') + '</div>' + tplGrid() +
        '<div class="mt-4 flex flex-wrap items-end gap-5">' +
          box(t('Size', 'Tamaño'), '<input type="range" data-st="size" min=".03" max=".2" step=".002" value="' + s.size + '">') +
          box(t('Height', 'Altura'), '<input type="range" data-st="y" min=".06" max=".95" step=".01" value="' + s.y + '">') +
          (s.grad ? '' : '<div><div class="lbl">' + t('Text', 'Texto') + '</div><input type="color" data-st="color" value="' + s.color + '"></div>') +
          (/color|box|fill/.test(s.mode) ? '<div><div class="lbl">' + t('Highlight', 'Resaltado') + '</div><input type="color" data-st="hi" value="' + s.hi + '"></div>' : '') +
          (s.mode === 'word' ? '' : selc('words', t('Words per block', 'Palabras por bloque'), [...new Set([1,2,3,4,5,7,9,12,14,s.words])].sort((a, b) => a - b).map(n => [n, t('Up to ', 'Hasta ') + n]), s.words, on)) +
          '<label class="flex cursor-pointer select-none items-center gap-2 pb-2 text-sm"><input type="checkbox" data-st="upper"' + (s.upper ? ' checked' : '') + '> ' + t('Uppercase', 'Mayúsculas') + '</label></div>' +
        '<div class="' + (has || on ? '' : 'hidden') + '"><div class="lbl mt-6">' + t('Text', 'Texto') + '</div><p class="text-xs text-white/45">' + t('Click a line to jump to that moment. Enter splits the line at the cursor.', 'Haz clic en una línea para ir a ese momento. Intro divide la línea donde está el cursor.') + '</p></div>' +
        '<div id="scues" class="mt-2 max-h-80 space-y-1 overflow-y-auto"></div>' +
        (has && !on ? '<div class="mt-6 flex flex-wrap items-end gap-3 border-t border-white/10 pt-5">' +
          (S.kind === 'audio' ? selc('fmt', t('Video format', 'Formato del vídeo'), [['v',t('Vertical 9:16', 'Vertical 9:16')],['c',t('Square 1:1', 'Cuadrado 1:1')],['h',t('Horizontal 16:9', 'Horizontal 16:9')]], S.fmt) : '') +
          selc('blocks', t('Lines in SRT and VTT', 'Líneas en SRT y VTT'), [['screen',t('As on screen', 'Como en pantalla')],['full',t('Full sentences', 'Frases completas')]], S.blocks) +
          '<div class="ml-auto flex flex-wrap gap-2"><button class="btn-ghost" data-s="srt">SRT</button><button class="btn-ghost" data-s="vtt">VTT</button><button class="btn-ghost" data-s="txt">TXT</button><button class="btn" data-s="video">' + t('⬇ Video with subtitles', '⬇ Vídeo con subtítulos') + '</button></div></div>' : '');
      if (S.media) $('#stage').prepend(S.media);
      sizeStage(); renderJob(); renderCues();
    }
    wireSubs(); loopSubs();
  }
  const tplGrid = () => '<div id="stpls" class="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">' + TPLS.map(x => '<button type="button" class="tpl' + (x.id === S.tplId ? ' on' : '') + '" data-t="' + x.id + '"><canvas width="320" height="200"></canvas>' + t(...x.name) + '</button>').join('') + '</div>';

  function wireSubs(){
    const root = root0, on = (sel, ev, f) => { const x = $(sel); if (x) x.addEventListener(ev, f); };
    on('#sfile', 'change', e => { if (e.target.files[0]) loadSubsFile(e.target.files[0]); });
    on('#ssrt', 'change', e => { if (e.target.files[0]) importSubs(e.target.files[0]); });
    on('#sdrop', 'dragover', e => { e.preventDefault(); $('#sdrop').classList.add('drag'); });
    on('#sdrop', 'dragleave', () => $('#sdrop').classList.remove('drag'));
    on('#sdrop', 'drop', e => { e.preventDefault(); $('#sdrop').classList.remove('drag'); if (e.dataTransfer.files[0]) loadSubsFile(e.dataTransfer.files[0]); });
    on('#stage', 'click', togglePlay);
    on('#sseek', 'input', e => seekTo(e.target.value / 1000 * S.dur));
    on('#stpls', 'click', e => {
      const b = e.target.closest('[data-t]'); if (!b || (S.job && S.job.type === 'video')) return;
      S.tplId = b.dataset.t; S.st = Object.assign({}, TPLS.find(t => t.id === S.tplId));
      if (S.cues.length) regroup();
      renderSubsPanel();
    });
    root.onclick = e => {
      if (ui.tab !== 'subs') return;
      const b = e.target.closest('[data-s]'); if (!b) return;
      const a = b.dataset.s, base = S.file ? S.file.name.replace(/\.[^.]+$/, '') : '', txt = (s, x) => downloadBlob(new Blob([s], { type:'text/plain;charset=utf-8' }), base + '.' + x);
      if (a === 'play') togglePlay();
      if (a === 'go') transcribe();
      if (a === 'cancel') cancelJob();
      if (a === 'close' && (!S.cues.length || confirm(t('The subtitles of this file will be lost. Remove it?', 'Se perderán los subtítulos de este archivo. ¿Quitarlo?')))){ closeSubsFile(); renderSubsPanel(); }
      if (a === 'srt') txt(toSrt(exportCues()), 'srt');
      if (a === 'vtt') txt(toVtt(exportCues()), 'vtt');
      if (a === 'txt') txt(toTxt(), 'txt');
      if (a === 'video') exportVideo();
    };
    root.oninput = e => {
      const k = e.target.dataset.st; if (ui.tab !== 'subs' || !k) return;
      S.st[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? parseFloat(e.target.value) : e.target.value;
    };
    root.onchange = e => {
      const k = e.target.dataset.o; if (ui.tab !== 'subs' || !k) return;
      if (k === 'words'){ S.st.words = +e.target.value; S.st.chars = Math.max(TPLS.find(t => t.id === S.tplId).chars, S.st.words * 5); if (S.cues.length) regroup(); renderCues(); return; }
      S[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      if (k === 'fmt') sizeStage();
    };
    const box = $('#scues');
    box.addEventListener('focusin', e => { const r = e.target.closest('.cue'); if (r && e.target.dataset.f && S.media && S.media.paused) seekTo(S.cues[+r.dataset.i].s + .02); });
    const locked = () => { if (S.job){ toast(t('Wait for the current process to finish.', 'Espera a que termine el proceso actual.')); renderCues(); return true; } return false; };
    box.addEventListener('change', e => {
      const r = e.target.closest('.cue'), f = e.target.dataset.f; if (!r || !f || locked()) return;
      const c = S.cues[+r.dataset.i];
      if (f === 't'){ if (e.target.value.trim()) setCueText(c, e.target.value); else S.cues.splice(+r.dataset.i, 1), renderCues(); return; }
      const v = tParse(e.target.value), s = f === 's' ? v : c.s, z = f === 'e' ? v : c.e;
      if (isNaN(v) || z - s < .05){ toast(t('That time is not valid.', 'Ese tiempo no es válido.')); e.target.value = tShort(c[f]); return; }
      setCueTime(c, s, z); S.cues.sort((x, y) => x.s - y.s); renderCues();
    });
    box.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.target.dataset.f !== 't') return;
      e.preventDefault(); if (locked()) return;
      const i = +e.target.closest('.cue').dataset.i, c = S.cues[i], L = e.target.value.slice(0, e.target.selectionStart).trim();
      if (e.target.value.trim()) setCueText(c, e.target.value);
      const n = L ? L.split(/\s+/).length : 0;
      if (n > 0 && n < c.words.length){ const b = c.words.slice(n), end = c.e; c.words = c.words.slice(0, n); c.e = b[0].s; S.cues.splice(i + 1, 0, { s:b[0].s, e:end, words:b }); }
      renderCues();
    });
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b || locked()) return;
      const i = +b.closest('.cue').dataset.i, c = S.cues[i], n = S.cues[i + 1];
      if (b.dataset.c === 'del') S.cues.splice(i, 1);
      else if (n){ c.words = c.words.concat(n.words); c.e = n.e; S.cues.splice(i + 1, 1); }
      renderCues();
    });
  }
  function togglePlay(){ const v = S.media; if (!v) return; if (v.paused) v.play().catch(() => toast(t('This file cannot be played.', 'No se puede reproducir este archivo.'))); else v.pause(); }

  makeDemo();
  renderSubsPanel();
  return {
    refresh() { makeDemo(); renderSubsPanel(); },
    destroy() { ui.tab = ''; cancelAnimationFrame(S.raf); closeSubsFile(); root0.onclick = root0.oninput = root0.onchange = null; root0.innerHTML = ''; },
  };
}
