/**
 * Chatastrophe Studio Tycoon
 * Dirige une agence de créateurs de contenu… composée de chats.
 * Réutilise le chat dessiné, les décors et les bruitages du générateur Chatastrophe Studio.
 */
import { P, L, setLang, load, store, erase, loadingDone, gameplayStart, gameplayStop, happytime, adsOn, rewarded, midgame } from './platform.js';
import { drawCat, heart, star } from '../js/cat.js';
import { drawScene, setSceneScale, W, H, SCENE_TEXT } from '../js/scenes.js';
import { audio } from '../js/audio.js';
import { CONCEPTS, SCENES as SCENE_LABELS } from '../js/data.js';
import { VideoPlayer, makeVideo, makeTimeline, setVideoLang } from './video.js';
import { EXTRA_THEMES } from './scripts.js';

setVideoLang(P.lang);
if (P.lang === 'en') { SCENE_TEXT.tribunal = 'SUPREME COURT OF KIBBLE'; SCENE_TEXT.gym = 'NO NAP = NO GAINS'; }

const $ = (s) => document.querySelector(s);
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const now = () => Date.now();
const PCT = L(' %', '%');

/* =====================================================================
   DONNÉES
   ===================================================================== */
const RARITY = {
  commun:     { label: L('Commun', 'Common'),         col: '#9AA3B2' },
  rare:       { label: 'Rare',                         col: '#3DA5FF' },
  epique:     { label: L('Épique', 'Epic'),           col: '#B05CFF' },
  legendaire: { label: L('Légendaire', 'Legendary'),  col: '#FFB020' },
  mythique:   { label: L('Mythique', 'Mythic'),       col: '#FF3DA0' },
};
const RAR_ORDER = ['commun', 'rare', 'epique', 'legendaire', 'mythique'];

// bonus : views (vues), coins (pièces), speed (vitesse de tournage), quality (qualité)
const CATS = [
  { id: 'moustache',  nom: L('Moustache', 'Whiskers'), r: 'commun', fur: 'roux', acc: {}, emo: 'malicieux', bonus: { views: 0.10 }, desc: L('Le fondateur de l’agence.', 'The founder of the agency.') },
  { id: 'pantoufle',  nom: L('Pantoufle', 'Slipper'), r: 'commun', fur: 'gris', acc: { tete: 'bonnet_nuit' }, emo: 'dodo', bonus: { speed: 0.06 } },
  { id: 'biscotte',   nom: L('Biscotte', 'Biscuit'), r: 'commun', fur: 'blanc', acc: { cou: 'bavoir' }, emo: 'gourmand', bonus: { coins: 0.10 } },
  { id: 'grisou',     nom: L('Grisou le Grincheux', 'Grumpy Grey'), r: 'commun', fur: 'tabby', acc: { cou: 'cravate' }, emo: 'suspicieux', bonus: { quality: 0.08 } },
  { id: 'influenceur',nom: L('Chat Influenceur', 'Influencer Cat'), r: 'rare', fur: 'siamois', acc: { visage: 'lunettes_soleil' }, emo: 'fier', bonus: { views: 0.25 } },
  { id: 'chef',       nom: L('Chat Chef', 'Chef Cat'), r: 'rare', fur: 'tabby', acc: { tete: 'toque' }, emo: 'gourmand', bonus: { coins: 0.22 } },
  { id: 'coach',      nom: L('Chat Coach', 'Coach Cat'), r: 'rare', fur: 'gris', acc: { tete: 'bandeau' }, emo: 'rire', bonus: { speed: 0.14 } },
  { id: 'savant',     nom: L('Chat Savant', 'Professor Cat'), r: 'rare', fur: 'blanc', acc: { visage: 'lunettes_rondes', cou: 'noeud_pap' }, emo: 'malicieux', bonus: { quality: 0.18 } },
  { id: 'ninja',      nom: L('Chat Ninja', 'Ninja Cat'), r: 'epique', fur: 'noir', acc: { visage: 'masque', tete: 'bonnet' }, emo: 'suspicieux', bonus: { speed: 0.22, quality: 0.1 } },
  { id: 'pirate',     nom: L('Chat Pirate', 'Pirate Cat'), r: 'epique', fur: 'calico', acc: { tete: 'pirate', cou: 'chaine_or' }, emo: 'malicieux', bonus: { coins: 0.45 } },
  { id: 'dj',         nom: L('Chat DJ', 'DJ Cat'), r: 'epique', fur: 'gris', acc: { tete: 'casque_dj', visage: 'lunettes_soleil' }, emo: 'rire', bonus: { views: 0.5 } },
  { id: 'president',  nom: L('Chat Président', 'President Cat'), r: 'legendaire', fur: 'blanc', acc: { tete: 'haut_de_forme', cou: 'echarpe' }, emo: 'fier', bonus: { views: 0.4, coins: 0.6 } },
  { id: 'milliardaire', nom: L('Chat Milliardaire', 'Billionaire Cat'), r: 'legendaire', fur: 'tabby', acc: { tete: 'haut_de_forme', visage: 'monocle', cou: 'chaine_or' }, emo: 'fier', bonus: { coins: 1.2 } },
  { id: 'superstar',  nom: L('Chat Superstar', 'Superstar Cat'), r: 'legendaire', fur: 'siamois', acc: { tete: 'couronne', visage: 'lunettes_soleil' }, emo: 'amour', bonus: { views: 1.0, quality: 0.2 } },
  { id: 'cosmique',   nom: L('Chat Cosmique', 'Cosmic Cat'), r: 'mythique', fur: 'noir', acc: { tete: 'casque_espace' }, emo: 'choque', bonus: { views: 1.5, coins: 1.0, quality: 0.3 } },
  { id: 'galactique', nom: L('Chat Galactique', 'Galactic Cat'), r: 'mythique', fur: 'calico', acc: { tete: 'cornes_cosmiques', cou: 'chaine_or' }, emo: 'malicieux', bonus: { views: 1.2, speed: 0.25, coins: 1.2 } },
  { id: 'caramel',    nom: 'Caramel', r: 'commun', fur: 'roux', acc: { cou: 'noeud_pap' }, emo: 'rire', bonus: { views: 0.08, coins: 0.05 } },
  { id: 'flocon',     nom: L('Flocon', 'Snowflake'), r: 'commun', fur: 'blanc', acc: { tete: 'bonnet' }, emo: 'amour', bonus: { speed: 0.05, quality: 0.05 } },
  { id: 'detective',  nom: L('Chat Détective', 'Detective Cat'), r: 'rare', fur: 'tabby', acc: { visage: 'monocle', cou: 'cravate' }, emo: 'suspicieux', bonus: { quality: 0.22 } },
  { id: 'gamer',      nom: L('Chat Gamer', 'Gamer Cat'), r: 'rare', fur: 'noir', acc: { visage: 'lunettes_rondes', tete: 'bandeau' }, emo: 'rire', bonus: { speed: 0.12, views: 0.1 } },
  { id: 'magicien',   nom: L('Chat Magicien', 'Magician Cat'), r: 'epique', fur: 'siamois', acc: { tete: 'haut_de_forme', cou: 'noeud_pap' }, emo: 'malicieux', bonus: { views: 0.35, quality: 0.15 } },
  { id: 'rockstar',   nom: L('Chat Rockstar', 'Rockstar Cat'), r: 'epique', fur: 'calico', acc: { visage: 'lunettes_soleil', cou: 'chaine_or', tete: 'bandeau' }, emo: 'rire', bonus: { views: 0.55, coins: 0.1 } },
  { id: 'empereur',   nom: L('Chat Empereur', 'Emperor Cat'), r: 'legendaire', fur: 'roux', acc: { tete: 'couronne', cou: 'echarpe' }, emo: 'fier', bonus: { coins: 0.9, views: 0.5 } },
  { id: 'astral',     nom: L('Chat Astral', 'Astral Cat'), r: 'mythique', fur: 'siamois', acc: { tete: 'aureole', cou: 'chaine_or' }, emo: 'amour', bonus: { views: 1.3, quality: 0.4, coins: 0.8 } },
  // Chats d'événement
  { id: 'perenoel',   nom: L('Chat Père Noël', 'Santa Cat'), r: 'legendaire', fur: 'roux', acc: { tete: 'bonnet_noel', cou: 'noeud_pap' }, emo: 'rire', bonus: { views: 0.8, coins: 0.8 }, event: 'noel' },
  { id: 'sorcier',    nom: L('Chat Sorcier', 'Wizard Cat'), r: 'legendaire', fur: 'noir', acc: { tete: 'chapeau_sorciere' }, emo: 'malicieux', bonus: { views: 0.6, quality: 0.4 }, event: 'halloween' },
  { id: 'surfeur',    nom: L('Chat Surfeur', 'Surfer Cat'), r: 'legendaire', fur: 'roux', acc: { tete: 'chapeau_paille', visage: 'lunettes_soleil' }, emo: 'rire', bonus: { views: 0.7, speed: 0.2 }, event: 'ete' },
  { id: 'cupidon',    nom: L('Chat Cupidon', 'Cupid Cat'), r: 'legendaire', fur: 'blanc', acc: { tete: 'aureole', cou: 'noeud_pap' }, emo: 'amour', bonus: { views: 0.9, coins: 0.5 }, event: 'valentin' },
];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const BONUS_TXT = { views: L('vues', 'views'), coins: L('pièces', 'coins'), speed: L('vitesse', 'speed'), quality: L('qualité', 'quality') };

const EVENTS = {
  noel: { nom: L('Noël', 'Christmas'), emoji: '🎄', cat: 'perenoel', test: (m, d) => (m === 12) || (m === 1 && d <= 6), fx: 'neige',
    themes: [
      { id: 'ev_sapin', titre: L('Mon chat contre le sapin de Noël', 'My cat vs. the Christmas tree'), emoji: '🎄', decor: 'salon', hook: L('POV : {nom} a vu le *sapin*. Le sapin n’a pas survécu.', 'POV: {nom} saw the *tree*. The tree did not survive.') },
      { id: 'ev_cadeaux', titre: L('Mon chat ouvre TOUS les cadeaux', 'My cat opens ALL the presents'), emoji: '🎁', decor: 'salon', hook: L('Les cadeaux étaient pour toute la famille. {nom} n’était *pas d’accord*.', 'The presents were for the whole family. {nom} *disagreed*.') },
      { id: 'ev_traineau', titre: L('Mon chat remplace le Père Noël', 'My cat replaces Santa'), emoji: '🎅', decor: 'nuit', hook: L('Cette année, les cadeaux sont livrés par *{nom}*. En retard.', 'This year, presents are delivered by *{nom}*. Late.') },
    ] },
  halloween: { nom: 'Halloween', emoji: '🎃', cat: 'sorcier', test: (m, d) => (m === 10 && d >= 15) || (m === 11 && d <= 5), fx: 'chauves',
    themes: [
      { id: 'ev_citrouille', titre: L('Mon chat a peur de la citrouille', 'My cat is scared of the pumpkin'), emoji: '🎃', decor: 'nuit', hook: L('{nom} contre une *citrouille*. Qui gagne ?', '{nom} vs. a *pumpkin*. Who wins?') },
      { id: 'ev_fantome', titre: L('Mon chat chasse les fantômes', 'My cat hunts ghosts'), emoji: '👻', decor: 'chambre', hook: L('Il fixe le mur depuis 3 heures. Il *sait* quelque chose.', 'He has been staring at the wall for 3 hours. He *knows* something.') },
      { id: 'ev_bonbons', titre: L('Mon chat vole tous les bonbons', 'My cat steals all the candy'), emoji: '🍬', decor: 'cuisine', hook: L('Des bonbons ou un *sort*. {nom} a choisi les deux.', 'Trick or *treat*. {nom} chose both.') },
    ] },
  valentin: { nom: L('Saint-Valentin', 'Valentine’s Day'), emoji: '💘', cat: 'cupidon', test: (m, d) => m === 2 && d <= 20, fx: 'coeurs',
    themes: [
      { id: 'ev_rdv', titre: L('Le premier rendez-vous de mon chat', 'My cat’s first date'), emoji: '💘', decor: 'restaurant', hook: L('{nom} a un *rendez-vous*. Il a mangé le bouquet.', '{nom} has a *date*. He ate the bouquet.') },
      { id: 'ev_lettre', titre: L('Mon chat écrit une lettre d’amour', 'My cat writes a love letter'), emoji: '💌', decor: 'chambre', hook: L('Chère gamelle, je t’*aime*.', 'Dear food bowl, I *love* you.') },
    ] },
  ete: { nom: L('Été', 'Summer'), emoji: '☀️', cat: 'surfeur', test: (m, d) => (m === 6 && d >= 21) || m === 7 || m === 8, fx: 'soleil',
    themes: [
      { id: 'ev_plage', titre: L('Mon chat découvre la mer', 'My cat discovers the sea'), emoji: '🌊', decor: 'plage', hook: L('La tête de {nom} quand il voit *toute cette eau*.', '{nom}’s face when he sees *all that water*.') },
      { id: 'ev_glace', titre: L('Mon chat contre une glace', 'My cat vs. an ice cream'), emoji: '🍦', decor: 'plage', hook: L('Il a goûté la glace. Il a *regretté*. Il a recommencé.', 'He tasted the ice cream. He *regretted* it. He did it again.') },
    ] },
};

const DECOR_EN = { salon: '🛋️ Living room', chambre: '🛏️ Bedroom', cuisine: '🍳 Kitchen', bureau: '💼 Office', studio: '📱 Influencer studio', restaurant: '🍽️ Restaurant', plage: '🏝️ Beach', salle_sport: '🏋️ Gym', nuit: '🌙 City at night', labo: '🧪 Laboratory', internet: '💻 The Internet', tribunal: '⚖️ Courtroom', palais: '🏛️ Presidential palace', coffre: '💰 Vault', espace: '🚀 Space' };
const DECORS = [
  ['salon', 0], ['chambre', 150], ['cuisine', 350], ['bureau', 800], ['studio', 1800], ['restaurant', 4000],
  ['plage', 9000], ['salle_sport', 20000], ['nuit', 60000], ['labo', 250000], ['internet', 1e6],
  ['tribunal', 5e6], ['palais', 2.5e7], ['coffre', 1.2e8], ['espace', 6e8],
].map(([id, cost]) => ({ id, cost, label: L(SCENE_LABELS[id] || id, DECOR_EN[id] || id) }));
const DECOR = Object.fromEntries(DECORS.map(d => [d.id, d]));

const EFFECTS = {
  confettis: L('🎉 Confettis', '🎉 Confetti'), paillettes: L('✨ Paillettes', '✨ Glitter'), coeurs: L('💖 Pluie de cœurs', '💖 Heart rain'),
  eclairs: L('⚡ Éclairs', '⚡ Lightning'), arcenciel: L('🌈 Arc-en-ciel', '🌈 Rainbow'), etoiles: L('⭐ Étoiles filantes', '⭐ Shooting stars'),
};
const SKINS = {
  couronne: L('👑 Couronne', '👑 Crown'), pirate: L('🏴‍☠️ Chapeau pirate', '🏴‍☠️ Pirate hat'), casque_dj: L('🎧 Casque DJ', '🎧 DJ headphones'), toque: L('👨‍🍳 Toque', '👨‍🍳 Chef’s hat'),
  haut_de_forme: L('🎩 Haut-de-forme', '🎩 Top hat'), chapeau_paille: L('👒 Chapeau de paille', '👒 Straw hat'), bonnet_noel: L('🎅 Bonnet de Noël', '🎅 Santa hat'),
  chapeau_sorciere: L('🧙 Chapeau de sorcière', '🧙 Witch hat'), aureole: L('😇 Auréole', '😇 Halo'), casque_espace: L('🚀 Casque spatial', '🚀 Space helmet'),
};

const UPGRADES = {
  camera:  { nom: L('Caméra', 'Camera'), emoji: '📷', base: 30, grow: 1.55, max: 25,
    tiers: [[0, L('Smartphone basique', 'Basic smartphone')], [2, L('Smartphone récent', 'New smartphone')], [5, L('Caméra HD', 'HD camera')], [10, L('Caméra 4K', '4K camera')], [16, L('Caméra cinéma', 'Cinema camera')], [22, L('Caméra holographique', 'Holographic camera')]],
    eff: (l) => L(`Qualité +${Math.round(l * 20)} %`, `Quality +${Math.round(l * 20)}%`) },
  micro:   { nom: L('Voix & micro', 'Voices & mic'), emoji: '🎙️', base: 60, grow: 1.6, max: 12,
    voices: L(['Voix de base', 'Narrateur viral', 'Chat drôle', 'Mamie', 'Robot', 'Sarcastique', 'Cowboy', 'Théâtrale', 'Perroquet', 'Dramatique', 'Présentateur', 'Génie absurde', 'Voix d’or'],
      ['Basic voice', 'Viral narrator', 'Funny cat', 'Grandma', 'Robot', 'Sarcastic', 'Cowboy', 'Theatrical', 'Parrot', 'Dramatic', 'TV host', 'Absurd genius', 'Golden voice']),
    eff: (l) => L(`Vues +${Math.round(l * 12)} %`, `Views +${Math.round(l * 12)}%`) },
  lumiere: { nom: L('Éclairage', 'Lighting'), emoji: '💡', base: 100, grow: 1.6, max: 20,
    tiers: [[0, L('Lampe de chevet', 'Bedside lamp')], [1, 'Ring light'], [4, 'Softbox'], [9, L('Projecteurs studio', 'Studio spotlights')], [15, L('Plateau de cinéma', 'Film set')]],
    eff: (l) => L(`Qualité +${Math.round(l * 10)} %, vues +${Math.round(l * 5)} %`, `Quality +${Math.round(l * 10)}%, views +${Math.round(l * 5)}%`) },
  montage: { nom: L('Logiciel de montage', 'Editing software'), emoji: '✂️', base: 80, grow: 1.65, max: 15,
    tiers: [[0, L('Appli gratuite', 'Free app')], [2, L('Montage pro', 'Pro editor')], [6, L('Effets spéciaux', 'Special effects')], [11, L('IA de montage', 'AI editor')]],
    eff: (l) => L(`Tournage −${Math.round((1 - Math.pow(0.9, l)) * 100)} % de temps`, `Filming time −${Math.round((1 - Math.pow(0.9, l)) * 100)}%`) },
};

