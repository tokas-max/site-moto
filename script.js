// ===== THEME TOGGLE (clair / sombre) =====
const themeToggle = document.getElementById('themeToggle');
const root = document.documentElement;

function applyTheme(theme){
  root.setAttribute('data-theme', theme);
  try { localStorage.setItem('mora-moto-theme', theme); } catch(e) {}
}
(function initTheme(){
  let saved = null;
  try { saved = localStorage.getItem('mora-moto-theme'); } catch(e) {}
  if (!saved) {
    saved = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  applyTheme(saved);
})();
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    applyTheme(current === 'light' ? 'dark' : 'light');
  });
}

// ===== MOBILE NAV TOGGLE =====
const navToggle = document.getElementById('navToggle');
const sides = document.querySelectorAll('.hero-nav .side');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    sides.forEach(s => {
      const open = s.style.display === 'flex';
      s.style.display = open ? 'none' : 'flex';
      s.style.cssText += open ? '' : 'flex-direction:column;position:fixed;top:70px;left:0;right:0;background:var(--bg);padding:24px 32px;border-bottom:1px solid var(--border);gap:16px;z-index:20;';
    });
  });
}

const scrollNextBtn = document.getElementById('scrollNext');
if (scrollNextBtn) {
  scrollNextBtn.addEventListener('click', () => {
    document.getElementById('catalogue').scrollIntoView({ behavior: 'smooth' });
  });
}

// ===== CATALOGUE : rendu dynamique depuis motos.js =====
// Filtre "Toutes" -> aperçu de 6 modèles maximum (échantillon par catégorie)
// Filtre catégorie -> tous les modèles de cette catégorie (5)
const catalogGrid = document.getElementById('catalogGrid');
const catalogNote = document.getElementById('catalogNote');
const CATS_ORDER = ['sportive', 'naked', 'scooter', 'cross', 'electrique'];

function getMotosForFilter(filter){
  if (filter && filter !== 'all') {
    return MOTOS.filter(m => m.cat === filter);
  }
  // Échantillon : un modèle par catégorie en priorité, jusqu'à 6 maximum
  const byCat = {};
  CATS_ORDER.forEach(c => { byCat[c] = MOTOS.filter(m => m.cat === c); });
  const sample = [];
  let round = 0;
  while (sample.length < 6) {
    let addedAny = false;
    for (const cat of CATS_ORDER) {
      if (byCat[cat][round]) {
        sample.push(byCat[cat][round]);
        addedAny = true;
        if (sample.length >= 6) break;
      }
    }
    if (!addedAny) break;
    round++;
  }
  return sample;
}

function buildCard(moto){
  const visual = moto.image
    ? `<div class="moto-visual moto-visual-photo"><span class="tag">${moto.badge}</span><img src="${moto.image}" alt="${moto.name}"></div>`
    : `<div class="moto-visual"><span class="tag">${moto.badge}</span>${CATEGORY_ICONS[moto.cat]}</div>`;

  const specs = moto.summary.map(([label, val]) =>
    `<div>${label}<strong>${val}</strong></div>`
  ).join('');

  return `
    <article class="moto-card reveal-el" data-cat="${moto.cat}">
      ${visual}
      <div class="moto-body">
        <h3>${moto.name}</h3>
        <div class="price">${fmtAr(moto.price)}</div>
        <div class="spec-row">${specs}</div>
        <a class="details-toggle" href="moto-detail.html?id=${moto.id}">Voir les détails</a>
      </div>
    </article>`;
}

function renderCatalog(filter = 'all'){
  if (!catalogGrid) return;
  const list = getMotosForFilter(filter);
  catalogGrid.innerHTML = list.map(buildCard).join('');

  // Message contextuel selon le filtre
  if (catalogNote) {
    catalogNote.textContent = filter === 'all'
      ? `Aperçu — ${list.length} modèles sur 25. Choisis une catégorie pour tout voir.`
      : `${list.length} modèle${list.length > 1 ? 's' : ''} disponible${list.length > 1 ? 's' : ''} dans cette catégorie.`;
  }

  // (Re)brancher l'observer de révélation avec un léger décalage en cascade
  const newCards = catalogGrid.querySelectorAll('.moto-card');
  newCards.forEach((el, i) => {
    el.style.transitionDelay = Math.min(i * 70, 350) + 'ms';
    io.observe(el);
  });
}

