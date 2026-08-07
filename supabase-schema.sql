-- ============================================================
-- MORA MOTO — Schéma Supabase (base de données + sécurité)
-- À exécuter dans : Supabase > SQL Editor > New query
-- ============================================================

-- 0) Extension nécessaire pour générer des identifiants uniques (uuid)
create extension if not exists pgcrypto;

-- 0-bis) MIGRATION : si tu avais déjà exécuté une version précédente de ce script,
--        la colonne s'appelait "full" (mot réservé en SQL, source d'erreurs) —
--        on la renomme automatiquement en "full_specs" si besoin.
do $$
begin
  if exists (select 1 from information_schema.tables where table_name = 'motos')
     and exists (select 1 from information_schema.columns where table_name = 'motos' and column_name = 'full')
  then
    alter table motos rename column "full" to full_specs;
  end if;
end $$;

-- 1) Table du catalogue de motos
create table if not exists motos (
  id           text primary key,
  name         text not null,
  cat          text not null check (cat in ('sportive','naked','scooter','cross','electrique')),
  cat_label    text not null,
  badge        text not null default 'Neuf',
  price        bigint not null,
  image        text,
  summary      jsonb not null default '[]',   -- ex: [["Cylindrée","649 cc"],["Puissance","72 ch"]]
  full_specs   jsonb not null default '[]',   -- ex: [["Cylindrée","649 cc"], ... jusqu'à 6 lignes]
  description  text,
  created_at   timestamptz not null default now()
);

-- 2) Table des demandes de contact (formulaire du site)
create table if not exists contact_requests (
  id          uuid primary key default gen_random_uuid(),
  nom         text,
  telephone   text,
  email       text,
  modele      text,
  message     text,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- 3) Sécurité (Row Level Security)
alter table motos enable row level security;
alter table contact_requests enable row level security;

-- Le catalogue est visible publiquement (site vitrine)
create policy "Lecture publique des motos" on motos
  for select using (true);

-- Seuls les comptes connectés (admin) peuvent ajouter/modifier/supprimer des motos
create policy "Ecriture motos - admin uniquement" on motos
  for insert to authenticated with check (true);
create policy "Modification motos - admin uniquement" on motos
  for update to authenticated using (true);
create policy "Suppression motos - admin uniquement" on motos
  for delete to authenticated using (true);

-- Le formulaire de contact public peut créer une demande...
create policy "Insertion publique des demandes" on contact_requests
  for insert to anon, authenticated with check (true);

-- ...mais seul l'admin connecté peut les consulter / traiter / supprimer
create policy "Lecture demandes - admin uniquement" on contact_requests
  for select to authenticated using (true);
create policy "Maj demandes - admin uniquement" on contact_requests
  for update to authenticated using (true);
create policy "Suppression demandes - admin uniquement" on contact_requests
  for delete to authenticated using (true);

-- ============================================================
-- 4) Données de départ (les 25 motos déjà présentes sur le site)
--    Optionnel : exécute ce bloc une seule fois pour remplir la table.
-- ============================================================
insert into motos (id, name, cat, cat_label, badge, price, image, summary, full_specs, description) values
('raptor-gsr-650','Raptor GSR 650','sportive','Sportive','Neuf',28900000,'images/raptor-gsr-650.jpg',
  '[["Cylindrée","649 cc"],["Puissance","72 ch"]]',
  '[["Cylindrée","649 cc"],["Puissance","72 ch"],["Poids à sec","194 kg"],["Vitesse max","210 km/h"],["Réservoir","17 L"],["Garantie","24 mois"]]',
  'Bicylindre en ligne, freinage ABS double disque, poids à sec 194 kg. Idéale pour la route et les sorties piste occasionnelles.'),
('raptor-gsr-1000','Raptor GSR 1000','sportive','Sportive','Neuf',46300000,'images/raptor-gsr-1000.jpg',
  '[["Cylindrée","998 cc"],["Puissance","148 ch"]]',
  '[["Cylindrée","998 cc"],["Puissance","148 ch"],["Poids à sec","201 kg"],["Vitesse max","270 km/h"],["Réservoir","16 L"],["Garantie","24 mois"]]',
  'Cadre aluminium, quickshifter de série, modes de pilotage électroniques. Réservée aux permis A confirmés.'),