const STUDIOS = [
  { nom: L('Chambre d’ado', 'Teen bedroom'), slots: 1, cost: 0 },
  { nom: L('Coin studio', 'Studio corner'), slots: 2, cost: 500 },
  { nom: L('Studio pro', 'Pro studio'), slots: 3, cost: 15000, note: L('Débloque les sponsors', 'Unlocks sponsors') },
  { nom: L('Agence d’influenceurs', 'Influencer agency'), slots: 4, cost: 5e6 },
  { nom: L('Siège mondial', 'World headquarters'), slots: 5, cost: 1e9, note: L('Débloque la Chaîne mondiale', 'Unlocks the Global Channel') },
];

const PLATFORMS = [
  { id: 'miaoutok',   nom: L('Miaouly', 'Meowly'),         emoji: '🎵', reach: 1.0, subs: 0,      cost: 0 },
  { id: 'chatube',    nom: L('RonronStream', 'PurrStream'),         emoji: '▶️', reach: 0.7, subs: 200,    cost: 400 },
  { id: 'instapatte', nom: L('PatteSnap', 'PawSnap'),      emoji: '📸', reach: 0.8, subs: 2000,   cost: 4000 },
  { id: 'twitchat',   nom: 'CatCast Live',                  emoji: '🎮', reach: 1.0, subs: 20000,  cost: 3e5 },
  { id: 'mondiale',   nom: L('Chaîne mondiale', 'Global Channel'), emoji: '🌍', reach: 2.5, subs: 1e6, cost: 5e8, studio: 4 },
];

const RANKS = [[0, L('🐣 Débutant', '🐣 Beginner')], [100, L('📱 Créateur', '📱 Creator')], [1000, L('⭐ Star montante', '⭐ Rising star')], [10000, L('🔥 Influenceur', '🔥 Influencer')], [100000, L('💎 Célébrité', '💎 Celebrity')], [1e6, L('👑 Légende mondiale', '👑 World legend')], [1e7, L('🌌 Chat le plus célèbre de l’univers', '🌌 Most famous cat in the universe')]];

const CHESTS = {
  bronze: { nom: L('Coffre Bronze', 'Bronze Chest'), emoji: '🎁', coins: 2, cards: 1, w: { commun: 80, rare: 18, epique: 2 }, cosm: 0.1 },
  argent: { nom: L('Coffre Argent', 'Silver Chest'), emoji: '🎁', coins: 5, cards: 2, w: { commun: 55, rare: 34, epique: 10, legendaire: 1 }, cosm: 0.35 },
  or:     { nom: L('Coffre Or', 'Gold Chest'),       emoji: '🎁', coins: 12, cards: 3, w: { commun: 28, rare: 40, epique: 23, legendaire: 8, mythique: 1 }, cosm: 0.7 },
  event:  { nom: L('Coffre Festif', 'Festive Chest'), emoji: '🎁', coins: 8, cards: 2, w: { commun: 35, rare: 40, epique: 20, legendaire: 5 }, cosm: 0.6, eventCat: 0.25 },
};

const BRANDS = L(
  [['🥫', 'Croquettes Royal-Miaou'], ['🧴', 'Litière Fraîcheur+'], ['🪵', 'Griffoir Deluxe'], ['🍗', 'Pâtée Gourmet'], ['🪶', 'Plumes & Co'], ['🛏️', 'Panier Nuage'], ['🧶', 'Pelotes Folles'], ['🐟', 'Thon Premium']],
  [['🥫', 'Royal Meow Kibble'], ['🧴', 'FreshPaws Litter'], ['🪵', 'Deluxe Scratcher'], ['🍗', 'Gourmet Feast'], ['🪶', 'Feathers & Co'], ['🛏️', 'Cloud Basket'], ['🧶', 'Crazy Yarn'], ['🐟', 'Premium Tuna']]);

const HYPE = [1, 1.3, 1.7];
const MGS = {
  shot: ['📸', L('Prise de vue', 'Photo shoot'), L('Clique (ou Espace) quand le curseur est dans la zone verte. 3 photos !', 'Click (or press Space) when the cursor is in the green zone. 3 shots!')],
  edit: ['🎬', L('Montage', 'Editing'), L('Touche les clips quand ils arrivent sur la ligne (ou touches ← ↓ →).', 'Tap the clips when they reach the line (or use ← ↓ →).')],
  trend: ['🔥', L('Tendance', 'Trending'), L('Attrape les bons hashtags 💖, évite les mauvais ☠️ !', 'Catch the good hashtags 💖, avoid the bad ones ☠️!')],
  casting: ['🃏', 'Casting', L('Retrouve les paires de chats. Le plus vite possible !', 'Match the pairs of cats. As fast as you can!')],
  likes: ['👍', 'Likes', L('Déplace le téléphone pour attraper les likes, évite les 👎 (souris, doigt ou ← →).', 'Move the phone to catch the likes, avoid the 👎 (mouse, finger or ← →).')],
};
const COMMENTS = L(['😂😂😂', 'MDR', 'Mon chat fait pareil', 'PARTIE 2 !!', 'Je suis mort 💀', 'Le meilleur chat du monde', 'Abonné direct', '😹😹', 'Il a pas tort', 'Encore !', 'J’ai pleuré de rire', 'Ce chat est un génie'],
  ['😂😂😂', 'LMAO', 'My cat does the same', 'PART 2!!', 'I’m dead 💀', 'Best cat ever', 'Subscribed instantly', '😹😹', 'He’s not wrong', 'More!', 'I cried laughing', 'This cat is a genius']);
const EMO_CYCLE = ['malicieux', 'choque', 'rire', 'fier', 'gourmand', 'panique', 'amour', 'suspicieux', 'colere'];
const MAX_OFFLINE = 2 * 3600;

// Tendances : les concepts du générateur (FR) avec leur version anglaise
const EN_THEMES = {
  president: ['My cat becomes president', ['POV: your cat just got *elected president*.', 'My cat won the election. With *100%* of the kibble vote.']],
  restaurant: ['My cat opens a restaurant', ['My cat opened a restaurant. The customers *never* came back.']],
  patron: ['My cat replaces my boss', ['My cat replaced my boss. I *miss* the old one.']],
  internet: ['My cat discovers the Internet', ['My cat discovered the Internet. We have *lost control*.']],
  travailler: ['My cat tries to work', ['My cat tried to work. It lasted *three seconds*.']],
  vacances: ['My cat goes on vacation', ['My cat is going on vacation. *Without me.*']],
  influenceur: ['My cat becomes an influencer', ['My cat became an influencer. He *blocked* me.']],
  loto: ['My cat wins the lottery', ['My cat won the *lottery*. He doesn’t recognize me anymore.']],
  entretien: ['My cat goes to a job interview', ['My cat has a *job interview*. The recruiter is crying.']],
  braquage: ['My cat plans a heist', ['My cat planned the *heist of the century*. The target: the fridge.']],
  crypto: ['My cat launches a cryptocurrency', ['My cat launched his own *crypto*: MeowCoin.']],
  tribunal: ['My cat goes to court', ['My cat is *on trial*. Accused of knocking over 400 glasses.']],
  chiot: ['My cat meets the new puppy', ['New puppy. My cat called *his lawyer*.']],
  sport: ['My cat starts working out', ['My cat started *working out*. He lasted four seconds.']],
  service_client: ['My cat calls customer service', ['My cat called *customer service*. Nobody came out unharmed.']],
  rendez_vous: ['My cat goes on a first date', ['My cat has a *first date*. It’s a disaster.']],
};
const BASE_THEMES = CONCEPTS.map(c => ({
  id: c.id, emoji: c.emoji, decor: c.scenes.find(x => x !== 'salon') || c.scenes[0],
  titre: P.lang === 'en' && EN_THEMES[c.id] ? EN_THEMES[c.id][0] : c.titre,
  hooks: P.lang === 'en' ? (EN_THEMES[c.id] ? EN_THEMES[c.id][1] : [c.titre]) : c.hooks,
})).filter(t => P.lang === 'fr' || EN_THEMES[t.id])
  .concat(EXTRA_THEMES.map(x => ({ id: x.id, emoji: x.emoji, decor: x.decor, titre: x[P.lang].titre, hooks: x[P.lang].hooks })));

/* =====================================================================
   ÉTAT & SAUVEGARDE
   ===================================================================== */
const SAVE_KEY = 'chatastrophe-tycoon-v1';
let noSave = false;
function freshState() {
  return {
    v: 1, coins: 40, views: 0, subs: 0, videosMade: 0,
    up: { camera: 0, micro: 0, lumiere: 0, montage: 0 }, studio: 0,
    platforms: ['miaoutok'],
    cats: { moustache: { lvl: 1, cards: 0 } }, team: ['moustache'],
    decors: ['salon'], effects: [], effect: null, skins: [], skin: null,
    chests: [{ type: 'bronze' }], nextChestAt: now() + 180000,
    videos: [], prod: null, ready: null,
    trends: [], trendsAt: 0, sel: 0,
    missions: [], missionsDone: 0,
    sponsor: null, offers: [], offersAt: 0,
    guest: null, guestCd: 0,
    lastSeen: now(), sound: true, tuto: 0,
    stats: { viral: 0, minigames: 0, chests: 0, bestViews: 0, maxSubs: 0, played: 0 },
    daily: { last: null, streak: 0 }, ach: {}, season: 0, stars: 0, autoplay: true,
  };
}
let S;
try { S = Object.assign(freshState(), JSON.parse(load(SAVE_KEY) || 'null') || {}); } catch (e) { S = freshState(); }
const langChanged = S.lang && S.lang !== P.lang; S.lang = P.lang;
S.stats = { ...freshState().stats, ...S.stats }; S.daily = S.daily || { last: null, streak: 0 }; S.ach = S.ach || {};
function save() { if (noSave) return; S.lastSeen = now(); store(SAVE_KEY, JSON.stringify(S)); }

/* =====================================================================
   CALCULS
   ===================================================================== */
const fmt = (n) => {
  n = Math.floor(n || 0);
  if (n < 1000) return String(n);
  const u = ['k', 'M', 'Md', 'T', 'Qa', 'Qi']; let i = -1;
  let x = n; while (x >= 1000 && i < u.length - 1) { x /= 1000; i++; }
  let str = x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
  if (str.includes('.')) str = str.replace(/0+$/, '').replace(/\.$/, '');
  return P.lang === 'fr' ? str.replace('.', ',') + ' ' + u[i] : str + ['K', 'M', 'B', 'T', 'Qa', 'Qi'][i];
};
const fmtTime = (s) => { s = Math.max(0, Math.ceil(s)); const m = Math.floor(s / 60); return m ? `${m}${L(' min ', 'm ')}${String(s % 60).padStart(2, '0')}${L('', 's')}` : `${s}${L(' s', 's')}`; };

function currentEvent() {
  const q = new URLSearchParams(location.search).get('event');
  if (q && EVENTS[q]) return q;
  const d = new Date(); const m = d.getMonth() + 1, day = d.getDate();
  return Object.keys(EVENTS).find(k => EVENTS[k].test(m, day)) || null;
}
const EVENT = currentEvent();

const slots = () => STUDIOS[S.studio].slots;
function activeTeam() {
  const t = S.team.filter(id => S.cats[id]).slice(0, slots());
  if (S.guest && S.guest.until > now() && !t.includes(S.guest.id)) t.push(S.guest.id);
  return t;
}
const starCat = () => CAT[S.team[0]] || CAT.moustache;
function catBonus(id) {
  const def = CAT[id]; const lvl = (S.cats[id] && S.cats[id].lvl) || 1;
  const m = 1 + 0.25 * (lvl - 1); const out = {};
  for (const k in def.bonus) out[k] = def.bonus[k] * m;
  return out;
}
function bonuses() {
  const b = { views: 0, coins: 0, speed: 0, quality: 0 };
  for (const id of activeTeam()) { const cb = catBonus(id); for (const k in cb) b[k] += cb[k]; }
  b.views += 0.04 * (S.decors.length - 1) + 0.03 * S.effects.length + 0.02 * S.skins.length;
  b.views += 0.12 * S.up.micro + 0.05 * S.up.lumiere;
  if (S.sponsor) b.coins += 0.3;
  b.speed = Math.min(0.6, b.speed);
  b.pm = 1 + 0.1 * (S.stars || 0);
  return b;
}
const reach = () => S.platforms.reduce((a, id) => a + (PLATFORMS.find(p => p.id === id)?.reach || 0), 0);
const baseQuality = (b = bonuses()) => 1 + 0.2 * S.up.camera + 0.1 * S.up.lumiere + b.quality;
const prodDuration = (b = bonuses()) => Math.max(3, 18 * Math.pow(0.9, S.up.montage) * (1 - b.speed));
const starsOf = (q) => clamp(Math.floor(1 + Math.log(q) / Math.log(1.6)), 1, 5);
function passiveRate() {
  const b = bonuses();
  const v = S.subs * 0.01 * (1 + b.views) * reach() * b.pm;
  return { views: v, coins: v * 0.2 * (1 + b.coins), subs: 0 };
}
const upCost = (k) => Math.ceil(UPGRADES[k].base * Math.pow(UPGRADES[k].grow, S.up[k]));
function tierName(k) {
  const u = UPGRADES[k]; const l = S.up[k];
  if (u.voices) return u.voices[Math.min(l, u.voices.length - 1)];
  let n = u.tiers[0][1]; for (const [lv, nm] of u.tiers) if (l >= lv) n = nm; return n;
}
const rankName = () => { let r = RANKS[0][1]; for (const [s, n] of RANKS) if (S.subs >= s) r = n; return r; };
const incomeRef = () => { const b = bonuses(); return Math.max(25, (60 + S.subs * 0.5) * 0.2 * Math.pow(baseQuality(b), 0.85) * reach() * (1 + b.views) * (1 + b.coins) * b.pm * b.pm); };

/* =====================================================================
   SON
   ===================================================================== */
function sfx(name) { if (!S.sound) return; try { audio.sfx(name); } catch (e) { /* ignore */ } }

/* =====================================================================
   PUBLICITÉS RÉCOMPENSÉES (Playgama / CrazyGames si présents, sinon démo)
   ===================================================================== */
function demoAd() {
  return new Promise((res) => {
    let n = 3;
    openModal(`<div class="adscreen"><h2>📺 ${L('Publicité', 'Advertisement')}</h2><p>${L('Emplacement de pub récompensée (démo)', 'Rewarded ad placeholder (demo)')}</p><div class="cd" id="adcd">${n}</div></div>`, false);
    const iv = setInterval(() => { n--; const el = $('#adcd'); if (el) el.textContent = n; if (n <= 0) { clearInterval(iv); closeModal(); res(true); } }, 1000);
  });
}
const Ads = { rewarded: () => rewarded(demoAd) };
P.onMute = (on) => { try { audio.ensure(); audio.master.gain.value = on ? 0 : 0.9; } catch (e) { /* ignore */ } };

/* =====================================================================
   TENDANCES, TOURNAGE, PUBLICATION
   ===================================================================== */
function rollTrends() {
  const pool = [...BASE_THEMES];
  const out = [];
  if (EVENT) out.push({ ...pick(EVENTS[EVENT].themes), event: true, hype: 2 });
  while (out.length < 3) {
    const t = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    out.push({ id: t.id, titre: t.titre, emoji: t.emoji, decor: t.decor, hook: pick(t.hooks), hype: Math.random() < 0.15 ? 2 : Math.random() < 0.45 ? 1 : 0 });
  }
  S.trends = out.sort(() => Math.random() - 0.5); S.trendsAt = now() + 120000; S.sel = 0;
}

