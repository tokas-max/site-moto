// Récupère l'id dans l'URL (moto-detail.html?id=raptor-gsr-650)
const params = new URLSearchParams(window.location.search);
const motoId = params.get('id');

function relatedCard(m){
  const visual = m.image
    ? `<div class="moto-visual moto-visual-photo"><span class="tag">${m.badge}</span><img src="${m.image}" alt="${m.name}"></div>`
    : `<div class="moto-visual"><span class="tag">${m.badge}</span>${CATEGORY_ICONS[m.cat]}</div>`;
  const specs = m.summary.map(([label, val]) => `<div>${label}<strong>${val}</strong></div>`).join('');
  return `
    <article class="moto-card reveal-el">
      ${visual}
      <div class="moto-body">
        <h3>${m.name}</h3>
        <div class="price">${fmtAr(m.price)}</div>
        <div class="spec-row">${specs}</div>
        <a class="details-toggle" href="moto-detail.html?id=${m.id}">Voir les détails</a>
      </div>
    </article>`;
}

// Rendu complet de la page — rappelable (ex: quand les données arrivent de la base)
function renderDetailPage(){
  const moto = MOTOS.find(m => m.id === motoId) || MOTOS[0];
  if (!moto) return;

  // Titre de l'onglet + fil d'ariane
  document.title = `${moto.name} — TOKAS MOTO`;
  document.getElementById('breadcrumbName').textContent = moto.name;

  // Visuel (photo réelle si disponible, sinon icône de catégorie mise en valeur)
  const detailVisual = document.getElementById('detailVisual');
  detailVisual.innerHTML = `<span class="tag">${moto.badge}</span>` + (
    moto.image
      ? `<img src="${moto.image}" alt="${moto.name}">`
      : `<div class="icon-wrap">
           <span class="watermark">${moto.catLabel}</span>
           <div class="icon-glow"></div>
           ${CATEGORY_ICONS[moto.cat]}
         </div>`
  );

  // Infos principales
  document.getElementById('detailCat').textContent = moto.catLabel;
  document.getElementById('detailName').textContent = moto.name;
  document.getElementById('detailPrice').textContent = fmtAr(moto.price);
  document.getElementById('detailDesc').textContent = moto.desc;

  // Grille de spécifications complètes
  const specsGrid = document.getElementById('detailSpecsGrid');
  specsGrid.innerHTML = moto.full.map(([label, val]) => `
    <div class="spec-tile reveal-el">
      <div class="lbl">${label}</div>
      <div class="val">${val}</div>
    </div>
  `).join('');

  // Navigation modèle précédent / suivant (dans la même catégorie)
  const sameCat = MOTOS.filter(m => m.cat === moto.cat);
  const idx = sameCat.findIndex(m => m.id === moto.id);
  const modelNav = document.getElementById('modelNav');
  if (modelNav) {
    if (sameCat.length > 1) {
      const prevMoto = sameCat[(idx - 1 + sameCat.length) % sameCat.length];
      const nextMoto = sameCat[(idx + 1) % sameCat.length];
      modelNav.innerHTML = `
        <a href="moto-detail.html?id=${prevMoto.id}" class="prev">
          <span>←</span>
          <span><span class="lbl-mini">Précédent</span>${prevMoto.name}</span>
        </a>
        <a href="moto-detail.html?id=${nextMoto.id}" class="next">
          <span>→</span>
          <span><span class="lbl-mini">Suivant</span>${nextMoto.name}</span>
        </a>`;
    } else {
      modelNav.innerHTML = '';
    }
  }

  // Modèles similaires (même catégorie, hors modèle courant)
  const relatedGrid = document.getElementById('relatedGrid');
  if (relatedGrid) {
    const related = sameCat.filter(m => m.id !== moto.id).slice(0, 3);
    relatedGrid.innerHTML = related.map(relatedCard).join('');
  }

  // Pré-remplit le simulateur de financement avec le prix de cette moto
  const priceRange = document.getElementById('priceRange');
  if (priceRange) {
    priceRange.value = Math.min(Math.max(moto.price, +priceRange.min), +priceRange.max);
  }

  // Pré-remplit et sélectionne le modèle dans le formulaire de contact
  const modeleSelect = document.getElementById('modeleSelect');
  if (modeleSelect) {
    modeleSelect.innerHTML = MOTOS.map(m =>
      `<option value="${m.name}"${m.id === moto.id ? ' selected' : ''}>${m.name}</option>`
    ).join('');
  }
}

renderDetailPage();
// Ré-affiche automatiquement si les données de la base (Supabase) arrivent après coup
window.onMotosUpdated = renderDetailPage;