// ===== REVEAL ON SCROLL (cascade en douceur) =====
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('reveal');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });

renderCatalog('all');
document.querySelectorAll('.reveal-el').forEach((el, i) => {
  if (el.closest('#catalogGrid')) return; // déjà géré (avec son propre décalage) par renderCatalog
  el.style.transitionDelay = Math.min((i % 4) * 90, 270) + 'ms';
  io.observe(el);
});

// ===== SYNCHRONISATION AVEC LA BASE DE DONNÉES (Supabase) =====
// Rendu immédiat avec les données statiques (motos.js) pour un affichage rapide,
// puis remplacement silencieux par les données de la base si elle est configurée.
(async function syncCatalogWithDB(){
  if (typeof dbFetchMotos !== 'function') return; // supabase-config.js non chargé sur cette page
  const dbMotos = await dbFetchMotos();
  if (dbMotos && dbMotos.length) {
    MOTOS.length = 0;
    MOTOS.push(...dbMotos);
    const activeBtn = document.querySelector('.filter-btn.active');
    renderCatalog(activeBtn ? activeBtn.dataset.filter : 'all');
    if (typeof window.onMotosUpdated === 'function') window.onMotosUpdated();
  }
})();

// ===== FILTRE CATALOGUE =====
const filterBtns = document.querySelectorAll('.filter-btn');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCatalog(btn.dataset.filter);
  });
});