function startProduction() {
  if (S.prod || S.ready) return;
  const t = S.trends[S.sel]; if (!t) return;
  const decorMatch = S.decors.includes(t.decor);
  S.prod = { theme: t, decor: decorMatch ? t.decor : (S.decors[S.decors.length - 1] || 'salon'), decorMatch, p: 0, dur: S.videosMade === 0 ? 8 : prodDuration(), games: {}, mgs: S.videosMade === 0 ? ['shot', 'likes', 'trend'] : Object.keys(MGS).sort(() => Math.random() - 0.5).slice(0, 3), mult: 1, emo: 'malicieux', emoT: 0 };
  player.stop();
  sfx('roulement');
  if (S.tuto === 0) S.tuto = 1;
  dirtyActions();
}

function finishProduction() {
  const pr = S.prod; if (!pr) return;
  const q = baseQuality() * pr.mult;
  S.ready = { theme: pr.theme, decor: pr.decor, decorMatch: pr.decorMatch, q, stars: starsOf(q) };
  S.prod = null;
  sfx('ding');
  if (S.tuto === 1) S.tuto = 2;
  dirtyActions();
}

function publish() {
  const r = S.ready; if (!r) return;
  const b = bonuses();
  let views = (60 + S.subs * 0.5) * Math.pow(r.q, 0.85) * reach() * (1 + b.views) * HYPE[r.theme.hype || 0]
    * (r.decorMatch ? 1.5 : 1) * (r.theme.event ? 1.25 : 1) * rand(0.85, 1.2) * b.pm;
  const viralChance = 0.04 + 0.01 * S.effects.length + 0.02 * (r.theme.hype || 0) + (r.stars >= 5 ? 0.03 : 0);
  const viral = Math.random() < viralChance;
  if (viral) views *= rand(4, 10);
  const vid = {
    id: 'v' + now().toString(36), titre: r.theme.titre, emoji: r.theme.emoji, total: views, got: 0, t: 0,
    seed: (Math.random() * 1e9) | 0, theme: { id: r.theme.id, titre: r.theme.titre, emoji: r.theme.emoji, decor: r.theme.decor, hook: r.theme.hook, event: r.theme.event }, decor: r.decor,
    look: { nom: starCat().nom, fur: starCat().fur, acc: catAccWithSkin(starCat()) },
    dur: viral ? 45 : 28, viral, stars: r.stars, cpv: 0.2 * (1 + b.coins) * b.pm, spv: 0.05 * (0.8 + 0.1 * r.stars) / Math.pow(1 + S.subs / 100, 0.9), doubled: false,
  };
  S.videos.unshift(vid); S.videos = S.videos.slice(0, 25);
  S.ready = null; S.videosMade++;
  publishedFx = { t: 0, viral, views };
  sfx(viral ? 'fanfare' : 'miaou');
  toast(viral ? L(`🔥 VIRAL ! « ${r.theme.titre} » explose !`, `🔥 VIRAL! "${r.theme.titre}" is blowing up!`) : L(`🚀 Vidéo publiée sur ${S.platforms.length} plateforme${S.platforms.length > 1 ? 's' : ''} !`, `🚀 Video posted on ${S.platforms.length} platform${S.platforms.length > 1 ? 's' : ''}!`), viral ? 'gold' : 'good');
  if (viral) happytime();
  if (viral) S.stats.viral++;
  progress('publish', 1); progress('stars', r.stars); if (viral) progress('viral', 1);
  if (S.sponsor && r.stars >= S.sponsor.minStars) { S.sponsor.prog++; if (S.sponsor.prog >= S.sponsor.n) completeSponsor(); }
  if (S.videosMade % 5 === 0) { addChest(S.videosMade % 15 === 0 ? 'argent' : 'bronze'); toast(L('🎁 Bonus : un coffre pour tes 5 vidéos !', '🎁 Bonus: a chest for your 5 videos!'), 'gold'); }
  if (S.videosMade % 4 === 0) setTimeout(midgame, 1500);
  if (S.tuto === 2) S.tuto = 3;
  if (S.autoplay !== false) setTimeout(() => playVideo(vid), 350);
  rollTrends();
  dirtyActions(); dirtyTab();
}

/* =====================================================================
   COFFRES
   ===================================================================== */
function addChest(type) { if (S.chests.length < 8) S.chests.push({ type }); updateBadges(); }
function rollChestType() {
  if (EVENT && Math.random() < 0.18) return 'event';
  const r = Math.random(); return r < 0.1 ? 'or' : r < 0.4 ? 'argent' : 'bronze';
}
function weighted(w) { const tot = Object.values(w).reduce((a, b) => a + b, 0); let x = Math.random() * tot; for (const k in w) { x -= w[k]; if (x <= 0) return k; } return Object.keys(w)[0]; }

function grantCat(id) {
  const had = S.cats[id];
  if (had) { had.cards++; const need = had.lvl; if (had.cards >= need && had.lvl < 10) { had.cards -= need; had.lvl++; return { type: 'cat', id, up: had.lvl }; } return { type: 'cat', id, dup: true }; }
  S.cats[id] = { lvl: 1, cards: 0 };
  return { type: 'cat', id, isNew: true };
}

function openChest(i) {
  const ch = S.chests[i]; if (!ch) return;
  S.chests.splice(i, 1);
  const def = CHESTS[ch.type];
  const rewards = [];
  const coins = Math.round(incomeRef() * def.coins * rand(0.8, 1.3));
  S.coins += coins; rewards.push({ type: 'coins', n: coins });
  for (let k = 0; k < def.cards; k++) {
    if (def.eventCat && EVENT && Math.random() < def.eventCat) { rewards.push(grantCat(EVENTS[EVENT].cat)); continue; }
    if (ch.type === 'or' && EVENT && Math.random() < 0.1) { rewards.push(grantCat(EVENTS[EVENT].cat)); continue; }
    const r = weighted(def.w);
    const pool = CATS.filter(c => c.r === r && !c.event);
    rewards.push(grantCat(pick(pool).id));
  }
  if (Math.random() < def.cosm) {
    const opts = [];
    const nextDecor = DECORS.find(d => !S.decors.includes(d.id) && d.cost <= Math.max(2000, incomeRef() * 60));
    if (nextDecor) opts.push({ type: 'decor', id: nextDecor.id });
    const ef = Object.keys(EFFECTS).filter(k => !S.effects.includes(k)); if (ef.length) opts.push({ type: 'effect', id: pick(ef) });
    const sk = Object.keys(SKINS).filter(k => !S.skins.includes(k)); if (sk.length) opts.push({ type: 'skin', id: pick(sk) });
    if (opts.length) {
      const g = pick(opts); rewards.push(g);
      if (g.type === 'decor') S.decors.push(g.id);
      if (g.type === 'effect') { S.effects.push(g.id); if (!S.effect) S.effect = g.id; }
      if (g.type === 'skin') S.skins.push(g.id);
    }
  }
  S.stats.chests++; progress('chest', 1);
  showChestOpening(ch.type, rewards);
  updateBadges(); dirtyTab(); save();
}

/* =====================================================================
   MISSIONS
   ===================================================================== */
function newMission() {
  const tier = S.missionsDone;
  const types = ['publish', 'views', 'stars', 'minigame', 'chest', 'upgrade', 'viral'];
  const used = S.missions.map(m => m.type);
  const avail = types.filter(t => !used.includes(t));
  const type = pick(avail.length ? avail : types);
  let target;
  switch (type) {
    case 'publish': target = 3 + Math.min(7, Math.floor(tier / 3)); break;
    case 'views': target = Math.round(Math.max(400, (60 + S.subs * 0.5) * reach() * 6) / 10) * 10; break;
    case 'stars': target = clamp(starsOf(baseQuality()) + 1, 2, 5); break;
    case 'minigame': target = 2 + Math.min(4, Math.floor(tier / 4)); break;
    case 'chest': target = 2; break;
    case 'upgrade': target = 2 + Math.min(4, Math.floor(tier / 4)); break;
    case 'viral': target = 1; break;
  }
  const reward = (type === 'viral' || type === 'stars') ? { chest: tier % 3 === 2 ? 'or' : 'argent' } : { coins: Math.round(incomeRef() * (3 + tier * 0.3)) };
  return { type, target, prog: 0, reward };
}
const MISSION_TXT = {
  publish: (m) => L(`Publier ${m.target} vidéos`, `Post ${m.target} videos`), views: (m) => L(`Gagner ${fmt(m.target)} vues`, `Get ${fmt(m.target)} views`),
  stars: (m) => L(`Publier une vidéo ${m.target}★ ou plus`, `Post a ${m.target}★+ video`), minigame: (m) => L(`Jouer ${m.target} mini-jeux`, `Play ${m.target} mini-games`),
  chest: (m) => L(`Ouvrir ${m.target} coffres`, `Open ${m.target} chests`), upgrade: (m) => L(`Acheter ${m.target} améliorations`, `Buy ${m.target} upgrades`), viral: () => L('Faire une vidéo virale 🔥', 'Make a viral video 🔥'),
};
function progress(type, n) {
  let changed = false;
  for (const m of S.missions) {
    if (m.type !== type || m.prog >= m.target) continue;
    m.prog = type === 'stars' ? Math.max(m.prog, n >= m.target ? m.target : 0) : Math.min(m.target, m.prog + n);
    if (m.prog >= m.target) { changed = true; toast(L(`🎯 Mission accomplie : ${MISSION_TXT[m.type](m)}`, `🎯 Mission complete: ${MISSION_TXT[m.type](m)}`), 'gold'); sfx('ding'); }
  }
  if (changed) { updateBadges(); dirtyTab(); }
}
function claimMission(i) {
  const m = S.missions[i]; if (!m || m.prog < m.target) return;
  if (m.reward.coins) { S.coins += m.reward.coins; toast(`+${fmt(m.reward.coins)} 🪙`, 'gold'); sfx('cash'); }
  if (m.reward.chest) { addChest(m.reward.chest); toast(`+1 ${CHESTS[m.reward.chest].nom}`, 'gold'); sfx('fanfare'); }
  S.missionsDone++; S.missions[i] = newMission();
  updateBadges(); dirtyTab();
}

/* =====================================================================
   SPONSORS
   ===================================================================== */
function rollOffers() {
  const st = starsOf(baseQuality());
  S.offers = [0, 1, 2].map((k) => {
    const [emoji, brand] = pick(BRANDS);
    const n = 2 + k + Math.floor(Math.random() * 2);
    const minStars = clamp(st - 1 + k, 1, 5);
    const time = (n * 70 + 60) * (k === 2 ? 0.8 : 1);
    return { emoji, brand, n, minStars, time: Math.round(time), reward: Math.round(incomeRef() * n * (4 + k * 2)) };
  });
  S.offersAt = now() + 300000;
}
function acceptOffer(i) {
  const o = S.offers[i]; if (!o || S.sponsor) return;
  S.sponsor = { ...o, prog: 0, until: now() + o.time * 1000 };
  S.offers.splice(i, 1);
  toast(L(`🤝 Contrat signé avec ${o.brand} ! +30 % de pièces pendant le contrat`, `🤝 Deal signed with ${o.brand}! +30% coins during the contract`), 'good'); sfx('cash');
  dirtyTab();
}
function completeSponsor() {
  const s = S.sponsor; S.coins += s.reward; S.sponsor = null;
  toast(L(`🏆 Contrat ${s.brand} rempli : +${fmt(s.reward)} 🪙`, `🏆 ${s.brand} contract complete: +${fmt(s.reward)} 🪙`), 'gold'); sfx('fanfare');
  dirtyTab();
}

/* =====================================================================
   RÉCOMPENSE QUOTIDIENNE · SUCCÈS · NOUVELLE SAISON
   ===================================================================== */
const DAILY = [{ coins: 5 }, { coins: 8 }, { chest: 'argent' }, { coins: 15 }, { chest: 'argent', coins: 10 }, { coins: 25 }, { chest: 'or', coins: 20 }];
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function dailyPending() { return S.daily.last !== dayKey(); }
function dailyNextStreak() {
  const y = new Date(); y.setDate(y.getDate() - 1);
  return S.daily.last === dayKey(y) ? (S.daily.streak % 7) + 1 : 1;
}
function showDaily() {
  if (!dailyPending()) return;
  const day = dailyNextStreak(); const inc = incomeRef();
  const cell = (r, i) => `<div class="reward ${i + 1 === day ? 'today' : i + 1 < day ? 'past' : ''}"><small>${L('Jour', 'Day')} ${i + 1}</small><div class="e">${r.chest ? (r.chest === 'or' ? '🥇' : '🥈') : '🪙'}</div><b>${r.coins ? fmt(inc * r.coins) : ''}${r.chest && r.coins ? ' +' : ''}${r.chest ? ' 🎁' : ''}</b></div>`;
  openModal(`<h2>${L('🎁 Cadeau du jour', '🎁 Daily gift')}</h2><p>${L('Reviens chaque jour : les cadeaux grossissent jusqu’au 7e jour !', 'Come back every day: gifts get bigger until day 7!')}</p>
    <div class="reveal daily">${DAILY.map(cell).join('')}</div><button class="btn go big full" id="claimDaily">${L('Récupérer', 'Claim')}</button>`);
  $('#claimDaily').onclick = () => {
    const r = DAILY[day - 1];
    if (r.coins) S.coins += inc * r.coins;
    if (r.chest) addChest(r.chest);
    S.daily = { last: dayKey(), streak: day };
    sfx('fanfare'); toast(L(`🎁 Jour ${day} récupéré !`, `🎁 Day ${day} claimed!`), 'gold');
    closeModal(); save(); dirtyTab();
  };
}

const owned = () => Object.keys(S.cats).length;
const ACH = [
  ['v1', '🎬', L('Première vidéo', 'First video'), () => S.videosMade >= 1, { coins: 3 }],
  ['v25', '📼', L('25 vidéos publiées', '25 videos posted'), () => S.videosMade >= 25, { chest: 'argent' }],
  ['v100', '🎞️', L('100 vidéos publiées', '100 videos posted'), () => S.videosMade >= 100, { chest: 'or' }],
  ['v500', '🏭', L('500 vidéos publiées', '500 videos posted'), () => S.videosMade >= 500, { chest: 'or' }],
  ['s100', '👥', L('100 abonnés', '100 subscribers'), () => S.stats.maxSubs >= 100, { coins: 6 }],
  ['s1k', '⭐', L('1 000 abonnés', '1,000 subscribers'), () => S.stats.maxSubs >= 1000, { chest: 'argent' }],
  ['s10k', '🔥', L('10 000 abonnés', '10,000 subscribers'), () => S.stats.maxSubs >= 1e4, { chest: 'argent' }],
  ['s100k', '💎', L('100 000 abonnés', '100,000 subscribers'), () => S.stats.maxSubs >= 1e5, { chest: 'or' }],
  ['s1m', '👑', L('1 million d’abonnés', '1 million subscribers'), () => S.stats.maxSubs >= 1e6, { chest: 'or' }],
  ['s10m', '🌌', L('10 millions d’abonnés', '10 million subscribers'), () => S.stats.maxSubs >= 1e7, { chest: 'or' }],
  ['vir1', '🚀', L('Première vidéo virale', 'First viral video'), () => S.stats.viral >= 1, { chest: 'bronze' }],
  ['vir10', '🌋', L('10 vidéos virales', '10 viral videos'), () => S.stats.viral >= 10, { chest: 'or' }],
  ['c5', '🐱', L('5 chats collectionnés', '5 cats collected'), () => owned() >= 5, { coins: 8 }],
  ['c12', '😺', L('12 chats collectionnés', '12 cats collected'), () => owned() >= 12, { chest: 'argent' }],
  ['c20', '😸', L('20 chats collectionnés', '20 cats collected'), () => owned() >= 20, { chest: 'or' }],
  ['leg', '🌟', L('Un chat Légendaire', 'A Legendary cat'), () => Object.keys(S.cats).some(id => CAT[id] && CAT[id].r === 'legendaire'), { coins: 10 }],
  ['myth', '🦄', L('Un chat Mythique', 'A Mythic cat'), () => Object.keys(S.cats).some(id => CAT[id] && CAT[id].r === 'mythique'), { chest: 'or' }],
  ['mg10', '🎮', L('10 mini-jeux joués', '10 mini-games played'), () => S.stats.minigames >= 10, { coins: 8 }],
  ['mg100', '🕹️', L('100 mini-jeux joués', '100 mini-games played'), () => S.stats.minigames >= 100, { chest: 'or' }],
  ['ch10', '🎁', L('10 coffres ouverts', '10 chests opened'), () => S.stats.chests >= 10, { chest: 'argent' }],
  ['st2', '🏢', L('Studio pro', 'Pro studio'), () => S.studio >= 2, { coins: 10 }],
  ['st4', '🏙️', L('Siège mondial', 'World headquarters'), () => S.studio >= 4, { chest: 'or' }],
  ['pl5', '🌍', L('Toutes les plateformes', 'Every platform'), () => S.platforms.length >= PLATFORMS.length, { chest: 'or' }],
  ['d7', '📅', L('7 jours d’affilée', '7 days in a row'), () => S.daily.streak >= 7, { chest: 'or' }],
  ['p1', '🌠', L('Première nouvelle saison', 'First new season'), () => S.season >= 1, { chest: 'or' }],
];
const achReady = () => ACH.filter(([id, , , test]) => !S.ach[id] && test());
function claimAch(id) {
  const a = ACH.find(x => x[0] === id); if (!a || S.ach[id] || !a[3]()) return;
  S.ach[id] = 1; const r = a[4];
  if (r.coins) { const n = incomeRef() * r.coins; S.coins += n; toast(`🏆 ${a[2]} : +${fmt(n)} 🪙`, 'gold'); sfx('cash'); }
  if (r.chest) { addChest(r.chest); toast(`🏆 ${a[2]} : +1 ${CHESTS[r.chest].nom}`, 'gold'); sfx('fanfare'); }
  dirtyTab(); updateBadges();
}

