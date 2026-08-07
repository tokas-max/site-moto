// ===== THÈME (réutilise la même logique que le site public) =====
const root = document.documentElement;
function applyTheme(theme){
  root.setAttribute('data-theme', theme);
  try { localStorage.setItem('mora-moto-theme', theme); } catch(e) {}
}
(function initTheme(){
  let saved = null;
  try { saved = localStorage.getItem('mora-moto-theme'); } catch(e) {}
  applyTheme(saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
})();
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    applyTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
  });
}

// ===== AUTHENTIFICATION =====
const loginScreen = document.getElementById('loginScreen');
const adminApp = document.getElementById('adminApp');
const configHint = document.getElementById('configHint');
const loginError = document.getElementById('loginError');

if (!supabaseClient) {
  configHint.textContent = "⚠️ Supabase n'est pas encore configuré. Ouvre supabase-config.js et renseigne SUPABASE_URL et SUPABASE_ANON_KEY, puis exécute supabase-schema.sql dans ton projet Supabase.";
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.classList.remove('show');
  if (!supabaseClient) {
    loginError.textContent = "Supabase n'est pas configuré.";
    loginError.classList.add('show');
    return;
  }
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    console.error('Supabase auth error:', error);
    loginError.textContent = "Erreur : " + error.message + " (code: " + (error.status || error.code || '?') + ")";
    loginError.classList.add('show');
    return;
  }
  showAdmin(data.user);
});

async function checkSession(){
  if (!supabaseClient) return;
  const { data } = await supabaseClient.auth.getSession();
  if (data.session) showAdmin(data.session.user);
}
checkSession();

function showAdmin(user){
  loginScreen.style.display = 'none';
  adminApp.style.display = 'block';
  document.getElementById('adminEmail').textContent = user.email;
  loadMotosTable();
  loadMessagesTable();
}

document.getElementById('logoutBtn').addEventListener('click', async () => {
  if (supabaseClient) await supabaseClient.auth.signOut();
  location.reload();
});

// ===== ONGLETS =====
document.querySelectorAll('.admin-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tabMotos').style.display = btn.dataset.tab === 'motos' ? 'block' : 'none';
    document.getElementById('tabMessages').style.display = btn.dataset.tab === 'messages' ? 'block' : 'none';
  });
});

// ===== CATALOGUE : liste =====
let currentMotosList = MOTOS;

