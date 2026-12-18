/* ============================================================================
   TARIFS-MANAGER.JS
   Tableaux de tarifs modifiables, Convertisseur de devise et
   Reçu d'estimation de devis détaillé avec calcul du prix final
   ============================================================================ */

(function () {
  const STORAGE_KEY = 'bbrs_tarifs_custom_v5';
  const SESSION_UNLOCK = 'bbrs_tarifs_admin_unlocked';
  const EUR_RATE = 655.957;
  const USD_RATE = 610;

  const rootTables = document.getElementById('tarifs-tables-root');
  const rootPlans = document.getElementById('tarifs-plans-root');
  const inlineReceiptRoot = document.getElementById('quote-receipt-inline');
  const modalReceiptBody = document.getElementById('quote-receipt-modal-body');
  const receiptModalBackdrop = document.getElementById('receipt-modal-backdrop');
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
  let clientName = '';
  const receiptRef =
    'DEV-' +
    new Date().getFullYear() +
    '-' +
    String(Math.floor(1000 + Math.random() * 9000));

  /* selectedKeys : key -> { key, prestation, description, tarif, mode, qty } */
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
    } catch (e) {}
    return clone(window.DEFAULT_TARIFS_DATA);
  }

  async function syncFromBackend() {
    const awsBase = (window.AWS_CONFIG && window.AWS_CONFIG.API_URL)
      ? window.AWS_CONFIG.API_URL.replace(/\/+$/, '')
      : '';
    if (awsBase) {
      try {
        const res = await fetch(`${awsBase}/tarifs`, { cache: 'no-store' });
        if (res.ok) {
          const payload = await res.json();
          if (payload && payload.data && Array.isArray(payload.data.tables)) {
            state = payload.data;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            renderAll();
            return;
          }
        }
      } catch (e) {}
    }

    if (typeof sb === 'undefined' || !sb) return;
    try {
      const { data } = await sb
        .from('contenus')
        .select('valeur')
        .eq('cle', 'grille_tarifs_json')
        .maybeSingle();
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

  function fmtNum(n) {
    return Math.round(n)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function convertFcfaAmount(fcfaValue) {
    if (devise === 'EUR') {
      return fmtNum(Math.max(1, Math.round(fcfaValue / EUR_RATE))) + ' €';
    }
    if (devise === 'USD') {
      return fmtNum(Math.max(1, Math.round(fcfaValue / USD_RATE))) + ' $';
    }
    return fmtNum(fcfaValue) + ' FCFA';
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

  /* Analyse un tarif (en FCFA ou en $) pour en extraire [minFcfa, maxFcfa] */
  function parseItemBoundsFcfa(tarifStr) {
    const raw = String(tarifStr || '');
    if (/FCFA/i.test(raw)) {
      const nums = (raw.match(/\d[\d\s\u00A0]*/g) || [])
        .map((n) => parseInt(n.replace(/[\s\u00A0]/g, ''), 10))
        .filter((n) => !isNaN(n) && n >= 500);
      if (!nums.length) return null;
      if (nums.length === 1) return [nums[0], nums[0], /partir/i.test(raw)];
      return [Math.min(...nums), Math.max(...nums), false];
    }
    if (/\$/.test(raw)) {
      const nums = (raw.match(/\d+/g) || [])
        .map((n) => parseInt(n, 10))
        .filter((n) => !isNaN(n) && n > 0);
      if (!nums.length) return null;
      const minUsd = Math.min(...nums);
      const maxUsd = nums.length === 1 ? minUsd : Math.max(...nums);
      return [Math.round(minUsd * USD_RATE), Math.round(maxUsd * USD_RATE), false];
    }
    return null;
  }

  function formatLineSubtotal(item) {
    const qty = Math.max(1, Number(item.qty) || 1);
    const b = parseItemBoundsFcfa(item.tarif);
    if (!b) return 'Sur devis';
    const min = b[0] * qty;
    const max = b[1] * qty;
    const isFrom = b[2];
    if (min === max) {
      return (isFrom ? 'Dès ' : '') + convertFcfaAmount(min);
    }
    const mid = Math.round((min + max) / 2);
    return `${convertFcfaAmount(mid)} (de ${convertFcfaAmount(min)} à ${convertFcfaAmount(max)})`;
  }

  function computeReceiptTotals() {
    let minTotal = 0;
    let maxTotal = 0;
    let totalUnits = 0;
    let hasCustom = false;
    let hasFrom = false;

    selectedKeys.forEach((item) => {
      const qty = Math.max(1, Number(item.qty) || 1);
      totalUnits += qty;
      const b = parseItemBoundsFcfa(item.tarif);
      if (b) {
        minTotal += b[0] * qty;
        maxTotal += b[1] * qty;
        if (b[2]) hasFrom = true;
      } else {
        hasCustom = true;
      }
    });

    const midTotal = Math.round((minTotal + maxTotal) / 2);
    let finalPriceDisplay = 'Sur devis personnalisé';
    let rangeDetail = '';

    if (minTotal > 0) {
      if (minTotal === maxTotal) {
        finalPriceDisplay = (hasFrom ? 'À partir de ' : '') + convertFcfaAmount(minTotal);
        if (hasCustom) {
          rangeDetail = 'Plus prestation(s) sur devis personnalisé';
        } else {
          rangeDetail = 'Montant fixe calculé selon votre sélection';
        }
      } else {
        finalPriceDisplay = convertFcfaAmount(midTotal);
        rangeDetail =
          `Fourchette selon votre configuration : de ${convertFcfaAmount(minTotal)} à ${convertFcfaAmount(maxTotal)}` +
          (hasCustom ? ' (+ élément sur devis)' : '');
      }
    }

    return {
      itemCount: selectedKeys.size,
      totalUnits,
      minTotal,
      maxTotal,
      midTotal,
      hasCustom,
      finalPriceDisplay,
      rangeDetail
    };
  }

  function buildPlainTextReceipt() {
    const totals = computeReceiptTotals();
    const dateStr = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    const lines = [];
    lines.push(`REÇU D'ESTIMATION DE DEVIS (${receiptRef})`);
    lines.push(`Date : ${dateStr}`);
    if (clientName.trim()) {
      lines.push(`Client / Structure : ${clientName.trim()}`);
    }
    lines.push(`Devise : ${devise}`);
    lines.push('');
    lines.push('Prestations sélectionnées :');

    selectedKeys.forEach((item, idx) => {
      const qty = Math.max(1, Number(item.qty) || 1);
      lines.push(
        `* ${item.prestation} [${item.mode}] x${qty} : ${formatLineSubtotal(item)}`
      );
    });

    lines.push('');
    lines.push(`PRIX FINAL ESTIMÉ : ${totals.finalPriceDisplay}`);
    if (totals.rangeDetail) {
      lines.push(`(${totals.rangeDetail})`);
    }
    return lines.join('\n');
  }

  function renderJumpNav() {
    const jump = document.getElementById('tarif-jump-nav');
    if (!jump) return;
    const shortLabels = {
      distance: 'À distance',
      site: 'Sur place à Dakar',
      international: 'International'
    };
    const links = [
      ...state.tables.map((t) => `<a href="#${esc(t.id)}">${esc(shortLabels[t.id] || t.titre)}</a>`),
      `<a href="#forfaits">Forfaits mensuels</a>`,
      `<a href="#mon-recu">Mon reçu (${selectedKeys.size})</a>`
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
                    <th style="text-align:right">Ajouter au reçu</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredRows
                    .map((row) => {
                      const key = `tbl:${sIdx}:${row._idx}`;
                      const isSel = selectedKeys.has(key);
                      return `
                        <tr class="${isSel ? 'in-quote' : ''}">
                          <td data-label="Prestation">${esc(row.prestation)}</td>
                          <td data-label="Description">${esc(row.description)}</td>
                          <td class="px" data-label="Tarif">${esc(formatCurrencyText(row.tarif))}</td>
                          <td class="act" data-label="Devis">
                            <button
                              type="button"
                              class="tbl-btn ${isSel ? 'selected' : ''}"
                              data-quote-key="${key}"
                              data-prestation="${esc(row.prestation)}"
                              data-description="${esc(row.description)}"
                              data-tarif="${esc(row.tarif)}"
                              data-mode="${esc(sec.mode || sec.titre)}"
                            >
                              ${isSel ? '✓ Inclus au reçu' : '+ Ajouter au reçu'}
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
            <p class="sub">Pour les structures qui veulent un suivi informatique régulier et un budget fixe chaque mois.</p>
          </div>
        </div>

        <div class="plans">
          ${state.forfaits
            .map((p, pIdx) => {
              const conv = formatPlanPrice(p.prix, p.unite);
              const key = `plan:${pIdx}`;
              const isSel = selectedKeys.has(key);
              const rawTarif = /FCFA/i.test(p.unite) ? `${p.prix} FCFA` : p.prix;
              return `
                <article class="plan ${p.star ? 'star' : ''}">
                  ${p.badge ? `<span class="plan-badge">${esc(p.badge)}</span>` : ''}
                  <h3>${esc(p.nom)}</h3>
                  ${p.sousTitre ? `<p class="plan-desc">${esc(p.sousTitre)}</p>` : ''}
                  <div class="big">${esc(conv.p)} <small>${esc(conv.u)}</small></div>
                  <ul class="checks">
                    ${(p.avantages || []).map((a) => `<li>${esc(a)}</li>`).join('')}
                  </ul>
                  <button
                    type="button"
                    class="btn ${isSel ? 'gold' : p.star ? 'gold' : 'ghost'}"
                    data-plan-quote-key="${key}"
                    data-prestation="${esc('Forfait mensuel ' + p.nom)}"
                    data-description="${esc(p.sousTitre || '')}"
                    data-tarif="${esc(rawTarif)}"
                    data-mode="Forfait mensuel"
                  >
                    ${isSel ? '✓ Forfait inclus dans mon reçu' : '+ Choisir ce forfait pour mon reçu'}
                  </button>
                </article>
              `;
            })
            .join('')}
        </div>

        ${state.noteForfaits ? `<p class="note">${esc(state.noteForfaits)}</p>` : ''}
      </div>
    `;
  }

  /* Génère le HTML du ticket / reçu de devis complet */
  function buildReceiptCardHTML(contextId) {
    const dateStr = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    if (selectedKeys.size === 0) {
      return `
        <div class="receipt-empty-box">
          <div class="receipt-empty-head">
            <img src="image/logo.png?v=33" alt="Logo BBRS MORPHIX IT Solutions">
            <div>
              <strong>Votre reçu d'estimation apparaîtra ici</strong>
              <p>Cliquez sur <b>« + Ajouter au reçu »</b> en face des prestations ou d'un forfait pour calculer automatiquement votre prix final estimé.</p>
            </div>
          </div>
        </div>
      `;
    }

    const totals = computeReceiptTotals();
    const plainReceipt = buildPlainTextReceipt();
    const contactHref = `intervention.html?recu=${encodeURIComponent(plainReceipt)}`;
    const waHref = `https://wa.me/221769758927?text=${encodeURIComponent(
      'Bonjour BBRS Morphix IT,\nVoici mon reçu de devis préparé sur votre site :\n\n' + plainReceipt
    )}`;

    const rowsHtml = Array.from(selectedKeys.values())
      .map((item) => {
        const qty = Math.max(1, Number(item.qty) || 1);
        return `
          <div class="receipt-line-item">
            <div class="r-line-main">
              <b>${esc(item.prestation)}</b>
              <small>${esc(item.mode)} • Tarif unitaire : ${esc(formatCurrencyText(item.tarif))}</small>
            </div>

            <div class="r-line-controls no-print">
              <button type="button" class="r-qty-btn" data-qty-delta="-1" data-item-key="${esc(item.key)}" aria-label="Diminuer la quantité">−</button>
              <span class="r-qty-val">${qty}</span>
              <button type="button" class="r-qty-btn" data-qty-delta="1" data-item-key="${esc(item.key)}" aria-label="Augmenter la quantité">+</button>
            </div>

            <div class="r-line-price">
              <span class="print-only-qty">Qté : ${qty}</span>
              <strong>${esc(formatLineSubtotal(item))}</strong>
            </div>

            <button type="button" class="r-remove-btn no-print" data-remove-key="${esc(item.key)}" title="Retirer du reçu" aria-label="Retirer ${esc(item.prestation)}">✕</button>
          </div>
        `;
      })
      .join('');

    return `
      <div class="receipt-ticket" id="printable-receipt-${esc(contextId)}">
        <div class="receipt-header">
          <div class="receipt-brand">
            <img src="image/logo.png?v=33" alt="Logo BBRS MORPHIX IT Solutions">
            <div>
              <span class="receipt-badge">Reçu d'estimation de devis</span>
              <h3>BBRS MORPHIX IT Solutions</h3>
              <small>Dakar et à distance • +221 76 975 89 27 • bbrsmorphix@gmail.com</small>
            </div>
          </div>

          <div class="receipt-meta">
            <div><span>Référence :</span> <strong>${esc(receiptRef)}</strong></div>
            <div><span>Date :</span> <strong>${esc(dateStr)}</strong></div>
            <div><span>Devise :</span> <strong>${esc(devise)}</strong></div>
          </div>
        </div>

        <div class="receipt-client-bar">
          <label for="receipt-client-input-${esc(contextId)}">Établi pour (votre nom ou structure, facultatif) :</label>
          <input
            type="text"
            id="receipt-client-input-${esc(contextId)}"
            class="receipt-client-input"
            data-client-name-input
            value="${esc(clientName)}"
            placeholder="Exemple : Entreprise Diop ou M. Ndiaye"
          >
        </div>

        <div class="receipt-lines-wrap">
          <div class="receipt-lines-head">
            <span>Prestations choisies (${totals.itemCount})</span>
            <span>Sous-total estimé</span>
          </div>
          ${rowsHtml}
        </div>

        <div class="receipt-total-box">
          <div class="receipt-total-row">
            <div>
              <span class="receipt-total-lbl">Prix final estimé</span>
              ${totals.rangeDetail ? `<small class="receipt-range-note">${esc(totals.rangeDetail)}</small>` : ''}
            </div>
            <strong class="receipt-final-amount">${esc(totals.finalPriceDisplay)}</strong>
          </div>
          <p class="receipt-disclaimer">
            Ce reçu vous présente immédiatement le récapitulatif et l'estimation finale de votre sélection. Le montant exact définitif vous est toujours reconfirmé avant le début de l'intervention.
          </p>
        </div>

        <div class="receipt-actions no-print">
          <a class="btn gold" href="${esc(contactHref)}">Valider ce reçu et envoyer ma demande</a>
          <a class="btn" href="${esc(waHref)}" target="_blank" rel="noopener">Envoyer ce reçu sur WhatsApp</a>
          <button type="button" class="btn ghost sm" data-print-receipt>Imprimer ou enregistrer en PDF</button>
          <button type="button" class="btn ghost sm" data-clear-receipt>Vider le reçu</button>
        </div>
      </div>
    `;
  }

  function updateQuoteUI() {
    renderJumpNav();

    if (inlineReceiptRoot) {
      inlineReceiptRoot.innerHTML = editMode ? '' : buildReceiptCardHTML('inline');
    }
    if (modalReceiptBody && receiptModalBackdrop && !receiptModalBackdrop.hidden) {
      modalReceiptBody.innerHTML = buildReceiptCardHTML('modal');
      if (selectedKeys.size === 0) {
        receiptModalBackdrop.hidden = true;
      }
    }

    const drawer = document.getElementById('quote-drawer');
    if (!drawer) return;

    if (editMode || selectedKeys.size === 0) {
      drawer.classList.remove('visible');
      return;
    }

    const totals = computeReceiptTotals();
    const plainReceipt = buildPlainTextReceipt();

    document.getElementById('qd-count').textContent =
      `Reçu (${totals.itemCount} prestation${totals.itemCount > 1 ? 's' : ''})`;
    document.getElementById('qd-total').textContent =
      `Prix final estimé : ${totals.finalPriceDisplay}`;

    const btnGo = document.getElementById('qd-submit-link');
    if (btnGo) {
      btnGo.href = `intervention.html?recu=${encodeURIComponent(plainReceipt)}`;
    }

    drawer.classList.add('visible');
  }

  function renderAll() {
    renderTables();
    renderPlans();
    updateQuoteUI();
  }

  function toggleQuoteItem(key, itemData) {
    if (selectedKeys.has(key)) {
      selectedKeys.delete(key);
    } else {
      selectedKeys.set(key, {
        key,
        prestation: itemData.prestation,
        description: itemData.description || '',
        tarif: itemData.tarif,
        mode: itemData.mode,
        qty: 1
      });
    }
    renderTables();
    renderPlans();
    updateQuoteUI();
  }

  /* Interactions sur les lignes et boutons du reçu (inline et modale) */
  function handleReceiptInteractions(e) {
    const qtyBtn = e.target.closest('[data-qty-delta]');
    if (qtyBtn) {
      const key = qtyBtn.dataset.itemKey;
      const delta = Number(qtyBtn.dataset.qtyDelta);
      const item = selectedKeys.get(key);
      if (item) {
        const nextQty = (Number(item.qty) || 1) + delta;
        if (nextQty <= 0) {
          selectedKeys.delete(key);
          renderTables();
          renderPlans();
        } else {
          item.qty = Math.min(50, nextQty);
        }
        updateQuoteUI();
      }
      return;
    }

    const removeBtn = e.target.closest('[data-remove-key]');
    if (removeBtn) {
      selectedKeys.delete(removeBtn.dataset.removeKey);
      renderTables();
      renderPlans();
      updateQuoteUI();
      return;
    }

    if (e.target.closest('[data-clear-receipt]')) {
      selectedKeys.clear();
      renderTables();
      renderPlans();
      updateQuoteUI();
      return;
    }

    if (e.target.closest('[data-print-receipt]')) {
      window.print();
    }
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('#quote-receipt-inline') || e.target.closest('#quote-receipt-modal-body')) {
      handleReceiptInteractions(e);
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.matches('[data-client-name-input]')) {
      clientName = e.target.value;
      const totals = computeReceiptTotals();
      const plainReceipt = buildPlainTextReceipt();
      const contactHref = `intervention.html?recu=${encodeURIComponent(plainReceipt)}`;
      const waHref = `https://wa.me/221769758927?text=${encodeURIComponent(
        'Bonjour BBRS Morphix IT,\nVoici mon reçu de devis préparé sur votre site :\n\n' + plainReceipt
      )}`;
      document.querySelectorAll('[data-client-name-input]').forEach((inp) => {
        if (inp !== e.target) inp.value = clientName;
      });
      document.querySelectorAll('.receipt-actions a.btn.gold').forEach((a) => {
        a.href = contactHref;
      });
      document.querySelectorAll('.receipt-actions a.btn:not(.gold)').forEach((a) => {
        a.href = waHref;
      });
      const btnGo = document.getElementById('qd-submit-link');
      if (btnGo) btnGo.href = contactHref;
    }
  });

  /* Ouverture de la modale du reçu complet depuis la barre flottante */
  const openReceiptBtn = document.getElementById('qd-open-receipt-btn');
  const closeReceiptBtn = document.getElementById('close-receipt-modal');

  if (openReceiptBtn && receiptModalBackdrop && modalReceiptBody) {
    openReceiptBtn.addEventListener('click', () => {
      modalReceiptBody.innerHTML = buildReceiptCardHTML('modal');
      receiptModalBackdrop.hidden = false;
    });
  }
  if (closeReceiptBtn && receiptModalBackdrop) {
    closeReceiptBtn.addEventListener('click', () => {
      receiptModalBackdrop.hidden = true;
    });
  }
  if (receiptModalBackdrop) {
    receiptModalBackdrop.addEventListener('click', (e) => {
      if (e.target === receiptModalBackdrop) {
        receiptModalBackdrop.hidden = true;
      }
    });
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
      toggleQuoteItem(quoteBtn.dataset.quoteKey, {
        prestation: quoteBtn.dataset.prestation,
        description: quoteBtn.dataset.description,
        tarif: quoteBtn.dataset.tarif,
        mode: quoteBtn.dataset.mode
      });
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
        prestation: 'Nouvelle prestation',
        description: 'Description de la prestation',
        tarif: '10 000 FCFA'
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
        mode: 'Sur devis',
        titre: 'Nouvelle catégorie',
        sousTitre: 'Description de cette catégorie de prestations.',
        note: '',
        conditions: [],
        lignes: [
          {
            prestation: 'Nouvelle prestation',
            description: "Détail de l'intervention",
            tarif: '15 000 FCFA'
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
      state.forfaits[pIdx].avantages = t.value
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);
    } else {
      state.forfaits[pIdx][f] = t.value;
    }
  });

  rootPlans.addEventListener('click', (e) => {
    const planQuoteBtn = e.target.closest('[data-plan-quote-key]');
    if (planQuoteBtn && !editMode) {
      toggleQuoteItem(planQuoteBtn.dataset.planQuoteKey, {
        prestation: planQuoteBtn.dataset.prestation,
        description: planQuoteBtn.dataset.description,
        tarif: planQuoteBtn.dataset.tarif,
        mode: planQuoteBtn.dataset.mode
      });
      return;
    }

    if (!editMode) return;
    if (e.target.closest('#btn-add-plan')) {
      state.forfaits.push({
        nom: 'Nouveau forfait',
        sousTitre: 'Description courte',
        prix: '75 000',
        unite: 'FCFA par mois',
        badge: '',
        star: false,
        avantages: ['Assistance incluse', 'Suivi régulier', 'Du lundi au samedi']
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
      renderAll();
    });
  });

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
    if (
      params.get('admin') === '1' ||
      params.get('edit') === '1' ||
      sessionStorage.getItem('bbrs_admin_pin')
    ) {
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
    const awsBase = (window.AWS_CONFIG && window.AWS_CONFIG.API_URL)
      ? window.AWS_CONFIG.API_URL.replace(/\/+$/, '')
      : '';
    const bearerTok = localStorage.getItem('bbrs_aws_session_token') || '';
    if (awsBase && bearerTok) {
      try {
        const r = await fetch(`${awsBase}/tarifs`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + bearerTok
          },
          body: JSON.stringify(state)
        });
        if (r.ok) {
          msg = 'Vos nouveaux tarifs sont enregistrés sur votre backend AWS.';
        }
      } catch (err) {}
    }

    if (typeof sb !== 'undefined' && sb) {
      try {
        const { error } = await sb
          .from('contenus')
          .upsert({ cle: 'grille_tarifs_json', valeur: JSON.stringify(state) });
        if (!error) {
          msg = 'Vos nouveaux tarifs sont enregistrés et mis en ligne.';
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
  syncFromBackend();
})();