const SEASON_MIN = 1e6;
const seasonGain = () => Math.floor(3 * Math.sqrt(S.subs / SEASON_MIN));
function newSeason() {
  const g = seasonGain(); if (g < 1) return;
  openModal(`<h2>🌠 ${L('Nouvelle saison', 'New season')}</h2>
    <p>${L(`Ta chaîne repart de zéro (pièces, abonnés, équipement, studio, plateformes, décors), mais tu gardes <b>tous tes chats</b>, effets, tenues et succès.`, `Your channel starts over (coins, subscribers, equipment, studio, platforms, sets), but you keep <b>all your cats</b>, effects, outfits and achievements.`)}</p>
    <div class="reveal"><div class="reward r-legendaire"><div class="e">🌟</div><b>+${g}</b><small>${L('étoiles de célébrité', 'fame stars')}</small><small>${L(`+${g * 10} % de vues et de pièces pour toujours`, `+${g * 10}% views and coins forever`)}</small></div></div>
    <div class="row"><button class="btn" data-close>${L('Plus tard', 'Later')}</button><button class="btn gold" id="doSeason">${L('Lancer la saison', 'Start the season')} ${S.season + 2}</button></div>`);
  $('#doSeason').onclick = () => {
    S.stars = (S.stars || 0) + g; S.season = (S.season || 0) + 1;
    Object.assign(S, { coins: 40, subs: 0, up: { camera: 0, micro: 0, lumiere: 0, montage: 0 }, studio: 0, platforms: ['miaoutok'], decors: ['salon'], videos: [], prod: null, ready: null, sponsor: null, offers: [], offersAt: 0, missions: [] });
    S.team = S.team.slice(0, 1);
    while (S.missions.length < 3) S.missions.push(newMission());
    rollTrends(); closeModal(); player.stop();
    sfx('fanfare'); happytime(); spawn('up', 40);
    toast(L(`🌠 Saison ${S.season + 1} : +${g} étoiles !`, `🌠 Season ${S.season + 1}: +${g} stars!`), 'gold');
    dirtyTab(); dirtyActions(); save();
  };
}

/* =====================================================================
   BOUCLE DE JEU
   ===================================================================== */
let publishedFx = null;
function step(dt, passiveFactor = 1) {
  // Tournage
  if (S.prod && !mg) {
    S.prod.p += dt;
    if (S.prod.p >= S.prod.dur) finishProduction();
  }
  // Vues des vidéos publiées
  for (const v of S.videos) {
    if (v.got >= v.total - 0.5) continue;
    v.t += dt;
    const x = Math.min(1, v.t / v.dur);
    const target = v.total * (1 - Math.exp(-3 * x)) / (1 - Math.exp(-3));
    const d = Math.max(0, target - v.got);
    if (d > 0) credit(d, v.cpv, v.spv);
    v.got = Math.max(v.got, target);
    if (x >= 1) { v.got = v.total; if (v.total > S.stats.bestViews) S.stats.bestViews = v.total; }
  }
  // Revenu passif (anciennes vidéos regardées par les abonnés)
  const pr = passiveRate();
  if (pr.views > 0) { S.views += pr.views * dt * passiveFactor; S.coins += pr.coins * dt * passiveFactor; S.subs += pr.subs * dt * passiveFactor; progress('views', pr.views * dt * passiveFactor); }
}
function credit(views, cpv, spv) {
  S.views += views; S.coins += views * cpv * (S.sponsor ? 1.3 : 1); S.subs += views * spv;
  if (S.subs > S.stats.maxSubs) S.stats.maxSubs = S.subs;
  progress('views', views);
}

function timers() {
  const t = now();
  if (t >= S.nextChestAt) {
    if (S.chests.length < 8) { const ty = rollChestType(); addChest(ty); toast(L(`🎁 Nouveau ${CHESTS[ty].nom} disponible !`, `🎁 New ${CHESTS[ty].nom} available!`), 'gold'); sfx('pop'); }
    S.nextChestAt = t + rand(180000, 300000);
    dirtyTab();
  }
  if (!S.prod && !S.ready && t >= S.trendsAt) { rollTrends(); dirtyActions(); }
  if (S.studio >= 2 && !S.sponsor && t >= S.offersAt) { rollOffers(); dirtyTab(); }
  if (S.sponsor && t >= S.sponsor.until) { toast(L(`⌛ Contrat ${S.sponsor.brand} expiré…`, `⌛ ${S.sponsor.brand} contract expired…`), 'bad'); S.sponsor = null; dirtyTab(); }
  if (S.guest && S.guest.until <= t) { toast(L(`👋 ${CAT[S.guest.id].nom} a quitté le studio.`, `👋 ${CAT[S.guest.id].nom} left the studio.`)); S.guest = null; dirtyTab(); }
}

function applyOffline(sec) {
  sec = Math.min(sec, MAX_OFFLINE);
  if (sec < 20) { step(sec); return; }
  const before = { c: S.coins, v: S.views, s: S.subs };
  step(sec, 0.5);
  const gain = { c: S.coins - before.c, v: S.views - before.v, s: S.subs - before.s };
  if (gain.c >= 1) {
    openModal(`<h2>${L('😺 Bon retour !', '😺 Welcome back!')}</h2><p>${L(`Pendant ton absence (${fmtTime(sec)}), tes chats ont continué de faire le buzz :`, `While you were away (${fmtTime(sec)}), your cats kept going viral:`)}</p>
      <div class="reveal"><div class="reward"><div class="e">🪙</div><b>+${fmt(gain.c)}</b><small>${BONUS_TXT.coins}</small></div>
      <div class="reward"><div class="e">👁️</div><b>+${fmt(gain.v)}</b><small>${BONUS_TXT.views}</small></div>
      ${gain.s >= 1 ? `<div class="reward"><div class="e">👥</div><b>+${fmt(gain.s)}</b><small>${L('abonnés', 'subscribers')}</small></div>` : ''}</div>
      <div class="row"><button class="btn" data-close>${L('Récupérer', 'Collect')}</button>${adsOn() ? `<button class="btn ad" id="offx2">${L('Doubler les pièces', 'Double the coins')}</button>` : ''}</div>`);
    if ($('#offx2')) $('#offx2').onclick = async () => { if (await Ads.rewarded()) { S.coins += gain.c; toast(`+${fmt(gain.c)} 🪙 (x2)`, 'gold'); sfx('cash'); } closeModal(); };
  }
}

/* =====================================================================
   RENDU DU TÉLÉPHONE
   ===================================================================== */
const cv = $('#phone'); const cx = cv.getContext('2d');
let scale = 1;
function resizePhone() {
  const r = cv.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  scale = cv.width / W; setSceneScale(scale);
}
const particles = [];
function spawn(kind, n = 1) {
  for (let i = 0; i < n; i++) particles.push({ kind, x: rand(0, W), y: kind === 'up' ? H + 40 : -40, vx: rand(-40, 40), vy: kind === 'up' ? rand(-420, -260) : rand(120, 320), r: rand(0, TAU), vr: rand(-3, 3), s: rand(0.6, 1.3), life: 0, col: pick(['#FF3DA0', '#FFD23F', '#2EE6FF', '#3CE87A', '#B05CFF']) });
}

function wrapText(c, text, maxW) {
  const words = text.split(/\s+/); const lines = []; let cur = [];
  for (const w of words) { const test = [...cur, w].map(x => x.replace(/\*/g, '')).join(' '); if (c.measureText(test).width > maxW && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); }
  if (cur.length) lines.push(cur); return lines;
}
function drawBubble(c, text, y) {
  c.save(); c.font = '600 54px "Fredoka", sans-serif';
  const lines = wrapText(c, text, 860); const lh = 66; const h = lines.length * lh + 50;
  c.beginPath(); c.roundRect(80, y, 920, h, 36); c.fillStyle = 'rgba(255,255,255,0.95)'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#1E1419'; c.stroke();
  c.beginPath(); c.moveTo(500, y + h - 2); c.lineTo(540, y + h + 50); c.lineTo(590, y + h - 2); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.95)'; c.fillRect(495, y + h - 12, 100, 12);
  c.textBaseline = 'middle';
  lines.forEach((ws, i) => {
    let hot = false; const parts = ws.map(w => { const p = []; w.split(/(\*)/).forEach(s => { if (s === '*') hot = !hot; else if (s) p.push([s, hot]); }); return p; });
    const plainLine = ws.map(w => w.replace(/\*/g, '')).join(' ');
    let x = 540 - c.measureText(plainLine).width / 2;
    parts.forEach((p, k) => { p.forEach(([s, h]) => { c.fillStyle = h ? '#FF2D8B' : '#1E1419'; c.textAlign = 'left'; c.fillText(s, x, y + 25 + lh / 2 + i * lh); x += c.measureText(s).width; }); if (k < parts.length - 1) x += c.measureText(' ').width; });
  });
  c.restore();
}
function label(c, s, x, y, size, fill = '#FFFFFF', align = 'center') {
  c.font = `${size}px "Luckiest Guy", "Fredoka", sans-serif`; c.textAlign = align; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = size / 5; c.strokeStyle = '#1E1419'; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y);
}

function drawEquipment(c, t) {
  if (S.up.lumiere > 0) {
    c.save(); c.translate(120, 760);
    c.strokeStyle = '#1E1419'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 90); c.lineTo(0, 700); c.stroke();
    const g = c.createRadialGradient(0, 0, 40, 0, 0, 170); g.addColorStop(0, 'rgba(255,250,220,0.0)'); g.addColorStop(0.5, 'rgba(255,250,220,0.35)'); g.addColorStop(1, 'rgba(255,250,220,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 170, 0, TAU); c.fill();
    c.lineWidth = 26; c.strokeStyle = '#FFF8DC'; c.beginPath(); c.arc(0, 0, 90, 0, TAU); c.stroke();
    c.lineWidth = 6; c.strokeStyle = '#1E1419'; c.beginPath(); c.arc(0, 0, 104, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 76, 0, TAU); c.stroke();
    c.restore();
  }
  if (S.up.micro > 0) {
    c.save(); c.translate(1080, 120); c.rotate(0.5 + Math.sin(t) * 0.02);
    c.fillStyle = '#2B2B33'; c.fillRect(-520, -10, 520, 20);
    c.translate(-520, 0); c.rotate(-0.5);
    c.beginPath(); c.roundRect(-34, 0, 68, 150, 30); c.fillStyle = '#555B66'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#1E1419'; c.stroke();
    c.restore();
  }
}

function drawFxLayer(c, t, kind) {
  switch (kind) {
    case 'neige': for (let i = 0; i < 40; i++) { const x = (i * 211 + t * 30 * (1 + i % 3)) % W; const y = (i * 397 + t * (80 + (i % 5) * 30)) % H; c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x + Math.sin(t + i) * 20, y, 6 + (i % 4) * 3, 0, TAU); c.fill(); } break;
    case 'chauves': for (let i = 0; i < 5; i++) { const x = (i * 300 + t * 140) % (W + 200) - 100; const y = 200 + i * 120 + Math.sin(t * 3 + i) * 40; c.font = '80px serif'; c.textAlign = 'center'; c.fillText(i % 2 ? '🦇' : '🎃', x, y); } break;
    case 'coeurs': for (let i = 0; i < 10; i++) { const y = H - ((i * 230 + t * 120) % (H + 100)); heart(c, (i * 173) % W, y, 0.8, '#FF4F8B'); } break;
    case 'soleil': { c.save(); c.translate(940, 160); c.rotate(t * 0.3); c.fillStyle = 'rgba(255,210,63,0.5)'; for (let k = 0; k < 12; k++) { c.rotate(TAU / 12); c.fillRect(70, -8, 70, 16); } c.restore(); } break;
  }
}
function drawEffect(c, t, id) {
  if (!id) return;
  switch (id) {
    case 'confettis': for (let i = 0; i < 30; i++) { const x = (i * 137 + Math.sin(t + i) * 60) % W; const y = (i * 251 + t * 160) % H; c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.fillStyle = ['#FF3DA0', '#FFD23F', '#2EE6FF', '#3CE87A'][i % 4]; c.fillRect(-10, -5, 20, 10); c.restore(); } break;
    case 'paillettes': for (let i = 0; i < 18; i++) { const a = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.7); c.globalAlpha = a; star(c, (i * 233) % W, (i * 389) % (H - 300) + 100, 14 + (i % 3) * 6, '#FFF6C9'); } c.globalAlpha = 1; break;
    case 'coeurs': for (let i = 0; i < 8; i++) { heart(c, 120 + (i * 131) % 840, 1500 - ((t * 140 + i * 210) % 1300), 0.6, '#FF6FA8'); } break;
    case 'eclairs': if ((t % 2.2) < 0.15) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, 0, W, H); } c.save(); c.strokeStyle = '#FFE14D'; c.lineWidth = 12; [[150, 300], [930, 420]].forEach(([x, y], k) => { if (Math.sin(t * 5 + k * 2) > 0.3) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40, y + 80); c.lineTo(x - 10, y + 100); c.lineTo(x + 30, y + 190); c.stroke(); } }); c.restore(); break;
    case 'arcenciel': { c.save(); c.globalAlpha = 0.4; ['#FF4F5E', '#FF9F1C', '#FFD23F', '#3CE87A', '#2EE6FF', '#B05CFF'].forEach((col, k) => { c.strokeStyle = col; c.lineWidth = 26; c.beginPath(); c.arc(540, 900, 600 - k * 26, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }); c.restore(); } break;
    case 'etoiles': for (let i = 0; i < 3; i++) { const p = ((t * 0.5 + i * 0.33) % 1); const x = W * 1.1 - p * W * 1.4; const y = 150 + i * 220 + p * 400; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 140, y - 40); c.stroke(); star(c, x, y, 18, '#FFF6C9'); } break;
  }
}

function catAccWithSkin(def) {
  const acc = { ...def.acc };
  if (def.id === S.team[0] && S.skin) acc.tete = S.skin;
  return acc;
}