// ===== ANIMATION DES CHIFFRES CLÉS (hero, au chargement) =====
function animateCountUp(el){
  const original = el.textContent.trim();
  const match = original.match(/^([\d.,]+)(.*)$/);
  if (!match) return;
  const target = parseFloat(match[1].replace(',', '.'));
  const suffix = match[2];
  const decimals = (match[1].split('.')[1] || '').length;
  const duration = 1100;
  let start = null;
  function step(ts){
    if (!start) start = ts;
    const progress = Math.min((ts - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = (target * eased).toFixed(decimals) + suffix;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = original;
  }
  requestAnimationFrame(step);
}
document.querySelectorAll('.specs-panel .spec strong').forEach(animateCountUp);

// ===== SIMULATEUR DE FINANCEMENT =====
const priceRange = document.getElementById('priceRange');
const downRange = document.getElementById('downRange');
const monthsRange = document.getElementById('monthsRange');
const priceOut = document.getElementById('priceOut');
const downOut = document.getElementById('downOut');
const monthsOut = document.getElementById('monthsOut');
const monthlyAmount = document.getElementById('monthlyAmount');
const financedOut = document.getElementById('financedOut');
const totalCostOut = document.getElementById('totalCostOut');

function computeFinance(){
  if (!priceRange) return;
  const price = +priceRange.value;
  let down = +downRange.value;
  if (down > price) { down = price; downRange.value = price; }
  const months = +monthsRange.value;
  const annualRate = 0.095;
  const financed = Math.max(price - down, 0);
  const monthlyRate = annualRate / 12;
  let monthly;
  if (financed === 0) {
    monthly = 0;
  } else {
    monthly = financed * (monthlyRate * Math.pow(1+monthlyRate, months)) / (Math.pow(1+monthlyRate, months) - 1);
  }
  const totalPaid = monthly * months;
  const totalCost = totalPaid - financed;

  priceOut.textContent = fmtAr(price);
  downOut.textContent = fmtAr(down);
  monthsOut.textContent = months + ' mois';
  monthlyAmount.textContent = fmtAr(monthly) + ' / mois';
  financedOut.textContent = fmtAr(financed);
  totalCostOut.textContent = fmtAr(Math.max(totalCost,0));

  // Barre de répartition capital / intérêts
  const barPrincipal = document.getElementById('barPrincipal');
  const barInterest = document.getElementById('barInterest');
  if (barPrincipal && barInterest) {
    const total = financed + Math.max(totalCost, 0);
    const principalPct = total > 0 ? (financed / total) * 100 : 100;
    barPrincipal.style.width = principalPct + '%';
    barInterest.style.width = (100 - principalPct) + '%';
  }
}
if (priceRange) {
  [priceRange, downRange, monthsRange].forEach(r => r.addEventListener('input', computeFinance));
  computeFinance();
}

// ===== CARTE / GÉOLOCALISATION =====
// Adresse par défaut de la concession (utilisée si la position n'est pas partagée)
const DEALER_COORDS = { lat: -21.4536, lon: 47.0854 }; // Fianarantsoa (indicatif)

function setMapFrame(box, lat, lon, label){
  const delta = 0.01;
  const bbox = [lon - delta, lat - delta, lon + delta, lat + delta].join('%2C');
  const iframe = document.createElement('iframe');
  iframe.loading = 'lazy';
  iframe.src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;
  // Retire l'ancien contenu (pin factice) mais garde le bandeau + bouton
  box.querySelectorAll('iframe').forEach(el => el.remove());
  box.prepend(iframe);
  const pin = document.getElementById('mapPin');
  if (pin) pin.style.display = 'none';
  const note = document.getElementById('mapNote');
  if (note) note.innerHTML = `<span class="dot"></span> ${label}`;
}

const mapBox = document.getElementById('mapBox');
const locateBtn = document.getElementById('locateBtn');
const mapNote = document.getElementById('mapNote');
const gmapsLink = document.getElementById('gmapsLink');

function updateGmapsLink(lat, lon){
  if (gmapsLink) gmapsLink.href = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
}

// Carte par défaut : adresse de la concession
if (mapBox) {
  setMapFrame(mapBox, DEALER_COORDS.lat, DEALER_COORDS.lon, 'Concession Tokas Moto');
  updateGmapsLink(DEALER_COORDS.lat, DEALER_COORDS.lon);
}

if (locateBtn) {
  locateBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      if (mapNote) mapNote.innerHTML = `<span class="dot"></span> Géolocalisation indisponible`;
      return;
    }
    if (mapNote) mapNote.innerHTML = `<span class="dot"></span> Localisation en cours…`;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setMapFrame(mapBox, latitude, longitude, 'Ta position actuelle');
        updateGmapsLink(latitude, longitude);
      },
      () => {
        if (mapNote) mapNote.innerHTML = `<span class="dot"></span> Position refusée`;
        setTimeout(() => {
          if (mapNote) mapNote.innerHTML = `<span class="dot"></span> Concession Tokas Moto`;
        }, 2500);
      }
    );
  });
}

// ===== FORMULAIRE DE CONTACT → envoi par e-mail =====
// Service utilisé : FormSubmit (aucune inscription requise), il relaie le message
// vers l'adresse e-mail indiquée ci-dessous. Remplace-la par ta vraie adresse.
const CONTACT_EMAIL = "jeanandolalaina@gmail.com";

const form = document.getElementById('contactForm');
const formMsg = document.getElementById('formMsg');
const formMsgError = document.getElementById('formMsgError');
const submitBtn = document.getElementById('submitBtn');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    formMsg.classList.remove('show');
    formMsgError.classList.remove('show');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours…';

    const data = new FormData(form);
    data.append('_subject', 'Nouvelle demande — Tokas Moto');
    data.append('_captcha', 'false');
    data.append('_template', 'table');

    // Enregistrement dans la base (visible côté admin) — best-effort, ne bloque pas l'envoi
    if (typeof dbInsertContact === 'function') {
      dbInsertContact({
        nom: data.get('nom'),
        telephone: data.get('telephone'),
        email: data.get('email'),
        modele: data.get('modele'),
        message: data.get('message')
      });
    }

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: data
      });
      if (!res.ok) throw new Error('network');
      formMsg.classList.add('show');
      form.reset();
    } catch (err) {
      formMsgError.classList.add('show');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Envoyer la demande';
      setTimeout(() => {
        formMsg.classList.remove('show');
        formMsgError.classList.remove('show');
      }, 6000);
    }
  });
}