('kestrel-rr750','Kestrel RR750','sportive','Sportive','Neuf',34500000,'images/kestrel-rr750.jpg',
  '[["Cylindrée","749 cc"],["Puissance","106 ch"]]',
  '[["Cylindrée","749 cc"],["Puissance","106 ch"],["Poids à sec","188 kg"],["Vitesse max","240 km/h"],["Réservoir","16.5 L"],["Garantie","24 mois"]]',
  'Triple cylindre, suspensions réglables, freinage radial. Un compromis parfait entre confort et performance pure.'),
('falcon-type-s','Falcon Type-S','sportive','Sportive','Occasion',24800000,'images/falcon-type-s.jpg',
  '[["Cylindrée","599 cc"],["Puissance","95 ch"]]',
  '[["Cylindrée","599 cc"],["Puissance","95 ch"],["Poids à sec","183 kg"],["Vitesse max","230 km/h"],["Réservoir","18 L"],["Garantie","12 mois"]]',
  '2021, 12 300 km, historique d''entretien complet. Pneus et plaquettes changés à la reprise.'),
('viper-cbx600','Viper CBX600','sportive','Sportive','Occasion',19900000,null,
  '[["Cylindrée","599 cc"],["Puissance","68 ch"]]',
  '[["Cylindrée","599 cc"],["Puissance","68 ch"],["Poids à sec","196 kg"],["Vitesse max","205 km/h"],["Réservoir","18 L"],["Garantie","12 mois"]]',
  '2019, 21 000 km, moto fiable et économique en entretien. Carénage sans accroc, carnet à jour.'),

('falco-n3','Falco N3','naked','Naked','Occasion',14200000,'images/falco-n3.jpg',
  '[["Cylindrée","320 cc"],["Puissance","34 ch"]]',
  '[["Cylindrée","320 cc"],["Puissance","34 ch"],["Poids à sec","166 kg"],["Vitesse max","160 km/h"],["Réservoir","14 L"],["Garantie","12 mois"]]',
  '2019, 8 400 km, un seul propriétaire. Entretien à jour, pneus neufs, carnet complet fourni.'),
('falco-n5','Falco N5','naked','Naked','Neuf',18600000,'images/falco-n5.jpg',
  '[["Cylindrée","500 cc"],["Puissance","47 ch"]]',
  '[["Cylindrée","500 cc"],["Puissance","47 ch"],["Poids à sec","172 kg"],["Vitesse max","175 km/h"],["Réservoir","15 L"],["Garantie","24 mois"]]',
  'Version évoluée de la N3, cadre treillis et éclairage full LED. Position de conduite naturelle en ville comme sur route.'),
('ombre-500','Ombre 500','naked','Naked','Neuf',17300000,'images/ombre-500.webp',
  '[["Cylindrée","471 cc"],["Puissance","45 ch"]]',
  '[["Cylindrée","471 cc"],["Puissance","45 ch"],["Poids à sec","169 kg"],["Vitesse max","172 km/h"],["Réservoir","13.5 L"],["Garantie","24 mois"]]',
  'Ligne épurée, tableau de bord TFT, 3 modes de conduite. Un excellent premier gros cube.'),
('striker-700','Striker 700','naked','Naked','Neuf',22100000,'images/login-bike.jpg',
  '[["Cylindrée","689 cc"],["Puissance","74 ch"]]',
  '[["Cylindrée","689 cc"],["Puissance","74 ch"],["Poids à sec","181 kg"],["Vitesse max","195 km/h"],["Réservoir","15 L"],["Garantie","24 mois"]]',
  'Bicylindre parallèle, freinage ABS courbe, look agressif. Pour un pilotage dynamique au quotidien.'),
('nomad-nk400','Nomad NK400','naked','Naked','Occasion',15900000,null,
  '[["Cylindrée","399 cc"],["Puissance","41 ch"]]',
  '[["Cylindrée","399 cc"],["Puissance","41 ch"],["Poids à sec","168 kg"],["Vitesse max","155 km/h"],["Réservoir","14 L"],["Garantie","12 mois"]]',
  '2020, 15 600 km, entretien constructeur. Moto polyvalente, parfaite pour un premier accès gros cube.'),

('cite-125','Cité 125','scooter','Scooter','Neuf',6800000,null,
  '[["Cylindrée","125 cc"],["Conso.","2,1L/100"]]',
  '[["Cylindrée","125 cc"],["Consommation","2,1 L/100 km"],["Poids","118 kg"],["Vitesse max","95 km/h"],["Coffre","21 L"],["Garantie","24 mois"]]',
  'Coffre sous selle 21L, démarrage sans clé, idéal trajets urbains. Le meilleur rapport prix / autonomie de la gamme.'),