let lastFrame = performance.now(), T = 0;
function render(t) {
  const c = cx; const dt = 1 / 60;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  c.setTransform(scale, 0, 0, scale, 0, 0);
  const pr = S.prod, rd = S.ready;
  const decor = pr ? pr.decor : rd ? rd.decor : (S.trends[S.sel] && S.decors.includes(S.trends[S.sel].decor) ? S.trends[S.sel].decor : S.decors[S.decors.length - 1]);
  drawScene(c, decor || 'salon', t);
  drawEquipment(c, t);
  if (EVENT) drawFxLayer(c, t, EVENTS[EVENT].fx);

  // Équipe en arrière-plan
  const team = activeTeam();
  const side = [[170, 1890, -1], [910, 1890, 1], [330, 1930, -1], [760, 1930, 1]];
  team.slice(1, 5).forEach((id, k) => {
    const d = CAT[id]; const [x, y] = side[k];
    drawCat(c, { x, y, s: 0.42, fur: d.fur, emo: pr ? EMO_CYCLE[(Math.floor(t / 1.7) + k * 3) % EMO_CYCLE.length] : d.emo, acc: d.acc, t: t + k * 1.3, local: 1, talk: 0 });
  });

  // La vedette
  const sc = starCat();
  let emo = sc.emo, talk = 0;
  if (pr) { if (t - pr.emoT > 2.2) { pr.emo = pick(EMO_CYCLE); pr.emoT = t; } emo = pr.emo; talk = Math.abs(Math.sin(t * 11)) * (Math.sin(t * 1.3) > -0.3 ? 1 : 0); }
  else if (rd) emo = 'fier';
  else if (publishedFx && publishedFx.t < 3) emo = publishedFx.viral ? 'choque' : 'rire';
  // Pendant le tournage, la vedette se déplace d'un point à l'autre du plateau
  let cx0 = 540, walk = null, dir = 1;
  if (pr) {
    const spots = [540, 360, 720, 460, 640]; const cyc = 3.6, wt = 1.1;
    const n = Math.floor(t / cyc), lt = t - n * cyc;
    const a = spots[n % spots.length], b2 = spots[(n + 1) % spots.length];
    if (lt < wt) { const k = lt / wt; const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; cx0 = a + (b2 - a) * e; walk = Math.abs(cx0 - a) / 120; dir = b2 > a ? 1 : -1; }
    else cx0 = b2;
  }
  c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(cx0 + 25, 1570, 280, 42, 0, 0, TAU); c.fill();
  drawCat(c, { x: cx0, y: 1560, s: 1.05, fur: sc.fur, emo, acc: catAccWithSkin(sc), t, local: pr ? t - pr.emoT : 1, talk, look: Math.sin(t * 0.7) * 0.5, walk, dir });

  drawEffect(c, t, S.effect);

  // Interface du téléphone
  if (pr) {
    if (Math.sin(t * 5) > 0) { c.fillStyle = '#FF2D2D'; c.beginPath(); c.arc(110, 120, 22, 0, TAU); c.fill(); }
    label(c, 'REC', 150, 122, 52, '#FFFFFF', 'left');
    label(c, `${pr.theme.emoji}`, 960, 120, 70);
    drawBubble(c, (pr.theme.hook || pr.theme.titre).replace(/\{nom\}/g, sc.nom).replace(/\{sujet\}/g, L('fait une bêtise', 'messes up')), 220);
    const k = pr.p / pr.dur;
    c.fillStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.roundRect(80, 1800, 920, 40, 20); c.fill();
    c.fillStyle = '#FF3DA0'; c.beginPath(); c.roundRect(80, 1800, Math.max(40, 920 * k), 40, 20); c.fill();
  } else if (rd) {
    label(c, L('VIDÉO PRÊTE !', 'VIDEO READY!'), 540, 260, 110, '#FFD23F');
    label(c, '★'.repeat(rd.stars) + '☆'.repeat(5 - rd.stars), 540, 400, 110, '#FFD23F');
  } else if (!publishedFx || publishedFx.t > 3.5) {
    const tr = S.trends[S.sel];
    label(c, tr ? `${tr.emoji} ${S.videosMade ? L('Prochaine vidéo', 'Next video') : L('Ta 1re vidéo', 'Your 1st video')}` : '', 540, 200, 72, '#FFFFFF');
    label(c, STUDIOS[S.studio].nom.toUpperCase(), 540, 290, 46, '#FFD23F');
  }
  if (publishedFx) {
    publishedFx.t += dt;
    const p = publishedFx.t;
    if (p < 0.1) spawn('up', publishedFx.viral ? 40 : 14);
    if (p < 3) {
      const sz = 130 + Math.sin(p * 10) * 8;
      label(c, publishedFx.viral ? L('🔥 VIRAL ! 🔥', '🔥 VIRAL! 🔥') : L('PUBLIÉE !', 'POSTED!'), 540, 330, sz, publishedFx.viral ? '#FF3DA0' : '#3CE87A');
      label(c, `+${fmt(publishedFx.views * Math.min(1, p / 2))} 👁`, 540, 490, 90, '#FFFFFF');
    }
    if (p > 4) publishedFx = null;
  }
  // Particules
  for (let i = particles.length - 1; i >= 0; i--) {
    const q = particles[i]; q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt;
    if (q.kind === 'up') { if (q.life % 1 < 0.5) heart(c, q.x, q.y, q.s, q.col); else { c.font = `${70 * q.s}px serif`; c.textAlign = 'center'; c.fillText(pick(['👍', '❤️', '😹', '🔥']), q.x, q.y); } }
    if (q.life > 3 || q.y < -100) particles.splice(i, 1);
  }
}

function frame(ts) {
  let dt = (ts - lastFrame) / 1000; lastFrame = ts;
  if (dt > 5) applyOffline(dt); else step(Math.min(dt, 0.5));
  T += Math.min(dt, 0.1);
  timers();
  if (!player.playing) render(T);
  requestAnimationFrame(frame);
}

/* ---------- Lecture des vidéos publiées dans le téléphone ---------- */
const player = new VideoPlayer($('#vid'));
let nextComment = 0;
function playVideo(v) {
  if (!v || !v.seed || !v.theme || S.prod) return;
  const project = makeVideo({ theme: v.theme, lang: P.lang, nom: v.look.nom, fur: v.look.fur, acc: v.look.acc, seed: v.seed, stars: v.stars, decor: v.decor, owned: S.decors });
  if (!project) return;
  const tl = makeTimeline(project);
  // La caméra achetée se voit : image plus ou moins nette, plus ou moins lumineuse
  const sharp = clamp(0.42 + 0.06 * S.up.camera, 0.42, 1);
  const vc = $('#vid'); vc.hidden = false;
  vc.style.filter = `brightness(${(0.82 + 0.03 * Math.min(6, S.up.lumiere)).toFixed(2)}) saturate(${(0.85 + 0.03 * Math.min(5, S.up.lumiere)).toFixed(2)})`;
  const ui = $('#vidui'); ui.hidden = false; $('#vcomments').innerHTML = '';
  $('#vtitle').textContent = `${v.emoji} ${v.titre}`;
  nextComment = 0.8;
  player.play(project, tl, {
    width: cv.width * sharp, sound: S.sound,
    onFrame: (t, d) => {
      $('#vbar').style.width = Math.min(100, t / d * 100) + '%';
      $('#vviews').textContent = fmt(v.got); $('#vlikes').textContent = fmt(v.got * 0.09);
      if (t > nextComment) { nextComment = t + rand(0.9, 1.8); addComment(); }
    },
    onEnd: endVideo, onStop: endVideo,
  });
  S.stats.played = (S.stats.played || 0) + 1;
}
function addComment() {
  const box = $('#vcomments'); const el = document.createElement('div'); el.className = 'vcom';
  el.innerHTML = `<b>@${pick(['miaou', 'chaton', 'felix', 'nala', 'simba', 'luna', 'oscar', 'pixel', 'mochi', 'tigrou'])}${Math.floor(rand(1, 99))}</b> ${pick(COMMENTS)}`;
  box.appendChild(el); while (box.children.length > 3) box.firstChild.remove();
}
function endVideo() { $('#vid').hidden = true; $('#vidui').hidden = true; setSceneScale(scale); }
$('#vskip').addEventListener('click', (e) => { e.stopPropagation(); player.stop(); });
$('#vlike').addEventListener('click', (e) => { e.stopPropagation(); sfx('pop'); spawn('up', 2); e.currentTarget.classList.add('liked'); });

/* =====================================================================
   INTERFACE
   ===================================================================== */
let tab = 'studio', tabDirty = true, actDirty = true;
const dirtyTab = () => { tabDirty = true; };
const dirtyActions = () => { actDirty = true; };

function toast(msg, cls = '') {
  const el = document.createElement('div'); el.className = 'toast ' + cls; el.textContent = msg;
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), 3200);
  const all = $('#toasts').children; if (all.length > 3) all[0].remove();
}
function openModal(html, closable = true) {
  $('#modalBox').innerHTML = html; $('#modal').hidden = false; $('#modal').dataset.closable = closable ? '1' : '';
}
function closeModal() { $('#modal').hidden = true; $('#modalBox').innerHTML = ''; mgStop(); }
$('#modal').addEventListener('click', (e) => {
  if (e.target.closest('[data-close]') || (e.target.id === 'modal' && $('#modal').dataset.closable)) closeModal();
});

function catThumb(canvas, id, emo, t = 0.4) {
  const d = CAT[id];
  const w = canvas.width = 220, h = canvas.height = 242;
  const c = canvas.getContext('2d'); c.clearRect(0, 0, w, h);
  drawCat(c, { x: w / 2, y: h - 8, s: 0.29, fur: d.fur, emo: emo || d.emo, acc: d.acc, t, local: 1 });
}
const starsHtml = (n) => `<span>${'★'.repeat(n)}</span><span class="off">${'★'.repeat(5 - n)}</span>`;
const pct = (v) => `+${Math.round(v * 100)}${PCT}`;
const bonusTxt = (b) => Object.entries(b).map(([k, v]) => `${pct(v)} ${BONUS_TXT[k]}`).join(' · ');
const adBtn = (html) => (adsOn() ? html : '');

function renderHint() {
  const h = $('#hint');
  const msg = S.tuto === 0 ? L('👇 Choisis une tendance puis lance le tournage !', '👇 Pick a trend, then start filming!')
    : S.tuto === 1 ? L('🎮 Joue aux mini-jeux pour une meilleure vidéo (et finir plus vite) !', '🎮 Play the mini-games for a better video (and finish faster)!')
    : S.tuto === 2 ? L('🚀 Publie ta vidéo pour gagner des vues !', '🚀 Post your video to get views!') : null;
  h.hidden = !msg; if (msg) h.textContent = msg;
}

function renderActions() {
  actDirty = false; renderHint();
  const el = $('#actions');
  const set = (h) => { if (el._h !== h) { el.innerHTML = h; el._h = h; } };
  if (S.prod) {
    const g = S.prod.games;
    const mgb = (k, em, name) => `<button class="btn ${g[k] != null ? 'done' : ''}" data-act="mg" data-k="${k}" ${g[k] != null ? 'disabled' : ''}><b>${em}</b>${name}${g[k] != null ? ` ✓ ${Math.round(g[k] * 100)}%` : ''}</button>`;
    set(`<div class="prod">
      <div class="sectitle"><span>🎬 ${L('Tournage', 'Filming')} : ${S.prod.theme.titre}</span></div>
      <div class="bar"><i data-live="prodbar"></i></div>
      <div class="sectitle"><span>${L('Au lieu d’attendre…', 'Instead of waiting…')}</span><span data-live="prodtime"></span></div>
      <div class="mg ${S.tuto === 1 ? 'pulse-soft' : ''}">${(S.prod.mgs || ['shot', 'edit', 'trend']).map(k => mgb(k, MGS[k][0], MGS[k][1])).join('')}</div>
      <div class="sectitle"><span>${L('Qualité prévue', 'Expected quality')}</span><span class="stars" style="font-size:16px" data-live="prodstars"></span></div>
      ${adBtn(`<button class="btn ad full" data-act="ad-speed">${L('Terminer le montage maintenant', 'Finish editing now')}</button>`)}
    </div>`);
  } else if (S.ready) {
    const r = S.ready;
    set(`<div class="prod">
      <div class="sectitle"><span>✅ ${r.theme.titre}</span></div>
      <div class="stars">${starsHtml(r.stars)}</div>
      <small style="color:var(--mute);text-align:center">${r.decorMatch ? L('🎯 Décor parfait : +50 % de vues · ', '🎯 Perfect set: +50% views · ') : ''}${HYPE[r.theme.hype || 0] > 1 ? `🔥 ${L('Tendance', 'Trend')} x${HYPE[r.theme.hype]} · ` : ''}${S.platforms.length} ${L('plateforme(s)', 'platform(s)')}</small>
      <button class="btn go big full ${S.tuto === 2 ? 'pulse' : ''}" data-act="publish">🚀 ${L('PUBLIER', 'POST IT')}</button>
    </div>`);
  } else {
    set(`<div class="sectitle"><span>🔥 ${L('Tendances du moment', 'Trending now')}</span><span data-live="trendtime"></span></div>
      <div class="trends">${S.trends.map((t, i) => {
        const ok = S.decors.includes(t.decor);
        return `<button class="trend ${i === S.sel ? 'sel' : ''} ${t.event ? 'event' : ''}" data-act="sel" data-i="${i}">
          <span class="em">${t.emoji}</span>
          <span><b>${t.titre}</b><small>${DECOR[t.decor]?.label || t.decor} ${ok ? `✅ +50${PCT}` : '🔒'}${t.event ? ` · ${EVENTS[EVENT].emoji} ${L('événement', 'event')}` : ''}</small></span>
          <span class="hype">${'🔥'.repeat((t.hype || 0) + 1)}</span></button>`;
      }).join('')}</div>
      <button class="btn primary big full ${S.tuto === 0 ? 'pulse' : ''}" data-act="shoot">🎬 ${L('TOURNER', 'FILM IT')} (${fmtTime(S.videosMade === 0 ? 8 : Math.ceil(prodDuration()))})</button>`);
  }
}

function updateBadges() {
  const nc = S.chests.length + (dailyPending() ? 1 : 0);
  const bc = $('#bChests'); bc.hidden = !nc; bc.textContent = nc;
  const done = S.missions.filter(m => m.prog >= m.target).length + achReady().length;
  const bm = $('#bMissions'); bm.hidden = !done; bm.textContent = done;
}

