/**
 * Vraies vidéos dans le Tycoon : script → minutage → lecture dans le téléphone.
 * Réutilise le moteur du générateur (js/render.js, js/story.js) sans les voix de synthèse :
 * le chat « babille » (petits sons) et les sous-titres apparaissent mot à mot.
 */
import { Renderer, RENDER_TEXT } from '../js/render.js';
import { decorate, splitBeat, newId, fill, parseWords, wordCount } from '../js/story.js';
import { CONCEPTS, PERSONAS, CTAS } from '../js/data.js';
import { audio } from '../js/audio.js';
import { EN_BASE, EXTRA_THEMES, EVENT_SCRIPTS, PERSONA_EN, CTAS_EN } from './scripts.js';

export function setVideoLang(lang) {
  if (lang !== 'en') return;
  Object.assign(RENDER_TEXT, {
    censure: 'CENSORED', degats1: 'EMOTIONAL', degats2: 'DAMAGE 💔', criquets: '*cricket noises* 🦗', mission: '❌ MISSION FAILED',
    plusTard1: 'A FEW HOURS', plusTard2: 'LATER…', abonne: 'SUBSCRIBE 🐾', leChat: 'The cat', narrateur: '🎙️ NARRATOR', moi: '👤 ME',
  });
}

function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pickR = (r, a) => a[Math.floor(r() * a.length)];
const sampleOrdered = (r, arr, n) => { const idx = arr.map((_, i) => i).sort(() => r() - 0.5).slice(0, Math.min(n, arr.length)).sort((a, b) => a - b); return idx.map(i => arr[i]); };

/** Source du script pour une tendance donnée. */
function sourceFor(theme, lang) {
  const base = CONCEPTS.find(c => c.id === theme.id);
  if (base) return { src: lang === 'fr' ? base : EN_BASE[base.id], scenes: base.scenes, persona: base.persona };
  const extra = EXTRA_THEMES.find(x => x.id === theme.id);
  if (extra) return { src: extra[lang], scenes: extra.scenes, persona: extra.persona };
  const ev = EVENT_SCRIPTS[theme.id];
  if (ev) return { src: { hooks: [theme.hook], ...ev[lang] }, scenes: ['salon', theme.decor, theme.decor], persona: 'dramatique' };
  return null;
}
export const hasScript = (theme, lang) => !!sourceFor(theme, lang);

/**
 * Crée le projet vidéo (même format que le générateur).
 * @param o { theme, lang, nom, fur, acc, seed, stars, decor }
 */
export function makeVideo(o) {
  const r = makeRng(o.seed);
  const info = sourceFor(o.theme, o.lang); if (!info) return null;
  const { src, persona } = info;
  // Les décors de la vidéo : ceux du concept, avec le décor du tournage en premier
  const scenes = info.scenes.slice(); if (o.decor) scenes[scenes.length > 1 ? 1 : 0] = o.decor;
  const ctx = { nom: o.nom, sujet: '' };
  const viral = o.stars >= 3;
  const beats = [];
  const push = (role, line, sc) => beats.push({ id: newId(), role, s: line.s || 'chat', t: fill(line.t, ctx), e: line.e || 'neutre', sc: line.sc || sc, fx: line.fx || '', m: line.m || '', cam: line.cam || '' });
  const hook = o.theme.hook && o.theme.event ? o.theme.hook : pickR(r, src.hooks);
  push('hook', { s: 'narrateur', t: hook, e: 'choque', fx: 'boom', m: viral ? 'rayons' : '' }, scenes[0]);
  sampleOrdered(r, src.setup, o.stars >= 4 ? 2 : 1).forEach(l => push('setup', l, scenes[0]));
  sampleOrdered(r, src.escalade, o.stars >= 2 ? 3 : 2).forEach((l, i) => push('escalade', l, scenes[Math.min(1 + Math.floor(i / 2), scenes.length - 1)]));
  const pl = o.lang === 'fr' ? (PERSONAS[persona] || PERSONAS.paresseux).lignes : (PERSONA_EN[persona] || PERSONA_EN.paresseux);
  push('escalade', { s: 'chat', t: pickR(r, pl), e: (PERSONAS[persona] || PERSONAS.paresseux).emo }, scenes[Math.min(2, scenes.length - 1)]);
  push('twist', pickR(r, src.twist), scenes[scenes.length - 1]);
  push('cta', { s: 'chat', t: pickR(r, o.lang === 'fr' ? CTAS : CTAS_EN), e: 'malicieux', fx: 'pop', cam: 'rebond' }, scenes[scenes.length - 1]);
  if (viral) for (let i = beats.length - 1; i > 0; i--) if (beats[i].role !== 'cta' && wordCount(beats[i].t) > 10) beats.splice(i, 1, ...splitBeat(beats[i]));
  // Seuls les décors achetés apparaissent dans la vidéo (les autres sont remplacés par des pièces possédées)
  if (o.owned && o.owned.length) {
    const map = {}; let k = 0;
    beats.forEach(b => { if (!o.owned.includes(b.sc)) { if (!map[b.sc]) map[b.sc] = o.owned[(k++ + Math.floor(r() * o.owned.length)) % o.owned.length]; b.sc = map[b.sc]; } });
  }
  decorate(beats, { viral, rng: r });
  const music = /braquage|fantome|citrouille/.test(o.theme.id) ? 'suspense' : o.stars >= 4 ? 'phonk' : o.stars >= 2 ? 'comedie' : 'lofi';
  return { beats, nom: o.nom, fur: o.fur, acc: o.acc, viral, overlay: o.theme.titre, music };
}

