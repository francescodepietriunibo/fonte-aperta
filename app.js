import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_CONFIG } from './config.js';

const supabase = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);

const state = {
  user: null,
  profile: null, // { id, full_name, avatar_url, role }
  articles: [],
  kindFilter: 'Tutto',
  topicFilter: 'In primo piano',
  searchQuery: '',
  flashMessage: null,
  isLoading: true
};

/* ==========================================================================
   UTILITY
   ========================================================================== */
function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return new Intl.DateTimeFormat('it-IT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 55) + '-' + Math.floor(100 + Math.random() * 900);
}

function extractDomain(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return 'fonte-verificata'; }
}

function isReviewer() {
  return state.profile && ['revisore', 'admin'].includes(state.profile.role);
}

function setFlash(title, text, isError = false) {
  state.flashMessage = { title, text, isError };
}

function consumeFlash() {
  if (!state.flashMessage) return '';
  const f = state.flashMessage;
  state.flashMessage = null;
  return `
    <div class="msg-box ${f.isError ? 'error' : ''}" role="status">
      <strong>${esc(f.title)}</strong>
      <div>${esc(f.text)}</div>
    </div>
  `;
}

function renderLoader(text = 'Caricamento...') {
  return `<div class="loader-wrap"><div class="spinner"></div><span>${esc(text)}</span></div>`;
}

/* ==========================================================================
   SUPABASE AUTH & PROFILO
   ========================================================================== */
async function syncSession() {
  const { data: { session } } = await supabase.auth.getSession();
  state.user = session?.user || null;

  if (state.user) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, role')
      .eq('id', state.user.id)
      .single();
    if (!error && data) state.profile = data;
  } else {
    state.profile = null;
  }
}

supabase.auth.onAuthStateChange(async (_event, session) => {
  state.user = session?.user || null;
  if (state.user) {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, role')
      .eq('id', state.user.id)
      .single();
    state.profile = data || null;
  } else {
    state.profile = null;
  }
  await fetchArticles();
  router();
});

function openAuthModal() {
  document.getElementById('authModal').classList.add('open');
  document.getElementById('authModal').setAttribute('aria-hidden', 'false');
  document.getElementById('authModalMsg').textContent = '';
}

function closeAuthModal() {
  document.getElementById('authModal').classList.remove('open');
  document.getElementById('authModal').setAttribute('aria-hidden', 'true');
}

/* ==========================================================================
   SUPABASE STORAGE — UPLOAD IMMAGINI (NO BASE64)
   ========================================================================== */