('cite-160i','Cité 160i','scooter','Scooter','Neuf',8200000,null,
  '[["Cylindrée","160 cc"],["Conso.","2,3L/100"]]',
  '[["Cylindrée","160 cc"],["Consommation","2,3 L/100 km"],["Poids","124 kg"],["Vitesse max","105 km/h"],["Coffre","24 L"],["Garantie","24 mois"]]',
  'Injection électronique, freinage combiné CBS, écran digital. Plus de reprise pour les trajets périurbains.'),
('urbano-150','Urbano 150','scooter','Scooter','Neuf',7400000,null,
  '[["Cylindrée","150 cc"],["Conso.","2,2L/100"]]',
  '[["Cylindrée","150 cc"],["Consommation","2,2 L/100 km"],["Poids","121 kg"],["Vitesse max","100 km/h"],["Coffre","22 L"],["Garantie","24 mois"]]',
  'Selle basse accessible, roues 14 pouces stables, coffre pour deux casques intégraux.'),
('metro-x125','Metro X125','scooter','Scooter','Occasion',6200000,null,
  '[["Cylindrée","125 cc"],["Conso.","2,0L/100"]]',
  '[["Cylindrée","125 cc"],["Consommation","2,0 L/100 km"],["Poids","116 kg"],["Vitesse max","93 km/h"],["Coffre","19 L"],["Garantie","12 mois"]]',
  '2021, 9 800 km, révision complète effectuée. Économique à l''achat comme à l''usage.'),
('swift-110','Swift 110','scooter','Scooter','Occasion',4900000,null,
  '[["Cylindrée","110 cc"],["Conso.","1,9L/100"]]',
  '[["Cylindrée","110 cc"],["Consommation","1,9 L/100 km"],["Poids","102 kg"],["Vitesse max","85 km/h"],["Coffre","17 L"],["Garantie","12 mois"]]',
  '2020, 18 200 km, léger et maniable. Le choix budget pour les trajets courts en ville.'),

('terra-x400','Terra X400','cross','Cross / Trail','Neuf',19500000,'images/terra-x400.jpg',
  '[["Cylindrée","398 cc"],["Garde au sol","270 mm"]]',
  '[["Cylindrée","398 cc"],["Puissance","39 ch"],["Garde au sol","270 mm"],["Poids à sec","172 kg"],["Réservoir","13 L"],["Garantie","24 mois"]]',
  'Suspensions longue course, pneus mixtes, protège-carter renforcé. Faite pour les pistes des hautes terres.'),
('terra-x250','Terra X250','cross','Cross / Trail','Neuf',13800000,'images/terra-x250.jpg',
  '[["Cylindrée","249 cc"],["Garde au sol","255 mm"]]',
  '[["Cylindrée","249 cc"],["Puissance","24 ch"],["Garde au sol","255 mm"],["Poids à sec","148 kg"],["Réservoir","10 L"],["Garantie","24 mois"]]',
  'Version légère de la X400, parfaite pour débuter le trail. Maniable et facile à prendre en main.'),
('dune-explorer','Dune Explorer','cross','Cross / Trail','Neuf',21700000,null,
  '[["Cylindrée","450 cc"],["Garde au sol","285 mm"]]',
  '[["Cylindrée","450 cc"],["Puissance","42 ch"],["Garde au sol","285 mm"],["Poids à sec","139 kg"],["Réservoir","9 L"],["Garantie","24 mois"]]',
  'Motorisation mono-cylindre haute performance, cadre acier-alu. Orientée compétition et grands raids.'),
('ridgeback-450','RidgeBack 450','cross','Cross / Trail','Occasion',20200000,null,
  '[["Cylindrée","449 cc"],["Garde au sol","265 mm"]]',
  '[["Cylindrée","449 cc"],["Puissance","38 ch"],["Garde au sol","265 mm"],["Poids à sec","164 kg"],["Réservoir","12 L"],["Garantie","12 mois"]]',
  '2020, 14 500 km, bon état général, quelques traces d''usage cosmétiques. Suspensions récemment révisées.'),
