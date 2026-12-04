/* ============================================================================
   TARIFS-MANAGER.JS
   Tableaux de tarifs modifiables, convertisseur de devise et simulateur de devis
   ============================================================================ */

(function () {
  const STORAGE_KEY = 'bbrs_tarifs_custom_v5';
  const SESSION_UNLOCK = 'bbrs_tarifs_admin_unlocked';
  const EUR_RATE = 655.957;
  const USD_RATE = 610;

  const rootTables = document.getElementById('tarifs-tables-root');
  const rootPlans = document.getElementById('tarifs-plans-root');
  if (!rootTables || !rootPlans) return;

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  const clone = (o) => JSON.parse(JSON.stringify(o));

  let state = loadInitialData();
  let editMode = false;
  let devise = 'FCFA';
  let searchQuery = '';
  const selectedKeys = new Map();

  function loadInitialData() {
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        if (parsed && Array.isArray(parsed.tables) && Array.isArray(parsed.forfaits)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Lecture locale ignorée :', e);
    }
    return clone(window.DEFAULT_TARIFS_DATA);
  }

  async function syncFromSupabase() {
    if (typeof sb === 'undefined' || !sb) return;
    try {
      const { data } = await sb.from('contenus').select('valeur').eq('cle', 'grille_tarifs_json').maybeSingle();
      if (data && data.valeur) {
        const remote = JSON.parse(data.valeur);
        if (remote && Array.isArray(remote.tables)) {
          state = remote;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          renderAll();
        }
      }
    } catch (e) {}
  }

  function formatCurrencyText(raw) {
    const str = String(raw || '');
    if (devise === 'FCFA' || !/FCFA/i.test(str)) return str;

    const rate = devise === 'EUR' ? EUR_RATE : USD_RATE;
    const sym = devise === 'EUR' ? '€' : '$';

    const converted = str.replace(/(\d[\d\s\u00A0]*)/g, (match) => {
      const num = parseInt(match.replace(/[\s\u00A0]/g, ''), 10);
      if (isNaN(num) || num < 100) return match;
      const val = Math.max(1, Math.round(num / rate));
      return val.toString() + ' ';
    });

    return converted.replace(/FCFA/gi, sym).replace(/\s+/g, ' ').trim();
  }

  function formatPlanPrice(prix, unite) {
    if (devise === 'FCFA' || !/FCFA/i.test(unite)) {
      return { p: prix, u: unite };
    }
    const num = parseInt(String(prix).replace(/[\s\u00A0]/g, ''), 10);
    if (isNaN(num)) return { p: prix, u: unite };
    const rate = devise === 'EUR' ? EUR_RATE : USD_RATE;
    const sym = devise === 'EUR' ? '€' : '$';
    const val = Math.max(1, Math.round(num / rate));
    return {
      p: 'Environ ' + val + ' ' + sym,
      u: unite.replace(/FCFA/gi, '').trim()
    };
  }

  function parseFcfaBounds(tarifStr) {
    if (!/FCFA/i.test(tarifStr)) return null;
    const nums = (tarifStr.match(/\d[\d\s\u00A0]*/g) || [])
      .map((n) => parseInt(n.replace(/[\s\u00A0]/g, ''), 10))
      .filter((n) => !isNaN(n) && n >= 500);
    if (!nums.length) return null;
    if (nums.length === 1) return [nums[0], nums[0]];
    return [Math.min(...nums), Math.max(...nums)];
  }

  function fmtNum(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function renderJumpNav() {
    const jump = document.getElementById('tarif-jump-nav');
    if (!jump) return;
    const links = [
      ...state.tables.map((t) => `<a href="#${esc(t.id)}">${esc(t.titre)}</a>`),
      `<a href="#forfaits">Forfaits mensuels</a>`
    ];
    jump.innerHTML = links.join('');
  }

  function renderTables() {
    const q = searchQuery.trim().toLowerCase();

    if (editMode) {
      rootTables.innerHTML =
        state.tables
          .map(
            (sec, sIdx) => `
          <div class="bloc" id="${esc(sec.id)}">
            <div class="bloc-head" style="margin-bottom:1rem">
              <div style="flex:1;display:grid;gap:0.5rem">
                <input class="edit-input" data-sec="${sIdx}" data-field="titre" value="${esc(sec.titre)}" aria-label="Titre de la section" style="font-weight:700;font-size:1.15rem">
                <input class="edit-input" data-sec="${sIdx}" data-field="sousTitre" value="${esc(sec.sousTitre)}" aria-label="Sous-titre">
              </div>
              ${state.tables.length > 1 ? `<button type="button" class="btn sm ghost" data-del-sec="${sIdx}">Supprimer la section</button>` : ''}
            </div>

            <div class="tbl-wrap">
              <table class="tbl">
                <thead>
                  <tr>
                    <th style="width:27%">Prestation</th>
                    <th style="width:41%">Description</th>
                    <th style="width:20%">Tarif</th>
                    <th style="width:12%;text-align:right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${sec.lignes
                    .map(
                      (row, rIdx) => `
                    <tr>
                      <td data-label="Prestation">
                        <input class="edit-input" data-sec="${sIdx}" data-row="${rIdx}" data-col="prestation" value="${esc(row.prestation)}">
                      </td>
                      <td data-label="Description">
                        <input class="edit-input" data-sec="${sIdx}" data-row="${rIdx}" data-col="description" value="${esc(row.description)}">
                      </td>
                      <td data-label="Tarif">
                        <input class="edit-input" data-sec="${sIdx}" data-row="${rIdx}" data-col="tarif" value="${esc(row.tarif)}">
                      </td>
                      <td class="act" data-label="Actions">
                        <span class="row-admin-btns">
                          <button type="button" class="icon-mini-btn" title="Monter" data-move="up" data-sec="${sIdx}" data-row="${rIdx}">↑</button>
                          <button type="button" class="icon-mini-btn" title="Descendre" data-move="down" data-sec="${sIdx}" data-row="${rIdx}">↓</button>
                          <button type="button" class="icon-mini-btn del" title="Supprimer" data-del-row="${rIdx}" data-sec="${sIdx}">✕</button>
                        </span>
                      </td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
              <div class="add-row-bar">
                <button type="button" class="btn sm ghost" data-add-row="${sIdx}">Ajouter une ligne dans ${esc(sec.titre)}</button>
              </div>
            </div>

            <div style="margin-top:0.8rem">
              <label style="font-size:0.82rem;color:var(--text-muted)">
                Note en bas du tableau :
                <input class="edit-input" data-sec="${sIdx}" data-field="note" value="${esc(sec.note || '')}" placeholder="Note facultative">
              </label>
            </div>
          </div>
        `
          )
          .join('') +
        `<div style="margin-bottom:3.5rem">
          <button type="button" class="btn ghost" id="btn-add-section">Ajouter un nouveau tableau de tarifs</button>
        </div>`;
      return;
    }

    rootTables.innerHTML = state.tables
      .map((sec, sIdx) => {
        const filteredRows = sec.lignes
          .map((r, rIdx) => ({ ...r, _idx: rIdx }))
          .filter(
            (r) =>
              !q ||
              r.prestation.toLowerCase().includes(q) ||
              r.description.toLowerCase().includes(q) ||
              r.tarif.toLowerCase().includes(q)
          );

        if (q && filteredRows.length === 0) return '';

        return `
          <div class="bloc" id="${esc(sec.id)}">
            <div class="bloc-head">
              <div>
                <h2>${esc(sec.titre)}</h2>
                ${sec.sousTitre ? `<p class="sub">${esc(sec.sousTitre)}</p>` : ''}
              </div>
            </div>

            <div class="tbl-wrap">
              <table class="tbl">
                <thead>
                  <tr>
                    <th>Prestation</th>
                    <th>Description</th>
                    <th>Tarif indicatif</th>
                    <th style="text-align:right">Sélection</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredRows
                    .map((row) => {
                      const key = `${sIdx}:${row._idx}`;
                      const isSel = selectedKeys.has(key);
                      return `
                        <tr class="${isSel ? 'in-quote' : ''}">
                          <td data-label="Prestation">${esc(row.prestation)}</td>
                          <td data-label="Description">${esc(row.description)}</td>
                          <td class="px" data-label="Tarif">${esc(formatCurrencyText(row.tarif))}</td>
                          <td class="act" data-label="Action">
                            <button
                              type="button"
                              class="tbl-btn ${isSel ? 'selected' : ''}"
                              data-quote-key="${key}"
                              data-prestation="${esc(row.prestation)}"
                              data-tarif="${esc(row.tarif)}"
                              data-mode="${esc(sec.mode || sec.titre)}"
                            >
                              ${isSel ? 'Ajouté au devis' : 'Ajouter au devis'}
                            </button>
                          </td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>

            ${
              sec.conditions && sec.conditions.length
                ? `<h3 style="margin-top:1.5rem;font-size:1rem">Conditions</h3>
                   <ul class="checks" style="margin-top:0.5rem">
                     ${sec.conditions.map((c) => `<li>${esc(c)}</li>`).join('')}
                   </ul>`
                : ''
            }
            ${sec.note ? `<p class="note">${esc(sec.note)}</p>` : ''}
          </div>
        `;
      })
      .join('');
  }

  function renderPlans() {
    if (editMode) {
      rootPlans.innerHTML = `
        <div class="bloc" id="forfaits">
          <div class="bloc-head">
            <div>
              <h2>Forfaits mensuels (Modification)</h2>
              <p class="sub">Modifiez le nom, le tarif et la liste des services inclus dans chaque formule.</p>
            </div>
            <button type="button" class="btn sm ghost" id="btn-add-plan">Ajouter un forfait</button>
          </div>

          <div class="plans">
            ${state.forfaits
              .map(
                (p, pIdx) => `
              <article class="plan ${p.star ? 'star' : ''}">
                <div style="display:grid;gap:0.55rem;margin-bottom:1rem">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem">
                    <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.8rem;cursor:pointer;color:inherit">
                      <input type="checkbox" data-plan="${pIdx}" data-pfield="star" ${p.star ? 'checked' : ''}> Mettre en avant
                    </label>
                    ${state.forfaits.length > 1 ? `<button type="button" class="icon-mini-btn del" title="Supprimer" data-del-plan="${pIdx}">✕</button>` : ''}
                  </div>
                  <input class="edit-input" data-plan="${pIdx}" data-pfield="badge" value="${esc(p.badge || '')}" placeholder="Étiquette (ex: Formule conseillée)">
                  <input class="edit-input" data-plan="${pIdx}" data-pfield="nom" value="${esc(p.nom)}" placeholder="Nom du forfait" style="font-weight:700">
                  <input class="edit-input" data-plan="${pIdx}" data-pfield="sousTitre" value="${esc(p.sousTitre || '')}" placeholder="Sous-titre">
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.45rem">
                    <input class="edit-input" data-plan="${pIdx}" data-pfield="prix" value="${esc(p.prix)}" placeholder="Montant">
                    <input class="edit-input" data-plan="${pIdx}" data-pfield="unite" value="${esc(p.unite)}" placeholder="FCFA par mois">
                  </div>
                  <label style="font-size:0.8rem;color:inherit;margin-top:0.3rem">
                    Services inclus (une ligne par élément) :
                    <textarea class="edit-input" rows="5" data-plan="${pIdx}" data-pfield="avantages">${esc((p.avantages || []).join('\n'))}</textarea>
                  </label>
                </div>
              </article>
            `
              )
              .join('')}
          </div>

          <div style="margin-top:1rem">
            <label style="font-size:0.82rem;color:var(--text-muted)">
              Précision sous les forfaits :
              <input class="edit-input" id="edit-note-forfaits" value="${esc(state.noteForfaits || '')}">
            </label>
          </div>
        </div>
      `;
      return;
    }

    rootPlans.innerHTML = `
      <div class="bloc" id="forfaits">
        <div class="bloc-head">
          <div>
            <h2>Forfaits mensuels pour entreprises</h2>
            <p class="sub">Pour les structures qui veulent un suivi informatique régulier et un budget connu d'avance.</p>
          </div>
        </div>

        <div class="plans">
          ${state.forfaits
            .map((p) => {
              const conv = formatPlanPrice(p.prix, p.unite);
              const labelOffre = `Forfait ${p.nom} (${p.prix} ${p.unite})`;
              return `
                <article class="plan ${p.star ? 'star' : ''}">
                  ${p.badge ? `<span class="plan-badge">${esc(p.badge)}</span>` : ''}
                  <h3>${esc(p.nom)}</h3>
                  ${p.sousTitre ? `<p class="plan-desc">${esc(p.sousTitre)}</p>` : ''}
                  <div class="big">${esc(conv.p)} <small>${esc(conv.u)}</small></div>
                  <ul>
                    ${(p.avantages || []).map((a) => `<li>${esc(a)}</li>`).join('')}
                  </ul>
                  <a class="btn ${p.star ? 'gold' : 'ghost'}" href="intervention.html?prestation=${encodeURIComponent(labelOffre)}&amp;mode=Forfait%20mensuel%20PME">
                    Choisir le forfait ${esc(p.nom)}
                  </a>
                </article>
              `;
            })
            .join('')}
        </div>

        ${state.noteForfaits ? `<p class="note">${esc(state.noteForfaits)}</p>` : ''}
      </div>
    `;
  }

  function updateQuoteDrawer() {
    const drawer = document.getElementById('quote-drawer');
    if (!drawer) return;
    if (editMode || selectedKeys.size === 0) {
      drawer.classList.remove('visible');
      return;
    }

    let minSum = 0;
    let maxSum = 0;
    let hasCustom = false;
    const names = [];

    selectedKeys.forEach((item) => {
      names.push(`${item.prestation} (${item.tarif})`);
      const b = parseFcfaBounds(item.tarif);
      if (b) {
        minSum += b[0];
        maxSum += b[1];
      } else {
        hasCustom = true;
      }
    });

    let totalTxt = '';
    if (minSum > 0) {
      const rawRange =
        minSum === maxSum
          ? `${fmtNum(minSum)} FCFA`
          : `De ${fmtNum(minSum)} à ${fmtNum(maxSum)} FCFA`;
      totalTxt = `Estimation : ${formatCurrencyText(rawRange)}${hasCustom ? ' et prestations sur devis' : ''}`;
    } else {
      totalTxt = 'Estimation personnalisée sur devis';
    }

    document.getElementById('qd-count').textContent =
      `${selectedKeys.size} prestation${selectedKeys.size > 1 ? 's' : ''} choisie${selectedKeys.size > 1 ? 's' : ''}`;
    document.getElementById('qd-total').textContent = totalTxt;

    const btnGo = document.getElementById('qd-submit-link');
    btnGo.href = `intervention.html?selection=${encodeURIComponent(names.join(', '))}`;

    drawer.classList.add('visible');
  }

  function renderAll() {
    renderJumpNav();
    renderTables();
    renderPlans();
    updateQuoteDrawer();
  }

  rootTables.addEventListener('input', (e) => {
    const t = e.target;
    if (!editMode) return;
    const sIdx = Number(t.dataset.sec);
    if (Number.isNaN(sIdx)) return;

    if (t.dataset.row !== undefined) {
      const rIdx = Number(t.dataset.row);
      const col = t.dataset.col;
      state.tables[sIdx].lignes[rIdx][col] = t.value;
    } else if (t.dataset.field) {
      state.tables[sIdx][t.dataset.field] = t.value;
    }
  });

  rootTables.addEventListener('click', (e) => {
    const quoteBtn = e.target.closest('[data-quote-key]');
    if (quoteBtn && !editMode) {
      const key = quoteBtn.dataset.quoteKey;
      if (selectedKeys.has(key)) {
        selectedKeys.delete(key);
      } else {
        selectedKeys.set(key, {
          prestation: quoteBtn.dataset.prestation,
          tarif: quoteBtn.dataset.tarif,
          mode: quoteBtn.dataset.mode
        });
      }
      renderTables();
      updateQuoteDrawer();
      return;
    }

    if (!editMode) return;

    const moveBtn = e.target.closest('[data-move]');
    if (moveBtn) {
      const sIdx = Number(moveBtn.dataset.sec);
      const rIdx = Number(moveBtn.dataset.row);
      const dir = moveBtn.dataset.move === 'up' ? -1 : 1;
      const arr = state.tables[sIdx].lignes;
      const targetIdx = rIdx + dir;
      if (targetIdx >= 0 && targetIdx < arr.length) {
        [arr[rIdx], arr[targetIdx]] = [arr[targetIdx], arr[rIdx]];
        renderTables();
      }
      return;
    }

    const delRowBtn = e.target.closest('[data-del-row]');
    if (delRowBtn) {
      const sIdx = Number(delRowBtn.dataset.sec);
      const rIdx = Number(delRowBtn.dataset.delRow);
      state.tables[sIdx].lignes.splice(rIdx, 1);
      renderTables();
      return;
    }

    const addRowBtn = e.target.closest('[data-add-row]');
    if (addRowBtn) {
      const sIdx = Number(addRowBtn.dataset.addRow);
      state.tables[sIdx].lignes.push({
        prestation: "Nouvelle prestation",
        description: "Description de la prestation",
        tarif: "10 000 FCFA"
      });
      renderTables();
      return;
    }

    const delSecBtn = e.target.closest('[data-del-sec]');
    if (delSecBtn) {
      const sIdx = Number(delSecBtn.dataset.delSec);
      if (confirm('Voulez-vous supprimer cette section de tarifs ?')) {
        state.tables.splice(sIdx, 1);
        renderAll();
      }
      return;
    }

    if (e.target.closest('#btn-add-section')) {
      const id = 'categorie-' + (state.tables.length + 1);
      state.tables.push({
        id,
        mode: "Sur devis",
        titre: "Nouvelle catégorie",
        sousTitre: "Description de cette catégorie de prestations.",
        note: "",
        conditions: [],
        lignes: [
          {
            prestation: "Nouvelle prestation",
            description: "Détail de l'intervention",
            tarif: "15 000 FCFA"
          }
        ]
      });
      renderAll();
    }
  });

  rootPlans.addEventListener('input', (e) => {
    if (!editMode) return;
    const t = e.target;
    if (t.id === 'edit-note-forfaits') {
      state.noteForfaits = t.value;
      return;
    }
    const pIdx = Number(t.dataset.plan);
    if (Number.isNaN(pIdx)) return;
    const f = t.dataset.pfield;
    if (f === 'star') {
      state.forfaits[pIdx].star = t.checked;
      renderPlans();
    } else if (f === 'avantages') {
      state.forfaits[pIdx].avantages = t.value.split('\n').map((x) => x.trim()).filter(Boolean);
    } else {
      state.forfaits[pIdx][f] = t.value;
    }
  });

  rootPlans.addEventListener('click', (e) => {
    if (!editMode) return;
    if (e.target.closest('#btn-add-plan')) {
      state.forfaits.push({
        nom: "Nouveau forfait",
        sousTitre: "Description courte",
        prix: "75 000",
        unite: "FCFA par mois",
        badge: "",
        star: false,
        avantages: ["Assistance incluse", "Suivi régulier", "Du lundi au samedi"]
      });
      renderPlans();
      return;
    }
    const delPlan = e.target.closest('[data-del-plan]');
    if (delPlan) {
      const idx = Number(delPlan.dataset.delPlan);
      state.forfaits.splice(idx, 1);
      renderPlans();
    }
  });

  const searchEl = document.getElementById('tarif-search');
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderTables();
    });
  }

  document.querySelectorAll('[data-currency]').forEach((btn) => {
    btn.addEventListener('click', () => {
      devise = btn.dataset.currency;
      document.querySelectorAll('[data-currency]').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
      renderTables();
      renderPlans();
      updateQuoteDrawer();
    });
  });

  const clearQuoteBtn = document.getElementById('qd-clear-btn');
  if (clearQuoteBtn) {
    clearQuoteBtn.addEventListener('click', () => {
      selectedKeys.clear();
      renderTables();
      updateQuoteDrawer();
    });
  }

  const btnToggleEdit = document.getElementById('btn-toggle-edit');
  const adminBar = document.getElementById('admin-tarif-bar');
  const adminStatus = document.getElementById('admin-status-msg');
  const pinModal = document.getElementById('pin-modal-backdrop');
  const pinForm = document.getElementById('pin-form');
  const pinInput = document.getElementById('pin-input');
  const pinErr = document.getElementById('pin-error');

  function setEditMode(on) {
    editMode = on;
    if (adminBar) adminBar.hidden = !on;
    if (btnToggleEdit) {
      btnToggleEdit.classList.toggle('active', on);
      btnToggleEdit.textContent = on ? 'Terminer les modifications' : 'Modifier les tarifs';
    }
    renderAll();
  }

  if (btnToggleEdit) {
    const params = new URLSearchParams(location.search);
    if (params.get('admin') === '1' || params.get('edit') === '1' || sessionStorage.getItem('bbrs_admin_pin')) {
      btnToggleEdit.hidden = false;
    }
    btnToggleEdit.addEventListener('click', () => {
      if (editMode) {
        saveChanges(false);
        setEditMode(false);
        return;
      }
      if (sessionStorage.getItem(SESSION_UNLOCK) === '1') {
        setEditMode(true);
      } else if (pinModal) {
        pinErr.textContent = '';
        pinInput.value = '';
        pinModal.hidden = false;
        setTimeout(() => pinInput.focus(), 60);
      }
    });
  }

  if (pinForm) {
    pinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const expected = String(window.ADMIN_PIN || '2026').trim();
      if (pinInput.value.trim() === expected) {
        sessionStorage.setItem(SESSION_UNLOCK, '1');
        pinModal.hidden = true;
        setEditMode(true);
      } else {
        pinErr.textContent = 'Code incorrect. Veuillez réessayer.';
      }
    });
  }

  document.querySelectorAll('[data-close-pin]').forEach((b) =>
    b.addEventListener('click', () => {
      if (pinModal) pinModal.hidden = true;
    })
  );

  async function saveChanges(showFeedback = true) {
    state.updatedAt = new Date().toISOString().slice(0, 10);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

    let msg = 'Vos nouveaux tarifs sont bien enregistrés.';
    if (typeof sb !== 'undefined' && sb) {
      try {
        const { error } = await sb
          .from('contenus')
          .upsert({ cle: 'grille_tarifs_json', valeur: JSON.stringify(state) });
        if (!error) {
          msg = 'Vos nouveaux tarifs sont enregistrés et mis en ligne sur Supabase.';
        }
      } catch (err) {}
    }
    if (showFeedback && adminStatus) {
      adminStatus.textContent = msg;
    }
  }

  const btnSave = document.getElementById('btn-admin-save');
  if (btnSave) btnSave.addEventListener('click', () => saveChanges(true));

  const btnExport = document.getElementById('btn-admin-export');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      saveChanges(false);
      const jsContent =
        `/* Grille tarifaire BBRS Morphix IT */\n` +
        `window.DEFAULT_TARIFS_DATA = ${JSON.stringify(state, null, 2)};\n`;
      const blob = new Blob([jsContent], { type: 'application/javascript;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tarifs-data.js';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      if (adminStatus) {
        adminStatus.textContent = 'Le fichier tarifs-data.js a été téléchargé.';
      }
    });
  }

  const btnReset = document.getElementById('btn-admin-reset');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (confirm('Voulez-vous remettre les tarifs initiaux ?')) {
        localStorage.removeItem(STORAGE_KEY);
        state = clone(window.DEFAULT_TARIFS_DATA);
        renderAll();
        if (adminStatus) adminStatus.textContent = 'Les tarifs initiaux ont été rétablis.';
      }
    });
  }

  const btnCloseAdmin = document.getElementById('btn-admin-close');
  if (btnCloseAdmin) {
    btnCloseAdmin.addEventListener('click', () => {
      saveChanges(false);
      setEditMode(false);
    });
  }

  renderAll();
  syncFromSupabase();
})();