async function uploadImageToStorage(file) {
  if (!state.user) throw new Error('Devi accedere per caricare immagini.');
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) throw new Error('Formato non supportato. Usa JPG, PNG o WebP.');
  if (file.size > 5 * 1024 * 1024) throw new Error('File troppo grande (massimo 5 MB).');

  const ext = file.name.split('.').pop().toLowerCase() || 'jpg';
  const filePath = `${state.user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('article-images')
    .upload(filePath, file, { cacheControl: '3600', upsert: false });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('article-images').getPublicUrl(filePath);
  return data.publicUrl;
}

/* ==========================================================================
   SUPABASE DATABASE — QUERY ARTICOLI & LOG
   ========================================================================== */
async function fetchArticles() {
  state.isLoading = true;
  const { data, error } = await supabase
    .from('articles')
    .select(`
      *,
      author:profiles!articles_author_id_fkey(full_name),
      reviewer:profiles!articles_reviewer_id_fkey(full_name)
    `)
    .order('updated_at', { ascending: false });

  state.isLoading = false;
  if (error) {
    setFlash('Errore caricamento dati', error.message, true);
    state.articles = [];
    return;
  }
  state.articles = data || [];
}

async function fetchRevisionLogs(articleId) {
  const { data, error } = await supabase
    .from('revision_logs')
    .select('action, note, created_at, actor:profiles(full_name)')
    .eq('article_id', articleId)
    .order('created_at', { ascending: true });
  return error ? [] : (data || []);
}

async function addRevisionLog(articleId, action, note) {
  if (!state.user) return;
  await supabase.from('revision_logs').insert({
    article_id: articleId,
    actor_id: state.user.id,
    action,
    note
  });
}

/* ==========================================================================
   HEADER & NAVIGAZIONE
   ========================================================================== */
function renderHeaderControls() {
  // Slot Autenticazione
  const authSlot = document.getElementById('authHeaderSlot');
  if (state.profile) {
    const initials = (state.profile.full_name || 'U').slice(0, 2).toUpperCase();
    const roleLabel = state.profile.role === 'contributore' ? 'Contributore' : 'Revisore';
    authSlot.innerHTML = `
      <div class="user-chip">
        ${state.profile.avatar_url
          ? `<img src="${esc(state.profile.avatar_url)}" alt="" class="user-avatar" referrerpolicy="no-referrer">`
          : `<span class="user-avatar">${esc(initials)}</span>`}
        <span class="user-name">${esc(state.profile.full_name)}</span>
        <span class="role-badge">${esc(roleLabel)}</span>
      </div>
      <button type="button" class="btn small" id="logoutBtn">Esci</button>
    `;
    document.getElementById('logoutBtn').addEventListener('click', async () => {
      await supabase.auth.signOut();
      setFlash('Disconnesso', 'Hai effettuato il logout.');
      location.hash = '#/';
    });
  } else {
    authSlot.innerHTML = `<button type="button" class="btn small" id="openAuthBtn">Accedi</button>`;
    document.getElementById('openAuthBtn').addEventListener('click', openAuthModal);
  }

  // Switch segmentato
  document.querySelectorAll('.seg-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-kind') === state.kindFilter);
  });

  // Tab categorie
  const published = state.articles.filter(
    a => a.status === 'pubblicato' && (state.kindFilter === 'Tutto' || a.kind === state.kindFilter)
  );
  const baseTopics = ['Leggi e governo', 'Economia', 'Scienza e ambiente'];
  published.forEach(a => { if (!baseTopics.includes(a.topic)) baseTopics.push(a.topic); });

  const hash = location.hash || '#/';
  const catBar = document.getElementById('catBar');
  let html = `
    <button type="button" class="cat-tab ${hash === '#/' && state.topicFilter === 'In primo piano' ? 'active' : ''}" data-cat="In primo piano">
      In primo piano
    </button>
  `;

  baseTopics.forEach(topic => {
    const count = published.filter(a => a.topic === topic).length;
    const isActive = hash === '#/' && state.topicFilter === topic;
    html += `
      <button type="button" class="cat-tab ${isActive ? 'active' : ''}" data-cat="${esc(topic)}">
        <span>${esc(topic)}</span><span class="cat-count">${count}</span>
      </button>
    `;
  });

  if (isReviewer()) {
    const pCount = state.articles.filter(a => a.status === 'in_revisione').length;
    html += `
      <a href="#/revisione" class="cat-tab ${hash === '#/revisione' ? 'active' : ''}">
        <span>Coda revisione</span><span class="cat-count">${pCount}</span>
      </a>
    `;
  }

  html += `<a href="#/metodo" class="cat-tab ${hash === '#/metodo' ? 'active' : ''}">Metodo</a>`;
  catBar.innerHTML = html;

  catBar.querySelectorAll('[data-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.topicFilter = btn.getAttribute('data-cat');
      if (location.hash !== '#/') location.hash = '#/';
      else router();
    });
  });
}

/* ==========================================================================
   VISTE
   ========================================================================== */
function renderHome() {
  if (state.isLoading) return renderLoader('Caricamento voci verificate...');
  const isMobile = window.innerWidth <= 760;
  const q = state.searchQuery.trim().toLowerCase();

  const items = state.articles.filter(a => {
    if (a.status !== 'pubblicato') return false;
    if (state.kindFilter !== 'Tutto' && a.kind !== state.kindFilter) return false;
    if (state.topicFilter !== 'In primo piano' && a.topic !== state.topicFilter) return false;
    if (!q) return true;
    return `${a.title} ${a.lead} ${a.topic} ${a.who} ${a.what_happened}`.toLowerCase().includes(q);
  });

  const flashHtml = consumeFlash();

  if (isMobile) {
    if (items.length === 0) {
      return `
        <div style="padding: 112px 18px 40px;">
          ${flashHtml}
          <p>Nessuna notizia trovata in questa sezione.</p>
          <button type="button" class="btn primary" id="resetFiltersBtn">Torna a In primo piano</button>
        </div>
      `;
    }
    return `
      <div class="tiktok-feed">
        ${items.map((a, idx) => {
          const cover = a.cover_image || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';
          return `
            <section class="tiktok-slide">
              <img src="${esc(cover)}" alt="" class="tiktok-bg" loading="${idx === 0 ? 'eager' : 'lazy'}">
              <div class="tiktok-gradient"></div>
              <div class="tiktok-content">
                ${idx === 0 ? flashHtml : ''}
                <div class="pill-row" style="margin-bottom:4px;">
                  ${a.is_updating ? `<span class="pill live"><span class="dot"></span> In aggiornamento</span>` : ''}
                  <span class="pill">${esc(a.topic)}</span>
                  <span class="pill">${esc(a.kind)}</span>
                </div>
                <h2 class="tiktok-title"><a href="#/voce/${esc(a.slug)}">${esc(a.title)}</a></h2>
                <p class="tiktok-lead">${esc(a.lead)}</p>
                <div class="tiktok-specs">
                  ${(a.infobox || []).slice(0, 2).map(([k, v]) => `<span class="tiktok-spec-chip"><strong>${esc(k)}:</strong> ${esc(v)}</span>`).join('')}
                </div>
                <div class="tiktok-footer">
                  <a href="#/voce/${esc(a.slug)}" class="btn primary">Leggi voce (${(a.sources || []).length} fonti)</a>
                  <span class="tiktok-swipe-hint">↑ Scorri · ${idx + 1}/${items.length}</span>
                </div>
              </div>
            </section>
          `;
        }).join('')}
      </div>
    `;
  }

  return `
    <div>
      ${flashHtml}
      <div class="idx-head">
        <h1>${esc(state.topicFilter)}</h1>
        <span style="font-size:13.5px; color:var(--soft);">${items.length} ${items.length === 1 ? 'voce verificata' : 'voci verificate'}</span>
      </div>
      ${items.length === 0 ? `
        <div class="msg-box">
          <strong>Nessuna voce pubblicata trovata</strong>
          <div>Prova a rimuovere i filtri o <a href="#/nuova">proponi la prima voce</a>.</div>
        </div>
      ` : `
        <div class="cards-grid">
          ${items.map(a => `
            <article class="news-card">
              ${a.cover_image ? `<a href="#/voce/${esc(a.slug)}"><img src="${esc(a.cover_image)}" alt="${esc(a.title)}" class="news-card-img" loading="lazy"></a>` : ''}
              <div class="news-card-body">
                <div class="pill-row">
                  ${a.is_updating ? `<span class="pill live"><span class="dot"></span> In aggiornamento</span>` : ''}
                  <span class="pill">${esc(a.topic)}</span>
                </div>
                <h2><a href="#/voce/${esc(a.slug)}">${esc(a.title)}</a></h2>
                <p>${esc(a.lead)}</p>
                <div class="news-card-foot">
                  <span>${esc(formatDate(a.updated_at))}</span>
                  <span>${(a.sources || []).length} fonti ufficiali</span>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

async function renderArticle(slug) {
  const a = state.articles.find(item => item.slug === slug);
  if (!a) return `<p>Voce non trovata o in attesa di revisione. <a href="#/">Torna alla home</a>.</p>`;

  const logs = await fetchRevisionLogs(a.id);
  const canUpdate = isReviewer() && a.status === 'pubblicato';
  const flashHtml = consumeFlash();

  return `
    <article>
      ${flashHtml}
      <div class="art-hero">
        <div class="pill-row">
          ${a.is_updating ? `<span class="pill live"><span class="dot"></span> Notizia · In aggiornamento</span>` : `<span class="pill">${esc(a.kind)}</span>`}
          <span class="pill">${esc(a.topic)}</span>
          ${a.status === 'in_revisione' ? `<span class="pill" style="border-color:var(--accent); color:var(--accent);">In revisione</span>` : ''}
        </div>
        <h1 class="art-title">${esc(a.title)}</h1>
        <div class="art-meta">Ultimo aggiornamento: <strong>${esc(formatDate(a.updated_at))}</strong> · ${(a.sources || []).length} fonti ufficiali</div>
        ${canUpdate ? `<button type="button" class="btn" id="toggleUpdateBtn">✎ Aggiorna o migliora questa voce</button>` : ''}
      </div>

      ${canUpdate ? `
        <div id="liveUpdatePanel" class="dyn-group" style="display:none; margin-bottom:28px;">
          <div class="dyn-head">
            <span>Aggiornamento in tempo reale</span>
            <button type="button" class="btn small" id="closeUpdateBtn">Chiudi</button>
          </div>
          <form id="liveUpdateForm" class="form-grid" data-id="${esc(a.id)}">
            <div class="field">
              <label for="updNote">Nota per il registro revisioni *</label>
              <input type="text" id="updNote" required placeholder="Es. Aggiunti nuovi dettagli attuativi">
            </div>
            <div class="dyn-row two">
              <input type="text" id="updTlTime" placeholder="Data/Ora cronologia">
              <input type="text" id="updTlText" placeholder="Nuovo evento da aggiungere">
              <span></span>
            </div>
            <div class="field">
              <label for="updExtraText">Paragrafo aggiuntivo (opzionale)</label>
              <textarea id="updExtraText" placeholder="Integrazione fattuale..."></textarea>
            </div>
            <div><button type="submit" class="btn primary">Salva aggiornamento</button></div>
          </form>
        </div>
      ` : ''}

      <div class="art-layout">
        <div class="art-body">
          ${a.cover_image ? `
            <figure class="cover-figure">
              <img src="${esc(a.cover_image)}" alt="${esc(a.title)}">
              ${a.cover_caption ? `<figcaption>${esc(a.cover_caption)}</figcaption>` : ''}
            </figure>
          ` : ''}

          <p class="lead">${esc(a.lead)}<sup class="cite-ref">[1]</sup></p>

          <h2>Cosa prevede</h2>
          ${(a.what_happened || '').split('\n\n').map((p, i) => `<p>${esc(p)}${i === 0 && (a.sources || []).length > 1 ? `<sup class="cite-ref">[2]</sup>` : ''}</p>`).join('')}

          ${(a.gallery && a.gallery.length) ? `
            <div class="art-gallery">
              ${a.gallery.map(img => `
                <figure>
                  <img src="${esc(img.url)}" alt="${esc(img.caption || a.title)}" loading="lazy">
                  ${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ''}
                </figure>
              `).join('')}
            </div>
          ` : ''}

          ${(a.changes && a.changes.length) ? `<h2>Cosa cambia per te</h2><ul>${a.changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}

          <h2>Chi è coinvolto</h2>
          <p>${esc(a.who)}</p>

          <h2>Contesto</h2>
          <p>${esc(a.context)}</p>

          ${(a.timeline && a.timeline.length) ? `
            <h2>Cronologia</h2>
            <dl class="tl">${a.timeline.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>
          ` : ''}

          <h2>Fonti ufficiali</h2>
          <ol class="src">
            ${(a.sources || []).map(([docTitle, url, domain]) => `
              <li>
                <a href="${esc(url)}" target="_blank" rel="noopener">${esc(docTitle)}</a>
                <span class="domain">(${esc(domain || extractDomain(url))})</span>
              </li>
            `).join('')}
          </ol>

          <details class="rev-box">
            <summary>Storico revisioni e verifica</summary>
            <div class="rev-meta">
              <div><strong>Autore proposta:</strong> ${esc(a.author?.full_name || 'Utente')}</div>
              <div><strong>Revisore:</strong> ${esc(a.reviewer?.full_name || 'In attesa')}</div>
              <div><strong>Pubblicazione:</strong> ${esc(formatDate(a.published_at))}</div>
            </div>
            <ul class="rev-log">
              ${logs.map(l => `<li>${esc(formatDate(l.created_at))} — <strong>${esc(l.actor?.full_name || 'Utente')}</strong> (${esc(l.action)}): ${esc(l.note || '')}</li>`).join('')}
            </ul>
          </details>
        </div>

        <aside class="infobox-card" aria-label="Scheda sintetica">
          <div class="info-banner">Scheda sintetica</div>
          <div class="info-sub-title">${esc(a.title)}</div>
          <table class="info-table">
            <tbody>${(a.infobox || []).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody>
          </table>
          <div class="info-banner">Stato e verifica</div>
          <table class="info-table">
            <tbody>
              <tr><th>Aggiornato</th><td>${esc(formatDate(a.updated_at))}</td></tr>
              <tr><th>Fonti</th><td>${(a.sources || []).length} documenti ufficiali</td></tr>
              <tr><th>Revisore</th><td>${esc(a.reviewer?.full_name || 'In coda')}</td></tr>
            </tbody>
          </table>
        </aside>
      </div>
    </article>
  `;
}

function renderFormVoce(editSlug = null) {
  if (!state.profile) {
    return `
      <div class="msg-box">
        <strong>Accesso richiesto per contribuire</strong>
        <p style="margin:8px 0 14px;">Accedi con Google o Magic Link per proporre una voce con fonti primarie verificabili.</p>
        <button type="button" class="btn primary" id="promptLoginBtn">Accedi ora</button>
      </div>
    `;
  }

  const existing = editSlug ? state.articles.find(a => a.slug === editSlug) : null;
  const topics = ['Leggi e governo', 'Economia', 'Scienza e ambiente'];
  if (existing && !topics.includes(existing.topic)) topics.push(existing.topic);

  const initInfobox = existing?.infobox?.length ? existing.infobox : [['Tipo di atto', ''], ['Chi riguarda', ''], ['Scadenza', '']];
  const initChanges = existing?.changes?.length ? existing.changes : [''];
  const initTimeline = existing?.timeline?.length ? existing.timeline : [['', '']];
  const initSources = existing?.sources?.length ? existing.sources : [['', '', '']];
  const initGallery = existing?.gallery || [];

  return `
    <div>
      <div class="art-hero" style="padding:20px 24px;">
        <div class="pill-row">
          <span class="pill">${esc(state.profile.full_name)}</span>
          <span class="pill">${isReviewer() ? 'Pubblicazione diretta' : 'Invio in coda revisione'}</span>
        </div>
        <h1 class="art-title" style="font-size:26px; margin:0;">
          ${existing ? 'Modifica voce' : 'Crea una nuova voce enciclopedica'}
        </h1>
      </div>

      <form id="articleForm" class="form-grid" data-edit-id="${existing ? esc(existing.id) : ''}">
        <div class="field">
          <label for="fTitle">Titolo della voce *</label>
          <input type="text" id="fTitle" required value="${existing ? esc(existing.title) : ''}">
        </div>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
          <div class="field">
            <label for="fKind">Sezione *</label>
            <select id="fKind" class="field-select">
              <option value="Notizie" ${existing?.kind === 'Notizie' ? 'selected' : ''}>Notizie</option>
              <option value="Approfondimenti" ${existing?.kind === 'Approfondimenti' ? 'selected' : ''}>Approfondimenti</option>
            </select>
          </div>
          <div class="field">
            <label for="fTopicSelect">Tema *</label>
            <select id="fTopicSelect" class="field-select">
              ${topics.map(t => `<option value="${esc(t)}" ${existing?.topic === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
              <option value="__new__">+ Nuovo tema...</option>
            </select>
            <input type="text" id="fTopicNew" placeholder="Nome nuovo tema" style="display:none; margin-top:6px;">
          </div>
        </div>

        <!-- COPERTINA SU SUPABASE STORAGE -->
        <div class="dyn-group">
          <div class="dyn-head"><span>Immagine di copertina (Supabase Storage · Max 5MB)</span></div>
          <div class="field" style="margin-bottom:10px;">
            <label for="fCoverUrl">URL Immagine</label>
            <input type="url" id="fCoverUrl" value="${existing ? esc(existing.cover_image || '') : ''}" placeholder="https://...">
          </div>
          <div class="field" style="margin-bottom:10px;">
            <label for="fCoverFile">Oppure carica dal dispositivo (JPG, PNG, WebP)</label>
            <input type="file" id="fCoverFile" accept="image/jpeg,image/png,image/webp" style="font-size:13px; color:var(--soft);">
            <div id="coverUploadStatus" class="upload-status"></div>
          </div>
          <div class="field">
            <label for="fCoverCaption">Didascalia copertina</label>
            <input type="text" id="fCoverCaption" value="${existing ? esc(existing.cover_caption || '') : ''}">
          </div>
          <div id="coverPreviewWrap">
            ${existing?.cover_image ? `<div class="img-preview-box"><img src="${esc(existing.cover_image)}" alt="Anteprima"></div>` : ''}
          </div>
        </div>

        <div class="field">
          <label for="fLead">Lead — Riassunto iniziale (max 250 caratteri) *</label>
          <textarea id="fLead" maxlength="250" required style="min-height:72px;">${existing ? esc(existing.lead) : ''}</textarea>
          <span id="leadCounter" style="font-size:12px; color:var(--soft);">0 / 250 caratteri</span>
        </div>

        <div class="dyn-group">
          <div class="dyn-head"><span>Scheda sintetica (Infobox)</span><button type="button" class="btn small" id="addInfoBtn">+ Riga</button></div>
          <div id="infoboxContainer">
            ${initInfobox.map(([k, v]) => `
              <div class="dyn-row two">
                <input type="text" class="info-k" placeholder="Chiave" value="${esc(k)}">
                <input type="text" class="info-v" placeholder="Valore" value="${esc(v)}">
                <button type="button" class="btn small remove-row">×</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="field">
          <label for="fWhat">Cosa prevede / Cosa è successo *</label>
          <textarea id="fWhat" required>${existing ? esc(existing.what_happened) : ''}</textarea>
        </div>

        <!-- GALLERIA CON UPLOAD SU STORAGE -->
        <div class="dyn-group">
          <div class="dyn-head"><span>Galleria articolo</span><button type="button" class="btn small" id="addGalleryBtn">+ Immagine</button></div>
          <div id="galleryContainer">
            ${initGallery.map(img => `
              <div class="dyn-row three">
                <input type="url" class="gal-url" placeholder="URL immagine" value="${esc(img.url)}">
                <input type="text" class="gal-cap" placeholder="Didascalia" value="${esc(img.caption)}">
                <input type="file" class="gal-file" accept="image/jpeg,image/png,image/webp" style="font-size:11px; max-width:150px;">
                <button type="button" class="btn small remove-row">×</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="field"><label for="fWho">Chi è coinvolto *</label><textarea id="fWho" required style="min-height:70px;">${existing ? esc(existing.who) : ''}</textarea></div>
        <div class="field"><label for="fContext">Contesto *</label><textarea id="fContext" required style="min-height:70px;">${existing ? esc(existing.context) : ''}</textarea></div>

        <div class="dyn-group">
          <div class="dyn-head"><span>Cosa cambia per te</span><button type="button" class="btn small" id="addChangeBtn">+ Punto</button></div>
          <div id="changesContainer">
            ${initChanges.map(c => `<div class="dyn-row one"><input type="text" class="change-item" value="${esc(c)}"><button type="button" class="btn small remove-row">×</button></div>`).join('')}
          </div>
        </div>

        <div class="dyn-group">
          <div class="dyn-head"><span>Cronologia</span><button type="button" class="btn small" id="addTlBtn">+ Evento</button></div>
          <div id="tlContainer">
            ${initTimeline.map(([t, d]) => `<div class="dyn-row two"><input type="text" class="tl-time" placeholder="Data/Ora" value="${esc(t)}"><input type="text" class="tl-desc" placeholder="Evento" value="${esc(d)}"><button type="button" class="btn small remove-row">×</button></div>`).join('')}
          </div>
        </div>

        <div class="dyn-group" style="border-color: var(--accent);">
          <div class="dyn-head"><span>Fonti ufficiali (Almeno 1 obbligatoria) *</span><button type="button" class="btn small" id="addSrcBtn">+ Fonte</button></div>
          <div id="srcContainer">
            ${initSources.map(([t, u]) => `<div class="dyn-row two"><input type="text" class="src-title" required placeholder="Titolo documento" value="${esc(t)}"><input type="url" class="src-url" required placeholder="https://..." value="${esc(u)}"><button type="button" class="btn small remove-row">×</button></div>`).join('')}
          </div>
        </div>

        <div style="display:flex; gap:12px;">
          <button type="submit" class="btn primary" id="submitArticleBtn">
            ${existing ? 'Salva modifiche' : (isReviewer() ? 'Pubblica voce subito' : 'Invia per revisione')}
          </button>
          <a href="#/" class="btn">Annulla</a>
        </div>
      </form>
    </div>
  `;
}

function renderRevisione() {
  if (!isReviewer()) {
    return `<div class="msg-box"><strong>Area riservata ai Revisori</strong><div>Accedi con un account con ruolo Revisore o Admin.</div></div>`;
  }
  const pending = state.articles.filter(a => a.status === 'in_revisione');
  const flashHtml = consumeFlash();

  return `
    <div>
      ${flashHtml}
      <div class="idx-head">
        <h1>Coda revisione (${pending.length})</h1>
        <span style="font-size:13.5px; color:var(--soft);">Controllo fonti primarie prima della pubblicazione</span>
      </div>
      ${pending.length === 0 ? `<p>Nessuna voce in attesa di revisione.</p>` : pending.map(a => `
        <section class="rev-card">
          <div class="pill-row">
            <span class="pill">${esc(a.topic)}</span>
            <span class="pill">Proposta da: ${esc(a.author?.full_name || 'Utente')}</span>
          </div>
          <h2 style="margin:0 0 12px; font-size:22px; color:#fff;">${esc(a.title)}</h2>
          ${a.cover_image ? `<img src="${esc(a.cover_image)}" alt="" style="width:100%; max-height:240px; object-fit:cover; border-radius:10px; margin-bottom:14px;">` : ''}
          <p class="lead">${esc(a.lead)}</p>
          <p><strong>Cosa prevede:</strong> ${esc(a.what_happened)}</p>
          <ol class="src">
            ${(a.sources || []).map(([t, u, d]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a> <span class="domain">(${esc(d || extractDomain(u))})</span></li>`).join('')}
          </ol>
          <div class="rev-actions">
            <button type="button" class="btn primary act-approve" data-id="${esc(a.id)}">Approva e Pubblica</button>
            <a href="#/nuova/${esc(a.slug)}" class="btn">Modifica prima di pubblicare</a>
            <button type="button" class="btn act-toggle-reject" data-id="${esc(a.id)}">Rifiuta</button>
          </div>
          <div class="reject-box" id="rejBox_${esc(a.id)}">
            <div style="display:flex; gap:8px;">
              <input type="text" id="rejReason_${esc(a.id)}" placeholder="Motivo del rifiuto (opzionale)">
              <button type="button" class="btn primary act-confirm-reject" data-id="${esc(a.id)}">Conferma rifiuto</button>
            </div>
          </div>
        </section>
      `).join('')}
    </div>
  `;
}

function renderMetodo() {
  return `
    <article style="max-width:780px;">
      <div class="art-hero">
        <div class="pill-row"><span class="pill">Linee guida editoriali</span></div>
        <h1 class="art-title">Come funziona Fonte Aperta</h1>
        <p class="lead" style="margin-bottom:0;">Enciclopedia collaborativa delle notizie in tempo reale, basata su fonti primarie verificabili e revisione tra pari.</p>
      </div>
      <div class="art-body">
        <h2>1. Proposta con fonti primarie</h2>
        <p>Ogni utente autenticato può proporre una voce allegando documenti ufficiali. La proposta entra in stato <strong>In revisione</strong>.</p>
        <h2>2. Verifica della community</h2>
        <p>I revisori verificano i collegamenti allegati e la corrispondenza dei dati nella scheda sintetica prima della pubblicazione.</p>
        <h2>3. Storico trasparente</h2>
        <p>Ogni creazione, approvazione e aggiornamento è registrato in modo permanente nella tabella <code>revision_logs</code>.</p>
      </div>
    </article>
  `;
}

/* ==========================================================================
   ROUTER & BINDING EVENTI
   ========================================================================== */
async function router() {
  renderHeaderControls();
  const app = document.getElementById('app');
  const hash = location.hash || '#/';
  const isHome = (hash === '#/' || hash === '');
  const isMobile = window.innerWidth <= 760;

  document.body.classList.toggle('is-home-mobile', isHome && isMobile);
  app.classList.toggle('inner-mobile', !isHome && isMobile);

  if (isHome) {
    app.innerHTML = renderHome();
  } else if (hash.startsWith('#/voce/')) {
    app.innerHTML = renderLoader('Caricamento voce...');
    app.innerHTML = await renderArticle(hash.replace('#/voce/', ''));
  } else if (hash === '#/nuova') {
    app.innerHTML = renderFormVoce(null);
  } else if (hash.startsWith('#/nuova/')) {
    app.innerHTML = renderFormVoce(hash.replace('#/nuova/', ''));
  } else if (hash === '#/revisione') {
    app.innerHTML = renderRevisione();
  } else if (hash === '#/metodo') {
    app.innerHTML = renderMetodo();
  } else {
    app.innerHTML = renderHome();
  }

  bindViewEvents();
  if (!isHome) window.scrollTo(0, 0);
}

function bindViewEvents() {
  document.getElementById('promptLoginBtn')?.addEventListener('click', openAuthModal);
  document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
    state.kindFilter = 'Tutto';
    state.topicFilter = 'In primo piano';
    state.searchQuery = '';
    document.getElementById('searchInput').value = '';
    router();
  });

  // Aggiornamento rapido articolo
  const updPanel = document.getElementById('liveUpdatePanel');
  document.getElementById('toggleUpdateBtn')?.addEventListener('click', () => {
    updPanel.style.display = updPanel.style.display === 'none' ? 'block' : 'none';
  });
  document.getElementById('closeUpdateBtn')?.addEventListener('click', () => { updPanel.style.display = 'none'; });

  document.getElementById('liveUpdateForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = e.target.getAttribute('data-id');
    const art = state.articles.find(a => a.id === id);
    if (!art) return;

    const note = document.getElementById('updNote').value.trim();
    const tlTime = document.getElementById('updTlTime').value.trim();
    const tlText = document.getElementById('updTlText').value.trim();
    const extraText = document.getElementById('updExtraText').value.trim();

    const newTimeline = [...(art.timeline || [])];
    if (tlTime && tlText) newTimeline.push([tlTime, tlText]);
    const newWhat = extraText ? `${art.what_happened}\n\n${extraText}` : art.what_happened;

    const { error } = await supabase
      .from('articles')
      .update({ what_happened: newWhat, timeline: newTimeline, is_updating: true, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) return setFlash('Errore aggiornamento', error.message, true), router();
    await addRevisionLog(id, 'aggiornata', note);
    await fetchArticles();
    setFlash('Voce aggiornata', 'Le integrazioni sono state pubblicate.');
    router();
  });

  // Form Nuova Voce / Modifica
  const artForm = document.getElementById('articleForm');
  if (artForm) {
    const fLead = document.getElementById('fLead');
    const leadCounter = document.getElementById('leadCounter');
    const updCount = () => { leadCounter.textContent = `${fLead.value.length} / 250 caratteri`; };
    fLead.addEventListener('input', updCount);
    updCount();

    const fCoverUrl = document.getElementById('fCoverUrl');
    const fCoverFile = document.getElementById('fCoverFile');
    const coverStatus = document.getElementById('coverUploadStatus');
    const coverPreviewWrap = document.getElementById('coverPreviewWrap');

    fCoverFile.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      coverStatus.textContent = 'Caricamento su Supabase Storage...';
      try {
        const publicUrl = await uploadImageToStorage(file);
        fCoverUrl.value = publicUrl;
        coverPreviewWrap.innerHTML = `<div class="img-preview-box"><img src="${esc(publicUrl)}" alt="Anteprima"></div>`;
        coverStatus.textContent = 'Immagine caricata con successo.';
      } catch (err) {
        coverStatus.textContent = `Errore: ${err.message}`;
      }
    });

    // Upload immagini galleria su Supabase Storage
    document.getElementById('galleryContainer').addEventListener('change', async (e) => {
      if (!e.target.classList.contains('gal-file')) return;
      const file = e.target.files[0];
      if (!file) return;
      const urlInput = e.target.parentElement.querySelector('.gal-url');
      urlInput.value = 'Caricamento...';
      try {
        urlInput.value = await uploadImageToStorage(file);
      } catch (err) {
        urlInput.value = '';
        alert(err.message);
      }
    });

    const fTopicSelect = document.getElementById('fTopicSelect');
    const fTopicNew = document.getElementById('fTopicNew');
    fTopicSelect.addEventListener('change', () => {
      fTopicNew.style.display = fTopicSelect.value === '__new__' ? 'block' : 'none';
    });

    document.getElementById('addInfoBtn').addEventListener('click', () => {
      document.getElementById('infoboxContainer').insertAdjacentHTML('beforeend',
        `<div class="dyn-row two"><input type="text" class="info-k" placeholder="Chiave"><input type="text" class="info-v" placeholder="Valore"><button type="button" class="btn small remove-row">×</button></div>`);
    });
    document.getElementById('addGalleryBtn').addEventListener('click', () => {
      document.getElementById('galleryContainer').insertAdjacentHTML('beforeend',
        `<div class="dyn-row three"><input type="url" class="gal-url" placeholder="URL immagine"><input type="text" class="gal-cap" placeholder="Didascalia"><input type="file" class="gal-file" accept="image/jpeg,image/png,image/webp" style="font-size:11px; max-width:150px;"><button type="button" class="btn small remove-row">×</button></div>`);
    });
    document.getElementById('addChangeBtn').addEventListener('click', () => {
      document.getElementById('changesContainer').insertAdjacentHTML('beforeend',
        `<div class="dyn-row one"><input type="text" class="change-item" placeholder="Punto elenco"><button type="button" class="btn small remove-row">×</button></div>`);
    });
    document.getElementById('addTlBtn').addEventListener('click', () => {
      document.getElementById('tlContainer').insertAdjacentHTML('beforeend',
        `<div class="dyn-row two"><input type="text" class="tl-time" placeholder="Data/Ora"><input type="text" class="tl-desc" placeholder="Evento"><button type="button" class="btn small remove-row">×</button></div>`);
    });
    document.getElementById('addSrcBtn').addEventListener('click', () => {
      document.getElementById('srcContainer').insertAdjacentHTML('beforeend',
        `<div class="dyn-row two"><input type="text" class="src-title" required placeholder="Titolo documento"><input type="url" class="src-url" required placeholder="https://..."><button type="button" class="btn small remove-row">×</button></div>`);
    });

    artForm.addEventListener('click', (e) => {
      if (e.target.classList.contains('remove-row')) {
        const container = e.target.parentElement.parentElement;
        if (container.id === 'srcContainer' && container.children.length <= 1) return alert('Almeno 1 fonte obbligatoria.');
        e.target.parentElement.remove();
      }
    });

    artForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('submitArticleBtn');
      btn.disabled = true;
      btn.textContent = 'Salvataggio...';

      const editId = artForm.getAttribute('data-edit-id');
      const title = document.getElementById('fTitle').value.trim();
      const topic = fTopicSelect.value === '__new__' ? (fTopicNew.value.trim() || 'Leggi e governo') : fTopicSelect.value;

      const payload = {
        title,
        kind: document.getElementById('fKind').value,
        topic,
        cover_image: fCoverUrl.value.trim() || null,
        cover_caption: document.getElementById('fCoverCaption').value.trim() || null,
        lead: fLead.value.trim(),
        what_happened: document.getElementById('fWhat').value.trim(),
        who: document.getElementById('fWho').value.trim(),
        context: document.getElementById('fContext').value.trim(),
        infobox: [...document.querySelectorAll('#infoboxContainer .dyn-row')]
          .map(r => [r.querySelector('.info-k').value.trim(), r.querySelector('.info-v').value.trim()])
          .filter(([k, v]) => k && v),
        gallery: [...document.querySelectorAll('#galleryContainer .dyn-row')]
          .map(r => ({ url: r.querySelector('.gal-url').value.trim(), caption: r.querySelector('.gal-cap').value.trim() }))
          .filter(g => g.url),
        changes: [...document.querySelectorAll('#changesContainer .change-item')]
          .map(i => i.value.trim()).filter(Boolean),
        timeline: [...document.querySelectorAll('#tlContainer .dyn-row')]
          .map(r => [r.querySelector('.tl-time').value.trim(), r.querySelector('.tl-desc').value.trim()])
          .filter(([t, d]) => t && d),
        sources: [...document.querySelectorAll('#srcContainer .dyn-row')]
          .map(r => {
            const st = r.querySelector('.src-title').value.trim();
            const su = r.querySelector('.src-url').value.trim();
            return [st, su, extractDomain(su)];
          }).filter(([st, su]) => st && su),
        updated_at: new Date().toISOString()
      };

      if (editId) {
        const { error } = await supabase.from('articles').update(payload).eq('id', editId);
        if (error) { setFlash('Errore salvataggio', error.message, true); btn.disabled = false; return router(); }
        await addRevisionLog(editId, 'modificata', 'Bozza aggiornata in revisione.');
        await fetchArticles();
        setFlash('Modifiche salvate', 'La voce è stata aggiornata.');
        location.hash = '#/revisione';
        return;
      }

      const directPublish = isReviewer();
      const newRecord = {
        ...payload,
        slug: slugify(title),
        status: directPublish ? 'pubblicato' : 'in_revisione',
        author_id: state.user.id,
        reviewer_id: directPublish ? state.user.id : null,
        published_at: directPublish ? new Date().toISOString() : null
      };

      const { data, error } = await supabase.from('articles').insert(newRecord).select().single();
      if (error) { setFlash('Errore invio', error.message, true); btn.disabled = false; return router(); }

      await addRevisionLog(data.id, directPublish ? 'approvata' : 'proposta_creata', directPublish ? 'Pubblicata direttamente.' : 'Inviata in coda di revisione.');
      await fetchArticles();
      setFlash(directPublish ? 'Voce pubblicata' : 'Proposta inviata', directPublish ? 'La voce è online.' : 'In attesa di verifica da un revisore.');
      location.hash = directPublish ? `#/voce/${data.slug}` : '#/';
    });
  }

  // Azioni Coda Revisione
  document.querySelectorAll('.act-approve').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id');
      const now = new Date().toISOString();
      const { error } = await supabase
        .from('articles')
        .update({ status: 'pubblicato', reviewer_id: state.user.id, published_at: now, updated_at: now })
        .eq('id', id);
      if (error) return setFlash('Errore', error.message, true), router();
      await addRevisionLog(id, 'approvata', 'Fonti verificate e voce pubblicata.');
      await fetchArticles();
      setFlash('Voce approvata', 'La voce è ora visibile in prima pagina.');
      router();
    });
  });

  document.querySelectorAll('.act-toggle-reject').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(`rejBox_${btn.getAttribute('data-id')}`)?.classList.toggle('open');
    });
  });

  document.querySelectorAll('.act-confirm-reject').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id');
      const reason = (document.getElementById(`rejReason_${id}`)?.value || '').trim();
      const { error } = await supabase
        .from('articles')
        .update({ status: 'rifiutato', reviewer_id: state.user.id, rejection_reason: reason || null })
        .eq('id', id);
      if (error) return setFlash('Errore', error.message, true), router();
      await addRevisionLog(id, 'rifiutata', reason || 'Proposta rifiutata.');
      await fetchArticles();
      setFlash('Proposta rifiutata', reason ? `Motivo: ${reason}` : 'Rimossa dalla coda.');
      router();
    });
  });
}

