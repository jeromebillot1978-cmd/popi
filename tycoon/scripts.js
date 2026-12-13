/**
 * Scripts des vidéos du Tycoon.
 * - FR : les 16 idées du générateur (js/data.js) + les tendances ci-dessous.
 * - EN : toutes les tendances.
 * Format identique aux concepts du générateur : hooks, setup, escalade, twist (lignes { s, t, e, sc?, fx?, m? }).
 * s : chat | narrateur | humain · {nom} = nom du chat · *mot* = mot mis en valeur.
 */
const N = 'narrateur', C = 'chat', H = 'humain';

/* ---------- Anglais : les 16 idées du générateur ---------- */
export const EN_BASE = {
  president: {
    hooks: ['POV: your cat just got *elected president*.', 'My cat won the election. With *100%* of the kibble vote.'],
    setup: [{ s: N, t: 'Day one in office. {nom} signs his *first decree*.', e: 'fier', fx: 'fanfare' }, { s: C, t: 'Article one: naps are now *mandatory*.', e: 'malicieux' }],
    escalade: [{ s: N, t: 'He replaced the national anthem with *the can opener sound*.', e: 'rire', fx: 'ding' }, { s: C, t: 'The dog? *Exiled.* No further questions.', e: 'colere', m: 'censure' }, { s: N, t: 'The budget went *entirely* to tuna.', e: 'gourmand', m: 'stonks' }, { s: C, t: 'I am not a dictator. I am *a very fluffy leader*.', e: 'fier' }],
    twist: [{ s: N, t: 'He resigned after two days. *Too many meetings, not enough naps.*', e: 'dodo', m: 'mission_echouee' }, { s: C, t: 'Next election, I run for *emperor of the couch*.', e: 'malicieux', m: 'plot_twist' }],
  },
  restaurant: {
    hooks: ['My cat opened a restaurant. The customers *never* came back.', 'POV: your cat is now *head chef*.'],
    setup: [{ s: N, t: 'Grand opening of *Le Chat Gourmand*. One item on the menu.', e: 'fier' }, { s: C, t: 'Today’s special: *tuna*. Tomorrow’s special: *also tuna*.', e: 'gourmand' }],
    escalade: [{ s: N, t: 'A customer asked for a salad. {nom} *knocked it off the table*.', e: 'malicieux', fx: 'boing' }, { s: C, t: 'Complaints go *in the litter box*.', e: 'grincheux', m: 'bruh' }, { s: N, t: 'He ate *every order* before serving it.', e: 'gourmand', m: 'cercle_rouge' }, { s: C, t: 'Tipping is mandatory. *In treats.*', e: 'fier' }],
    twist: [{ s: N, t: 'Five stars on every review. *He wrote them all himself.*', e: 'malicieux', m: 'plot_twist' }, { s: N, t: 'The restaurant closed. {nom} *ate the stock*.', e: 'dodo', m: 'mission_echouee' }],
  },
  patron: {
    hooks: ['My cat replaced my boss. I *miss* the old one.', 'POV: your new manager has *whiskers*.'],
    setup: [{ s: N, t: 'Monday morning. The new boss sits *on the keyboard*.', e: 'fier' }, { s: C, t: 'Meeting at 8. *I will not be there.*', e: 'dodo' }],
    escalade: [{ s: C, t: 'Your report? I *sat on it*. Rejected.', e: 'grincheux', fx: 'scratch' }, { s: N, t: 'He knocked the coffee onto *the quarterly results*.', e: 'malicieux', m: 'degats' }, { s: H, t: 'Can I get a raise?', e: 'neutre' }, { s: C, t: 'You get *one croquette*. Don’t spend it all at once.', e: 'malicieux', m: 'bruh' }],
    twist: [{ s: N, t: 'Productivity went up *300%*. Everyone was too scared to nap.', e: 'choque', m: 'stonks' }, { s: C, t: 'You’re all fired. Except *the fridge*.', e: 'fier', m: 'plot_twist' }],
  },
  internet: {
    hooks: ['My cat discovered the Internet. We have *lost control*.', 'My cat got Wi-Fi. *Big mistake.*'],
    setup: [{ s: N, t: '{nom} touched a laptop for the *first time*.', e: 'choque' }, { s: C, t: 'So this is where *all the cat videos* are hiding.', e: 'amour' }],
    escalade: [{ s: N, t: 'He ordered *forty kilos* of catnip. Express delivery.', e: 'malicieux', m: 'cercle_rouge' }, { s: C, t: 'I left a comment. It just says *"meow"*. Two million likes.', e: 'fier', m: 'stonks' }, { s: N, t: 'He started *arguing with strangers* at 3 a.m.', e: 'colere' }, { s: C, t: 'They said dogs are better. I *ended them*.', e: 'colere', m: 'feu' }],
    twist: [{ s: N, t: 'He is now *the internet’s main character*.', e: 'fier', m: 'plot_twist' }, { s: N, t: 'He unplugged the router. *Too much drama.*', e: 'dodo', m: 'mission_echouee' }],
  },
  travailler: {
    hooks: ['My cat tried to work. It lasted *three seconds*.', 'POV: your cat got *a real job*.'],
    setup: [{ s: N, t: '8 a.m. {nom} arrives at the office *with a tiny tie*.', e: 'fier' }, { s: C, t: 'I am a *professional*. Where is my nap desk?', e: 'malicieux' }],
    escalade: [{ s: N, t: 'Second one: he *fell asleep* on the printer.', e: 'dodo', fx: 'criquets', m: 'criquets_txt' }, { s: C, t: 'Work-life balance means *no work*.', e: 'fier' }, { s: N, t: 'He sent an email to the whole company: *"aaaaaaaaaa"*.', e: 'choque', m: 'cercle_rouge' }, { s: C, t: 'I deserve a *vacation*. I’ve been here for an hour.', e: 'pleure' }],
    twist: [{ s: N, t: 'He got *promoted*. Nobody knows why.', e: 'fier', m: 'stonks' }, { s: N, t: 'He quit. His letter said: *"meow, goodbye"*.', e: 'malicieux', m: 'mission_echouee' }],
  },
  vacances: {
    hooks: ['My cat is going on vacation. *Without me.*', 'POV: your cat packed *his own suitcase*.'],
    setup: [{ s: N, t: '{nom} is packing. *Only snacks.*', e: 'gourmand' }, { s: C, t: 'Don’t call me. *I’ll call you.* Never.', e: 'fier' }],
    escalade: [{ s: N, t: 'He booked *first class*. With my card.', e: 'malicieux', m: 'cercle_rouge' }, { s: C, t: 'The beach is just a *giant litter box*. I love it.', e: 'amour' }, { s: N, t: 'He sent one postcard. It was *blank*.', e: 'malicieux', m: 'bruh' }, { s: C, t: 'Sunburn. *On my nose.* This is a tragedy.', e: 'pleure', m: 'degats' }],
    twist: [{ s: N, t: 'He came back after *one hour*. He missed his bowl.', e: 'pleure', m: 'mission_echouee' }, { s: N, t: 'He now lives there. *He sends no money.*', e: 'fier', m: 'plot_twist' }],
  },
  influenceur: {
    hooks: ['My cat became an influencer. He *blocked* me.', 'POV: your cat has *more followers* than you.'],
    setup: [{ s: N, t: '{nom} just posted his *first selfie*.', e: 'fier' }, { s: C, t: 'Link in bio. *Treats only.*', e: 'malicieux' }],
    escalade: [{ s: N, t: 'One million followers *overnight*.', e: 'choque', m: 'stonks' }, { s: C, t: 'Don’t talk to me. Talk to *my manager*.', e: 'fier', m: 'lunettes' }, { s: N, t: 'He only drinks *sparkling water* now.', e: 'malicieux' }, { s: C, t: 'This lighting is *unacceptable*. Redo the whole room.', e: 'colere' }],
    twist: [{ s: N, t: 'His sponsor is *the vacuum cleaner*. His worst enemy.', e: 'panique', m: 'plot_twist' }, { s: C, t: 'I am going offline. *For a nap.* Ten minutes.', e: 'dodo', m: 'mission_echouee' }],
  },
  loto: {
    hooks: ['My cat won the *lottery*. He doesn’t recognize me anymore.', 'POV: your cat is now *a millionaire*.'],
    setup: [{ s: N, t: '{nom} sat on the ticket. *Jackpot.*', e: 'choque', fx: 'cash', m: 'pluie_billets' }, { s: C, t: 'From now on, call me *Sir Whiskers*.', e: 'fier' }],
    escalade: [{ s: N, t: 'He bought *a gold-plated* scratching post.', e: 'fier', m: 'stonks' }, { s: C, t: 'I hired *a butler* to open my cans.', e: 'malicieux' }, { s: N, t: 'He bought the house. *And evicted us.*', e: 'malicieux', m: 'cercle_rouge' }, { s: C, t: 'Money can’t buy happiness. But it buys *a lot of tuna*.', e: 'gourmand' }],
    twist: [{ s: N, t: 'He spent everything on *one giant box*. Worth it.', e: 'amour', m: 'plot_twist' }, { s: N, t: 'The ticket was fake. *He still won’t give the house back.*', e: 'fier', m: 'mission_echouee' }],
  },
  entretien: {
    hooks: ['My cat has a *job interview*. The recruiter is crying.', 'POV: your cat applies for *your job*.'],
    setup: [{ s: H, t: 'So, tell me about *your strengths*.', e: 'neutre' }, { s: C, t: 'I sleep *sixteen hours a day*. Very focused.', e: 'fier' }],
    escalade: [{ s: H, t: 'And your weaknesses?', e: 'neutre' }, { s: C, t: 'Glasses on tables. *I cannot resist.*', e: 'malicieux', m: 'degats' }, { s: N, t: 'He knocked the recruiter’s coffee *during the answer*.', e: 'malicieux', fx: 'boing' }, { s: C, t: 'Salary expectations: *one fish per hour*.', e: 'gourmand', m: 'stonks' }],
    twist: [{ s: N, t: 'He got the job. *The recruiter got fired.*', e: 'fier', m: 'plot_twist' }, { s: C, t: 'I’ll think about it. *Don’t call me.*', e: 'malicieux', m: 'bruh' }],
  },
  braquage: {
    hooks: ['My cat planned the *heist of the century*. The target: the fridge.', 'POV: your cat has *a crew*.'],
    setup: [{ s: N, t: 'Midnight. {nom} studies *the plan*.', e: 'suspicieux', fx: 'suspense', m: 'yeux' }, { s: C, t: 'The target is *the ham*. Nobody gets hurt.', e: 'suspicieux' }],
    escalade: [{ s: N, t: 'Step one: *distract the human* with a fake meow.', e: 'malicieux' }, { s: C, t: 'Silence. *The fridge has ears.*', e: 'suspicieux', m: 'censure' }, { s: N, t: 'He opened the door. *The light turned on.*', e: 'panique', fx: 'klaxon', m: 'rayons' }, { s: C, t: 'Abort! *ABORT!* Take the cheese!', e: 'panique', m: 'degats' }],
    twist: [{ s: N, t: 'He got away with *the entire chicken*. Legend.', e: 'fier', m: 'plot_twist' }, { s: N, t: 'He was caught *with ham in his mouth*. He denies everything.', e: 'suspicieux', m: 'mission_echouee' }],
  },
  crypto: {
    hooks: ['My cat launched his own *crypto*: MeowCoin.', 'POV: your cat explains *the blockchain*.'],
    setup: [{ s: C, t: 'MeowCoin. Backed by *real tuna*.', e: 'fier' }, { s: N, t: '{nom} printed *ten billion* coins. Before breakfast.', e: 'malicieux' }],
    escalade: [{ s: N, t: 'The price went *to the moon*.', e: 'choque', m: 'stonks' }, { s: C, t: 'I am a *visionary*. Also, I am a cat.', e: 'fier', m: 'lunettes' }, { s: N, t: 'He sold everything for *one box*.', e: 'amour' }, { s: N, t: 'The price *crashed*. He doesn’t care.', e: 'dodo', m: 'degats' }],
    twist: [{ s: C, t: 'HODL? I just *sit on things*. Same thing.', e: 'malicieux', m: 'plot_twist' }, { s: N, t: 'The whole blockchain is now *one long meow*.', e: 'rire', m: 'bruh' }],
  },
  tribunal: {
    hooks: ['My cat is *on trial*. Accused of knocking over 400 glasses.', 'POV: your cat goes to *court*.'],
    setup: [{ s: N, t: 'Order in the court. {nom} *pleads not guilty*.', e: 'fier', fx: 'ding' }, { s: C, t: 'Those glasses were *already falling*. I just helped.', e: 'malicieux' }],
    escalade: [{ s: H, t: 'Exhibit A: *a video*. It’s you. Pushing a glass.', e: 'neutre', m: 'cercle_rouge' }, { s: C, t: 'That is *my evil twin*.', e: 'suspicieux' }, { s: N, t: 'He knocked over *the judge’s glass*. During the trial.', e: 'malicieux', m: 'degats' }, { s: C, t: 'I object! *On all counts!*', e: 'colere', m: 'feu' }],
    twist: [{ s: N, t: 'Verdict: *not guilty*. The jury was all cats.', e: 'fier', m: 'plot_twist' }, { s: N, t: 'He fell asleep *during his own defense*.', e: 'dodo', m: 'criquets_txt', fx: 'criquets' }],
  },
  chiot: {
    hooks: ['New puppy. My cat called *his lawyer*.', 'POV: your cat discovers *the new favorite* 🐶'],
    setup: [{ s: N, t: 'Day one: the puppy arrives. {nom} watches. *He doesn’t blink.*', e: 'suspicieux', fx: 'suspense', m: 'yeux' }, { s: C, t: 'So I’m being *replaced*? After everything I knocked over for you?', e: 'pleure', fx: 'triste' }],
    escalade: [{ s: C, t: 'This puppy is *suspicious*. He’s happy *all the time*.', e: 'suspicieux' }, { s: N, t: 'He put a plan on the wall: *Operation Return to Sender*.', e: 'malicieux' }, { s: C, t: 'Let’s be clear: *the couch* is my territory.', e: 'colere', m: 'feu' }, { s: C, t: 'You hugged him. *In front of me.* I’m writing it down.', e: 'pleure', m: 'degats' }],
    twist: [{ s: N, t: 'Day thirty: we found them *asleep together*. He denies everything.', e: 'amour', m: 'coeurs' }, { s: N, t: 'The puppy now obeys… *the cat*. He brings him kibble.', e: 'fier', m: 'plot_twist' }],
  },
  sport: {
    hooks: ['My cat started *working out*. He lasted four seconds.', 'POV: your cat says *"new year, new me"*.'],
    setup: [{ s: N, t: '6 a.m. {nom} puts on *his headband*.', e: 'fier' }, { s: C, t: 'Today, I *become a legend*.', e: 'fier' }],
    escalade: [{ s: N, t: 'One push-up. *He needs a break.*', e: 'dodo', m: 'bruh' }, { s: C, t: 'Cardio is chasing *the red dot*. I’m an athlete.', e: 'malicieux' }, { s: N, t: 'He bench-pressed *a sock*. Personal record.', e: 'fier', m: 'stonks' }, { s: C, t: 'I’m sweating. *From my paws.* Is that normal?', e: 'panique' }],
    twist: [{ s: N, t: 'He signed up for a marathon. *He took a taxi.*', e: 'malicieux', m: 'plot_twist' }, { s: N, t: 'Protein shake: *pure tuna*. Workout: *a nap*.', e: 'dodo', m: 'mission_echouee' }],
  },
  service_client: {
    hooks: ['My cat called *customer service*. Nobody came out unharmed.', 'POV: your cat wants *a refund*.'],
    setup: [{ s: H, t: 'Customer service, hello, how can I help you?', e: 'neutre' }, { s: C, t: 'Kibble number four thousand was *slightly less crunchy*.', e: 'colere' }],
    escalade: [{ s: C, t: 'I want to speak to *your manager*. And his cat.', e: 'colere', m: 'feu' }, { s: H, t: 'Please hold. *Forty minutes.*', e: 'neutre', fx: 'criquets', m: 'criquets_txt' }, { s: C, t: 'The hold music is *an insult*.', e: 'grincheux', m: 'bruh' }, { s: N, t: 'He meowed *for two hours*. The agent quit.', e: 'malicieux', m: 'degats' }],
    twist: [{ s: N, t: 'He got a refund. *A lifetime supply.*', e: 'fier', m: 'stonks' }, { s: N, t: 'He *is* customer service now. Nobody gets refunds.', e: 'malicieux', m: 'plot_twist' }],
  },
  rendez_vous: {
    hooks: ['My cat has a *first date*. It’s a disaster.', 'POV: your cat is *in love*.'],
    setup: [{ s: N, t: '{nom} put on *his best bow tie*.', e: 'amour', m: 'coeurs' }, { s: C, t: 'Be cool. *Be mysterious.* Don’t knock anything over.', e: 'suspicieux' }],
    escalade: [{ s: N, t: 'Minute one: he *knocked the candle over*.', e: 'panique', m: 'degats' }, { s: C, t: 'You have *beautiful whiskers*. Like… a lot of them.', e: 'amour' }, { s: N, t: 'He ate *both dinners*.', e: 'gourmand', m: 'cercle_rouge' }, { s: C, t: 'I’m not nervous. *I’m just shedding a lot.*', e: 'panique' }],
    twist: [{ s: N, t: 'Second date tomorrow. *She paid for everything.*', e: 'amour', m: 'plot_twist' }, { s: N, t: 'She left with *the neighbor’s cat*. Ouch.', e: 'pleure', m: 'mission_echouee' }],
  },
};

