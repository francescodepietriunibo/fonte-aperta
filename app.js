    /**
     * FONTE APERTA — Frontend collegato a Supabase (database, accesso, immagini)
     * Supporta immagini di copertina, gallerie interne, feed TikTok-style su mobile e workflow revisione.
     */

    const STORAGE_KEY = 'fonte_aperta_modern_v2';
    const ROLE_KEY = 'fonte_aperta_role_v2';

    const USERS = {
      visitatore: { id: null, name: 'Visitatore', role: 'visitatore' },
      contributore: { id: 'usr_01', name: 'M. Rossi', role: 'contributore' },
      revisore: { id: 'usr_02', name: 'L. Bianchi (Revisore)', role: 'revisore' }
    };

    // Dataset iniziale con immagini di copertina e gallerie interne
    const INITIAL_ARTICLES = [
      {
        id: 'decreto-incentivi-efficienza-case-2026',
        status: 'pubblicato',
        isUpdating: true,
        kind: 'Notizie',
        topic: 'Leggi e governo',
        title: 'Decreto sugli incentivi per l’efficienza energetica delle case',
        updated: 'Oggi, 14:20',
        coverImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80',
        coverCaption: 'Interventi di isolamento termico e riqualificazione energetica su edifici residenziali.',
        gallery: [
          {
            url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80',
            caption: 'Installazione di sistemi ad alta efficienza e pompe di calore previste dal decreto.'
          },
          {
            url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
            caption: 'Sede del Ministero e documentazione tecnica pubblicata in Gazzetta Ufficiale.'
          }
        ],
        lead: 'Il governo ha approvato un Decreto-legge che stanzia contributi per interventi di risparmio energetico nelle abitazioni. Il testo è stato pubblicato in Gazzetta Ufficiale.',
        infobox: [
          ['Tipo di atto', 'Decreto-legge'],
          ['Chi riguarda', 'Proprietari di immobili residenziali e condomini'],
          ['Scadenza', '31 dicembre 2027'],
          ['Sezione', 'Notizie'],
          ['Tema', 'Leggi e governo']
        ],
        whatHappened: 'Il Consiglio dei ministri ha approvato il decreto, poi pubblicato in Gazzetta Ufficiale. Stanzia fondi per cappotto termico, pompe di calore e infissi ad alta prestazione isolante.\n\nLe domande potranno essere trasmesse tramite il portale telematico dedicato entro 30 giorni dalla pubblicazione dei decreti attuativi.',
        who: 'Proprietari di prime case, amministratori di condominio, imprese edili qualificate, Ministero dell’Ambiente e della Sicurezza Energetica (MASE) ed ENEA.',
        context: 'La misura recepisce gli obiettivi europei sulla riduzione dei consumi energetici del parco immobiliare residenziale entro il 2030, sostituendo le precedenti detrazioni a scaglioni.',
        changes: [
          'Chi avvia lavori di ristrutturazione può richiedere un contributo per parte della spesa secondo i massimali stabiliti.',
          'Obbligo di asseverazione tecnica pre e post intervento per certificare il salto di almeno due classi energetiche.',
          'Il Parlamento deve convertirlo in legge entro 60 giorni dalla pubblicazione.'
        ],
        timeline: [
          ['10 dic 2026, 11:30', 'Approvazione del testo definitivo in Consiglio dei ministri.'],
          ['10 dic 2026, 14:20', 'Pubblicazione in Gazzetta Ufficiale e apertura della scheda tecnica ENEA.']
        ],
        sources: [
          ['Comunicato ufficiale Consiglio dei Ministri — Palazzo Chigi', 'https://www.governo.it/it/articolo/comunicati-stampa', 'governo.it'],
          ['Gazzetta Ufficiale della Repubblica Italiana — Serie Generale', 'https://www.gazzettaufficiale.it', 'gazzettaufficiale.it']
        ],
        history: {
          author: 'A. Conti',
          reviewer: 'L. Bianchi (Revisore)',
          publishedAt: '10 dic 2026, 14:20',
          logs: [
            '10 dic 2026, 13:50 — Bozza inviata da A. Conti con 2 fonti ufficiali.',
            '10 dic 2026, 14:20 — Verificato testo in Gazzetta Ufficiale e pubblicato da L. Bianchi.'
          ]
        }
      },
      {
        id: 'tassi-bce-dicembre-2026',
        status: 'pubblicato',
        isUpdating: false,
        kind: 'Notizie',
        topic: 'Economia',
        title: 'La Banca Centrale Europea riduce i tassi di interesse di 25 punti base',
        updated: '09 dic 2026, 16:40',
        coverImage: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1400&q=80',
        coverCaption: 'Andamento dei mercati finanziari europei dopo la decisione del Consiglio direttivo BCE.',
        gallery: [
          {
            url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
            caption: 'Distretto finanziario di Francoforte, sede della Banca Centrale Europea.'
          }
        ],
        lead: 'Il Consiglio direttivo della BCE ha portato il tasso sui depositi al 2,50%, confermando il rientro dell’inflazione nell’area euro vicino all’obiettivo del 2%.',
        infobox: [
          ['Tasso depositi', '2,50% (-0,25%)'],
          ['Operazioni rifin.', '2,65%'],
          ['Istituzione', 'Banca Centrale Europea'],
          ['Sezione', 'Notizie'],
          ['Tema', 'Economia']
        ],
        whatHappened: 'La decisione è stata adottata a maggioranza durante la riunione di Francoforte. Gli economisti dell’Eurosistema hanno contestualmente aggiornato le proiezioni di crescita del PIL dell’area euro all’1,1% per il prossimo anno.',
        who: 'Consiglio direttivo della Banca Centrale Europea, banche centrali nazionali dell’Eurosistema, istituti di credito e mutuatari.',
        context: 'Dopo la stretta monetaria avviata nel 2022, la BCE prosegue il percorso graduale di riduzione del costo del denaro.',
        changes: [
          'Riduzione immediata del costo del denaro per i prestiti interbancari e i nuovi mutui a tasso variabile.',
          'Adeguamento automatico dei parametri Euribor nei contratti indicizzati a partire dalla prossima rata mensile.'
        ],
        timeline: [
          ['09 dic 2026, 14:15', 'Pubblicazione del comunicato sulle decisioni di politica monetaria.'],
          ['09 dic 2026, 14:45', 'Conferenza stampa della Presidenza BCE con le nuove proiezioni.']
        ],
        sources: [
          ['Decisioni di politica monetaria — Banca Centrale Europea', 'https://www.ecb.europa.eu/press/pr/date/html/index.it.html', 'ecb.europa.eu'],
          ['Proiezioni macroeconomiche Eurosistema', 'https://www.ecb.europa.eu/pub/projections/html/index.it.html', 'ecb.europa.eu']
        ],
        history: {
          author: 'G. Ferri',
          reviewer: 'L. Bianchi (Revisore)',
          publishedAt: '09 dic 2026, 16:40',
          logs: [
            '09 dic 2026, 15:10 — Proposta creata da G. Ferri.',
            '09 dic 2026, 16:40 — Controllo bollettino BCE e pubblicazione a cura di L. Bianchi.'
          ]
        }
      },
      {
        id: 'regolamento-europeo-batterie-industriale',
        status: 'pubblicato',
        isUpdating: false,
        kind: 'Approfondimenti',
        topic: 'Scienza e ambiente',
        title: 'Passaporto digitale obbligatorio per le batterie industriali nell’Unione Europea',
        updated: '08 dic 2026, 11:20',
        coverImage: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1400&q=80',
        coverCaption: 'Sistemi di accumulo e pacchi batteria per veicoli elettrici soggetti a tracciabilità QR.',
        gallery: [],
        lead: 'Tutti i pacchi batteria superiori a 2 kWh immessi sul mercato europeo integrano ora un codice QR collegato ai dati su origine dei materiali e stato di salute delle celle.',
        infobox: [
          ['Norma', 'Regolamento (UE) 2023/1542'],
          ['Soglia', 'Batterie > 2 kWh'],
          ['Strumento', 'Passaporto digitale via QR'],
          ['Sezione', 'Approfondimenti'],
          ['Tema', 'Scienza e ambiente']
        ],
        whatHappened: 'Diventa operativa una delle misure cardine del regolamento europeo sulle batterie. I produttori devono garantire che ogni unità disponga di un registro elettronico accessibile via QR per i dati ambientali e di riciclo.',
        who: 'Produttori di veicoli elettrici, fornitori di accumulo stazionario, impianti di riciclo e autorità di vigilanza.',
        context: 'L’Unione Europea mira a rafforzare il recupero interno di litio, cobalto e nichel entro il 2030.',
        changes: [
          'Tracciabilità obbligatoria della filiera di estrazione delle materie prime critiche.',
          'Accesso diretto allo stato di salute (SoH) per facilitare il riutilizzo stazionario.'
        ],
        timeline: [
          ['17 ago 2023', 'Entrata in vigore del Regolamento (UE) 2023/1542.'],
          ['08 dic 2026', 'Attivazione del registro europeo dei passaporti digitali.']
        ],
        sources: [
          ['Regolamento (UE) 2023/1542 — EUR-Lex', 'https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32023R1542', 'eur-lex.europa.eu'],
          ['Batteries and accumulators — Commissione Europea', 'https://environment.ec.europa.eu/topics/waste-and-recycling/batteries_en', 'environment.ec.europa.eu']
        ],
        history: {
          author: 'S. Martini',
          reviewer: 'L. Bianchi (Revisore)',
          publishedAt: '08 dic 2026, 11:20',
          logs: [
            '08 dic 2026, 10:05 — Bozza sottomessa da S. Martini.',
            '08 dic 2026, 11:20 — Verificato testo EUR-Lex e pubblicato da L. Bianchi.'
          ]
        }
      },
      {
        id: 'piano-nazionale-idrogeno-2026',
        status: 'in_revisione',
        isUpdating: false,
        kind: 'Notizie',
        topic: 'Scienza e ambiente',
        title: 'Linee guida per le hydrogen valley nelle aree industriali dismesse',
        updated: '10 dic 2026, 09:50',
        coverImage: 'https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?auto=format&fit=crop&w=1400&q=80',
        coverCaption: 'Impianti industriali riconvertiti alla produzione di idrogeno da fonti rinnovabili.',
        gallery: [],
        lead: 'Aperto il bando da 450 milioni di euro per la produzione di idrogeno verde in siti industriali brownfield, con priorità ai poli siderurgici e chimici.',
        infobox: [
          ['Dotazione', '450 milioni €'],
          ['Ente', 'MASE / GSE'],
          ['Scadenza', '15 marzo 2027'],
          ['Sezione', 'Notizie'],
          ['Tema', 'Scienza e ambiente']
        ],
        whatHappened: 'Il decreto direttoriale definisce i criteri tecnici per accedere ai contributi a fondo perduto destinati alla riconversione di aree industriali dismesse.',
        who: 'MASE, GSE, imprese energetiche e consorzi industriali regionali.',
        context: 'La strategia nazionale sull’idrogeno prevede almeno 5 GW di elettrolisi entro il 2030.',
        changes: [
          'Copertura fino al 70% dei costi ammissibili per gli impianti di elettrolisi.',
          'Consumo locale obbligatorio entro 25 km.'
        ],
        timeline: [
          ['10 dic 2026, 09:00', 'Pubblicazione dell’avviso pubblico sul portale MASE.']
        ],
        sources: [
          ['Avvisi e Bandi — Ministero dell’Ambiente', 'https://www.mase.gov.it/bandi', 'mase.gov.it'],
          ['Portafoglio progetti Idrogeno — GSE', 'https://www.gse.it', 'gse.it']
        ],
        history: {
          author: 'M. Rossi',
          reviewer: null,
          publishedAt: null,
          logs: [
            '10 dic 2026, 09:50 — Voce proposta da M. Rossi e inserita in coda di revisione.'
          ]
        }
      }
    ];

    /* ==========================================================================
       PERSISTENZA LOCALSTORAGE
       ========================================================================== */
    /* SUPABASE — le chiavi stanno in config.js (copia config.example.js) */
    const { SUPABASE_URL, SUPABASE_ANON_KEY, SITE_URL } = window.FA_CONFIG;
    const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    let me = null, prof = null, snap = new Map(), rejectReasons = {}, saving = Promise.resolve();
    const fmt = d => d ? new Date(d).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    const must = async q => { const { data, error } = await q; if (error) throw error; return data; };
    const badge = p => !p ? '' : p.role === 'admin' ? 'Admin' : p.role === 'revisore' ? (p.approved_count >= 20 ? 'Revisore senior' : 'Revisore')
      : p.approved_count > 0 ? `Contributore verificato · ${p.approved_count} voci approvate` : 'Nuovo contributore';
    const isRev = () => ['revisore', 'admin'].includes(prof?.role);

    function fromDb(r) {
      return {
        id: r.slug, dbId: r.id, status: r.status, isUpdating: r.is_updating, kind: r.kind, topic: r.topic, title: r.title,
        lead: r.lead || '', coverImage: r.cover_image || '', coverCaption: r.cover_caption || '',
        infobox: r.infobox ?? [], whatHappened: r.what_happened || '', who: r.who || '', context: r.context || '',
        changes: r.changes || [], timeline: r.timeline || [], sources: r.sources || [], gallery: r.gallery || [],
        updated: fmt(r.updated_at),
        history: {
          author: r.author ? `${r.author.full_name} (${badge(r.author)})` : '—', reviewer: r.reviewer?.full_name || null,
          publishedAt: r.published_at ? fmt(r.published_at) : null,
          logs: (r.revision_logs || []).sort((a, b) => a.created_at < b.created_at ? -1 : 1).map(l => `${fmt(l.created_at)} — ${l.actor_name}: ${l.action}`)
        }
      };
    }
    const toDb = a => ({
      slug: a.id, status: a.status, is_updating: !!a.isUpdating, kind: a.kind, topic: a.topic, title: a.title,
      lead: a.lead || null, cover_image: a.coverImage || null, cover_caption: a.coverCaption || null, infobox: a.infobox ?? null,
      what_happened: a.whatHappened || null, who: a.who || null, context: a.context || null,
      changes: a.changes ?? [], timeline: a.timeline ?? [], sources: a.sources ?? [], gallery: a.gallery ?? []
    });

    async function reload() {
      const { data, error } = await sb.from('articles')
        .select('*, author:profiles!articles_author_id_fkey(full_name, role, approved_count), reviewer:profiles!articles_reviewer_id_fkey(full_name), revision_logs(actor_name, action, created_at)')
        .neq('status', 'rifiutato').order('created_at', { ascending: false });
      if (error) setFlash('Errore di connessione', error.message);
      else { state.articles = data.map(fromDb); snap = new Map(state.articles.map(a => [a.id, JSON.stringify(a)])); }
      router(); enhance();
    }

    // Invia a Supabase solo ciò che è cambiato rispetto all'ultimo caricamento
    function saveArticles(list) {
      const ids = new Set(list.map(a => a.id)), ops = [];
      for (const a of list) {
        const prev = snap.get(a.id), cur = JSON.stringify(a);
        if (prev === cur) continue;
        const old = prev ? JSON.parse(prev) : null;
        ops.push(async () => {
          const row = toDb(a), now = new Date().toISOString();
          if (row.status === 'pubblicato' && old?.status !== 'pubblicato') { row.reviewer_id = me.id; row.published_at = now; }
          if (!old) a.dbId = (await must(sb.from('articles').insert({ ...row, author_id: me.id }).select('id').single())).id;
          else await must(sb.from('articles').update(row).eq('id', a.dbId));
          const logs = (a.history?.logs || []).slice(old ? old.history.logs.length : 0);
          if (logs.length) await must(sb.from('revision_logs').insert(logs.map(l => ({ article_id: a.dbId, actor_id: me.id, actor_name: prof.full_name, action: l.replace(/^.*? — /, '') }))));
        });
        snap.set(a.id, cur);
      }
      for (const id of [...snap.keys()]) if (!ids.has(id)) {
        const dbId = JSON.parse(snap.get(id)).dbId; snap.delete(id);
        ops.push(() => must(sb.from('articles').update({ status: 'rifiutato', rejection_reason: rejectReasons[id] || null, reviewer_id: me.id }).eq('id', dbId)));
      }
      saving = saving.then(async () => { for (const op of ops) await op(); })
        .catch(e => { setFlash('Salvataggio non riuscito', e.message || 'Controlla connessione e permessi.'); reload(); });
    }

    // Comprime in WebP (max 1600 px) e carica su Supabase Storage
    async function readImageFile(file) {
      if (!file) return '';
      if (!me) { openAuth(); throw new Error('Accedi per caricare immagini'); }
      const bmp = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.8));
      const path = `${me.id}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`;
      const { error } = await sb.storage.from('article-images').upload(path, blob, { contentType: 'image/webp' });
      if (error) { setFlash('Caricamento immagine non riuscito', error.message); router(); throw error; }
      return sb.storage.from('article-images').getPublicUrl(path).data.publicUrl;
    }

    async function loadSession() {
      const { data: { session } } = await sb.auth.getSession();
      me = session?.user || null; prof = null; state.role = 'visitatore';
      if (me) {
        prof = await must(sb.from('profiles').select('full_name, avatar_url, role, approved_count').eq('id', me.id).single()).catch(() => null);
        state.role = isRev() ? 'revisore' : 'contributore';
        USERS[state.role] = { id: me.id, name: prof?.full_name || me.email, role: state.role };
        syncBookmarks();
      }
      const b = document.getElementById('authBtn');
      if (b) b.innerHTML = me ? `${prof?.avatar_url ? `<img src="${esc(prof.avatar_url)}" alt="" class="av">` : ''}${esc(USERS[state.role].name)} <small>${esc(badge(prof))}</small> · Esci` : 'Accedi';
    }
    sb.auth.onAuthStateChange(ev => { if (['INITIAL_SESSION', 'SIGNED_IN', 'SIGNED_OUT'].includes(ev)) setTimeout(() => loadSession().then(reload), 0); });
    sb.channel('articoli').on('postgres_changes', { event: '*', schema: 'public', table: 'articles' }, () => { clearTimeout(window._rt); window._rt = setTimeout(reload, 800); }).subscribe();

    // Modale: Google, email e password, link magico
    function openAuth() {
      let m = document.getElementById('authModal');
      if (!m) {
        m = document.createElement('div'); m.id = 'authModal';
        m.innerHTML = `<form class="auth-box" novalidate><button type="button" class="auth-x" aria-label="Chiudi">×</button>
          <button type="button" class="btn google" id="gBtn"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.2-13.5-10l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>Continua con Google</button>
          <p class="auth-or">oppure con email</p>
          <div class="auth-tabs"><button type="button" data-m="in" class="on">Accedi</button><button type="button" data-m="up">Registrati</button><button type="button" data-m="link">Link via email</button></div>
          <input name="username" placeholder="Nome pubblico" hidden><input name="email" type="email" placeholder="Email" autocomplete="email">
          <input name="password" type="password" placeholder="Password (min. 8 caratteri)" minlength="8">
          <button class="btn primary" type="submit">Accedi</button><p class="auth-msg" aria-live="polite"></p></form>`;
        document.body.appendChild(m);
        const f = m.querySelector('form'), msg = m.querySelector('.auth-msg'); let mode = 'in';
        m.addEventListener('click', e => { if (e.target === m || e.target.classList.contains('auth-x')) m.hidden = true; });
        m.querySelector('#gBtn').onclick = () => sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } });
        m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
          mode = b.dataset.m; m.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b));
          f.username.hidden = mode !== 'up'; f.password.hidden = mode === 'link'; msg.textContent = '';
          f.querySelector('[type=submit]').textContent = { in: 'Accedi', up: 'Crea account', link: 'Inviami il link' }[mode];
        });
        f.onsubmit = async e => {
          e.preventDefault(); const email = f.email.value.trim(), password = f.password.value;
          if (!/^\S+@\S+\.\S+$/.test(email)) { msg.textContent = 'Inserisci un indirizzo email valido.'; return; }
          if (mode !== 'link' && password.length < 8) { msg.textContent = 'La password deve avere almeno 8 caratteri.'; return; }
          if (mode === 'up' && f.username.value.trim().length < 3) { msg.textContent = 'Scegli un nome pubblico di almeno 3 caratteri.'; return; }
          msg.textContent = 'Attendi…';
          const { data, error } = mode === 'in' ? await sb.auth.signInWithPassword({ email, password })
            : mode === 'up' ? await sb.auth.signUp({ email, password, options: { data: { full_name: f.username.value.trim() }, emailRedirectTo: location.origin } })
            : await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin } });
          if (error) { msg.textContent = error.message === 'Invalid login credentials' ? 'Email o password non corrette.' : error.message; return; }
          if (mode !== 'in' && !data.session) { msg.textContent = 'Controlla la tua email e apri il link per continuare.'; return; }
          m.hidden = true;
        };
      }
      m.hidden = false;
    }

    // Segnalibri: in locale per i visitatori, sincronizzati sul database dopo l'accesso
    const BK = 'fa_bookmarks';
    const localBk = () => { try { return JSON.parse(localStorage.getItem(BK)) || []; } catch { return []; } };
    let bookmarks = new Set(localBk());
    async function syncBookmarks() {
      const loc = localBk(), arts = state.articles.filter(a => loc.includes(a.id) && a.dbId);
      if (arts.length) await sb.from('bookmarks').upsert(arts.map(a => ({ user_id: me.id, article_id: a.dbId })), { ignoreDuplicates: true });
      const { data } = await sb.from('bookmarks').select('articles(slug)').eq('user_id', me.id);
      bookmarks = new Set((data || []).map(r => r.articles?.slug).filter(Boolean)); localStorage.setItem(BK, JSON.stringify([...bookmarks]));
    }
    async function toggleBookmark(slug) {
      const a = state.articles.find(x => x.id === slug), on = !bookmarks.has(slug);
      on ? bookmarks.add(slug) : bookmarks.delete(slug); try { localStorage.setItem(BK, JSON.stringify([...bookmarks])); } catch {}
      if (me && a?.dbId) await (on ? sb.from('bookmarks').upsert({ user_id: me.id, article_id: a.dbId }) : sb.from('bookmarks').delete().match({ user_id: me.id, article_id: a.dbId }));
      enhance();
    }

    // Condivisione, tempo di lettura, dimensione testo, segnalazioni
    async function share(slug, btn) {
      const a = state.articles.find(x => x.id === slug), url = `${SITE_URL || location.origin}/voce/${slug}`;
      if (navigator.share) { try { await navigator.share({ title: a?.title, url }); } catch {} return; }
      try { await navigator.clipboard.writeText(url); btn.textContent = 'Link copiato ✓'; setTimeout(() => btn.textContent = 'Condividi', 1800); } catch { prompt; }
    }
    function enhance() {
      const app = document.getElementById('app'), h = location.hash;
      app.querySelectorAll('a.btn.primary[href^="#/voce/"]').forEach(l => {
        if (l.nextElementSibling?.classList.contains('fa-tools')) return;
        const s = decodeURIComponent(l.getAttribute('href').slice(7));
        l.insertAdjacentHTML('afterend', `<span class="fa-tools"><button type="button" class="btn small" data-share="${esc(s)}">Condividi</button><button type="button" class="btn small" data-bk="${esc(s)}">${bookmarks.has(s) ? 'Salvata' : 'Salva'}</button></span>`);
      });
      if (h.startsWith('#/voce/') && !app.querySelector('.fa-read')) {
        const s = decodeURIComponent(h.slice(7)), hero = app.querySelector('.art-hero');
        if (!hero) return;
        const min = Math.max(1, Math.round(app.innerText.split(/\s+/).length / 200)), fs = +localStorage.getItem('fa_fs') || 100;
        app.style.setProperty('--fa-fs', fs + '%');
        hero.insertAdjacentHTML('beforeend', `<div class="fa-read"><span>${min} min di lettura</span><span class="fa-tools"><button type="button" class="btn small" data-fs="-10" aria-label="Riduci testo">A−</button><button type="button" class="btn small" data-fs="0">A</button><button type="button" class="btn small" data-fs="10" aria-label="Ingrandisci testo">A+</button><button type="button" class="btn small" data-share="${esc(s)}">Condividi</button><button type="button" class="btn small" data-bk="${esc(s)}">${bookmarks.has(s) ? 'Salvata' : 'Salva'}</button></span></div>`);
        app.insertAdjacentHTML('beforeend', `<p class="fa-report"><button type="button" class="linkish" data-report="${esc(s)}">Segnala imprecisione o link rotto</button></p>`);
      }
      app.querySelectorAll('[data-bk]').forEach(b => b.textContent = bookmarks.has(b.dataset.bk) ? 'Salvata' : 'Salva');
    }
    document.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.share) share(b.dataset.share, b);
      if (b.dataset.bk) toggleBookmark(b.dataset.bk);
      if (b.dataset.fs !== undefined) { const v = +b.dataset.fs ? Math.min(140, Math.max(80, (+localStorage.getItem('fa_fs') || 100) + +b.dataset.fs)) : 100; localStorage.setItem('fa_fs', v); document.getElementById('app').style.setProperty('--fa-fs', v + '%'); }
      if (b.dataset.report) {
        const p = b.parentElement;
        p.innerHTML = `<select id="rpR"><option>Dato impreciso</option><option>Link rotto</option><option>Fonte che non conferma il testo</option><option>Altro</option></select><input id="rpD" placeholder="Dettagli (facoltativo)" maxlength="500"><button type="button" class="btn small" id="rpGo" data-slug="${esc(b.dataset.report)}">Invia segnalazione</button>`;
      }
      if (b.id === 'rpGo') {
        const a = state.articles.find(x => x.id === b.dataset.slug);
        const { error } = await sb.from('article_reports').insert({ article_id: a.dbId, reporter_id: me?.id || null, reason: document.getElementById('rpR').value, details: document.getElementById('rpD').value.trim() || null });
        b.parentElement.textContent = error ? 'Segnalazione non inviata, riprova più tardi.' : 'Grazie, la segnalazione è arrivata ai revisori.';
      }
    });
    window.addEventListener('hashchange', () => setTimeout(enhance, 0));
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

    let state = {
      articles: [],
      role: 'visitatore',
      kindFilter: 'Tutto', // Tutto | Notizie | Approfondimenti
      topicFilter: 'In primo piano',
      searchQuery: '',
      flashMessage: null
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

    function nowFormatted() {
      const d = new Date();
      const months = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
      return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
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
      try {
        return new URL(url).hostname.replace(/^www\./, '');
      } catch (e) {
        return 'fonte-verificata';
      }
    }

    function getPublishedArticles() {
      return state.articles.filter(a => a.status === 'pubblicato');
    }

    function getPendingArticles() {
      return state.articles.filter(a => a.status === 'in_revisione');
    }

    function setFlash(title, text) {
      state.flashMessage = { title, text };
    }

    function consumeFlash() {
      if (!state.flashMessage) return '';
      const f = state.flashMessage;
      state.flashMessage = null;
      return `
        <div class="msg-box" role="status">
          <strong>${esc(f.title)}</strong>
          <div>${esc(f.text)}</div>
        </div>
      `;
    }

    /* ==========================================================================
       HEADER & BARRA TAB CATEGORIE
       ========================================================================== */
    function renderHeaderControls() {

      // Switch segmentato Tutto / Notizie / Approfondimenti
      document.querySelectorAll('.seg-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-kind') === state.kindFilter);
      });

      // Calcolo categorie e contatori come nello screenshot
      const published = getPublishedArticles().filter(a =>
        state.kindFilter === 'Tutto' || a.kind === state.kindFilter
      );

      const baseTopics = ['Leggi e governo', 'Economia', 'Scienza e ambiente'];
      published.forEach(a => {
        if (!baseTopics.includes(a.topic)) baseTopics.push(a.topic);
      });

      const hash = location.hash || '#/';
      const catBar = document.getElementById('catBar');

      let tabsHtml = `
        <button type="button" class="cat-tab ${hash === '#/' && state.topicFilter === 'In primo piano' ? 'active' : ''}" data-cat="In primo piano">
          In primo piano
        </button>
      `;

      baseTopics.forEach(topic => {
        const count = published.filter(a => a.topic === topic).length;
        const isActive = hash === '#/' && state.topicFilter === topic;
        tabsHtml += `
          <button type="button" class="cat-tab ${isActive ? 'active' : ''}" data-cat="${esc(topic)}">
            <span>${esc(topic)}</span>
            <span class="cat-count">${count}</span>
          </button>
        `;
      });

      if (state.role === 'revisore') {
        const pCount = getPendingArticles().length;
        tabsHtml += `
          <a href="#/revisione" class="cat-tab ${hash === '#/revisione' ? 'active' : ''}">
            <span>Coda revisione</span>
            <span class="cat-count">${pCount}</span>
          </a>
        `;
      }

      tabsHtml += `
        <a href="#/metodo" class="cat-tab ${hash === '#/metodo' ? 'active' : ''}">Metodo</a>
      `;

      catBar.innerHTML = tabsHtml;

      catBar.querySelectorAll('[data-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.topicFilter = btn.getAttribute('data-cat');
          if (location.hash !== '#/') location.hash = '#/';
          else router();
        });
      });
    }

    /* ==========================================================================
       VISTE DELL'APPLICAZIONE
       ========================================================================== */

    // 1. HOME: Desktop Grid / Mobile TikTok-style Fullscreen Snap
    function renderHome() {
      const isMobile = window.innerWidth <= 760;
      const q = state.searchQuery.trim().toLowerCase();

      const items = getPublishedArticles().filter(a => {
        if (state.kindFilter !== 'Tutto' && a.kind !== state.kindFilter) return false;
        if (state.topicFilter !== 'In primo piano' && a.topic !== state.topicFilter) return false;
        if (!q) return true;
        const hay = `${a.title} ${a.lead} ${a.topic} ${a.who} ${a.whatHappened}`.toLowerCase();
        return hay.includes(q);
      });

      const flashHtml = consumeFlash();

      // MODALITÀ MOBILE: SCORRIMENTO STILE TIKTOK A SCHERMO INTERO
      if (isMobile) {
        if (items.length === 0) {
          return `
            <div style="padding: 112px 18px 40px;">
              ${flashHtml}
              <p>Nessuna notizia trovata in questa sezione.</p>
              <button type="button" class="btn primary" onclick="resetFilters()">Torna a In primo piano</button>
            </div>
          `;
        }

        return `
          <div class="tiktok-feed" id="tiktokFeed">
            ${items.map((a, idx) => {
              const fallbackImg = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';
              const cover = a.coverImage || fallbackImg;
              return `
                <section class="tiktok-slide">
                  <img src="${esc(cover)}" alt="" class="tiktok-bg" loading="${idx === 0 ? 'eager' : 'lazy'}">
                  <div class="tiktok-gradient"></div>
                  <div class="tiktok-content">
                    ${idx === 0 ? flashHtml : ''}
                    <div class="pill-row" style="margin-bottom:4px;">
                      ${a.isUpdating ? `<span class="pill live"><span class="dot"></span> In aggiornamento</span>` : ''}
                      <span class="pill">${esc(a.topic)}</span>
                      <span class="pill">${esc(a.kind)}</span>
                    </div>

                    <h2 class="tiktok-title">
                      <a href="#/voce/${esc(a.id)}">${esc(a.title)}</a>
                    </h2>

                    <p class="tiktok-lead">${esc(a.lead)}</p>

                    <div class="tiktok-specs">
                      ${a.infobox.slice(0, 2).map(([k, v]) => `
                        <span class="tiktok-spec-chip"><strong>${esc(k)}:</strong> ${esc(v)}</span>
                      `).join('')}
                    </div>

                    <div class="tiktok-footer">
                      <a href="#/voce/${esc(a.id)}" class="btn primary">Leggi voce (${a.sources.length} fonti)</a>
                      <span class="tiktok-swipe-hint">↑ Scorri · ${idx + 1}/${items.length}</span>
                    </div>
                  </div>
                </section>
              `;
            }).join('')}
          </div>
        `;
      }

      // MODALITÀ DESKTOP: GRIGLIA MODERNA
      return `
        <div>
          ${flashHtml}
          <div class="idx-head">
            <h1>${esc(state.topicFilter)}</h1>
            <span style="font-size:13.5px; color:var(--soft);">${items.length} ${items.length === 1 ? 'voce verificata' : 'voci verificate'}</span>
          </div>

          ${items.length === 0 ? `
            <p>Nessuna voce corrisponde ai filtri attuali. <a href="#/" onclick="resetFilters(); return false;">Ripristina filtri</a>.</p>
          ` : `
            <div class="cards-grid">
              ${items.map(a => `
                <article class="news-card">
                  ${a.coverImage ? `<a href="#/voce/${esc(a.id)}"><img src="${esc(a.coverImage)}" alt="${esc(a.title)}" class="news-card-img"></a>` : ''}
                  <div class="news-card-body">
                    <div class="pill-row">
                      ${a.isUpdating ? `<span class="pill live"><span class="dot"></span> In aggiornamento</span>` : ''}
                      <span class="pill">${esc(a.topic)}</span>
                    </div>
                    <h2><a href="#/voce/${esc(a.id)}">${esc(a.title)}</a></h2>
                    <p>${esc(a.lead)}</p>
                    <div class="news-card-foot">
                      <span>${esc(a.updated)}</span>
                      <span>${a.sources.length} fonti ufficiali</span>
                    </div>
                  </div>
                </article>
              `).join('')}
            </div>
          `}
        </div>
      `;
    }

    // 2. VISTA ARTICOLO COMPLETO (HERO CARD + COPERTINA + GALLERIA + INFOBOX PERIWINKLE)
    function renderArticle(id) {
      const a = state.articles.find(item => item.id === id);
      if (!a) {
        return `<p>Voce non trovata. <a href="#/">Torna alla home</a>.</p>`;
      }

      const canUpdate = state.role === 'revisore' && a.status === 'pubblicato';
      const flashHtml = consumeFlash();

      return `
        <article>
          ${flashHtml}

          <!-- HERO BOX COME NELLO SCREENSHOT -->
          <div class="art-hero">
            <div class="pill-row">
              ${a.isUpdating ? `<span class="pill live"><span class="dot"></span> Notizia · In aggiornamento</span>` : `<span class="pill">${esc(a.kind)}</span>`}
              <span class="pill">${esc(a.topic)}</span>
              ${a.status === 'in_revisione' ? `<span class="pill" style="border-color:var(--accent); color:var(--accent);">In revisione</span>` : ''}
            </div>

            <h1 class="art-title">${esc(a.title)}</h1>

            <div class="art-meta">
              Ultimo aggiornamento: <strong>${esc(a.updated)}</strong> · ${a.sources.length} fonti ufficiali
            </div>

            ${canUpdate ? `
              <button type="button" class="btn" id="toggleUpdateBtn">✎ Aggiorna o migliora questa voce</button>
            ` : ''}
          </div>

          <!-- PANNELLO AGGIORNAMENTO RAPIDO PER REVISORE -->
          ${canUpdate ? `
            <div id="liveUpdatePanel" class="dyn-group" style="display:none; margin-bottom:28px;">
              <div class="dyn-head">
                <span>Aggiornamento in tempo reale (evoluzione della notizia)</span>
                <button type="button" class="btn small" id="closeUpdateBtn">Chiudi</button>
              </div>
              <form id="liveUpdateForm" class="form-grid">
                <div class="field">
                  <label for="updNote">Nota per il registro revisioni (obbligatoria)</label>
                  <input type="text" id="updNote" required placeholder="Es. Aggiunti nuovi dettagli attuativi e immagine">
                </div>
                <div class="dyn-row two">
                  <input type="text" id="updTlTime" placeholder="Data/Ora cronologia (es. Oggi, 16:00)">
                  <input type="text" id="updTlText" placeholder="Nuovo evento da aggiungere alla cronologia">
                  <span></span>
                </div>
                <div class="dyn-row two">
                  <input type="text" id="updImgUrl" placeholder="URL nuova immagine da aggiungere all'articolo (opzionale)">
                  <input type="text" id="updImgCap" placeholder="Didascalia immagine">
                  <span></span>
                </div>
                <div class="field">
                  <label for="updExtraText">Paragrafo aggiuntivo al testo (opzionale)</label>
                  <textarea id="updExtraText" placeholder="Integrazione fattuale da accodare..."></textarea>
                </div>
                <div>
                  <button type="submit" class="btn primary">Salva aggiornamento e pubblica</button>
                </div>
              </form>
            </div>
          ` : ''}

          <!-- LAYOUT DUE COLONNE: TESTO + INFOBOX DESTRA -->
          <div class="art-layout">
            <div class="art-body">
              ${a.coverImage ? `
                <figure class="cover-figure">
                  <img src="${esc(a.coverImage)}" alt="${esc(a.title)}">
                  ${a.coverCaption ? `<figcaption>${esc(a.coverCaption)}</figcaption>` : ''}
                </figure>
              ` : ''}

              <p class="lead">${esc(a.lead)}<sup class="cite-ref">[1]</sup></p>

              <h2>Cosa prevede</h2>
              ${a.whatHappened.split('\n\n').map((p, i) => `
                <p>${esc(p)}${i === 0 && a.sources.length > 1 ? `<sup class="cite-ref">[2]</sup>` : ''}</p>
              `).join('')}

              ${a.gallery && a.gallery.length ? `
                <div class="art-gallery">
                  ${a.gallery.map(img => `
                    <figure>
                      <img src="${esc(img.url)}" alt="${esc(img.caption || a.title)}" loading="lazy">
                      ${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ''}
                    </figure>
                  `).join('')}
                </div>
              ` : ''}

              ${a.changes && a.changes.length ? `
                <h2>Cosa cambia per te</h2>
                <ul>
                  ${a.changes.map(c => `<li>${esc(c)}</li>`).join('')}
                </ul>
              ` : ''}

              <h2>Chi è coinvolto</h2>
              <p>${esc(a.who)}</p>

              <h2>Contesto</h2>
              <p>${esc(a.context)}</p>

              ${a.timeline && a.timeline.length ? `
                <h2>Cronologia</h2>
                <dl class="tl">
                  ${a.timeline.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}
                </dl>
              ` : ''}

              <h2>Fonti ufficiali</h2>
              <ol class="src">
                ${a.sources.map(([docTitle, url, domain]) => `
                  <li>
                    <a href="${esc(url)}" target="_blank" rel="noopener">${esc(docTitle)}</a>
                    <span class="domain">(${esc(domain || extractDomain(url))})</span>
                  </li>
                `).join('')}
              </ol>

              <details class="rev-box">
                <summary>Storico revisioni e verifica</summary>
                <div class="rev-meta">
                  <div><strong>Autore proposta:</strong> ${esc(a.history?.author || 'Utente')}</div>
                  <div><strong>Revisore:</strong> ${esc(a.history?.reviewer || 'In attesa')}</div>
                  <div><strong>Pubblicazione:</strong> ${esc(a.history?.publishedAt || 'In revisione')}</div>
                </div>
                <ul class="rev-log">
                  ${(a.history?.logs || []).map(l => `<li>${esc(l)}</li>`).join('')}
                </ul>
              </details>
            </div>

            <!-- INFOBOX LATERALE STILE WIKIPEDIA MODERNO (COME IN FOTO) -->
            <aside class="infobox-card" aria-label="Scheda sintetica">
              <div class="info-banner">Scheda sintetica</div>
              <div class="info-sub-title">${esc(a.title)}</div>
              <table class="info-table">
                <tbody>
                  ${a.infobox.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}
                </tbody>
              </table>
              <div class="info-banner">Stato e verifica</div>
              <table class="info-table">
                <tbody>
                  <tr><th>Aggiornato</th><td>${esc(a.updated)}</td></tr>
                  <tr><th>Fonti</th><td>${a.sources.length} documenti ufficiali</td></tr>
                  <tr><th>Revisore</th><td>${esc(a.history?.reviewer || 'In coda')}</td></tr>
                </tbody>
              </table>
            </aside>
          </div>
        </article>
      `;
    }

    // 3. VISTA NUOVA VOCE CON UPLOAD/URL IMMAGINE DI COPERTINA E IMMAGINI ARTICOLO
    function renderFormVoce(editId = null) {
      if (state.role === 'visitatore') {
        return `
          <div class="msg-box">
            <strong>Accesso richiesto per contribuire</strong>
            <p style="margin:8px 0 14px;">Per pubblicare o proporre una voce con fonti primarie su Fonte Aperta seleziona un profilo attivo.</p>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <button type="button" class="btn primary" onclick="switchRole('contributore')">Accedi come Contributore (M. Rossi)</button>
              <button type="button" class="btn" onclick="switchRole('revisore')">Accedi come Revisore / Admin (L. Bianchi)</button>
            </div>
          </div>
        `;
      }

      const existing = editId ? state.articles.find(a => a.id === editId) : null;
      const topics = ['Leggi e governo', 'Economia', 'Scienza e ambiente'];
      if (existing && !topics.includes(existing.topic)) topics.push(existing.topic);

      const initInfobox = existing ? existing.infobox : [['Tipo di atto', ''], ['Chi riguarda', ''], ['Scadenza', '']];
      const initChanges = existing && existing.changes.length ? existing.changes : [''];
      const initTimeline = existing && existing.timeline.length ? existing.timeline : [['', '']];
      const initSources = existing && existing.sources.length ? existing.sources : [['', '', '']];
      const initGallery = existing && existing.gallery ? existing.gallery : [];

      return `
        <div>
          <div class="art-hero" style="padding:20px 24px;">
            <div class="pill-row">
              <span class="pill">${esc(USERS[state.role].name)}</span>
              <span class="pill">${state.role === 'revisore' ? 'Pubblicazione diretta' : 'Invio in coda revisione'}</span>
            </div>
            <h1 class="art-title" style="font-size:26px; margin:0;">
              ${existing ? 'Modifica voce in revisione' : 'Crea una nuova voce enciclopedica'}
            </h1>
          </div>

          <form id="articleForm" class="form-grid" data-edit-id="${existing ? esc(existing.id) : ''}">
            <div class="field">
              <label for="fTitle">Titolo della voce *</label>
              <input type="text" id="fTitle" required value="${existing ? esc(existing.title) : ''}" placeholder="Es. Decreto sugli incentivi per l’efficienza energetica">
            </div>

            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
              <div class="field">
                <label for="fKind">Sezione *</label>
                <select id="fKind" class="field-select">
                  <option value="Notizie" ${existing && existing.kind === 'Notizie' ? 'selected' : ''}>Notizie</option>
                  <option value="Approfondimenti" ${existing && existing.kind === 'Approfondimenti' ? 'selected' : ''}>Approfondimenti</option>
                </select>
              </div>

              <div class="field">
                <label for="fTopicSelect">Tema *</label>
                <select id="fTopicSelect" class="field-select">
                  ${topics.map(t => `<option value="${esc(t)}" ${existing && existing.topic === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
                  <option value="__new__">+ Nuovo tema...</option>
                </select>
                <input type="text" id="fTopicNew" placeholder="Nome nuovo tema" style="display:none; margin-top:6px;">
              </div>
            </div>

            <!-- IMMAGINE PRINCIPALE DI COPERTINA -->
            <div class="dyn-group">
              <div class="dyn-head">
                <span>Immagine principale di copertina (Hero & Feed Mobile)</span>
              </div>
              <div class="field" style="margin-bottom:10px;">
                <label for="fCoverUrl">URL Immagine di copertina</label>
                <input type="url" id="fCoverUrl" value="${existing ? esc(existing.coverImage || '') : ''}" placeholder="https://images.unsplash.com/...">
              </div>
              <div class="field" style="margin-bottom:10px;">
                <label for="fCoverFile">Oppure carica immagine dal dispositivo</label>
                <input type="file" id="fCoverFile" accept="image/*" style="font-size:13px; color:var(--soft);">
              </div>
              <div class="field">
                <label for="fCoverCaption">Didascalia copertina</label>
                <input type="text" id="fCoverCaption" value="${existing ? esc(existing.coverCaption || '') : ''}" placeholder="Descrizione sintetica dell'immagine principale">
              </div>
              <div id="coverPreviewWrap">
                ${existing && existing.coverImage ? `
                  <div class="img-preview-box"><img src="${esc(existing.coverImage)}" alt="Anteprima copertina"></div>
                ` : ''}
              </div>
            </div>

            <div class="field">
              <label for="fLead">Lead — Riassunto iniziale (max 250 caratteri) *</label>
              <textarea id="fLead" maxlength="250" required style="min-height:72px;" placeholder="Sintesi fattuale in 2-3 righe.">${existing ? esc(existing.lead) : ''}</textarea>
              <span id="leadCounter" style="font-size:12px; color:var(--soft);">0 / 250 caratteri</span>
            </div>

            <!-- INFOBOX DINAMICO -->
            <div class="dyn-group">
              <div class="dyn-head">
                <span>Scheda sintetica (Infobox a destra)</span>
                <button type="button" class="btn small" id="addInfoBtn">+ Aggiungi riga</button>
              </div>
              <div id="infoboxContainer">
                ${initInfobox.map(([k, v]) => `
                  <div class="dyn-row two">
                    <input type="text" class="info-k" placeholder="Chiave (es. Tipo di atto)" value="${esc(k)}">
                    <input type="text" class="info-v" placeholder="Valore" value="${esc(v)}">
                    <button type="button" class="btn small remove-row">×</button>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="field">
              <label for="fWhat">Cosa prevede / Cosa è successo *</label>
              <textarea id="fWhat" required placeholder="Descrizione oggettiva dei fatti o del provvedimento.">${existing ? esc(existing.whatHappened) : ''}</textarea>
            </div>

            <!-- IMMAGINI AGGIUNTIVE NELL'ARTICOLO -->
            <div class="dyn-group">
              <div class="dyn-head">
                <span>Altre immagini nell’articolo (Galleria editoriale)</span>
                <button type="button" class="btn small" id="addGalleryBtn">+ Aggiungi immagine</button>
              </div>
              <div id="galleryContainer">
                ${initGallery.map(img => `
                  <div class="dyn-row two">
                    <input type="url" class="gal-url" placeholder="URL immagine (https://...)" value="${esc(img.url)}">
                    <input type="text" class="gal-cap" placeholder="Didascalia immagine" value="${esc(img.caption)}">
                    <button type="button" class="btn small remove-row">×</button>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="field">
              <label for="fWho">Chi è coinvolto *</label>
              <textarea id="fWho" required style="min-height:70px;" placeholder="Soggetti, enti, istituzioni interessate.">${existing ? esc(existing.who) : ''}</textarea>
            </div>

            <div class="field">
              <label for="fContext">Contesto *</label>
              <textarea id="fContext" required style="min-height:70px;" placeholder="Quadro normativo o storico di riferimento.">${existing ? esc(existing.context) : ''}</textarea>
            </div>

            <!-- COSA CAMBIA -->
            <div class="dyn-group">
              <div class="dyn-head">
                <span>Cosa cambia per te (Elenco puntato)</span>
                <button type="button" class="btn small" id="addChangeBtn">+ Aggiungi punto</button>
              </div>
              <div id="changesContainer">
                ${initChanges.map(c => `
                  <div class="dyn-row one">
                    <input type="text" class="change-item" placeholder="Conseguenza pratica" value="${esc(c)}">
                    <button type="button" class="btn small remove-row">×</button>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- CRONOLOGIA -->
            <div class="dyn-group">
              <div class="dyn-head">
                <span>Cronologia degli eventi</span>
                <button type="button" class="btn small" id="addTlBtn">+ Aggiungi evento</button>
              </div>
              <div id="tlContainer">
                ${initTimeline.map(([t, d]) => `
                  <div class="dyn-row two">
                    <input type="text" class="tl-time" placeholder="Data / Ora" value="${esc(t)}">
                    <input type="text" class="tl-desc" placeholder="Descrizione evento" value="${esc(d)}">
                    <button type="button" class="btn small remove-row">×</button>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- FONTI OBBLIGATORIE -->
            <div class="dyn-group" style="border-color: var(--accent);">
              <div class="dyn-head">
                <span>Fonti ufficiali verificabili (Almeno 1 obbligatoria) *</span>
                <button type="button" class="btn small" id="addSrcBtn">+ Aggiungi fonte</button>
              </div>
              <div id="srcContainer">
                ${initSources.map(([title, url]) => `
                  <div class="dyn-row two">
                    <input type="text" class="src-title" required placeholder="Titolo documento ufficiale" value="${esc(title)}">
                    <input type="url" class="src-url" required placeholder="https://www.gazzettaufficiale.it/..." value="${esc(url)}">
                    <button type="button" class="btn small remove-row">×</button>
                  </div>
                `).join('')}
              </div>
            </div>

            <div style="display:flex; gap:12px; align-items:center;">
              <button type="submit" class="btn primary">
                ${existing ? 'Salva modifiche' : (state.role === 'revisore' ? 'Pubblica voce subito' : 'Invia per revisione')}
              </button>
              <a href="#/" class="btn">Annulla</a>
            </div>
          </form>
        </div>
      `;
    }

    // 4. VISTA CODA REVISIONE (#/revisione)
    function renderRevisione() {
      if (state.role !== 'revisore') {
        return `
          <div class="msg-box">
            <strong>Area riservata ai Revisori</strong>
            <p style="margin:6px 0 12px;">Seleziona "Revisore / Admin" nel menu in alto per verificare e approvare le proposte.</p>
            <button type="button" class="btn primary" onclick="switchRole('revisore')">Passa a ruolo Revisore</button>
          </div>
        `;
      }

      const pending = getPendingArticles();
      const flashHtml = consumeFlash();

      return `
        <div>
          ${flashHtml}
          <div class="idx-head">
            <h1>Coda revisione (${pending.length})</h1>
            <span style="font-size:13.5px; color:var(--soft);">Controllo fonti primarie prima della pubblicazione</span>
          </div>

          ${pending.length === 0 ? `
            <p>Nessuna voce in attesa di revisione.</p>
          ` : pending.map(a => `
            <section class="rev-card">
              <div class="pill-row">
                <span class="pill">${esc(a.topic)}</span>
                <span class="pill">Proposta da: ${esc(a.history?.author || 'Utente')}</span>
              </div>
              <h2 style="margin:0 0 12px; font-size:22px; color:#fff;">${esc(a.title)}</h2>
              ${a.coverImage ? `<img src="${esc(a.coverImage)}" alt="" style="width:100%; max-height:240px; object-fit:cover; border-radius:10px; margin-bottom:14px;">` : ''}
              <p class="lead">${esc(a.lead)}</p>
              <p><strong>Cosa prevede:</strong> ${esc(a.whatHappened)}</p>

              <p style="margin-bottom:6px;"><strong>Fonti allegate da verificare:</strong></p>
              <ol class="src">
                ${a.sources.map(([t, u, d]) => `
                  <li>
                    <a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>
                    <span class="domain">(${esc(d || extractDomain(u))})</span>
                  </li>
                `).join('')}
              </ol>

              <div class="rev-actions">
                <button type="button" class="btn primary act-approve" data-id="${esc(a.id)}">Approva e Pubblica</button>
                <a href="#/nuova/${esc(a.id)}" class="btn">Modifica prima di pubblicare</a>
                <button type="button" class="btn act-toggle-reject" data-id="${esc(a.id)}">Rifiuta</button>
              </div>

              <div class="reject-box" id="rejBox_${esc(a.id)}">
                <label for="rejReason_${esc(a.id)}" style="display:block; font-size:12.5px; font-weight:700; margin-bottom:6px; color:var(--soft);">
                  Motivo del rifiuto (opzionale):
                </label>
                <div style="display:flex; gap:8px;">
                  <input type="text" id="rejReason_${esc(a.id)}" placeholder="Es. Fonte non ufficiale o link non raggiungibile">
                  <button type="button" class="btn primary act-confirm-reject" data-id="${esc(a.id)}">Conferma rifiuto</button>
                </div>
              </div>
            </section>
          `).join('')}
        </div>
      `;
    }

    // 5. VISTA METODO EDITORIALE (#/metodo)
    function renderMetodo() {
      return `
        <article style="max-width:780px;">
          <div class="art-hero">
            <div class="pill-row">
              <span class="pill">Linee guida editoriali</span>
            </div>
            <h1 class="art-title">Come funziona Fonte Aperta</h1>
            <p class="lead" style="margin-bottom:0;">Un’enciclopedia collaborativa delle notizie in tempo reale, basata esclusivamente su fonti primarie verificabili e revisione tra pari.</p>
          </div>

          <div class="art-body">
            <h2>1. Proposta con fonti primarie</h2>
            <p>Qualsiasi utente registrato può proporre una nuova voce allegando documenti ufficiali (Gazzetta Ufficiale, comunicati istituzionali, atti normativi, bollettini di banche centrali o studi peer-reviewed). La proposta entra in stato <strong>In revisione</strong>.</p>

            <h2>2. Verifica della community</h2>
            <p>I revisori verificano ogni collegamento allegato e controllano che i dati riportati nella scheda sintetica e nel testo corrispondano fedelmente ai documenti ufficiali, mantenendo un tono neutro ed enciclopedico.</p>

            <h2>3. Aggiornamento continuo</h2>
            <p>Le notizie in corso vengono aggiornate nella stessa scheda man mano che emergono nuovi atti ufficiali, conservando in calce lo storico trasparente di autori, revisori e modifiche.</p>

            <div style="margin-top:28px;">
              <button type="button" class="btn" id="resetDemoBtn">Carica le voci di esempio (solo revisori)</button>
            </div>
          </div>
        </article>
      `;
    }

    /* ==========================================================================
       ROUTER E GESTIONE LAYOUT MOBILE/DESKTOP
       ========================================================================== */
    function router() {
      renderHeaderControls();
      const app = document.getElementById('app');
      const hash = location.hash || '#/';
      const isHome = (hash === '#/' || hash === '');
      const isMobile = window.innerWidth <= 760;

      // Attiva modalità TikTok full-screen solo nella Home su mobile
      document.body.classList.toggle('is-home-mobile', isHome && isMobile);
      app.classList.toggle('inner-mobile', !isHome && isMobile);

      if (isHome) {
        app.innerHTML = renderHome();
      } else if (hash.startsWith('#/voce/')) {
        app.innerHTML = renderArticle(hash.replace('#/voce/', ''));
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
      // Aggiornamento rapido su articolo pubblicato
      const toggleUpdBtn = document.getElementById('toggleUpdateBtn');
      const closeUpdBtn = document.getElementById('closeUpdateBtn');
      const updPanel = document.getElementById('liveUpdatePanel');
      if (toggleUpdBtn && updPanel) {
        toggleUpdBtn.addEventListener('click', () => {
          updPanel.style.display = updPanel.style.display === 'none' ? 'block' : 'none';
        });
      }
      if (closeUpdBtn && updPanel) {
        closeUpdBtn.addEventListener('click', () => {
          updPanel.style.display = 'none';
        });
      }

      const liveUpdForm = document.getElementById('liveUpdateForm');
      if (liveUpdForm) {
        liveUpdForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const id = location.hash.replace('#/voce/', '');
          const art = state.articles.find(a => a.id === id);
          if (!art) return;

          const note = document.getElementById('updNote').value.trim();
          const tlTime = document.getElementById('updTlTime').value.trim();
          const tlText = document.getElementById('updTlText').value.trim();
          const imgUrl = document.getElementById('updImgUrl').value.trim();
          const imgCap = document.getElementById('updImgCap').value.trim();
          const extraText = document.getElementById('updExtraText').value.trim();

          const ts = nowFormatted();
          art.updated = ts;
          art.isUpdating = true;

          if (tlTime && tlText) art.timeline.push([tlTime, tlText]);
          if (imgUrl) {
            if (!art.gallery) art.gallery = [];
            art.gallery.push({ url: imgUrl, caption: imgCap });
          }
          if (extraText) art.whatHappened += `\n\n${extraText}`;

          art.history.logs.push(`${ts} — Aggiornamento di ${USERS[state.role].name}: ${note}`);
          saveArticles(state.articles);
          setFlash('Voce aggiornata', 'Le integrazioni sono state pubblicate.');
          router();
        });
      }

      // Form Nuova Voce / Modifica
      const artForm = document.getElementById('articleForm');
      if (artForm) {
        const fLead = document.getElementById('fLead');
        const leadCounter = document.getElementById('leadCounter');
        const updateCounter = () => {
          leadCounter.textContent = `${fLead.value.length} / 250 caratteri`;
        };
        fLead.addEventListener('input', updateCounter);
        updateCounter();

        // Anteprima live copertina (URL o File)
        const fCoverUrl = document.getElementById('fCoverUrl');
        const fCoverFile = document.getElementById('fCoverFile');
        const coverPreviewWrap = document.getElementById('coverPreviewWrap');

        fCoverUrl.addEventListener('input', () => {
          const val = fCoverUrl.value.trim();
          coverPreviewWrap.innerHTML = val
            ? `<div class="img-preview-box"><img src="${esc(val)}" alt="Anteprima"></div>`
            : '';
        });

        fCoverFile.addEventListener('change', async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          let dataUrl; try { dataUrl = await readImageFile(file); } catch (err) { return; }
          fCoverUrl.value = dataUrl;
          coverPreviewWrap.innerHTML = `<div class="img-preview-box"><img src="${esc(dataUrl)}" alt="Anteprima"></div>`;
        });

        // Nuovo tema
        const fTopicSelect = document.getElementById('fTopicSelect');
        const fTopicNew = document.getElementById('fTopicNew');
        fTopicSelect.addEventListener('change', () => {
          fTopicNew.style.display = fTopicSelect.value === '__new__' ? 'block' : 'none';
        });

        // Righe dinamiche
        document.getElementById('addInfoBtn').addEventListener('click', () => {
          const row = document.createElement('div');
          row.className = 'dyn-row two';
          row.innerHTML = `
            <input type="text" class="info-k" placeholder="Chiave">
            <input type="text" class="info-v" placeholder="Valore">
            <button type="button" class="btn small remove-row">×</button>
          `;
          document.getElementById('infoboxContainer').appendChild(row);
        });

        document.getElementById('addGalleryBtn').addEventListener('click', () => {
          const row = document.createElement('div');
          row.className = 'dyn-row two';
          row.innerHTML = `
            <input type="url" class="gal-url" placeholder="URL immagine (https://...)">
            <input type="text" class="gal-cap" placeholder="Didascalia immagine">
            <button type="button" class="btn small remove-row">×</button>
          `;
          document.getElementById('galleryContainer').appendChild(row);
        });

        document.getElementById('addChangeBtn').addEventListener('click', () => {
          const row = document.createElement('div');
          row.className = 'dyn-row one';
          row.innerHTML = `
            <input type="text" class="change-item" placeholder="Punto elenco">
            <button type="button" class="btn small remove-row">×</button>
          `;
          document.getElementById('changesContainer').appendChild(row);
        });

        document.getElementById('addTlBtn').addEventListener('click', () => {
          const row = document.createElement('div');
          row.className = 'dyn-row two';
          row.innerHTML = `
            <input type="text" class="tl-time" placeholder="Data / Ora">
            <input type="text" class="tl-desc" placeholder="Descrizione evento">
            <button type="button" class="btn small remove-row">×</button>
          `;
          document.getElementById('tlContainer').appendChild(row);
        });

        document.getElementById('addSrcBtn').addEventListener('click', () => {
          const row = document.createElement('div');
          row.className = 'dyn-row two';
          row.innerHTML = `
            <input type="text" class="src-title" required placeholder="Titolo documento ufficiale">
            <input type="url" class="src-url" required placeholder="https://...">
            <button type="button" class="btn small remove-row">×</button>
          `;
          document.getElementById('srcContainer').appendChild(row);
        });

        artForm.addEventListener('click', (e) => {
          if (e.target.classList.contains('remove-row')) {
            const container = e.target.parentElement.parentElement;
            if (container.id === 'srcContainer' && container.children.length <= 1) {
              alert('È richiesta almeno 1 fonte ufficiale verificabile.');
              return;
            }
            e.target.parentElement.remove();
          }
        });

        artForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const editId = artForm.getAttribute('data-edit-id');
          const title = document.getElementById('fTitle').value.trim();
          const kind = document.getElementById('fKind').value;
          const topic = fTopicSelect.value === '__new__'
            ? (fTopicNew.value.trim() || 'Leggi e governo')
            : fTopicSelect.value;
          const coverImage = document.getElementById('fCoverUrl').value.trim();
          const coverCaption = document.getElementById('fCoverCaption').value.trim();
          const lead = document.getElementById('fLead').value.trim();
          const whatHappened = document.getElementById('fWhat').value.trim();
          const who = document.getElementById('fWho').value.trim();
          const context = document.getElementById('fContext').value.trim();

          const infobox = [];
          document.querySelectorAll('#infoboxContainer .dyn-row').forEach(r => {
            const k = r.querySelector('.info-k').value.trim();
            const v = r.querySelector('.info-v').value.trim();
            if (k && v) infobox.push([k, v]);
          });

          const gallery = [];
          document.querySelectorAll('#galleryContainer .dyn-row').forEach(r => {
            const u = r.querySelector('.gal-url').value.trim();
            const c = r.querySelector('.gal-cap').value.trim();
            if (u) gallery.push({ url: u, caption: c });
          });

          const changes = [];
          document.querySelectorAll('#changesContainer .change-item').forEach(inp => {
            if (inp.value.trim()) changes.push(inp.value.trim());
          });

          const timeline = [];
          document.querySelectorAll('#tlContainer .dyn-row').forEach(r => {
            const t = r.querySelector('.tl-time').value.trim();
            const d = r.querySelector('.tl-desc').value.trim();
            if (t && d) timeline.push([t, d]);
          });

          const sources = [];
          document.querySelectorAll('#srcContainer .dyn-row').forEach(r => {
            const st = r.querySelector('.src-title').value.trim();
            const su = r.querySelector('.src-url').value.trim();
            if (st && su) sources.push([st, su, extractDomain(su)]);
          });

          const ts = nowFormatted();
          const isReviewer = state.role === 'revisore';

          if (editId) {
            const idx = state.articles.findIndex(a => a.id === editId);
            if (idx >= 0) {
              const old = state.articles[idx];
              state.articles[idx] = {
                ...old,
                title, kind, topic, coverImage, coverCaption, lead,
                infobox, gallery, whatHappened, who, context, changes, timeline, sources,
                updated: ts,
                history: {
                  ...old.history,
                  logs: [...old.history.logs, `${ts} — Bozza modificata da ${USERS[state.role].name}.`]
                }
              };
              saveArticles(state.articles);
              setFlash('Modifiche salvate', 'La bozza è stata aggiornata nella coda di revisione.');
              location.hash = '#/revisione';
              return;
            }
          }

          const newArticle = {
            id: slugify(title) + '-' + Date.now().toString(36).slice(-5),
            status: isReviewer ? 'pubblicato' : 'in_revisione',
            isUpdating: true,
            kind,
            topic,
            title,
            updated: ts,
            coverImage,
            coverCaption,
            gallery,
            lead,
            infobox,
            whatHappened,
            who,
            context,
            changes,
            timeline,
            sources,
            history: {
              author: USERS[state.role].name,
              reviewer: isReviewer ? USERS[state.role].name : null,
              publishedAt: isReviewer ? ts : null,
              logs: isReviewer
                ? [`${ts} — Voce creata e pubblicata direttamente da ${USERS[state.role].name}.`]
                : [`${ts} — Proposta inviata da ${USERS[state.role].name} in coda di revisione.`]
            }
          };

          state.articles.unshift(newArticle);
          saveArticles(state.articles);

          if (isReviewer) {
            setFlash('Voce pubblicata', 'La voce con relative immagini e fonti è ora online.');
            location.hash = `#/voce/${newArticle.id}`;
          } else {
            setFlash('Proposta inviata', 'La voce è in coda di revisione per la verifica delle fonti.');
            location.hash = '#/';
          }
        });
      }

      // Azioni Coda Revisione
      document.querySelectorAll('.act-approve').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          const art = state.articles.find(a => a.id === id);
          if (!art) return;
          const ts = nowFormatted();
          art.status = 'pubblicato';
          art.updated = ts;
          art.history.reviewer = USERS[state.role].name;
          art.history.publishedAt = ts;
          art.history.logs.push(`${ts} — Fonti verificate e voce pubblicata da ${USERS[state.role].name}.`);
          saveArticles(state.articles);
          setFlash('Voce approvata e pubblicata', `"${art.title}" è ora visibile in prima pagina.`);
          router();
        });
      });

      document.querySelectorAll('.act-toggle-reject').forEach(btn => {
        btn.addEventListener('click', () => {
          const box = document.getElementById(`rejBox_${btn.getAttribute('data-id')}`);
          if (box) box.classList.toggle('open');
        });
      });

      document.querySelectorAll('.act-confirm-reject').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          const reason = (document.getElementById(`rejReason_${id}`)?.value || '').trim();
          rejectReasons[id] = reason;
          state.articles = state.articles.filter(a => a.id !== id);
          saveArticles(state.articles);
          setFlash('Proposta rifiutata', reason ? `Motivo: "${reason}".` : 'Proposta rimossa dalla coda.');
          router();
        });
      });

      // Reset dati demo
      const resetBtn = document.getElementById('resetDemoBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (state.role !== 'revisore') { openAuth(); return; }
          state.articles = [...state.articles, ...JSON.parse(JSON.stringify(INITIAL_ARTICLES)).filter(x => !state.articles.some(a => a.id === x.id))];
          saveArticles(state.articles);
          setFlash('Dati ripristinati', 'Le voci di esempio e le immagini sono state ripristinate.');
          location.hash = '#/';
          router();
        });
      }
    }

    /* ==========================================================================
       EVENTI GLOBALI HEADER
       ========================================================================== */
    function switchRole() { openAuth(); }

    function resetFilters() {
      state.kindFilter = 'Tutto';
      state.topicFilter = 'In primo piano';
      state.searchQuery = '';
      document.getElementById('searchInput').value = '';
      router();
    }

    document.getElementById('authBtn').addEventListener('click', async () => {
      if (me) { await sb.auth.signOut(); location.hash = '#/'; } else openAuth();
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
    window.addEventListener('resize', () => {
      if ((location.hash || '#/') === '#/') router();
    });

