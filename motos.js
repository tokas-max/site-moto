// Catalogue centralisé — utilisé par index.html (catalogue) et moto-detail.html (fiche produit)
const MOTOS = [
  // ===== SPORTIVE =====
  {
    id: "raptor-gsr-650", name: "Raptor GSR 650", cat: "sportive", catLabel: "Sportive",
    badge: "Neuf", price: 28900000, image: "images/raptor-gsr-650.jpg",
    summary: [["Cylindrée","649 cc"], ["Puissance","72 ch"]],
    full: [["Cylindrée","649 cc"], ["Puissance","72 ch"], ["Poids à sec","194 kg"], ["Vitesse max","210 km/h"], ["Réservoir","17 L"], ["Garantie","24 mois"]],
    desc: "Bicylindre en ligne, freinage ABS double disque, poids à sec 194 kg. Idéale pour la route et les sorties piste occasionnelles."
  },
  {
    id: "raptor-gsr-1000", name: "Raptor GSR 1000", cat: "sportive", catLabel: "Sportive",
    badge: "Neuf", price: 46300000, image: "images/raptor-gsr-1000.jpg",
    summary: [["Cylindrée","998 cc"], ["Puissance","148 ch"]],
    full: [["Cylindrée","998 cc"], ["Puissance","148 ch"], ["Poids à sec","201 kg"], ["Vitesse max","270 km/h"], ["Réservoir","16 L"], ["Garantie","24 mois"]],
    desc: "Cadre aluminium, quickshifter de série, modes de pilotage électroniques. Réservée aux permis A confirmés."
  },
  {
    id: "kestrel-rr750", name: "Kestrel RR750", cat: "sportive", catLabel: "Sportive",
    badge: "Neuf", price: 34500000, image: "images/kestrel-rr750.jpg",
    summary: [["Cylindrée","749 cc"], ["Puissance","106 ch"]],
    full: [["Cylindrée","749 cc"], ["Puissance","106 ch"], ["Poids à sec","188 kg"], ["Vitesse max","240 km/h"], ["Réservoir","16.5 L"], ["Garantie","24 mois"]],
    desc: "Triple cylindre, suspensions réglables, freinage radial. Un compromis parfait entre confort et performance pure."
  },
  {
    id: "falcon-type-s", name: "Falcon Type-S", cat: "sportive", catLabel: "Sportive",
    badge: "Occasion", price: 24800000, image: "images/falcon-type-s.jpg",
    summary: [["Cylindrée","599 cc"], ["Puissance","95 ch"]],
    full: [["Cylindrée","599 cc"], ["Puissance","95 ch"], ["Poids à sec","183 kg"], ["Vitesse max","230 km/h"], ["Réservoir","18 L"], ["Garantie","12 mois"]],
    desc: "2021, 12 300 km, historique d'entretien complet. Pneus et plaquettes changés à la reprise."
  },
  {
    id: "viper-cbx600", name: "Viper CBX600", cat: "sportive", catLabel: "Sportive",
    badge: "Occasion", price: 19900000, image: null,
    summary: [["Cylindrée","599 cc"], ["Puissance","68 ch"]],
    full: [["Cylindrée","599 cc"], ["Puissance","68 ch"], ["Poids à sec","196 kg"], ["Vitesse max","205 km/h"], ["Réservoir","18 L"], ["Garantie","12 mois"]],
    desc: "2019, 21 000 km, moto fiable et économique en entretien. Carénage sans accroc, carnet à jour."
  },

  // ===== NAKED =====
  {
    id: "falco-n3", name: "Falco N3", cat: "naked", catLabel: "Naked",
    badge: "Occasion", price: 14200000, image: "images/falco-n3.jpg",
    summary: [["Cylindrée","320 cc"], ["Puissance","34 ch"]],
    full: [["Cylindrée","320 cc"], ["Puissance","34 ch"], ["Poids à sec","166 kg"], ["Vitesse max","160 km/h"], ["Réservoir","14 L"], ["Garantie","12 mois"]],
    desc: "2019, 8 400 km, un seul propriétaire. Entretien à jour, pneus neufs, carnet complet fourni."
  },
  {
    id: "falco-n5", name: "Falco N5", cat: "naked", catLabel: "Naked",
    badge: "Neuf", price: 18600000, image: "images/falco-n5.jpg",
    summary: [["Cylindrée","500 cc"], ["Puissance","47 ch"]],
    full: [["Cylindrée","500 cc"], ["Puissance","47 ch"], ["Poids à sec","172 kg"], ["Vitesse max","175 km/h"], ["Réservoir","15 L"], ["Garantie","24 mois"]],
    desc: "Version évoluée de la N3, cadre treillis et éclairage full LED. Position de conduite naturelle en ville comme sur route."
  },
  {
    id: "ombre-500", name: "Ombre 500", cat: "naked", catLabel: "Naked",
    badge: "Neuf", price: 17300000, image: "images/ombre-500.webp",
    summary: [["Cylindrée","471 cc"], ["Puissance","45 ch"]],
    full: [["Cylindrée","471 cc"], ["Puissance","45 ch"], ["Poids à sec","169 kg"], ["Vitesse max","172 km/h"], ["Réservoir","13.5 L"], ["Garantie","24 mois"]],
    desc: "Ligne épurée, tableau de bord TFT, 3 modes de conduite. Un excellent premier gros cube."
  },
  {
    id: "striker-700", name: "Striker 700", cat: "naked", catLabel: "Naked",
    badge: "Neuf", price: 22100000, image: "images/login-bike.jpg",
    summary: [["Cylindrée","689 cc"], ["Puissance","74 ch"]],
    full: [["Cylindrée","689 cc"], ["Puissance","74 ch"], ["Poids à sec","181 kg"], ["Vitesse max","195 km/h"], ["Réservoir","15 L"], ["Garantie","24 mois"]],
    desc: "Bicylindre parallèle, freinage ABS courbe, look agressif. Pour un pilotage dynamique au quotidien."
  },
  {
    id: "nomad-nk400", name: "Nomad NK400", cat: "naked", catLabel: "Naked",
    badge: "Occasion", price: 15900000, image: null,
    summary: [["Cylindrée","399 cc"], ["Puissance","41 ch"]],
    full: [["Cylindrée","399 cc"], ["Puissance","41 ch"], ["Poids à sec","168 kg"], ["Vitesse max","155 km/h"], ["Réservoir","14 L"], ["Garantie","12 mois"]],
    desc: "2020, 15 600 km, entretien constructeur. Moto polyvalente, parfaite pour un premier accès gros cube."
  },

  // ===== SCOOTER =====
  {
    id: "cite-125", name: "Cité 125", cat: "scooter", catLabel: "Scooter",
    badge: "Neuf", price: 6800000, image: null,
    summary: [["Cylindrée","125 cc"], ["Conso.","2,1L/100"]],
    full: [["Cylindrée","125 cc"], ["Consommation","2,1 L/100 km"], ["Poids","118 kg"], ["Vitesse max","95 km/h"], ["Coffre","21 L"], ["Garantie","24 mois"]],
    desc: "Coffre sous selle 21L, démarrage sans clé, idéal trajets urbains. Le meilleur rapport prix / autonomie de la gamme."
  },
  {
    id: "cite-160i", name: "Cité 160i", cat: "scooter", catLabel: "Scooter",
    badge: "Neuf", price: 8200000, image: null,
    summary: [["Cylindrée","160 cc"], ["Conso.","2,3L/100"]],
    full: [["Cylindrée","160 cc"], ["Consommation","2,3 L/100 km"], ["Poids","124 kg"], ["Vitesse max","105 km/h"], ["Coffre","24 L"], ["Garantie","24 mois"]],
    desc: "Injection électronique, freinage combiné CBS, écran digital. Plus de reprise pour les trajets périurbains."
  },
  {
    id: "urbano-150", name: "Urbano 150", cat: "scooter", catLabel: "Scooter",
    badge: "Neuf", price: 7400000, image: null,
    summary: [["Cylindrée","150 cc"], ["Conso.","2,2L/100"]],
    full: [["Cylindrée","150 cc"], ["Consommation","2,2 L/100 km"], ["Poids","121 kg"], ["Vitesse max","100 km/h"], ["Coffre","22 L"], ["Garantie","24 mois"]],
    desc: "Selle basse accessible, roues 14 pouces stables, coffre pour deux casques intégraux."
  },
  {
    id: "metro-x125", name: "Metro X125", cat: "scooter", catLabel: "Scooter",
    badge: "Occasion", price: 6200000, image: null,
    summary: [["Cylindrée","125 cc"], ["Conso.","2,0L/100"]],
    full: [["Cylindrée","125 cc"], ["Consommation","2,0 L/100 km"], ["Poids","116 kg"], ["Vitesse max","93 km/h"], ["Coffre","19 L"], ["Garantie","12 mois"]],
    desc: "2021, 9 800 km, révision complète effectuée. Économique à l'achat comme à l'usage."
  },
  {
    id: "swift-110", name: "Swift 110", cat: "scooter", catLabel: "Scooter",
    badge: "Occasion", price: 4900000, image: null,
    summary: [["Cylindrée","110 cc"], ["Conso.","1,9L/100"]],
    full: [["Cylindrée","110 cc"], ["Consommation","1,9 L/100 km"], ["Poids","102 kg"], ["Vitesse max","85 km/h"], ["Coffre","17 L"], ["Garantie","12 mois"]],
    desc: "2020, 18 200 km, léger et maniable. Le choix budget pour les trajets courts en ville."
  },

  // ===== CROSS / TRAIL =====
  {
    id: "terra-x400", name: "Terra X400", cat: "cross", catLabel: "Cross / Trail",
    badge: "Neuf", price: 19500000, image: "images/terra-x400.jpg",
    summary: [["Cylindrée","398 cc"], ["Garde au sol","270 mm"]],
    full: [["Cylindrée","398 cc"], ["Puissance","39 ch"], ["Garde au sol","270 mm"], ["Poids à sec","172 kg"], ["Réservoir","13 L"], ["Garantie","24 mois"]],
    desc: "Suspensions longue course, pneus mixtes, protège-carter renforcé. Faite pour les pistes des hautes terres."
  },
  {
    id: "terra-x250", name: "Terra X250", cat: "cross", catLabel: "Cross / Trail",
    badge: "Neuf", price: 13800000, image: "images/terra-x250.jpg",
    summary: [["Cylindrée","249 cc"], ["Garde au sol","255 mm"]],
    full: [["Cylindrée","249 cc"], ["Puissance","24 ch"], ["Garde au sol","255 mm"], ["Poids à sec","148 kg"], ["Réservoir","10 L"], ["Garantie","24 mois"]],
    desc: "Version légère de la X400, parfaite pour débuter le trail. Maniable et facile à prendre en main."
  },
  {
    id: "dune-explorer", name: "Dune Explorer", cat: "cross", catLabel: "Cross / Trail",
    badge: "Neuf", price: 21700000, image: null,
    summary: [["Cylindrée","450 cc"], ["Garde au sol","285 mm"]],
    full: [["Cylindrée","450 cc"], ["Puissance","42 ch"], ["Garde au sol","285 mm"], ["Poids à sec","139 kg"], ["Réservoir","9 L"], ["Garantie","24 mois"]],
    desc: "Motorisation mono-cylindre haute performance, cadre acier-alu. Orientée compétition et grands raids."
  },
  {
    id: "ridgeback-450", name: "RidgeBack 450", cat: "cross", catLabel: "Cross / Trail",
    badge: "Occasion", price: 20200000, image: null,
    summary: [["Cylindrée","449 cc"], ["Garde au sol","265 mm"]],
    full: [["Cylindrée","449 cc"], ["Puissance","38 ch"], ["Garde au sol","265 mm"], ["Poids à sec","164 kg"], ["Réservoir","12 L"], ["Garantie","12 mois"]],
    desc: "2020, 14 500 km, bon état général, quelques traces d'usage cosmétiques. Suspensions récemment révisées."
  },
  {
    id: "trailmaster-300", name: "TrailMaster 300", cat: "cross", catLabel: "Cross / Trail",
    badge: "Occasion", price: 15100000, image: null,
    summary: [["Cylindrée","296 cc"], ["Garde au sol","250 mm"]],
    full: [["Cylindrée","296 cc"], ["Puissance","27 ch"], ["Garde au sol","250 mm"], ["Poids à sec","153 kg"], ["Réservoir","11 L"], ["Garantie","12 mois"]],
    desc: "2021, 11 200 km, polyvalente route/piste. Bagagerie disponible en option chez nous."
  },

  // ===== ÉLECTRIQUE =====
  {
    id: "voltra-e2", name: "Voltra E2", cat: "electrique", catLabel: "Électrique",
    badge: "Neuf", price: 11900000, image: "images/voltra-e2.jpg",
    summary: [["Autonomie","90 km"], ["Recharge","3h30"]],
    full: [["Autonomie","90 km"], ["Recharge","3h30"], ["Batterie","8.5 kWh"], ["Puissance","15 kW"], ["Vitesse max","140 km/h"], ["Garantie batterie","3 ans"]],
    desc: "0 émission, batterie amovible, coût à la charge estimé sous 500 Ar. Garantie batterie 3 ans."
  },
  {
    id: "voltra-e1-urban", name: "Voltra E1 Urban", cat: "electrique", catLabel: "Électrique",
    badge: "Neuf", price: 9400000, image: "images/voltra-e1-urban.jpg",
    summary: [["Autonomie","70 km"], ["Recharge","3h"]],
    full: [["Autonomie","70 km"], ["Recharge","3h"], ["Batterie","6.2 kWh"], ["Puissance","11 kW"], ["Vitesse max","110 km/h"], ["Garantie batterie","3 ans"]],
    desc: "Format compact pensé pour la ville, batterie amovible rechargeable à domicile. Léger et silencieux."
  },
  {
    id: "voltra-rs-sport", name: "Voltra RS Sport", cat: "electrique", catLabel: "Électrique",
    badge: "Neuf", price: 17600000, image: "images/voltra-rs-sport.jpg",
    summary: [["Autonomie","120 km"], ["Recharge","4h"]],
    full: [["Autonomie","120 km"], ["Recharge","4h"], ["Batterie","12 kWh"], ["Puissance","22 kW"], ["Vitesse max","165 km/h"], ["Garantie batterie","4 ans"]],
    desc: "La version sportive de la gamme Voltra, couple instantané et châssis rigide. Accélération franche dès le premier tour de poignée."
  },
  {
    id: "electroride-pro", name: "ElectroRide Pro", cat: "electrique", catLabel: "Électrique",
    badge: "Neuf", price: 14200000, image: "images/electroride-pro.jpg",
    summary: [["Autonomie","100 km"], ["Recharge","3h45"]],
    full: [["Autonomie","100 km"], ["Recharge","3h45"], ["Batterie","9.8 kWh"], ["Puissance","18 kW"], ["Vitesse max","150 km/h"], ["Garantie batterie","3 ans"]],
    desc: "Bon compromis autonomie/prix, application mobile de suivi de charge et de géolocalisation incluse."
  },
  {
    id: "zerowatt-city", name: "ZeroWatt City", cat: "electrique", catLabel: "Électrique",
    badge: "Occasion", price: 7900000, image: null,
    summary: [["Autonomie","60 km"], ["Recharge","2h30"]],
    full: [["Autonomie","60 km"], ["Recharge","2h30"], ["Batterie","5 kWh"], ["Puissance","8 kW"], ["Vitesse max","90 km/h"], ["Garantie batterie","2 ans restants"]],
    desc: "2022, faible kilométrage, batterie testée à 94% de sa capacité d'origine. Idéale pour trajets domicile-travail."
  }
];