/* ---------- Nouvelles tendances (FR + EN) ---------- */
export const EXTRA_THEMES = [
  { id: 'x_espace', emoji: '🚀', decor: 'espace', scenes: ['salon', 'labo', 'espace'], persona: 'genie',
    fr: { titre: 'Mon chat part dans l’espace', hooks: ['Mon chat a construit *une fusée*. Avec un carton.', 'POV : ton chat vise *la Lune*. Parce qu’elle ressemble à du fromage.'],
      setup: [{ s: N, t: '{nom} a dessiné les plans sur *le mur du salon*.', e: 'malicieux' }, { s: C, t: 'Houston, nous avons *une croquette en moins*.', e: 'suspicieux' }],
      escalade: [{ s: N, t: 'Décollage dans trois… deux… *il fait une sieste*.', e: 'dodo', m: 'criquets_txt', fx: 'criquets' }, { s: C, t: 'En apesanteur, *tout tombe*. Enfin un monde à ma mesure.', e: 'amour' }, { s: N, t: 'Il a fait tomber *un satellite*. Exprès.', e: 'malicieux', m: 'cercle_rouge' }, { s: C, t: 'Pas de gravité. *Pas de règles.*', e: 'fier', m: 'lunettes' }],
      twist: [{ s: N, t: 'Il a planté un drapeau sur la Lune : *propriété de {nom}*.', e: 'fier', m: 'plot_twist' }, { s: N, t: 'La fusée n’a jamais décollé. *Il dort dedans depuis.*', e: 'dodo', m: 'mission_echouee' }] },
    en: { titre: 'My cat goes to space', hooks: ['My cat built *a rocket*. Out of a box.', 'POV: your cat is aiming for *the Moon*. Because it looks like cheese.'],
      setup: [{ s: N, t: '{nom} drew the plans on *the living room wall*.', e: 'malicieux' }, { s: C, t: 'Houston, we have *one less croquette*.', e: 'suspicieux' }],
      escalade: [{ s: N, t: 'Liftoff in three… two… *he’s taking a nap*.', e: 'dodo', m: 'criquets_txt', fx: 'criquets' }, { s: C, t: 'In zero gravity, *everything falls*. Finally, my kind of world.', e: 'amour' }, { s: N, t: 'He knocked over *a satellite*. On purpose.', e: 'malicieux', m: 'cercle_rouge' }, { s: C, t: 'No gravity. *No rules.*', e: 'fier', m: 'lunettes' }],
      twist: [{ s: N, t: 'He planted a flag on the Moon: *property of {nom}*.', e: 'fier', m: 'plot_twist' }, { s: N, t: 'The rocket never took off. *He’s been sleeping in it ever since.*', e: 'dodo', m: 'mission_echouee' }] } },
  { id: 'x_potion', emoji: '🧪', decor: 'labo', scenes: ['cuisine', 'labo', 'labo'], persona: 'genie',
    fr: { titre: 'Mon chat invente une potion', hooks: ['Mon chat a inventé *une potion*. On ne sait pas ce qu’elle fait.', 'POV : ton chat est devenu *savant fou*.'],
      setup: [{ s: N, t: '{nom} a mis une blouse. *Ça ne présage rien de bon.*', e: 'suspicieux', fx: 'suspense' }, { s: C, t: 'Ingrédient secret : *ta chaussette préférée*.', e: 'malicieux' }],
      escalade: [{ s: N, t: 'La potion est devenue *verte*. Puis *violette*. Puis elle a miaulé.', e: 'choque', m: 'rayons' }, { s: C, t: 'Ça marche ! Je comprends *le langage des aspirateurs* !', e: 'choque', m: 'degats' }, { s: N, t: 'Il a renversé le tout *sur le chien*.', e: 'malicieux', m: 'cercle_rouge' }, { s: C, t: 'La science demande *des sacrifices*. Surtout les tiens.', e: 'fier' }],
      twist: [{ s: N, t: 'Le chien parle maintenant. *Il ne dit que « croquettes ».*', e: 'rire', m: 'plot_twist' }, { s: N, t: 'C’était juste *du lait*. Il a quand même eu un prix Nobel.', e: 'fier', m: 'stonks' }] },
    en: { titre: 'My cat invents a potion', hooks: ['My cat invented *a potion*. Nobody knows what it does.', 'POV: your cat became *a mad scientist*.'],
      setup: [{ s: N, t: '{nom} put on a lab coat. *This won’t end well.*', e: 'suspicieux', fx: 'suspense' }, { s: C, t: 'Secret ingredient: *your favorite sock*.', e: 'malicieux' }],
      escalade: [{ s: N, t: 'The potion turned *green*. Then *purple*. Then it meowed.', e: 'choque', m: 'rayons' }, { s: C, t: 'It works! I understand *vacuum cleaner language*!', e: 'choque', m: 'degats' }, { s: N, t: 'He spilled everything *on the dog*.', e: 'malicieux', m: 'cercle_rouge' }, { s: C, t: 'Science needs *sacrifices*. Mostly yours.', e: 'fier' }],
      twist: [{ s: N, t: 'The dog talks now. *He only says "kibble".*', e: 'rire', m: 'plot_twist' }, { s: N, t: 'It was just *milk*. He still won a Nobel Prize.', e: 'fier', m: 'stonks' }] } },
  { id: 'x_live', emoji: '🎥', decor: 'studio', scenes: ['chambre', 'studio', 'studio'], persona: 'influenceur',
    fr: { titre: 'Mon chat fait son premier live', hooks: ['Mon chat a lancé *un live*. Il a duré six heures.', 'POV : ton chat découvre *le bouton direct*.'],
      setup: [{ s: C, t: 'Salut la team ! *Lâchez vos croquettes* dans le chat !', e: 'rire' }, { s: N, t: 'Trois spectateurs. *Dont sa mère.*', e: 'pleure', m: 'criquets_txt', fx: 'criquets' }],
      escalade: [{ s: N, t: 'Il a fait tomber un verre *en direct*. Dix mille spectateurs.', e: 'choque', m: 'stonks' }, { s: C, t: 'Vous voulez un autre verre ? *Abonnez-vous d’abord.*', e: 'malicieux' }, { s: N, t: 'Il a fait *un unboxing*. Il s’est assis dans la boîte.', e: 'amour' }, { s: C, t: 'Les rageux, je vous vois. *Bloqués.*', e: 'colere', m: 'feu' }],
      twist: [{ s: N, t: 'Il s’est endormi en direct. *Record d’audience.*', e: 'dodo', m: 'plot_twist' }, { s: N, t: 'Le live a été coupé : *trop de verres cassés*.', e: 'panique', m: 'mission_echouee' }] },
    en: { titre: 'My cat’s first livestream', hooks: ['My cat started *a livestream*. It lasted six hours.', 'POV: your cat discovers *the "go live" button*.'],
      setup: [{ s: C, t: 'Hey team! *Drop your kibble* in the chat!', e: 'rire' }, { s: N, t: 'Three viewers. *One of them is his mom.*', e: 'pleure', m: 'criquets_txt', fx: 'criquets' }],
      escalade: [{ s: N, t: 'He knocked a glass over *live*. Ten thousand viewers.', e: 'choque', m: 'stonks' }, { s: C, t: 'You want another glass? *Subscribe first.*', e: 'malicieux' }, { s: N, t: 'He did *an unboxing*. He sat in the box.', e: 'amour' }, { s: C, t: 'Haters, I see you. *Blocked.*', e: 'colere', m: 'feu' }],
      twist: [{ s: N, t: 'He fell asleep on stream. *Record audience.*', e: 'dodo', m: 'plot_twist' }, { s: N, t: 'The stream got shut down: *too many broken glasses*.', e: 'panique', m: 'mission_echouee' }] } },
  { id: 'x_roi', emoji: '👑', decor: 'palais', scenes: ['salon', 'palais', 'palais'], persona: 'milliardaire',
    fr: { titre: 'Mon chat devient roi', hooks: ['Mon chat s’est déclaré *roi*. Personne n’a osé dire non.', 'POV : ton chat exige *une couronne*.'],
      setup: [{ s: C, t: 'À genoux, humains. *Votre roi a faim.*', e: 'fier', fx: 'fanfare' }, { s: N, t: '{nom} a transformé le canapé en *trône*.', e: 'fier' }],
      escalade: [{ s: N, t: 'Premier décret : *toutes les boîtes* lui appartiennent.', e: 'malicieux' }, { s: C, t: 'Le bain ? *Interdit par la loi.*', e: 'colere', m: 'censure' }, { s: N, t: 'Il a anobli *une chaussette*.', e: 'amour', m: 'cercle_rouge' }, { s: C, t: 'Mon royaume s’étend jusqu’à *la gamelle*.', e: 'fier', m: 'lunettes' }],
      twist: [{ s: N, t: 'Révolution : *le chien* a pris le pouvoir.', e: 'choque', m: 'plot_twist' }, { s: N, t: 'Il a abdiqué. *La couronne grattait.*', e: 'grincheux', m: 'mission_echouee' }] },
    en: { titre: 'My cat becomes king', hooks: ['My cat declared himself *king*. Nobody dared to say no.', 'POV: your cat demands *a crown*.'],
      setup: [{ s: C, t: 'Kneel, humans. *Your king is hungry.*', e: 'fier', fx: 'fanfare' }, { s: N, t: '{nom} turned the couch into *a throne*.', e: 'fier' }],
      escalade: [{ s: N, t: 'First decree: *every box* belongs to him.', e: 'malicieux' }, { s: C, t: 'Bath time? *Illegal.*', e: 'colere', m: 'censure' }, { s: N, t: 'He knighted *a sock*.', e: 'amour', m: 'cercle_rouge' }, { s: C, t: 'My kingdom reaches all the way to *the food bowl*.', e: 'fier', m: 'lunettes' }],
      twist: [{ s: N, t: 'Revolution: *the dog* took over.', e: 'choque', m: 'plot_twist' }, { s: N, t: 'He gave up the throne. *The crown was itchy.*', e: 'grincheux', m: 'mission_echouee' }] } },
];