function renderTab() {
  tabDirty = false;
  const el = $('#tabBody');
  const b = bonuses();
  const coinBtn = (act, k, cost, extra = '') => `<button class="btn gold small" data-act="${act}" ${k != null ? `data-k="${k}"` : ''} data-cost="${cost}" ${extra}>🪙 ${fmt(cost)}</button>`;
  let html = '';
  if (tab === 'studio') {
    html += `<h2>🎬 ${L('Ton studio', 'Your studio')}</h2><p class="lead">${STUDIOS[S.studio].nom} · ${L('Qualité de base', 'Base quality')} <span class="stars" style="font-size:14px">${starsHtml(starsOf(baseQuality(b)))}</span> · ${L('Tournage', 'Filming')} ${fmtTime(Math.ceil(prodDuration(b)))}</p>`;
    if (S.stars) html += `<div class="bonusline">🌟 ${L(`Saison ${S.season + 1} · ${S.stars} étoiles : +${S.stars * 10} % de vues et de pièces`, `Season ${S.season + 1} · ${S.stars} stars: +${S.stars * 10}% views and coins`)}</div>`;
    if (S.subs >= SEASON_MIN) html += `<div class="card" style="border-color:var(--yellow)"><div class="ic">🌠</div><div><b>${L('Nouvelle saison disponible', 'New season available')}</b><small>${L(`Recommence avec +${seasonGain()} étoiles (bonus permanent)`, `Start over with +${seasonGain()} stars (permanent bonus)`)}</small></div><button class="btn gold small" data-act="season">${L('Voir', 'View')}</button></div>`;
    else html += `<div class="card locked"><div class="ic">🌠</div><div><b>${L('Nouvelle saison', 'New season')}</b><small>${L(`À 1 million d’abonnés : recommence avec un bonus permanent (${fmt(S.subs)} / 1M)`, `At 1 million subscribers: start over with a permanent bonus (${fmt(S.subs)} / 1M)`)}</small></div><span></span></div>`;
    html += `<h3>${L('Équipement', 'Equipment')}</h3><div class="cards">`;
    for (const k in UPGRADES) {
      const u = UPGRADES[k]; const l = S.up[k]; const max = l >= u.max; const cost = upCost(k);
      html += `<div class="card"><div class="ic">${u.emoji}</div><div><b>${u.nom} <span class="lvl">${L('niv.', 'lvl')} ${l}</span></b><small>${tierName(k)} · ${u.eff(l)}</small>
        <div class="pips">${Array.from({ length: Math.min(u.max, 12) }, (_, i) => `<i class="${i < l * 12 / u.max ? 'on' : ''}"></i>`).join('')}</div></div>
        ${max ? '<span class="lvl">MAX</span>' : coinBtn('up', k, cost)}</div>`;
    }
    html += `</div><h3>${L('Locaux', 'Building')}</h3><div class="cards">`;
    const ns = STUDIOS[S.studio + 1];
    html += `<div class="card"><div class="ic">🏢</div><div><b>${STUDIOS[S.studio].nom}</b><small>${L(`${slots()} chat(s) dans l’équipe`, `${slots()} cat(s) in the team`)}${ns ? ` → ${ns.nom} : ${ns.slots} ${L('chats', 'cats')}${ns.note ? ' · ' + ns.note : ''}` : L(' · Niveau maximum', ' · Max level')}</small></div>
      ${ns ? coinBtn('studio', null, ns.cost) : '<span class="lvl">MAX</span>'}</div></div>`;
    html += `<h3>${L('Plateformes', 'Platforms')}</h3><div class="cards">`;
    for (const p of PLATFORMS) {
      const own = S.platforms.includes(p.id);
      html += `<div class="card"><div class="ic">${p.emoji}</div><div><b>${p.nom}</b><small>${L('Audience', 'Reach')} ${pct(p.reach)}${!own ? ` · ${L('requiert', 'needs')} ${fmt(p.subs)} ${L('abonnés', 'subscribers')}${p.studio ? ' + ' + STUDIOS[p.studio].nom : ''}` : ''}</small></div>
        ${own ? `<span class="lvl">✅ ${L('ACTIF', 'ACTIVE')}</span>` : coinBtn('platform', p.id, p.cost, `data-needsubs="${p.subs}" data-needstudio="${p.studio || 0}"`)}</div>`;
    }
    html += `</div><h3>${L('Décors (+4 % de vues chacun, +50 % si la tendance correspond)', 'Sets (+4% views each, +50% when the trend matches)')}</h3><div class="cards">`;
    for (const d of DECORS) {
      const own = S.decors.includes(d.id);
      html += `<div class="card"><div class="ic">${d.label.split(' ')[0]}</div><div><b>${d.label.split(' ').slice(1).join(' ')}</b><small>${own ? L('Débloqué', 'Unlocked') : L('Nouveau décor de tournage', 'New filming set')}</small></div>
        ${own ? '<span class="lvl">✅</span>' : coinBtn('decor', d.id, d.cost)}</div>`;
    }
    html += `</div>`;
    if (S.effects.length || S.skins.length) {
      html += `<h3>${L('Effets spéciaux & tenues (trouvés dans les coffres)', 'Special effects & outfits (found in chests)')}</h3><div class="cards">`;
      if (S.effects.length) html += `<div class="card"><div class="ic">✨</div><div><b>${L('Effet affiché', 'Active effect')}</b><small>${L(`${S.effects.length} effet(s) · +3 % de vues et de chances de viralité chacun`, `${S.effects.length} effect(s) · +3% views and viral chance each`)}</small><div class="row" style="flex-wrap:wrap;margin-top:6px">${S.effects.map(e => `<button class="btn small ${S.effect === e ? 'primary' : ''}" data-act="effect" data-k="${e}">${EFFECTS[e]}</button>`).join('')}</div></div><span></span></div>`;
      if (S.skins.length) html += `<div class="card"><div class="ic">🎩</div><div><b>${L('Tenue de la vedette', 'Star’s outfit')}</b><small>${L('+2 % de vues chacune', '+2% views each')}</small><div class="row" style="flex-wrap:wrap;margin-top:6px"><button class="btn small ${!S.skin ? 'primary' : ''}" data-act="skin" data-k="">${L('Normale', 'Default')}</button>${S.skins.map(e => `<button class="btn small ${S.skin === e ? 'primary' : ''}" data-act="skin" data-k="${e}">${SKINS[e]}</button>`).join('')}</div></div><span></span></div>`;
      html += `</div>`;
    }
  } else if (tab === 'chats') {
    const owned = Object.keys(S.cats).length;
    html += `<h2>🐱 ${L('Tes chats influenceurs', 'Your influencer cats')}</h2><p class="lead">${L(`${owned}/${CATS.length} chats collectionnés. Les doublons font monter les chats de niveau (+25 % de bonus par niveau).`, `${owned}/${CATS.length} cats collected. Duplicates level your cats up (+25% bonus per level).`)}</p>`;
    html += `<div class="teambar">${Array.from({ length: slots() }, (_, i) => { const id = S.team[i]; return `<span class="slot ${id ? 'full' : ''}">${i === 0 ? '⭐ ' : ''}${id ? CAT[id].nom : L('Place libre', 'Empty slot')}</span>`; }).join('')}
      ${S.guest && S.guest.until > now() ? `<span class="slot full" style="border-color:var(--legendaire)">🌟 ${L('Invité', 'Guest')} : ${CAT[S.guest.id].nom} (<span data-live="guest"></span>)</span>` : ''}</div>`;
    html += `<div class="bonusline">${L('Bonus de l’équipe', 'Team bonus')} : <b>${pct(b.views)} ${BONUS_TXT.views} · ${pct(b.coins)} ${BONUS_TXT.coins} · ${pct(b.speed)} ${BONUS_TXT.speed} · ${pct(b.quality)} ${BONUS_TXT.quality}</b></div>`;
    if (!S.guest || S.guest.until <= now()) html += adBtn(`<button class="btn ad full" data-act="ad-guest" style="margin-bottom:12px">${L('Inviter un chat Légendaire pendant 5 min', 'Invite a Legendary cat for 5 min')}</button>`);
    html += `<div class="catgrid">`;
    const sorted = [...CATS].sort((a, z) => RAR_ORDER.indexOf(a.r) - RAR_ORDER.indexOf(z.r));
    for (const d of sorted) {
      const own = S.cats[d.id]; const inTeam = S.team.indexOf(d.id);
      if (d.event && !own && d.event !== EVENT) continue;
      html += `<div class="catcard r-${d.r} ${own ? '' : 'unknown'}">
        ${inTeam === 0 ? `<span class="tag">⭐ ${L('Vedette', 'Star')}</span>` : inTeam > 0 && inTeam < slots() ? `<span class="tag team">${L('Équipe', 'Team')}</span>` : ''}
        <canvas data-cat="${d.id}"></canvas>
        <span class="rar t-${d.r}">${RARITY[d.r].label}${d.event ? ' · ' + EVENTS[d.event].emoji : ''}</span>
        <b>${own ? d.nom : '???'}</b>
        <small>${own ? `${L('Niv.', 'Lvl')} ${own.lvl}${own.lvl < 10 ? ` · ${own.cards}/${own.lvl} 🃏` : ' MAX'}` : (d.event ? `${L('Événement', 'Event')} ${EVENTS[d.event].nom}` : L('À trouver dans les coffres', 'Found in chests'))}</small>
        ${own ? `<small style="color:var(--green)">${bonusTxt(catBonus(d.id))}</small>
        <div class="acts">${inTeam !== 0 ? `<button class="btn small" data-act="star" data-k="${d.id}" title="${L('Vedette', 'Star')}">⭐</button>` : ''}
        ${inTeam > 0 ? `<button class="btn small" data-act="unteam" data-k="${d.id}">➖</button>` : inTeam < 0 ? `<button class="btn small" data-act="team" data-k="${d.id}">➕ ${L('Équipe', 'Team')}</button>` : ''}</div>` : ''}
      </div>`;
    }
    html += `</div>`;
  } else if (tab === 'coffres') {
    html += `<h2>🎁 ${L('Coffres', 'Chests')}</h2><p class="lead">${L('Un coffre gratuit arrive toutes les 3 à 5 minutes. Tu en gagnes aussi en publiant et en remplissant des missions.', 'A free chest arrives every 3 to 5 minutes. You also earn chests by posting videos and completing missions.')}</p>`;
    if (dailyPending()) html += `<button class="btn go full pulse" data-act="daily" style="margin-bottom:10px">🎁 ${L('Cadeau du jour à récupérer', 'Daily gift to claim')}</button>`;
    html += `<div class="chestbig"><div class="timerbox"><div>${L('Prochain coffre gratuit dans', 'Next free chest in')}</div><div class="t" data-live="chest"></div>
      ${adBtn(`<button class="btn ad" data-act="ad-chest" ${S.chests.length >= 8 ? 'disabled' : ''}>${L('Ouvrir un coffre immédiatement', 'Open a chest now')}</button>`)}</div>`;
    html += S.chests.length ? `<div class="chestrow">${S.chests.map((c, i) => `<button class="chest ${c.type}" data-act="open" data-i="${i}"><span class="e">${c.type === 'event' ? EVENTS[EVENT]?.emoji || '🎁' : CHESTS[c.type].emoji}</span>${CHESTS[c.type].nom}<span class="btn small primary">${L('Ouvrir', 'Open')}</span></button>`).join('')}</div>` : `<p class="lead" style="text-align:center">${L('Aucun coffre en attente.', 'No chests waiting.')}</p>`;
    html += `</div><h3>${L('Contenu possible', 'Possible contents')}</h3><div class="cards">
      <div class="card"><div class="ic">🥉</div><div><b>Bronze</b><small>${L('Pièces + 1 chat (surtout Commun, parfois Rare ou Épique)', 'Coins + 1 cat (mostly Common, sometimes Rare or Epic)')}</small></div><span></span></div>
      <div class="card"><div class="ic">🥈</div><div><b>${L('Argent', 'Silver')}</b><small>${L('Plus de pièces + 2 chats · chance de décor, effet ou tenue', 'More coins + 2 cats · chance of a set, effect or outfit')}</small></div><span></span></div>
      <div class="card"><div class="ic">🥇</div><div><b>${L('Or', 'Gold')}</b><small>${L('Beaucoup de pièces + 3 chats · Légendaire et Mythique possibles', 'Lots of coins + 3 cats · Legendary and Mythic possible')}</small></div><span></span></div>
      ${EVENT ? `<div class="card"><div class="ic">${EVENTS[EVENT].emoji}</div><div><b>${L('Festif', 'Festive')} (${EVENTS[EVENT].nom})</b><small>${L(`Chance d’obtenir ${CAT[EVENTS[EVENT].cat].nom}, exclusif à l’événement`, `Chance to get ${CAT[EVENTS[EVENT].cat].nom}, event exclusive`)}</small></div><span></span></div>` : ''}
    </div>`;
  } else if (tab === 'videos') {
    const pr = passiveRate();
    html += `<h2>📺 ${L('Tes vidéos', 'Your videos')}</h2><p class="lead">${L('Les vues arrivent en direct après la publication. Tes anciennes vidéos rapportent aussi en continu :', 'Views roll in live after posting. Your older videos keep earning too:')} <b style="color:var(--green)">${fmt(pr.views * 60)} ${BONUS_TXT.views}/min · ${fmt(pr.coins * 60)} 🪙/min</b>.</p>`;
    html += `<div class="row" style="margin-bottom:10px"><button class="btn small ${S.autoplay !== false ? 'primary' : ''}" data-act="autoplay">▶ ${L('Lecture auto après publication', 'Autoplay after posting')} : ${S.autoplay !== false ? L('oui', 'on') : L('non', 'off')}</button></div>`;
    html += `<div class="cards">`;
    if (!S.videos.length) html += `<p class="lead" style="text-align:center">${L('Aucune vidéo pour l’instant. Tourne ta première !', 'No videos yet. Film your first one!')}</p>`;
    for (const v of S.videos.slice(0, 15)) {
      html += `<div class="vid ${v.viral ? 'viral' : ''}"><div class="em">${v.emoji}</div><div><b>${v.titre}</b><small><span class="stars" style="font-size:12px">${starsHtml(v.stars)}</span>${v.viral ? ` · 🔥 ${L('VIRALE', 'VIRAL')}` : ''}${v.doubled ? ' · x2' : ''}</small>
        <div class="bar"><i data-live="vbar" data-id="${v.id}"></i></div></div>
        <div><div class="views" data-live="vviews" data-id="${v.id}"></div>${v.seed && !S.prod ? `<button class="btn small" data-act="play" data-k="${v.id}">▶ ${L('Voir', 'Watch')}</button>` : ''}${!v.doubled ? adBtn(`<button class="btn ad small" data-act="ad-double" data-k="${v.id}">${L('x2 vues', 'x2 views')}</button>`) : ''}</div></div>`;
    }
    html += `</div><h3>Records</h3><div class="cards"><div class="card"><div class="ic">🏆</div><div><b>${L('Meilleure vidéo', 'Best video')} : ${fmt(S.stats.bestViews)} ${BONUS_TXT.views}</b><small>${L(`${S.videosMade} vidéos publiées · ${S.stats.viral} virales · ${S.stats.minigames} mini-jeux joués`, `${S.videosMade} videos posted · ${S.stats.viral} viral · ${S.stats.minigames} mini-games played`)}</small></div><span></span></div></div>`;
  } else if (tab === 'missions') {
    while (S.missions.length < 3) S.missions.push(newMission());
    html += `<h2>🎯 Missions</h2><p class="lead">${L('Remplis-les pour gagner des pièces et des coffres. Une nouvelle mission remplace chaque mission terminée.', 'Complete them to earn coins and chests. A new mission replaces each one you finish.')}</p><div class="cards">`;
    S.missions.forEach((m, i) => {
      const done = m.prog >= m.target;
      const rw = m.reward.coins ? `🪙 ${fmt(m.reward.coins)}` : `🎁 ${CHESTS[m.reward.chest].nom}`;
      html += `<div class="card"><div class="ic">${done ? '✅' : '🎯'}</div><div><b>${MISSION_TXT[m.type](m)}</b><small>${L('Récompense', 'Reward')} : ${rw}</small>
        <div class="bar" style="height:8px;margin-top:4px"><i style="width:${Math.min(100, m.prog / m.target * 100)}%" data-live="mbar" data-i="${i}"></i></div></div>
        ${done ? `<button class="btn go small" data-act="claim" data-i="${i}">${L('Récupérer', 'Claim')}</button>` : `<span class="lvl" data-live="mprog" data-i="${i}"></span>`}</div>`;
    });
    html += `</div><p class="lead" style="margin-top:12px">${L(`${S.missionsDone} mission(s) accomplie(s).`, `${S.missionsDone} mission(s) completed.`)}</p>`;
    const done = ACH.filter(a => S.ach[a[0]]).length;
    html += `<h3>🏆 ${L('Succès', 'Achievements')} (${done}/${ACH.length})</h3><div class="achgrid">`;
    for (const [id, em, txt, test, rw] of ACH) {
      const got = S.ach[id], ready = !got && test();
      html += `<div class="ach ${got ? 'got' : ready ? 'ready' : ''}"><span class="e">${em}</span><b>${txt}</b><small>${rw.coins ? `🪙 ${fmt(incomeRef() * rw.coins)}` : `🎁 ${CHESTS[rw.chest].nom}`}</small>
        ${ready ? `<button class="btn go small" data-act="ach" data-k="${id}">${L('Récupérer', 'Claim')}</button>` : got ? '<small>✅</small>' : ''}</div>`;
    }
    html += `</div>`;
  } else if (tab === 'sponsors') {
    html += `<h2>🤝 Sponsors</h2>`;
    if (S.studio < 2) {
      html += `<p class="lead">${L(`Les marques ne signent qu’avec les studios sérieux. Passe au <b>${STUDIOS[2].nom}</b> pour recevoir des offres de contrat.`, `Brands only sign serious studios. Upgrade to the <b>${STUDIOS[2].nom}</b> to get contract offers.`)}</p><div class="cards"><div class="card locked"><div class="ic">🔒</div><div><b>${L('Contrats de sponsoring', 'Sponsorship deals')}</b><small>${L('Publie des vidéos de qualité dans le temps imparti : grosse récompense + 30 % de pièces pendant le contrat.', 'Post quality videos before the deadline: big reward + 30% coins during the deal.')}</small></div><span></span></div></div>`;
    } else {
      html += `<p class="lead">${L('Un seul contrat à la fois. Pendant un contrat, tes vidéos rapportent +30 % de pièces.', 'One deal at a time. During a deal, your videos earn +30% coins.')}</p>`;
      if (S.sponsor) {
        const s = S.sponsor;
        html += `<div class="card" style="border-color:var(--green)"><div class="ic">${s.emoji}</div><div><b>${s.brand}</b><small>${L(`Publier ${s.n} vidéos ${s.minStars}★+`, `Post ${s.n} videos ${s.minStars}★+`)} · ${s.prog}/${s.n} · ${L('reste', 'time left')} <span data-live="sponsor"></span></small>
          <div class="bar" style="height:8px;margin-top:4px"><i style="width:${s.prog / s.n * 100}%"></i></div></div><span class="lvl">🪙 ${fmt(s.reward)}</span></div>`;
      } else {
        html += `<div class="cards">${S.offers.map((o, i) => `<div class="card"><div class="ic">${o.emoji}</div><div><b>${o.brand}</b><small>${L(`Publier ${o.n} vidéos ${o.minStars}★ ou plus en ${fmtTime(o.time)}`, `Post ${o.n} videos ${o.minStars}★+ within ${fmtTime(o.time)}`)}</small></div>
          <button class="btn go small" data-act="sign" data-i="${i}">${L('Signer', 'Sign')} · 🪙 ${fmt(o.reward)}</button></div>`).join('') || `<p class="lead">${L('Aucune offre pour le moment.', 'No offers right now.')}</p>`}</div>
          <p class="lead" style="margin-top:10px">${L('Nouvelles offres dans', 'New offers in')} <span data-live="offers"></span></p>`;
      }
    }
  }
  if (el._h === html) { updateLive(); return; }
  el.innerHTML = html; el._h = html;
  el.querySelectorAll('canvas[data-cat]').forEach(c => catThumb(c, c.dataset.cat));
  updateLive();
}

function updateLive() {
  const t = now();
  $('#sCoins').textContent = fmt(S.coins);
  $('#sSubs').textContent = fmt(S.subs);
  $('#sViews').textContent = fmt(S.views);
  const pr = passiveRate(); $('#sRate').textContent = pr.coins > 0.05 ? `+${fmt(pr.coins * 60)}/min` : '';
  const nr = RANKS.find(([s0]) => s0 > S.subs);
  $('#rank').textContent = `${S.stars ? `🌟${S.stars} · ` : ''}${rankName()}${nr ? ` → ${fmt(nr[0])}` : ''}`;
  document.querySelectorAll('[data-live]').forEach(el => {
    const k = el.dataset.live;
    switch (k) {
      case 'chest': el.textContent = S.chests.length >= 8 ? L('Plein !', 'Full!') : fmtTime((S.nextChestAt - t) / 1000); break;
      case 'prodbar': if (S.prod) el.style.width = (S.prod.p / S.prod.dur * 100) + '%'; break;
      case 'prodtime': if (S.prod) el.textContent = fmtTime(S.prod.dur - S.prod.p); break;
      case 'prodstars': if (S.prod) el.innerHTML = starsHtml(starsOf(baseQuality() * S.prod.mult)); break;
      case 'trendtime': el.textContent = `${L('nouvelles dans', 'new in')} ${fmtTime((S.trendsAt - t) / 1000)}`; break;
      case 'vbar': { const v = S.videos.find(x => x.id === el.dataset.id); if (v) el.style.width = (v.got / v.total * 100) + '%'; break; }
      case 'vviews': { const v = S.videos.find(x => x.id === el.dataset.id); if (v) el.textContent = '👁 ' + fmt(v.got); break; }
      case 'mprog': { const m = S.missions[+el.dataset.i]; if (m) el.textContent = m.type === 'views' ? `${fmt(m.prog)}/${fmt(m.target)}` : `${Math.floor(m.prog)}/${m.target}`; break; }
      case 'mbar': { const m = S.missions[+el.dataset.i]; if (m) el.style.width = Math.min(100, m.prog / m.target * 100) + '%'; break; }
      case 'sponsor': if (S.sponsor) el.textContent = fmtTime((S.sponsor.until - t) / 1000); break;
      case 'offers': el.textContent = fmtTime((S.offersAt - t) / 1000); break;
      case 'guest': if (S.guest) el.textContent = fmtTime((S.guest.until - t) / 1000); break;
    }
  });
  document.querySelectorAll('[data-cost]').forEach(b => { b.disabled = S.coins < +b.dataset.cost || S.subs < +(b.dataset.needsubs || 0) || S.studio < +(b.dataset.needstudio || 0); });
}