async function loadMotosTable(){
  const tbody = document.getElementById('motosTableBody');
  tbody.innerHTML = `<tr><td colspan="5">Chargement…</td></tr>`;
  let list = MOTOS;
  if (supabaseClient) {
    const db = await dbFetchMotos();
    if (db) list = db;
  }
  currentMotosList = list;
  document.getElementById('motoCount').textContent = list.length;
  document.getElementById('statMotos').textContent = list.length;
  const totalValue = list.reduce((sum, m) => sum + (Number(m.price) || 0), 0);
  document.getElementById('statValue').textContent = fmtAr(totalValue);

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="5">Aucun modèle. Ajoute-en un, ou exécute la section "Données de départ" de supabase-schema.sql.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(m => `
    <tr>
      <td>${m.name}</td>
      <td>${m.catLabel}</td>
      <td>${fmtAr(m.price)}</td>
      <td><span class="status-pill ${m.badge === 'Neuf' ? 'neuf' : 'occasion'}">${m.badge}</span></td>
      <td class="admin-actions">
        <button class="admin-icon-btn" data-edit="${m.id}" title="Modifier">✏️</button>
        <button class="admin-icon-btn" data-delete="${m.id}" title="Supprimer">🗑️</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('[data-edit]').forEach(btn =>
    btn.addEventListener('click', () => openMotoForm(currentMotosList.find(m => m.id === btn.dataset.edit)))
  );
  tbody.querySelectorAll('[data-delete]').forEach(btn =>
    btn.addEventListener('click', () => deleteMoto(btn.dataset.delete))
  );
}

// ===== CATALOGUE : formulaire ajout / édition =====
const motoFormWrap = document.getElementById('motoFormWrap');
document.getElementById('addMotoBtn').addEventListener('click', () => openMotoForm(null));
document.getElementById('cancelMotoForm').addEventListener('click', () => { motoFormWrap.style.display = 'none'; });

function updateImagePreview(url){
  const preview = document.getElementById('fImagePreview');
  preview.innerHTML = url
    ? `<img src="${url}" alt="aperçu">`
    : 'Aucune image';
}

function openMotoForm(moto){
  motoFormWrap.style.display = 'block';
  document.getElementById('motoFormTitle').textContent = moto ? 'Modifier — ' + moto.name : 'Nouveau modèle';
  document.getElementById('motoFormId').value = moto ? moto.id : '';
  document.getElementById('fName').value = moto ? moto.name : '';
  document.getElementById('fCat').value = moto ? moto.cat : 'sportive';
  document.getElementById('fBadge').value = moto ? moto.badge : 'Neuf';
  document.getElementById('fPrice').value = moto ? moto.price : '';
  document.getElementById('fImage').value = moto && moto.image ? moto.image : '';
  document.getElementById('fImageFile').value = '';
  document.getElementById('uploadStatus').textContent = 'Formats acceptés : JPG, PNG, WebP.';
  updateImagePreview(moto && moto.image ? moto.image : null);
  document.getElementById('fDesc').value = moto ? moto.desc : '';
  document.getElementById('fSum1').value = moto && moto.summary[0] ? moto.summary[0].join(' = ') : '';
  document.getElementById('fSum2').value = moto && moto.summary[1] ? moto.summary[1].join(' = ') : '';
  document.getElementById('fFull').value = moto ? moto.full.map(s => s.join(' = ')).join('\n') : '';
  motoFormWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===== Upload de la photo (Supabase Storage, bucket "moto-images") =====
async function uploadMotoImage(file){
  if (!supabaseClient) { alert("Supabase n'est pas configuré — impossible d'envoyer l'image."); return null; }
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  const filename = `moto-${Date.now()}.${ext}`;
  const { error } = await supabaseClient.storage.from('moto-images').upload(filename, file, { upsert: true });
  if (error) {
    alert("Erreur d'envoi de l'image : " + error.message + "\n\nAs-tu bien créé le bucket \"moto-images\" ? (voir la section 5 de supabase-schema.sql)");
    return null;
  }
  const { data } = supabaseClient.storage.from('moto-images').getPublicUrl(filename);
  return data.publicUrl;
}

document.getElementById('fImageFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const statusEl = document.getElementById('uploadStatus');
  statusEl.textContent = 'Envoi en cours…';
  const url = await uploadMotoImage(file);
  if (url) {
    document.getElementById('fImage').value = url;
    updateImagePreview(url);
    statusEl.textContent = '✓ Image envoyée.';
  } else {
    statusEl.textContent = 'Échec de l\'envoi — réessaie.';
  }
});

function parseSpecLine(line){
  const idx = line.indexOf('=');
  if (idx === -1) return null;
  const label = line.slice(0, idx).trim();
  const val = line.slice(idx + 1).trim();
  if (!label || !val) return null;
  return [label, val];
}

function slugify(str){
  return str.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const CAT_LABELS = { sportive: 'Sportive', naked: 'Naked', scooter: 'Scooter', cross: 'Cross / Trail', electrique: 'Électrique' };

document.getElementById('motoForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!supabaseClient) {
    alert("Supabase n'est pas configuré — impossible d'enregistrer. Renseigne supabase-config.js.");
    return;
  }
  const existingId = document.getElementById('motoFormId').value;
  const name = document.getElementById('fName').value.trim();
  const cat = document.getElementById('fCat').value;

  const record = {
    id: existingId || (slugify(name) + '-' + Date.now().toString(36)),
    name,
    cat,
    cat_label: CAT_LABELS[cat],
    badge: document.getElementById('fBadge').value,
    price: Number(document.getElementById('fPrice').value),
    image: document.getElementById('fImage').value.trim() || null,
    summary: [document.getElementById('fSum1').value, document.getElementById('fSum2').value]
      .map(parseSpecLine).filter(Boolean),
    full_specs: document.getElementById('fFull').value.split('\n').map(parseSpecLine).filter(Boolean),
    description: document.getElementById('fDesc').value.trim()
  };

  const { error } = await supabaseClient.from('motos').upsert([record]);
  if (error) { alert('Erreur : ' + error.message); return; }
  motoFormWrap.style.display = 'none';
  loadMotosTable();
});

async function deleteMoto(id){
  if (!confirm('Supprimer définitivement ce modèle ?')) return;
  if (!supabaseClient) return;
  const { error } = await supabaseClient.from('motos').delete().eq('id', id);
  if (error) { alert('Erreur : ' + error.message); return; }
  loadMotosTable();
}

// ===== DEMANDES DE CONTACT =====
async function loadMessagesTable(){
  const tbody = document.getElementById('messagesTableBody');
  tbody.innerHTML = `<tr><td colspan="6">Chargement…</td></tr>`;
  if (!supabaseClient) {
    tbody.innerHTML = `<tr><td colspan="6">Supabase non configuré.</td></tr>`;
    document.getElementById('statUnread').textContent = '—';
    return;
  }
  const { data, error } = await supabaseClient
    .from('contact_requests')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    tbody.innerHTML = `<tr><td colspan="6">Erreur de chargement.</td></tr>`;
    return;
  }
  if (!data || !data.length) {
    tbody.innerHTML = `<tr><td colspan="6">Aucune demande pour le moment.</td></tr>`;
    document.getElementById('unreadCount').textContent = '';
    document.getElementById('statUnread').textContent = '0';
    return;
  }

  const unread = data.filter(m => !m.is_read).length;
  document.getElementById('unreadCount').textContent = unread || '';
  document.getElementById('statUnread').textContent = unread;

  tbody.innerHTML = data.map(m => `
    <tr style="${m.is_read ? '' : 'font-weight:700;'}">
      <td>${new Date(m.created_at).toLocaleDateString('fr-FR')}</td>
      <td>
        <div style="display:flex; align-items:center; gap:10px;">
          <span class="msg-avatar">${((m.nom || '?').trim()[0] || '?').toUpperCase()}</span>
          ${m.nom || '—'}
        </div>
      </td>
      <td>${m.email || ''}<br>${m.telephone || ''}</td>
      <td>${m.modele || '—'}</td>
      <td style="max-width:240px; white-space:normal;">${(m.message || '').slice(0, 100)}</td>
      <td class="admin-actions">
        <button class="admin-icon-btn" data-read="${m.id}" title="${m.is_read ? 'Déjà lu' : 'Marquer comme lu'}">${m.is_read ? '✓' : '👁️'}</button>
        <button class="admin-icon-btn" data-del-msg="${m.id}" title="Supprimer">🗑️</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('[data-read]').forEach(btn => btn.addEventListener('click', async () => {
    await supabaseClient.from('contact_requests').update({ is_read: true }).eq('id', btn.dataset.read);
    loadMessagesTable();
  }));
  tbody.querySelectorAll('[data-del-msg]').forEach(btn => btn.addEventListener('click', async () => {
    if (!confirm('Supprimer ce message ?')) return;
    await supabaseClient.from('contact_requests').delete().eq('id', btn.dataset.delMsg);
    loadMessagesTable();
  }));
}