/* ---------- Tendances d'événement (FR + EN), par id de tendance ---------- */
const ev = (fr, en) => ({ fr, en });
export const EVENT_SCRIPTS = {
  ev_sapin: ev(
    { setup: [{ s: N, t: 'Le sapin est installé. {nom} le regarde *depuis une heure*.', e: 'suspicieux', fx: 'suspense', m: 'yeux' }], escalade: [{ s: C, t: 'Une boule qui brille. *Elle me provoque.*', e: 'malicieux' }, { s: N, t: 'Il a grimpé *jusqu’à l’étoile*.', e: 'fier', m: 'cercle_rouge' }, { s: N, t: 'Le sapin a vacillé. *Puis il est tombé.*', e: 'panique', fx: 'boom', m: 'degats' }], twist: [{ s: C, t: 'Ce n’est pas moi. *C’est l’esprit de Noël.*', e: 'malicieux', m: 'plot_twist' }] },
    { setup: [{ s: N, t: 'The tree is up. {nom} has been staring at it *for an hour*.', e: 'suspicieux', fx: 'suspense', m: 'yeux' }], escalade: [{ s: C, t: 'A shiny ball. *It’s mocking me.*', e: 'malicieux' }, { s: N, t: 'He climbed *all the way to the star*.', e: 'fier', m: 'cercle_rouge' }, { s: N, t: 'The tree wobbled. *Then it fell.*', e: 'panique', fx: 'boom', m: 'degats' }], twist: [{ s: C, t: 'It wasn’t me. *It was the Christmas spirit.*', e: 'malicieux', m: 'plot_twist' }] }),
  ev_cadeaux: ev(
    { setup: [{ s: N, t: 'Minuit. Les cadeaux sont sous le sapin. *{nom} aussi.*', e: 'suspicieux' }], escalade: [{ s: C, t: 'Le papier, c’est pour moi. *Tout le papier.*', e: 'amour' }, { s: N, t: 'Il a ouvert *vingt-trois cadeaux*. Aucun n’était pour lui.', e: 'malicieux', m: 'cercle_rouge' }, { s: C, t: 'Une console ? Bof. *La boîte, par contre…*', e: 'amour', m: 'coeurs' }], twist: [{ s: N, t: 'Il dort dans la boîte. *La console est sous le canapé.*', e: 'dodo', m: 'plot_twist' }] },
    { setup: [{ s: N, t: 'Midnight. The presents are under the tree. *So is {nom}.*', e: 'suspicieux' }], escalade: [{ s: C, t: 'The paper is mine. *All of the paper.*', e: 'amour' }, { s: N, t: 'He opened *twenty-three presents*. None were his.', e: 'malicieux', m: 'cercle_rouge' }, { s: C, t: 'A game console? Meh. *But the box…*', e: 'amour', m: 'coeurs' }], twist: [{ s: N, t: 'He sleeps in the box. *The console is under the couch.*', e: 'dodo', m: 'plot_twist' }] }),
  ev_traineau: ev(
    { setup: [{ s: C, t: 'Le Père Noël est malade. *Je prends le relais.*', e: 'fier', fx: 'fanfare' }], escalade: [{ s: N, t: 'Son traîneau est tiré par *trois pigeons*.', e: 'rire', m: 'bruh' }, { s: C, t: 'Liste des enfants sages : *personne*.', e: 'grincheux', m: 'censure' }, { s: N, t: 'Il a gardé *tout le jambon* de la tournée.', e: 'gourmand', m: 'cercle_rouge' }], twist: [{ s: N, t: 'Tout le monde a reçu *une chaussette*. Déjà portée.', e: 'malicieux', m: 'mission_echouee' }] },
    { setup: [{ s: C, t: 'Santa is sick. *I’m taking over.*', e: 'fier', fx: 'fanfare' }], escalade: [{ s: N, t: 'His sleigh is pulled by *three pigeons*.', e: 'rire', m: 'bruh' }, { s: C, t: 'The nice list: *nobody*.', e: 'grincheux', m: 'censure' }, { s: N, t: 'He kept *all the ham* from the deliveries.', e: 'gourmand', m: 'cercle_rouge' }], twist: [{ s: N, t: 'Everyone got *one sock*. Already worn.', e: 'malicieux', m: 'mission_echouee' }] }),
  ev_citrouille: ev(
    { setup: [{ s: N, t: 'Une citrouille est apparue *dans le salon*.', e: 'choque', fx: 'suspense', m: 'yeux' }], escalade: [{ s: C, t: 'Elle a *un visage*. Elle me regarde.', e: 'panique' }, { s: N, t: 'Il a feulé *pendant vingt minutes*.', e: 'colere', fx: 'feulement', m: 'feu' }, { s: C, t: 'Je l’attaque *au lever du jour*.', e: 'suspicieux' }], twist: [{ s: N, t: 'Ils sont *meilleurs amis* maintenant.', e: 'amour', m: 'coeurs' }] },
    { setup: [{ s: N, t: 'A pumpkin appeared *in the living room*.', e: 'choque', fx: 'suspense', m: 'yeux' }], escalade: [{ s: C, t: 'It has *a face*. It’s looking at me.', e: 'panique' }, { s: N, t: 'He hissed *for twenty minutes*.', e: 'colere', fx: 'feulement', m: 'feu' }, { s: C, t: 'I attack *at dawn*.', e: 'suspicieux' }], twist: [{ s: N, t: 'They are *best friends* now.', e: 'amour', m: 'coeurs' }] }),
  ev_fantome: ev(
    { setup: [{ s: N, t: '3 heures du matin. {nom} fixe *le coin du mur*.', e: 'suspicieux', fx: 'suspense', m: 'yeux' }], escalade: [{ s: C, t: 'Il est là. *Le fantôme de la gamelle vide.*', e: 'panique' }, { s: N, t: 'Il a sauté *sur rien*. Trois fois.', e: 'choque', m: 'cercle_rouge' }, { s: C, t: 'Je négocie avec lui. *Il veut mes croquettes.*', e: 'pleure' }], twist: [{ s: N, t: 'C’était *une mouche*. Il ne l’admettra jamais.', e: 'grincheux', m: 'mission_echouee' }] },
    { setup: [{ s: N, t: '3 a.m. {nom} stares at *the corner of the wall*.', e: 'suspicieux', fx: 'suspense', m: 'yeux' }], escalade: [{ s: C, t: 'It’s here. *The ghost of the empty bowl.*', e: 'panique' }, { s: N, t: 'He jumped *at nothing*. Three times.', e: 'choque', m: 'cercle_rouge' }, { s: C, t: 'I’m negotiating with it. *It wants my kibble.*', e: 'pleure' }], twist: [{ s: N, t: 'It was *a fly*. He will never admit it.', e: 'grincheux', m: 'mission_echouee' }] }),
  ev_bonbons: ev(
    { setup: [{ s: N, t: 'Le saladier de bonbons est *sans surveillance*.', e: 'suspicieux' }], escalade: [{ s: C, t: 'Des bonbons ou un sort ? *Les deux.*', e: 'malicieux' }, { s: N, t: 'Il a renversé *tout le saladier*.', e: 'malicieux', fx: 'boing', m: 'degats' }, { s: C, t: 'Je ne mange pas de bonbons. *Je les collectionne.*', e: 'fier' }], twist: [{ s: N, t: 'On les a retrouvés *dans ses chaussons*. Tous.', e: 'choque', m: 'plot_twist' }] },
    { setup: [{ s: N, t: 'The candy bowl is *unguarded*.', e: 'suspicieux' }], escalade: [{ s: C, t: 'Trick or treat? *Both.*', e: 'malicieux' }, { s: N, t: 'He knocked over *the whole bowl*.', e: 'malicieux', fx: 'boing', m: 'degats' }, { s: C, t: 'I don’t eat candy. *I collect it.*', e: 'fier' }], twist: [{ s: N, t: 'We found it all *in his slippers*. Every piece.', e: 'choque', m: 'plot_twist' }] }),
  ev_rdv: ev(
    { setup: [{ s: N, t: '{nom} a réservé *la meilleure table*. Sous la table.', e: 'amour', m: 'coeurs' }], escalade: [{ s: C, t: 'J’ai apporté des fleurs. *Je les ai mangées.*', e: 'gourmand' }, { s: N, t: 'Il a fait tomber *le gâteau*. Puis la serveuse.', e: 'panique', m: 'degats' }, { s: C, t: 'Tu as les yeux… *comme ma gamelle*.', e: 'amour' }], twist: [{ s: N, t: 'Deuxième rendez-vous demain. *Chez le vétérinaire.*', e: 'panique', m: 'plot_twist' }] },
    { setup: [{ s: N, t: '{nom} booked *the best table*. Under the table.', e: 'amour', m: 'coeurs' }], escalade: [{ s: C, t: 'I brought flowers. *I ate them.*', e: 'gourmand' }, { s: N, t: 'He knocked over *the cake*. Then the waiter.', e: 'panique', m: 'degats' }, { s: C, t: 'Your eyes are… *like my food bowl*.', e: 'amour' }], twist: [{ s: N, t: 'Second date tomorrow. *At the vet.*', e: 'panique', m: 'plot_twist' }] }),
  ev_lettre: ev(
    { setup: [{ s: N, t: '{nom} écrit une lettre. *Avec sa patte.* Dans la sauce.', e: 'amour' }], escalade: [{ s: C, t: 'Chère gamelle. Tu es *toujours là pour moi*.', e: 'amour', m: 'coeurs' }, { s: C, t: 'Sauf le dimanche. *Le dimanche, tu es vide.*', e: 'pleure', m: 'degats' }, { s: N, t: 'Il a signé *d’une empreinte*. Sur le canapé.', e: 'malicieux', m: 'cercle_rouge' }], twist: [{ s: N, t: 'La gamelle n’a pas répondu. *Il est dévasté.*', e: 'pleure', m: 'mission_echouee' }] },
    { setup: [{ s: N, t: '{nom} is writing a letter. *With his paw.* In gravy.', e: 'amour' }], escalade: [{ s: C, t: 'Dear food bowl. You’re *always there for me*.', e: 'amour', m: 'coeurs' }, { s: C, t: 'Except on Sundays. *On Sundays, you’re empty.*', e: 'pleure', m: 'degats' }, { s: N, t: 'He signed it *with a paw print*. On the couch.', e: 'malicieux', m: 'cercle_rouge' }], twist: [{ s: N, t: 'The bowl didn’t reply. *He is devastated.*', e: 'pleure', m: 'mission_echouee' }] }),
  ev_plage: ev(
    { setup: [{ s: N, t: 'Premier jour à la plage. {nom} découvre *le sable*.', e: 'choque' }], escalade: [{ s: C, t: 'Une litière *géante* ? Pour moi ?', e: 'amour', m: 'coeurs' }, { s: N, t: 'Une vague l’a touché. *Une seule patte.*', e: 'panique', fx: 'boom', m: 'degats' }, { s: C, t: 'L’océan m’a *attaqué*. Je porte plainte.', e: 'colere', m: 'feu' }], twist: [{ s: N, t: 'Il a passé la journée *sous le parasol*. À juger les mouettes.', e: 'grincheux', m: 'plot_twist' }] },
    { setup: [{ s: N, t: 'First day at the beach. {nom} discovers *sand*.', e: 'choque' }], escalade: [{ s: C, t: 'A *giant* litter box? For me?', e: 'amour', m: 'coeurs' }, { s: N, t: 'A wave touched him. *Just one paw.*', e: 'panique', fx: 'boom', m: 'degats' }, { s: C, t: 'The ocean *attacked* me. I’m pressing charges.', e: 'colere', m: 'feu' }], twist: [{ s: N, t: 'He spent the day *under the umbrella*. Judging seagulls.', e: 'grincheux', m: 'plot_twist' }] }),
  ev_glace: ev(
    { setup: [{ s: N, t: 'Une glace à la vanille. {nom} *s’approche*.', e: 'suspicieux', m: 'yeux' }], escalade: [{ s: C, t: 'C’est froid. *C’est délicieux.* C’est froid.', e: 'choque' }, { s: N, t: 'Mal de tête glacé. *Il crie au scandale.*', e: 'panique', m: 'degats' }, { s: C, t: 'Encore. *Je n’ai rien appris.*', e: 'gourmand' }], twist: [{ s: N, t: 'Il a fini la glace. *Et le cornet. Et la serviette.*', e: 'gourmand', m: 'plot_twist' }] },
    { setup: [{ s: N, t: 'A vanilla ice cream. {nom} *moves closer*.', e: 'suspicieux', m: 'yeux' }], escalade: [{ s: C, t: 'It’s cold. *It’s delicious.* It’s cold.', e: 'choque' }, { s: N, t: 'Brain freeze. *He calls it an outrage.*', e: 'panique', m: 'degats' }, { s: C, t: 'Again. *I have learned nothing.*', e: 'gourmand' }], twist: [{ s: N, t: 'He finished the ice cream. *And the cone. And the napkin.*', e: 'gourmand', m: 'plot_twist' }] }),
};