/* ---------- Actions ---------- */
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (S.sound) { try { audio.ensure(); } catch (err) { /* ignore */ } }
  const k = b.dataset.k, i = +b.dataset.i;
  switch (b.dataset.act) {
    case 'sel': S.sel = i; sfx('pop'); dirtyActions(); break;
    case 'shoot': startProduction(); break;
    case 'publish': publish(); break;
    case 'mg': startMinigame(k); break;
    case 'up': { const c = upCost(k); if (S.coins >= c && S.up[k] < UPGRADES[k].max) { S.coins -= c; S.up[k]++; sfx('cash'); toast(`${UPGRADES[k].emoji} ${UPGRADES[k].nom} ${L('niveau', 'level')} ${S.up[k]} !`, 'good'); progress('upgrade', 1); dirtyTab(); dirtyActions(); } break; }
    case 'studio': { const ns = STUDIOS[S.studio + 1]; if (ns && S.coins >= ns.cost) { S.coins -= ns.cost; S.studio++; sfx('fanfare'); happytime(); toast(L(`🏢 Bienvenue au ${ns.nom} ! ${ns.slots} chats dans l’équipe.`, `🏢 Welcome to the ${ns.nom}! ${ns.slots} cats in the team.`), 'gold'); progress('upgrade', 1); if (S.studio === 2) rollOffers(); dirtyTab(); } break; }
    case 'platform': { const p = PLATFORMS.find(x => x.id === k); if (p && S.coins >= p.cost && S.subs >= p.subs) { S.coins -= p.cost; S.platforms.push(k); sfx('fanfare'); toast(L(`${p.emoji} Ta chaîne est maintenant sur ${p.nom} !`, `${p.emoji} Your channel is now on ${p.nom}!`), 'gold'); progress('upgrade', 1); dirtyTab(); dirtyActions(); } break; }
    case 'decor': { const d = DECOR[k]; if (d && S.coins >= d.cost) { S.coins -= d.cost; S.decors.push(k); sfx('cash'); toast(`🖼️ ${L('Nouveau décor', 'New set')} : ${d.label}`, 'good'); progress('upgrade', 1); dirtyTab(); dirtyActions(); } break; }
    case 'effect': S.effect = S.effect === k ? null : k; dirtyTab(); break;
    case 'skin': S.skin = k || null; dirtyTab(); break;
    case 'star': { S.team = [k, ...S.team.filter(x => x !== k)]; sfx('miaou'); dirtyTab(); break; }
    case 'team': { const t = S.team.slice(0, slots()); if (t.length >= slots()) { toast(L(`L’équipe est complète (${slots()} places). Agrandis ton studio !`, `Your team is full (${slots()} slots). Upgrade your studio!`), 'bad'); break; } S.team = [...t, k]; sfx('pop'); dirtyTab(); break; }
    case 'unteam': S.team = S.team.filter(x => x !== k); dirtyTab(); break;
    case 'open': openChest(i); break;
    case 'claim': claimMission(i); break;
    case 'ach': claimAch(k); break;
    case 'daily': showDaily(); break;
    case 'season': newSeason(); break;
    case 'sign': acceptOffer(i); break;
    case 'lang': setLang(P.lang === 'fr' ? 'en' : 'fr'); break;
    case 'play': { const v = S.videos.find(x => x.id === k); if (v) { playVideo(v); if (window.matchMedia('(orientation: portrait)').matches) document.querySelector('.phone').scrollIntoView({ behavior: 'smooth', block: 'center' }); } break; }
    case 'autoplay': S.autoplay = S.autoplay === false; dirtyTab(); break;
    case 'ad-speed': if (S.prod && await Ads.rewarded()) { S.prod.p = S.prod.dur; toast(L('⚡ Montage terminé !', '⚡ Editing done!'), 'good'); } break;
    case 'ad-chest': if (S.chests.length < 8 && await Ads.rewarded()) { const ty = Math.random() < 0.35 ? 'or' : 'argent'; addChest(ty); openChest(S.chests.length - 1); } break;
    case 'ad-double': { const v = S.videos.find(x => x.id === k); if (v && !v.doubled && await Ads.rewarded()) { v.doubled = true; const extra = v.total; v.total *= 2; if (v.got >= extra - 1) { credit(extra, v.cpv, v.spv); v.got = v.total; } toast(`📈 ${L('Vues doublées', 'Views doubled')} : +${fmt(extra)} 👁`, 'gold'); sfx('fanfare'); dirtyTab(); } break; }
    case 'ad-guest': if (await Ads.rewarded()) { const pool = CATS.filter(c => c.r === 'legendaire' && !c.event); const g = pick(pool); S.guest = { id: g.id, until: now() + 300000 }; toast(L(`🌟 ${g.nom} rejoint ton studio pendant 5 min !`, `🌟 ${g.nom} joins your studio for 5 min!`), 'gold'); sfx('fanfare'); dirtyTab(); } break;
  }
});
$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  tab = b.dataset.tab; document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('active', x === b)); sfx('pop'); dirtyTab();
});
$('#btnSound').addEventListener('click', () => { S.sound = !S.sound; $('#btnSound').textContent = S.sound ? '🔊' : '🔇'; });
cv.addEventListener('click', () => { sfx('miaou'); spawn('up', 3); });
if (EVENT) {
  const ev = EVENTS[EVENT]; const eb = $('#eventBadge'); eb.hidden = false; eb.dataset.ev = EVENT; eb.textContent = `${ev.emoji} ${ev.nom}`;
  eb.addEventListener('click', () => {
    openModal(`<h2>${ev.emoji} ${L('Événement', 'Event')} : ${ev.nom}</h2><p>${L('Tendances spéciales (+25 % de vues), coffres festifs et un chat exclusif à collectionner :', 'Special trends (+25% views), festive chests and an exclusive cat to collect:')}</p>
    <div class="reveal"><div class="reward r-legendaire"><canvas id="evcat"></canvas><b>${CAT[ev.cat].nom}</b><small>${bonusTxt(CAT[ev.cat].bonus)}</small></div></div><button class="btn primary" data-close>${L('C’est parti !', 'Let’s go!')}</button>`);
    catThumb($('#evcat'), ev.cat);
  });
}

/* ---------- Ouverture de coffre ---------- */
function showChestOpening(type, rewards) {
  const def = CHESTS[type];
  openModal(`<h2>${def.nom}</h2><p>${L('Touche le coffre pour l’ouvrir !', 'Tap the chest to open it!')}</p><div class="bigchest" id="bigchest">${type === 'event' && EVENT ? EVENTS[EVENT].emoji : '🎁'}</div>`, false);
  sfx('roulement');
  $('#bigchest').onclick = () => {
    sfx('fanfare');
    const html = rewards.map((r, k) => {
      const delay = `style="animation-delay:${k * 0.18}s"`;
      if (r.type === 'coins') return `<div class="reward" ${delay}><div class="e">🪙</div><b>+${fmt(r.n)}</b><small>${BONUS_TXT.coins}</small></div>`;
      if (r.type === 'cat') { const d = CAT[r.id]; return `<div class="reward r-${d.r}" ${delay}><canvas data-rcat="${r.id}"></canvas><b>${d.nom}</b><small class="t-${d.r}">${RARITY[d.r].label}</small><small>${r.isNew ? L('✨ NOUVEAU !', '✨ NEW!') : r.up ? `⬆️ ${L('Niveau', 'Level')} ${r.up} !` : L('+1 🃏 doublon', '+1 🃏 duplicate')}</small></div>`; }
      if (r.type === 'decor') return `<div class="reward" ${delay}><div class="e">🖼️</div><b>${DECOR[r.id].label}</b><small>${L('Nouveau décor', 'New set')}</small></div>`;
      if (r.type === 'effect') return `<div class="reward" ${delay}><div class="e">✨</div><b>${EFFECTS[r.id]}</b><small>${L('Effet spécial', 'Special effect')}</small></div>`;
      if (r.type === 'skin') return `<div class="reward" ${delay}><div class="e">🎩</div><b>${SKINS[r.id]}</b><small>${L('Tenue', 'Outfit')}</small></div>`;
      return '';
    }).join('');
    $('#modalBox').innerHTML = `<h2>🎉 ${L('Récompenses', 'Rewards')}</h2><div class="reveal">${html}</div><button class="btn primary big full" data-close>${L('Super !', 'Awesome!')}</button>`;
    $('#modal').dataset.closable = '1';
    $('#modalBox').querySelectorAll('canvas[data-rcat]').forEach(c => catThumb(c, c.dataset.rcat, 'choque'));
    const best = rewards.filter(r => r.type === 'cat').map(r => CAT[r.id].r);
    if (best.includes('mythique') || best.includes('legendaire')) { sfx('boom'); spawn('up', 30); happytime(); }
  };
}

/* =====================================================================
   MINI-JEUX
   ===================================================================== */
let mg = null;
function mgStop() { if (mg) { mg.stop = true; window.removeEventListener('keydown', mg.onKey); window.removeEventListener('keyup', mg.onKeyUp); mg = null; } }