('trailmaster-300','TrailMaster 300','cross','Cross / Trail','Occasion',15100000,null,
  '[["Cylindrée","296 cc"],["Garde au sol","250 mm"]]',
  '[["Cylindrée","296 cc"],["Puissance","27 ch"],["Garde au sol","250 mm"],["Poids à sec","153 kg"],["Réservoir","11 L"],["Garantie","12 mois"]]',
  '2021, 11 200 km, polyvalente route/piste. Bagagerie disponible en option chez nous.'),

('voltra-e2','Voltra E2','electrique','Électrique','Neuf',11900000,'images/voltra-e2.jpg',
  '[["Autonomie","90 km"],["Recharge","3h30"]]',
  '[["Autonomie","90 km"],["Recharge","3h30"],["Batterie","8.5 kWh"],["Puissance","15 kW"],["Vitesse max","140 km/h"],["Garantie batterie","3 ans"]]',
  '0 émission, batterie amovible, coût à la charge estimé sous 500 Ar. Garantie batterie 3 ans.'),
('voltra-e1-urban','Voltra E1 Urban','electrique','Électrique','Neuf',9400000,'images/voltra-e1-urban.jpg',
  '[["Autonomie","70 km"],["Recharge","3h"]]',
  '[["Autonomie","70 km"],["Recharge","3h"],["Batterie","6.2 kWh"],["Puissance","11 kW"],["Vitesse max","110 km/h"],["Garantie batterie","3 ans"]]',
  'Format compact pensé pour la ville, batterie amovible rechargeable à domicile. Léger et silencieux.'),
('voltra-rs-sport','Voltra RS Sport','electrique','Électrique','Neuf',17600000,'images/voltra-rs-sport.jpg',
  '[["Autonomie","120 km"],["Recharge","4h"]]',
  '[["Autonomie","120 km"],["Recharge","4h"],["Batterie","12 kWh"],["Puissance","22 kW"],["Vitesse max","165 km/h"],["Garantie batterie","4 ans"]]',
  'La version sportive de la gamme Voltra, couple instantané et châssis rigide. Accélération franche dès le premier tour de poignée.'),
('electroride-pro','ElectroRide Pro','electrique','Électrique','Neuf',14200000,'images/electroride-pro.jpg',
  '[["Autonomie","100 km"],["Recharge","3h45"]]',
  '[["Autonomie","100 km"],["Recharge","3h45"],["Batterie","9.8 kWh"],["Puissance","18 kW"],["Vitesse max","150 km/h"],["Garantie batterie","3 ans"]]',
  'Bon compromis autonomie/prix, application mobile de suivi de charge et de géolocalisation incluse.'),
('zerowatt-city','ZeroWatt City','electrique','Électrique','Occasion',7900000,null,
  '[["Autonomie","60 km"],["Recharge","2h30"]]',
  '[["Autonomie","60 km"],["Recharge","2h30"],["Batterie","5 kWh"],["Puissance","8 kW"],["Vitesse max","90 km/h"],["Garantie batterie","2 ans restants"]]',
  '2022, faible kilométrage, batterie testée à 94% de sa capacité d''origine. Idéale pour trajets domicile-travail.')
on conflict (id) do nothing;

-- ============================================================
-- 5) STOCKAGE DES IMAGES (Supabase Storage)
--    NOUVEAU : à exécuter séparément si tu as déjà lancé le script ci-dessus.
--    Permet d'uploader directement les photos de moto depuis admin.html.
-- ============================================================

-- Crée un bucket public nommé "moto-images" (photos visibles par tous, upload réservé à l'admin)
insert into storage.buckets (id, name, public)
values ('moto-images', 'moto-images', true)
on conflict (id) do nothing;

-- Lecture publique des images (le site vitrine doit pouvoir les afficher)
drop policy if exists "Lecture publique images motos" on storage.objects;
create policy "Lecture publique images motos" on storage.objects
  for select using (bucket_id = 'moto-images');

-- Seul un admin connecté peut envoyer / remplacer / supprimer des images
drop policy if exists "Upload images motos - admin" on storage.objects;
create policy "Upload images motos - admin" on storage.objects
  for insert to authenticated with check (bucket_id = 'moto-images');

drop policy if exists "Maj images motos - admin" on storage.objects;
create policy "Maj images motos - admin" on storage.objects
  for update to authenticated using (bucket_id = 'moto-images');

drop policy if exists "Suppression images motos - admin" on storage.objects;
create policy "Suppression images motos - admin" on storage.objects
  for delete to authenticated using (bucket_id = 'moto-images');