// Icônes par catégorie (réutilisées quand aucune photo n'est fournie)
const CATEGORY_ICONS = {
  sportive: '<svg width="120" height="70" viewBox="0 0 120 70"><circle cx="22" cy="52" r="14" fill="none" style="stroke:var(--text-muted)" stroke-width="3"/><circle cx="96" cy="52" r="14" fill="none" style="stroke:var(--text-muted)" stroke-width="3"/><path d="M22 52 L45 30 L70 30 L96 52 M45 30 L55 15 L75 18 M60 30 L60 44" fill="none" style="stroke:var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  naked: '<svg width="120" height="70" viewBox="0 0 120 70"><circle cx="22" cy="52" r="14" fill="none" style="stroke:var(--text-muted)" stroke-width="3"/><circle cx="96" cy="52" r="14" fill="none" style="stroke:var(--text-muted)" stroke-width="3"/><path d="M22 52 L48 34 L74 34 L96 52 M48 34 L58 20 M64 34 L64 46" fill="none" style="stroke:var(--accent-2)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  scooter: '<svg width="120" height="70" viewBox="0 0 120 70"><circle cx="24" cy="52" r="13" fill="none" style="stroke:var(--text-muted)" stroke-width="3"/><circle cx="92" cy="52" r="13" fill="none" style="stroke:var(--text-muted)" stroke-width="3"/><path d="M24 52 Q40 30 62 32 Q78 33 92 52" fill="none" style="stroke:var(--accent)" stroke-width="3" stroke-linecap="round"/></svg>',
  cross: '<svg width="120" height="70" viewBox="0 0 120 70"><circle cx="24" cy="50" r="16" fill="none" style="stroke:var(--text-muted)" stroke-width="3"/><circle cx="94" cy="50" r="16" fill="none" style="stroke:var(--text-muted)" stroke-width="3"/><path d="M24 50 L50 26 L72 26 L94 50 M50 26 L58 12" fill="none" style="stroke:var(--accent-2)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  electrique: '<svg width="120" height="70" viewBox="0 0 120 70"><circle cx="24" cy="52" r="13" fill="none" style="stroke:var(--text-muted)" stroke-width="3"/><circle cx="92" cy="52" r="13" fill="none" style="stroke:var(--text-muted)" stroke-width="3"/><path d="M24 52 Q40 30 62 32 Q78 33 92 52" fill="none" style="stroke:#4CAF6D" stroke-width="3" stroke-linecap="round"/><path d="M60 20 L54 34 L62 34 L56 46" fill="none" style="stroke:#4CAF6D" stroke-width="2.5" stroke-linejoin="round"/></svg>'
};

function fmtAr(n){ return Math.round(n).toLocaleString('fr-FR').replace(/,/g,' ') + ' Ar'; }