function startMinigame(kind) {
  if (!S.prod || S.prod.games[kind] != null) return;
  openModal(`<h2>${MGS[kind][0]} ${MGS[kind][1]}</h2><p>${MGS[kind][2]}</p><canvas class="mg" id="mgc" width="800" height="600"></canvas>
    <div class="row" style="margin-top:10px"><button class="btn" id="mgquit">${L('Abandonner', 'Give up')}</button></div>`, false);
  const canvas = $('#mgc'); const c = canvas.getContext('2d');
  mg = { kind, t: 0, stop: false, canvas, c, score: 0, done: false };
  $('#mgquit').onclick = () => endMinigame(0);
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * 800 / r.width, (e.clientY - r.top) * 600 / r.height]; };
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); if (mg && !mg.done) { mg.tap(...pos(e)); if (mg.move) mg.move(...pos(e)); } });
  canvas.addEventListener('pointermove', (e) => { if (mg && !mg.done && mg.move) mg.move(...pos(e)); });
  mg.keys = {};
  mg.onKeyUp = (e) => { if (mg) mg.keys[e.code] = false; };
  window.addEventListener('keyup', mg.onKeyUp);
  mg.onKey = (e) => { if (!mg || mg.done) return; mg.keys[e.code] = true; if (e.code === 'Space') { e.preventDefault(); mg.tap(-1, -1, 'space'); } const lane = { ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2, KeyA: 0, KeyS: 1, KeyD: 2 }[e.code]; if (lane != null) { e.preventDefault(); mg.tap(-1, -1, 'lane' + lane); } };
  window.addEventListener('keydown', mg.onKey);
  ({ shot: mgShot, edit: mgEdit, trend: mgTrend, casting: mgCasting, likes: mgLikes })[kind](mg);
  let last = performance.now();
  const loop = (ts) => { if (!mg || mg.stop) return; const dt = Math.min(0.05, (ts - last) / 1000); last = ts; mg.t += dt; mg.update(dt); if (!mg || mg.stop) return; mg.draw(c); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
function endMinigame(score) {
  if (!mg || mg.done) return;
  mg.done = true; const kind = mg.kind;
  score = clamp(score, 0, 1);
  if (S.prod) {
    S.prod.games[kind] = score;
    S.prod.mult *= 1 + 0.5 * score;
    const remain = S.prod.dur - S.prod.p; S.prod.p += remain * (0.25 + 0.35 * score);
  }
  S.stats.minigames++; progress('minigame', 1);
  const grade = score >= 0.9 ? L('PARFAIT !', 'PERFECT!') : score >= 0.6 ? L('Super !', 'Great!') : score >= 0.3 ? L('Pas mal', 'Not bad') : L('Raté…', 'Missed…');
  sfx(score >= 0.6 ? 'fanfare' : 'triste');
  $('#modalBox').innerHTML = `<h2>${grade}</h2><p>Score : <b>${Math.round(score * 100)}${PCT}</b></p>
    <div class="reveal"><div class="reward"><div class="e">⭐</div><b>+${Math.round(score * 50)}${PCT}</b><small>${BONUS_TXT.quality}</small></div><div class="reward"><div class="e">⏩</div><b>−${Math.round((0.25 + 0.35 * score) * 100)}${PCT}</b><small>${L('temps restant', 'time left')}</small></div></div>
    <button class="btn primary big full" data-close>${L('Continuer', 'Continue')}</button>`;
  $('#modal').dataset.closable = '1';
  window.removeEventListener('keydown', mg.onKey); window.removeEventListener('keyup', mg.onKeyUp); mg.stop = true; mg = null;
  dirtyActions();
}
function mgBg(c, a = '#2A1A38', b = '#120C18') { const g = c.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 800, 600); }
function mgText(c, s, x, y, size, col = '#fff') { c.font = `${size}px "Luckiest Guy", "Fredoka", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = size / 5; c.strokeStyle = '#1E1419'; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }

/* 📸 Prise de vue : cliquer au bon moment */
function mgShot(m) {
  const sc = starCat();
  m.shots = []; m.x = 0; m.dir = 1; m.speed = 0.7; m.flash = 0; m.emo = 'neutre';
  const newZone = () => { m.zone = rand(0.15, 0.75); m.zw = 0.14 - m.shots.length * 0.025; };
  newZone();
  m.tap = () => {
    if (m.shots.length >= 3 || performance.now() < m.waitUntil) return;
    const center = m.zone + m.zw / 2; const d = Math.abs(m.x - center);
    const sc2 = d < 0.02 ? 1 : d < m.zw / 2 ? 0.75 : d < m.zw ? 0.3 : 0;
    m.shots.push(sc2); m.flash = 1; m.emo = sc2 >= 1 ? 'choque' : sc2 >= 0.75 ? 'rire' : sc2 > 0 ? 'malicieux' : 'colere';
    sfx(sc2 >= 0.75 ? 'ding' : sc2 > 0 ? 'pop' : 'scratch');
    m.wait = 0.6; m.waitUntil = performance.now() + 550; m.speed += 0.35;
    if (m.shots.length >= 3) setTimeout(() => endMinigame(m.shots.reduce((a, b) => a + b, 0) / 3), 900); else setTimeout(newZone, 500);
  };
  m.wait = 0; m.waitUntil = 0;
  m.update = (dt) => { if (m.wait > 0) { m.wait -= dt; if (performance.now() < m.waitUntil) return; m.wait = 0; } m.x += m.dir * m.speed * dt; if (m.x > 1) { m.x = 1; m.dir = -1; } if (m.x < 0) { m.x = 0; m.dir = 1; } m.flash = Math.max(0, m.flash - dt * 2.5); };
  m.draw = (c) => {
    c.save(); c.beginPath(); c.rect(0, 0, 800, 600); c.clip();
    c.save(); c.scale(800 / W, 800 / W); c.translate(0, -560); drawScene(c, S.prod?.decor || 'salon', m.t); c.restore();
    drawCat(c, { x: 400, y: 470, s: 0.4, fur: sc.fur, emo: m.wait > 0 ? m.emo : 'neutre', acc: catAccWithSkin(sc), t: m.t, local: 0.5 - m.wait });
    // viseur
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 5; const CL = 50;
    [[120, 40], [680, 40], [120, 420], [680, 420]].forEach(([x, y], k) => { const sx = k % 2 ? -1 : 1, sy = k > 1 ? -1 : 1; c.beginPath(); c.moveTo(x, y + sy * CL); c.lineTo(x, y); c.lineTo(x + sx * CL, y); c.stroke(); });
    if (m.flash > 0) { c.fillStyle = `rgba(255,255,255,${m.flash})`; c.fillRect(0, 0, 800, 600); }
    // barre
    c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(0, 470, 800, 130);
    const bx = 60, bw = 680, by = 500, bh = 40;
    c.fillStyle = '#3A2649'; c.fillRect(bx, by, bw, bh);
    c.fillStyle = '#3CE87A'; c.fillRect(bx + m.zone * bw, by, m.zw * bw, bh);
    c.fillStyle = '#FFD23F'; c.fillRect(bx + (m.zone + m.zw / 2) * bw - 7, by, 14, bh);
    c.fillStyle = '#FFFFFF'; c.fillRect(bx + m.x * bw - 4, by - 12, 8, bh + 24);
    mgText(c, `📸 ${m.shots.length}/3`, 400, 570, 30);
    m.shots.forEach((s, k) => mgText(c, s >= 1 ? L('PARFAIT', 'PERFECT') : s >= 0.75 ? L('BIEN', 'GOOD') : s > 0 ? L('BOF', 'MEH') : L('FLOU', 'BLURRY'), 150 + k * 250, 80, 40, s >= 0.75 ? '#3CE87A' : s > 0 ? '#FFD23F' : '#FF4F5E'));
    c.restore();
  };
}

/* 🎬 Montage : jeu de rythme */
function mgEdit(m) {
  const bpm = 112, beat = 60 / bpm; const notes = [];
  let tt = 1.5; while (tt < 15) { notes.push({ t: tt, lane: Math.floor(Math.random() * 3), hit: false, miss: false }); tt += beat * (Math.random() < 0.3 ? 0.5 : Math.random() < 0.5 ? 1 : 2); }
  m.notes = notes; m.hits = 0; m.combo = 0; m.fb = []; m.lastBeat = 0;
  const HITY = 500, SPEED = 380;
  const laneX = (l) => 160 + l * 240;
  m.tap = (x, y, key) => {
    let lane = key && key.startsWith('lane') ? +key.slice(4) : x >= 0 ? clamp(Math.floor((x - 40) / 240), 0, 2) : -1;
    if (lane < 0) return;
    let best = null, bd = 1;
    for (const n of m.notes) { if (n.hit || n.miss || n.lane !== lane) continue; const d = Math.abs(n.t - m.t); if (d < bd) { bd = d; best = n; } }
    if (best && bd < 0.18) { best.hit = true; m.hits += bd < 0.08 ? 1 : 0.7; m.combo++; sfx('pop'); m.fb.push({ lane, txt: bd < 0.08 ? L('PARFAIT', 'PERFECT') : L('BIEN', 'GOOD'), col: bd < 0.08 ? '#3CE87A' : '#FFD23F', t: 0 }); }
    else { m.combo = 0; m.fb.push({ lane, txt: L('RATÉ', 'MISS'), col: '#FF4F5E', t: 0 }); }
  };
  m.update = (dt) => {
    for (const n of m.notes) if (!n.hit && !n.miss && m.t - n.t > 0.2) { n.miss = true; m.combo = 0; }
    m.fb.forEach(f => f.t += dt); m.fb = m.fb.filter(f => f.t < 0.6);
    if (Math.floor(m.t / beat) !== m.lastBeat) { m.lastBeat = Math.floor(m.t / beat); }
    if (m.t > 16) endMinigame(m.hits / m.notes.length * 1.1);
  };
  m.draw = (c) => {
    mgBg(c, '#1D1430', '#0B0812');
    for (let l = 0; l < 3; l++) { c.fillStyle = l % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.07)'; c.fillRect(40 + l * 240, 0, 240, 600); }
    const pulse = 1 + 0.08 * Math.max(0, 1 - ((m.t % beat) / beat) * 3);
    c.strokeStyle = '#FF3DA0'; c.lineWidth = 6 * pulse; c.beginPath(); c.moveTo(40, HITY); c.lineTo(760, HITY); c.stroke();
    for (let l = 0; l < 3; l++) { c.strokeStyle = '#FFFFFF55'; c.lineWidth = 4; c.beginPath(); c.arc(laneX(l), HITY, 46, 0, TAU); c.stroke(); mgText(c, ['←', '↓', '→'][l], laneX(l), 565, 28, '#C7AECF'); }
    for (const n of m.notes) {
      if (n.hit) continue; const y = HITY - (n.t - m.t) * SPEED; if (y < -60 || y > 640) continue;
      c.save(); c.translate(laneX(n.lane), y);
      c.fillStyle = n.miss ? '#555' : ['#FF3DA0', '#2EE6FF', '#FFD23F'][n.lane]; c.beginPath(); c.roundRect(-60, -32, 120, 64, 14); c.fill(); c.lineWidth = 5; c.strokeStyle = '#1E1419'; c.stroke();
      c.fillStyle = '#1E1419'; for (let k = -2; k <= 2; k++) { c.fillRect(k * 22 - 6, -26, 12, 10); c.fillRect(k * 22 - 6, 16, 12, 10); }
      c.restore();
    }
    m.fb.forEach(f => mgText(c, f.txt, laneX(f.lane), HITY - 70 - f.t * 60, 30, f.col));
    mgText(c, `Combo ${m.combo}`, 400, 40, 30, '#FFD23F');
    c.fillStyle = '#FF3DA0'; c.fillRect(0, 0, 800 * Math.min(1, m.t / 16), 8);
  };
}

/* 🔥 Tendance virale : attraper les hashtags */
function mgTrend(m) {
  const GOOD = L(['#chat', '#viral', '#pourtoi', '#miaou', '#fyp', '#drôle', '#chatdrôle', '#trend', '#chatsdunet', '#mignon'], ['#cat', '#viral', '#foryou', '#meow', '#fyp', '#funny', '#funnycat', '#trend', '#catsofinternet', '#cute']);
  const BAD = L(['#ennui', '#spam', '#flop', '#cringe', '#bug'], ['#boring', '#spam', '#flop', '#cringe', '#bug']);
  m.tags = []; m.good = 0; m.bad = 0; m.spawned = 0; m.next = 0; m.pops = [];
  m.tap = (x, y) => {
    for (let i = m.tags.length - 1; i >= 0; i--) {
      const g = m.tags[i];
      if (Math.abs(x - g.x) < g.w / 2 + 12 && Math.abs(y - g.y) < 34) {
        m.tags.splice(i, 1);
        if (g.good) { m.good++; sfx('pop'); m.pops.push({ x: g.x, y: g.y, txt: '+1 💖', col: '#3CE87A', t: 0 }); }
        else { m.bad++; sfx('klaxon'); m.pops.push({ x: g.x, y: g.y, txt: '☠️ −1', col: '#FF4F5E', t: 0 }); m.shake = 0.3; }
        return;
      }
    }
  };
  m.shake = 0;
  m.update = (dt) => {
    m.next -= dt;
    if (m.t < 14 && m.next <= 0) {
      const good = Math.random() < 0.7; const txt = good ? pick(GOOD) : pick(BAD);
      m.c.font = '700 30px Fredoka, sans-serif';
      const fromLeft = Math.random() < 0.5;
      m.tags.push({ txt, good, w: m.c.measureText(txt).width + 30, x: fromLeft ? -80 : 880, y: rand(70, 540), vx: (fromLeft ? 1 : -1) * rand(160, 280 + m.t * 12), wob: rand(0, TAU) });
      if (good) m.spawned++; m.next = rand(0.35, 0.7) - m.t * 0.012;
    }
    m.tags.forEach(g => { g.x += g.vx * dt; g.y += Math.sin(m.t * 3 + g.wob) * 30 * dt; });
    m.tags = m.tags.filter(g => g.x > -150 && g.x < 950);
    m.pops.forEach(p => p.t += dt); m.pops = m.pops.filter(p => p.t < 0.7);
    m.shake = Math.max(0, m.shake - dt);
    if (m.t > 15) endMinigame(m.good / Math.max(1, m.spawned * 0.75) - m.bad * 0.12);
  };
  m.draw = (c) => {
    c.save(); if (m.shake > 0) c.translate(rand(-8, 8), rand(-8, 8));
    mgBg(c, '#3B1747', '#14294A');
    for (const g of m.tags) {
      c.font = '700 30px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = g.good ? '#FF3DA0' : '#3A3A44'; c.beginPath(); c.roundRect(g.x - g.w / 2, g.y - 28, g.w, 56, 28); c.fill();
      c.lineWidth = 4; c.strokeStyle = g.good ? '#FFD23F' : '#FF4F5E'; c.stroke();
      c.fillStyle = '#FFFFFF'; c.fillText(g.txt, g.x, g.y + 2);
    }
    m.pops.forEach(p => mgText(c, p.txt, p.x, p.y - p.t * 80, 30, p.col));
    mgText(c, `💖 ${m.good}   ☠️ ${m.bad}`, 400, 34, 30, '#FFD23F');
    c.fillStyle = '#2EE6FF'; c.fillRect(0, 592, 800 * Math.min(1, m.t / 15), 8);
    c.restore();
  };
}

/* 🃏 Casting : retrouver les paires de chats */
function mgCasting(m) {
  const pool = CATS.filter(c => !c.event).sort(() => Math.random() - 0.5).slice(0, 6);
  const faces = pool.map(d => { const cn = document.createElement('canvas'); cn.width = 150; cn.height = 150; drawCat(cn.getContext('2d'), { x: 75, y: 205, s: 0.3, fur: d.fur, emo: d.emo, acc: d.acc, t: 0.4, local: 1 }); return cn; });
  m.cards = [...pool.keys(), ...pool.keys()].sort(() => Math.random() - 0.5).map(k => ({ k, open: false, done: false, flip: 0 }));
  m.sel = []; m.found = 0; m.wait = 0; m.limit = 30;
  const COLS = 4, CW = 150, CH = 150, GX = (800 - COLS * CW - 3 * 16) / 2, GY = 70;
  const at = (i) => [GX + (i % COLS) * (CW + 16), GY + Math.floor(i / COLS) * (CH + 14)];
  m.tap = (x, y) => {
    if (m.wait > 0 || x < 0) return;
    const i = m.cards.findIndex((c, k) => { const [cx0, cy0] = at(k); return x >= cx0 && x <= cx0 + CW && y >= cy0 && y <= cy0 + CH; });
    if (i < 0) return; const c = m.cards[i]; if (c.open || c.done) return;
    c.open = true; m.sel.push(i); sfx('pop');
    if (m.sel.length === 2) {
      const [a, b] = m.sel.map(k => m.cards[k]);
      if (a.k === b.k) { a.done = b.done = true; m.found++; m.sel = []; sfx('ding'); if (m.found === 6) setTimeout(() => endMinigame(0.55 + 0.45 * Math.max(0, 1 - m.t / m.limit)), 500); }
      else { m.wait = 0.7; }
    }
  };
  m.update = (dt) => {
    m.cards.forEach(c => { c.flip += ((c.open || c.done ? 1 : 0) - c.flip) * Math.min(1, dt * 12); });
    if (m.wait > 0) { m.wait -= dt; if (m.wait <= 0) { m.sel.forEach(k => { m.cards[k].open = false; }); m.sel = []; } }
    if (m.t > m.limit && m.found < 6) endMinigame(m.found / 6 * 0.6);
  };
  m.draw = (c) => {
    mgBg(c, '#2A1A38', '#120C18');
    m.cards.forEach((cd, i) => {
      const [x, y] = at(i); const sx = Math.abs(Math.cos(cd.flip * Math.PI)); const front = cd.flip > 0.5;
      c.save(); c.translate(x + CW / 2, y + CH / 2); c.scale(Math.max(0.05, sx), 1);
      c.beginPath(); c.roundRect(-CW / 2, -CH / 2, CW, CH, 18);
      c.fillStyle = front ? (cd.done ? '#2F7A4A' : '#4A3060') : '#FF3DA0'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#1E1419'; c.stroke();
      if (front) c.drawImage(faces[cd.k], -CW / 2, -CH / 2, CW, CH); else mgText(c, '🐾', 0, 4, 50);
      c.restore();
    });
    mgText(c, `🃏 ${m.found}/6   ⏱ ${Math.max(0, Math.ceil(m.limit - m.t))}`, 400, 36, 30, '#FFD23F');
  };
}

/* 👍 Likes : attraper les likes qui tombent */
function mgLikes(m) {
  m.x = 400; m.items = []; m.next = 0; m.got = 0; m.bad = 0; m.spawned = 0; m.pops = []; m.flash = 0;
  m.tap = () => {};
  m.move = (x) => { if (x >= 0) m.x = clamp(x, 70, 730); };
  m.update = (dt) => {
    if (m.keys.ArrowLeft || m.keys.KeyA) m.x = clamp(m.x - 620 * dt, 70, 730);
    if (m.keys.ArrowRight || m.keys.KeyD) m.x = clamp(m.x + 620 * dt, 70, 730);
    m.next -= dt;
    if (m.t < 14 && m.next <= 0) { const good = Math.random() < 0.75; m.items.push({ good, e: good ? pick(['👍', '❤️', '⭐', '😹']) : '👎', x: rand(60, 740), y: -30, v: rand(240, 330) + m.t * 14 }); if (good) m.spawned++; m.next = rand(0.3, 0.55) - m.t * 0.01; }
    m.items.forEach(it => { it.y += it.v * dt; });
    m.items = m.items.filter(it => {
      if (it.y > 500 && it.y < 560 && Math.abs(it.x - m.x) < 80) {
        if (it.good) { m.got++; sfx('pop'); m.pops.push({ x: it.x, y: 480, txt: '+1', col: '#3CE87A', t: 0 }); } else { m.bad++; m.flash = 0.3; sfx('scratch'); m.pops.push({ x: it.x, y: 480, txt: '−1', col: '#FF4F5E', t: 0 }); }
        return false;
      }
      return it.y < 640;
    });
    m.pops.forEach(p => p.t += dt); m.pops = m.pops.filter(p => p.t < 0.6);
    m.flash = Math.max(0, m.flash - dt);
    if (m.t > 15) endMinigame(m.got / Math.max(1, m.spawned * 0.75) - m.bad * 0.12);
  };
  m.draw = (c) => {
    mgBg(c, '#14294A', '#2A1A38');
    if (m.flash > 0) { c.fillStyle = `rgba(255,79,94,${m.flash})`; c.fillRect(0, 0, 800, 600); }
    c.font = '52px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    m.items.forEach(it => c.fillText(it.e, it.x, it.y));
    c.save(); c.translate(m.x, 540);
    c.beginPath(); c.roundRect(-70, -30, 140, 60, 16); c.fillStyle = '#0D0A10'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#FF3DA0'; c.stroke();
    c.fillStyle = '#2EE6FF'; c.fillRect(-58, -20, 116, 40); c.restore();
    m.pops.forEach(p => mgText(c, p.txt, p.x, p.y - p.t * 80, 32, p.col));
    mgText(c, `👍 ${m.got}   👎 ${m.bad}`, 400, 34, 30, '#FFD23F');
    c.fillStyle = '#FF3DA0'; c.fillRect(0, 592, 800 * Math.min(1, m.t / 15), 8);
  };
}

function applyStaticText() {
  document.title = L('Chatastrophe Studio Tycoon', 'Catastrophe Studio Tycoon');
  $('#brandName').innerHTML = L('Chatastrophe <span>Tycoon</span>', 'Catastrophe <span>Tycoon</span>');
  const names = { studio: L('Studio', 'Studio'), chats: L('Chats', 'Cats'), coffres: L('Coffres', 'Chests'), videos: L('Vidéos', 'Videos'), missions: 'Missions', sponsors: 'Sponsors' };
  document.querySelectorAll('#tabs [data-tab]').forEach(b => { b.querySelector('span').textContent = names[b.dataset.tab]; });
  $('#btnLang').textContent = P.lang === 'fr' ? 'EN' : 'FR';
  $('#btnLang').title = L('Switch to English', 'Passer en français');
  $('#sCoinsBox').title = BONUS_TXT.coins; $('#sSubsBox').title = L('Abonnés', 'Subscribers'); $('#sViewsBox').title = L('Vues', 'Views');
}

/* =====================================================================
   DÉMARRAGE
   ===================================================================== */
function init() {
  if (langChanged && !S.prod && !S.ready) S.trendsAt = 0;
  applyStaticText();
  if (!S.trends.length || (!S.prod && !S.ready && now() > S.trendsAt)) rollTrends();
  while (S.missions.length < 3) S.missions.push(newMission());
  if (S.studio >= 2 && !S.offers.length && !S.sponsor) rollOffers();
  $('#btnSound').textContent = S.sound ? '🔊' : '🔇';
  resizePhone();
  window.addEventListener('resize', resizePhone);
  // Gains hors ligne
  const away = (now() - (S.lastSeen || now())) / 1000;
  if (away > 20) applyOffline(away);
  updateBadges();
  setInterval(() => { if (tabDirty) renderTab(); if (actDirty) renderActions(); updateLive(); updateBadges(); }, 250);
  setInterval(save, 5000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); gameplayStop(); } else gameplayStart(); });
  // Pas de défilement de la page avec Espace / flèches
  window.addEventListener('keydown', (e) => { if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && !/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('pagehide', save);
  renderTab(); renderActions();
  setTimeout(() => { if ($('#modal').hidden) showDaily(); else { const iv = setInterval(() => { if ($('#modal').hidden) { clearInterval(iv); showDaily(); } }, 500); } }, S.videosMade ? 600 : 60000);
  requestAnimationFrame((ts) => { lastFrame = ts; requestAnimationFrame(frame); });
  loadingDone(); gameplayStart();
  document.fonts && document.fonts.ready.then(() => { dirtyTab(); });
}
init();

// Accès console pour tester : window.tycoon.S
window.tycoon = { S, save, reset: () => { noSave = true; erase(SAVE_KEY); location.reload(); } };