/* ---------- Répliques de personnalité et fins (EN) ---------- */
export const PERSONA_EN = {
  paresseux: ['Pause. I’ve been awake for *four minutes*.', 'I’m not lazy. I’m in *energy-saving mode*.'],
  gourmand: ['Is this about food? *Everything is about food.*', 'I’ve eaten. *Two minutes ago.* I’m starving.'],
  jaloux: ['You looked at your phone. *Instead of me.* I saw that.', 'Who is this *other cat* on your screen?'],
  genie: ['I calculated everything. *Mostly snack times.*', 'My IQ is *very high*. I just choose not to use it.'],
  criminel: ['I was never here. *You saw nothing.*', 'My lawyer says *no comment*.'],
  influenceur: ['Hold on, *my angle* is better on this side.', 'Like, share, and *bring me tuna*.'],
  milliardaire: ['I don’t do things. *I pay someone to.*', 'Poverty? Never heard of it. *What is it?*'],
  dramatique: ['This is *the worst day* of my nine lives.', 'Nobody understands me. *NOBODY.*'],
  sportif: ['No pain, no gain. *Mostly no pain.*', 'One more rep. *Of napping.*'],
  philosophe: ['If a glass falls and no one sees it… *it was me*.', 'To be or not to be… *fed*.'],
  espion: ['Agent {nom}. *Mission: the fridge.*', 'This message will *self-destruct*. Like your vase.'],
  grincheux: ['No. *Next question.*', 'I hate Mondays. *And the other days.*'],
};
export const CTAS_EN = [
  'Subscribe, or I push *your phone* off the table.',
  'Like, or I nap *on your keyboard* tonight.',
  'Comment *MEOW* for part two.',
  'Follow for more. {nom} *demands it*.',
  'Tag someone whose cat is *even worse* than me.',
];