/** Minutage sans voix : ~0,3 s par mot. */
export function makeTimeline(project) {
  let t = 0;
  const beats = project.beats.map((b, i) => {
    const words = parseWords(b.t);
    const dur = Math.max(1.1, words.length * 0.3 + 0.35);
    const step = (dur - 0.25) / Math.max(1, words.length);
    const r = { ...b, index: i, start: t, end: t + dur, dur, words: words.map((w, k) => ({ w: w.w, hl: w.hl, start: t + 0.08 + k * step, end: t + 0.08 + (k + 1) * step })) };
    t += dur; return r;
  });
  const sfx = beats.filter(b => b.fx && b.fx !== 'aucun').map(b => ({ t: b.start + 0.02, name: b.fx }));
  if (project.viral) sfx.push(...beats.slice(1).filter(b => !b.fx || b.fx === 'aucun').map(b => ({ t: b.start, name: 'whoosh' })));
  return { duration: t + 0.5, beats, sfx };
}

/* ---------- Babillage : un petit son par mot, selon qui parle ---------- */
const VOICE = { chat: [620, 880, 'triangle'], narrateur: [170, 210, 'sawtooth'], humain: [260, 330, 'square'] };
function babble(t, speaker, dest, k) {
  const ctx = audio.ctx; const [lo, hi, type] = VOICE[speaker] || VOICE.chat;
  const f = lo + (hi - lo) * ((Math.sin(k * 12.9898) * 43758.5453) % 1 + 1) % 1;
  const o = ctx.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (speaker === 'chat' ? 1.35 : 0.85), t + 0.09);
  const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = speaker === 'narrateur' ? 900 : 2600;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(speaker === 'chat' ? 0.16 : 0.1, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  o.connect(flt); flt.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.14);
  audio.track(o);
}

export class VideoPlayer {
  constructor(canvas) { this.canvas = canvas; this.r = new Renderer(canvas); this.playing = false; }
  /**
   * @param o { width, sound, onFrame(t, dur), onEnd() }
   */
  play(project, tl, o) {
    this.stop(true);
    this.project = project; this.tl = tl; this.o = o; this.playing = true;
    this.r.setQuality(Math.max(160, Math.round(o.width)));
    this.sound = !!o.sound;
    if (this.sound) {
      try {
        const ses = audio.openSession(); const t0 = audio.now + 0.08; this.t0 = t0;
        audio.music(project.music, t0, tl.duration, ses.music);
        tl.sfx.forEach(x => audio.sfx(x.name, t0 + x.t, ses.sfx));
        let k = 0; tl.beats.forEach(b => b.words.forEach(w => babble(t0 + w.start, b.s, ses.voice, k++)));
      } catch (e) { this.sound = false; }
    }
    this.start = performance.now();
    const loop = () => {
      if (!this.playing) return;
      const t = this.sound ? audio.now - this.t0 : (performance.now() - this.start) / 1000;
      this.r.render(Math.max(0, t), tl, project, { subMode: 'groupe' });
      if (o.onFrame) o.onFrame(t, tl.duration);
      if (t >= tl.duration) { this.stop(); if (o.onEnd) o.onEnd(); return; }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop(silent) {
    if (!this.playing) return;
    this.playing = false; cancelAnimationFrame(this.raf);
    if (this.sound) { try { audio.closeSession(); } catch (e) { /* ignore */ } }
    if (!silent && this.o && this.o.onStop) this.o.onStop();
  }
}
