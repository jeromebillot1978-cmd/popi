/**
 * Couche plateforme : SDK CrazyGames v3 (si présent), langue, sauvegarde, pubs.
 * Configuration via window.GAME_CONFIG = { ads: 'demo' | 'sdk' | 'none' } (défini dans index.html).
 */
const CFG = window.GAME_CONFIG || {};
export const P = {
  name: 'web', sdk: null, lang: 'fr',
  ads: CFG.ads || 'demo',      // 'demo' = fausse pub (site web), 'sdk' = vraies pubs, 'none' = aucune pub (Basic Launch)
  muted: false, onMute: null,
};

async function init() {
  const cg = window.CrazyGames && window.CrazyGames.SDK;
  if (cg) {
    try {
      await cg.init();
      if (cg.environment && cg.environment !== 'disabled') { P.name = 'crazygames'; P.sdk = cg; }
    } catch (e) { console.warn('CrazyGames SDK indisponible', e); }
  }
  if (P.name === 'crazygames' && P.ads === 'demo') P.ads = 'none';
  // Langue : choix du joueur > locale CrazyGames > navigateur ; anglais par défaut
  let pref = null; try { pref = localStorage.getItem('cst-lang'); } catch (e) { /* ignore */ }
  let loc = null;
  if (P.sdk) { try { loc = P.sdk.user.systemInfo.locale; } catch (e) { /* ignore */ } }
  else loc = navigator.language;
  P.lang = pref === 'fr' || pref === 'en' ? pref : (String(loc || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en');
  document.documentElement.lang = P.lang;
  if (P.sdk) { try { P.sdk.game.loadingStart(); } catch (e) { /* ignore */ } }
}
await init();

export const L = (fr, en) => (P.lang === 'fr' ? fr : en);
export function setLang(l) { try { localStorage.setItem('cst-lang', l); } catch (e) { /* ignore */ } location.reload(); }

/* ---------- Sauvegarde (module Data de CrazyGames, sinon localStorage) ---------- */
export function load(key) {
  try { if (P.sdk && P.sdk.data) return P.sdk.data.getItem(key); } catch (e) { /* ignore */ }
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
export function store(key, val) {
  try { if (P.sdk && P.sdk.data) { P.sdk.data.setItem(key, val); return; } } catch (e) { /* ignore */ }
  try { localStorage.setItem(key, val); } catch (e) { /* ignore */ }
}
export function erase(key) {
  try { if (P.sdk && P.sdk.data) P.sdk.data.removeItem(key); } catch (e) { /* ignore */ }
  try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
}

/* ---------- Événements de jeu ---------- */
let playing = false;
export function loadingDone() { if (P.sdk) { try { P.sdk.game.loadingStop(); } catch (e) { /* ignore */ } } }
export function gameplayStart() { if (playing) return; playing = true; if (P.sdk) { try { P.sdk.game.gameplayStart(); } catch (e) { /* ignore */ } } }
export function gameplayStop() { if (!playing) return; playing = false; if (P.sdk) { try { P.sdk.game.gameplayStop(); } catch (e) { /* ignore */ } } }
export function happytime() { if (P.sdk) { try { P.sdk.game.happytime(); } catch (e) { /* ignore */ } } }

/* ---------- Pubs ---------- */
export const adsOn = () => P.ads !== 'none';
let busy = false, lastMidgame = Date.now();
function mute(on) { P.muted = on; if (P.onMute) P.onMute(on); }

/** Pub récompensée. Résout true si la récompense doit être donnée. */
export async function rewarded(showDemo) {
  if (busy || P.ads === 'none') return false;
  busy = true;
  try {
    if (P.ads === 'sdk' && P.sdk) {
      return await new Promise((res) => {
        P.sdk.ad.requestAd('rewarded', {
          adStarted: () => { mute(true); gameplayStop(); },
          adFinished: () => { mute(false); gameplayStart(); res(true); },
          adError: () => { mute(false); gameplayStart(); res(false); },
        });
      });
    }
    const bridge = window.bridge;
    if (bridge && bridge.advertisement && bridge.advertisement.showRewarded) {
      return await new Promise((res) => {
        let ok = false;
        const h = (st) => { if (st === 'rewarded') ok = true; if (st === 'closed' || st === 'failed') { bridge.advertisement.off?.(bridge.EVENT_NAME.REWARDED_STATE_CHANGED, h); res(ok); } };
        bridge.advertisement.on(bridge.EVENT_NAME.REWARDED_STATE_CHANGED, h);
        bridge.advertisement.showRewarded();
      });
    }
    return await showDemo();
  } finally { busy = false; }
}

/** Pub de pause (midgame), au maximum toutes les 3 minutes, seulement avec les vraies pubs. */
export function midgame() {
  if (P.ads !== 'sdk' || !P.sdk || busy || Date.now() - lastMidgame < 180000) return;
  lastMidgame = Date.now(); busy = true;
  P.sdk.ad.requestAd('midgame', {
    adStarted: () => { mute(true); gameplayStop(); },
    adFinished: () => { mute(false); gameplayStart(); busy = false; },
    adError: () => { mute(false); gameplayStart(); busy = false; },
  });
}