/* ==========================================================================
   EVENTI GLOBALI & INIZIALIZZAZIONE
   ========================================================================== */
document.getElementById('closeAuthModalBtn').addEventListener('click', closeAuthModal);
document.getElementById('authModal').addEventListener('click', (e) => {
  if (e.target.id === 'authModal') closeAuthModal();
});

document.getElementById('googleLoginBtn').addEventListener('click', async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) document.getElementById('authModalMsg').textContent = error.message;
});

document.getElementById('magicLinkForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('authEmail').value.trim();
  const msg = document.getElementById('authModalMsg');
  msg.textContent = 'Invio link in corso...';
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin + window.location.pathname }
  });
  msg.textContent = error ? `Errore: ${error.message}` : 'Controlla la tua email e clicca il link per accedere.';
});

document.querySelectorAll('.seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.kindFilter = btn.getAttribute('data-kind');
    if (location.hash !== '#/') location.hash = '#/';
    else router();
  });
});

document.getElementById('searchInput').addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  if (location.hash !== '#/') location.hash = '#/';
  else router();
});

document.getElementById('brandHomeBtn').addEventListener('click', () => {
  state.topicFilter = 'In primo piano';
  state.kindFilter = 'Tutto';
});

window.addEventListener('hashchange', router);
window.addEventListener('resize', () => { if ((location.hash || '#/') === '#/') router(); });

(async function init() {
  await syncSession();
  await fetchArticles();
  router();
})();