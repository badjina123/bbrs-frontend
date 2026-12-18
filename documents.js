/* ============================================================================
   DOCUMENTS.JS : Page publique des visiteurs (sans aucun bouton d'ajout)
   Affiche les documents Word (.doc, .docx), PDF (.pdf) et les publications
   écrites ajoutés depuis la console privée du backend (/admin).
   ============================================================================ */

(function () {
  let allDocs = [];
  let allPubs = [];
  let activeFilter = 'all';
  let searchQuery = '';

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  function docExt(doc) {
    return String(doc.ext || (doc.filename || '').split('.').pop() || '').toLowerCase();
  }

  function isPdfDoc(doc) {
    return docExt(doc) === 'pdf';
  }

  function isWordDoc(doc) {
    const e = docExt(doc);
    return e === 'doc' || e === 'docx';
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(2).replace('.', ',') + ' Mo';
    return Math.max(1, Math.round(n / 1024)) + ' Ko';
  }

  function formatDateFR(iso) {
    if (!iso) return 'Récemment';
    try {
      return new Date(iso).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch (e) {
      return 'Récemment';
    }
  }

  function svgPdfIcon() {
    return `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <path d="M9 15h6"/>
        <path d="M9 11h2"/>
      </svg>`;
  }

  function svgWordIcon() {
    return `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <polyline points="8 13 10 17 12 14 14 17 16 13"/>
      </svg>`;
  }

  async function loadCatalogue() {
    let loadedDocs = false;
    let loadedPubs = false;
    const awsBase = (window.AWS_CONFIG && window.AWS_CONFIG.API_URL) ? window.AWS_CONFIG.API_URL.replace(/\/+$/, '') : '';
    const docEndpoints = awsBase ? [`${awsBase}/documents`, '/api/documents'] : ['/api/documents'];
    const pubEndpoints = awsBase ? [`${awsBase}/publications`, '/api/publications'] : ['/api/publications'];

    for (const url of docEndpoints) {
      try {
        const resp = await fetch(url, { cache: 'no-store' });
        if (resp.ok) {
          const data = await resp.json();
          const list = Array.isArray(data) ? data : data.items;
          if (Array.isArray(list)) {
            allDocs = list;
            loadedDocs = true;
            break;
          }
        }
      } catch (e) {}
    }

    for (const url of pubEndpoints) {
      try {
        const respP = await fetch(url, { cache: 'no-store' });
        if (respP.ok) {
          const dataP = await respP.json();
          const listP = Array.isArray(dataP) ? dataP : dataP.items;
          if (Array.isArray(listP)) {
            allPubs = listP;
            loadedPubs = true;
            break;
          }
        }
      } catch (e) {}
    }

    /* Repli immédiat via catalogue-public.js si la page est ouverte hors ligne */
    const localCat = window.BBRS_CATALOGUE || {};
    if (!loadedDocs && Array.isArray(localCat.documents)) {
      allDocs = localCat.documents.map((d) => ({
        ...d,
        downloadUrl: `fichiers/${encodeURIComponent(d.filename)}`,
        viewUrl: `fichiers/${encodeURIComponent(d.filename)}`
      }));
    }
    if (!loadedPubs && Array.isArray(localCat.publications)) {
      allPubs = localCat.publications;
    }
  }

  function updateStats() {
    const totalEl = document.getElementById('stat-total-docs');
    const pdfEl = document.getElementById('stat-pdf-docs');
    const wordEl = document.getElementById('stat-word-docs');
    const pubEl = document.getElementById('stat-pub-notes');

    if (totalEl) totalEl.textContent = String(allDocs.length);
    if (pdfEl) pdfEl.textContent = String(allDocs.filter(isPdfDoc).length);
    if (wordEl) wordEl.textContent = String(allDocs.filter(isWordDoc).length);
    if (pubEl) pubEl.textContent = String(allPubs.length);
  }

  function renderDocuments() {
    const grid = document.getElementById('docs-grid');
    if (!grid) return;

    updateStats();

    const q = searchQuery.trim().toLowerCase();
    const filtered = allDocs.filter((doc) => {
      if (activeFilter === 'pdf' && !isPdfDoc(doc)) return false;
      if (activeFilter === 'word' && !isWordDoc(doc)) return false;

      if (q) {
        const title = doc.titre || doc.title || '';
        const cat = doc.categorie || doc.category || '';
        const hay = `${title} ${doc.description || ''} ${cat} ${docExt(doc)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="doc-empty-state" style="grid-column: 1 / -1;">
          <b>Aucun document ne correspond à cette recherche</b>
          <p style="margin:0;color:var(--text-muted)">Essayez un autre mot-clé ou sélectionnez « Tous les documents ».</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((doc) => {
        const isPdf = isPdfDoc(doc);
        const extUpper = docExt(doc).toUpperCase() || (isPdf ? 'PDF' : 'DOCX');
        const kindClass = isPdf ? 'is-pdf' : 'is-word';
        const badgeLabel = isPdf ? 'DOCUMENT PDF' : `DOCUMENT WORD (.${extUpper})`;
        const iconSvg = isPdf ? svgPdfIcon() : svgWordIcon();
        const title = doc.titre || doc.title || doc.originalName || 'Document BBRS Morphix IT';
        const category = doc.categorie || doc.category || '';
        const dateVal = doc.createdAt || doc.uploadedAt;
        const downloadHref = doc.downloadUrl || doc.url || (doc.filename ? `fichiers/${encodeURIComponent(doc.filename)}` : '#');
        const viewHref = doc.viewUrl || doc.url || downloadHref;

        return `
          <article class="doc-rich-card ${kindClass}">
            <div class="doc-rich-top">
              <div class="doc-type-icon">
                ${iconSvg}
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.35rem">
                <span class="doc-format-pill">${esc(badgeLabel)}</span>
                ${category ? `<span class="doc-cat-tag">${esc(category)}</span>` : ''}
              </div>
            </div>

            <div>
              <h3>${esc(title)}</h3>
              <p class="doc-desc" style="margin-top:0.45rem">${esc(doc.description || 'Support technique rédigé et mis à jour avec soin.')}</p>
            </div>

            <div class="doc-meta-row">
              <span>Taille : <strong>${esc(formatBytes(doc.size))}</strong></span>
              <span>Publié le ${esc(formatDateFR(dateVal))}</span>
            </div>

            <div class="doc-actions-row">
              ${
                isPdf
                  ? `<button type="button" class="btn sm ghost" data-preview-pdf="${esc(viewHref)}" data-preview-title="${esc(title)}">Aperçu direct</button>`
                  : ''
              }
              <a class="btn sm" href="${esc(downloadHref)}" download="${esc(doc.originalName || doc.filename || '')}">
                Télécharger ${isPdf ? 'le PDF' : 'le Word'}
              </a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderPublications() {
    const pubGrid = document.getElementById('pub-grid');
    if (!pubGrid) return;

    updateStats();

    const q = searchQuery.trim().toLowerCase();
    const filtered = allPubs.filter((pub) => {
      if (!q) return true;
      const hay = `${pub.titre || ''} ${pub.categorie || ''} ${pub.contenu || ''}`.toLowerCase();
      return hay.includes(q);
    });

    if (!filtered.length) {
      pubGrid.innerHTML = `
        <div class="doc-empty-state" style="grid-column: 1 / -1;">
          <b>Aucune note écrite ne correspond à cette recherche</b>
          <p style="margin:0;color:var(--text-muted)">Effacez le champ de recherche pour afficher toutes les publications.</p>
        </div>`;
      return;
    }

    pubGrid.innerHTML = filtered
      .map((pub) => {
        const paragraphs = String(pub.contenu || '')
          .split(/\n{2,}|\r?\n/)
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => `<p>${esc(p)}</p>`)
          .join('');

        return `
          <article class="pub-card">
            <div class="pub-card-head">
              <span class="pub-cat-pill">${esc(pub.categorie || 'Note technique')}</span>
              <span class="pub-date">Publié le ${esc(formatDateFR(pub.createdAt))}</span>
            </div>
            <h3>${esc(pub.titre)}</h3>
            <div class="pub-body">${paragraphs}</div>
          </article>
        `;
      })
      .join('');
  }

  function openPdfModal(url, title) {
    const modal = document.getElementById('pdf-preview-modal');
    const frame = document.getElementById('pdf-preview-iframe');
    const heading = document.getElementById('pdf-preview-title');
    const dl = document.getElementById('pdf-preview-download');
    if (!modal || !frame) return;

    heading.textContent = title || 'Aperçu du document PDF';
    frame.src = url;
    if (dl) dl.href = url;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closePdfModal() {
    const modal = document.getElementById('pdf-preview-modal');
    const frame = document.getElementById('pdf-preview-iframe');
    if (!modal) return;
    modal.hidden = true;
    if (frame) frame.src = 'about:blank';
    document.body.style.overflow = '';
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('docs-grid');
    if (!grid) return;

    await loadCatalogue();
    renderDocuments();
    renderPublications();

    document.querySelectorAll('[data-doc-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-doc-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-doc-filter') || 'all';
        renderDocuments();
      });
    });

    const searchInput = document.getElementById('doc-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value || '';
        renderDocuments();
        renderPublications();
      });
    }

    grid.addEventListener('click', (e) => {
      const previewBtn = e.target.closest('[data-preview-pdf]');
      if (previewBtn) {
        openPdfModal(
          previewBtn.getAttribute('data-preview-pdf'),
          previewBtn.getAttribute('data-preview-title')
        );
      }
    });

    document.querySelectorAll('[data-close-pdf-modal]').forEach((el) => {
      el.addEventListener('click', closePdfModal);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePdfModal();
    });
  });
})();
