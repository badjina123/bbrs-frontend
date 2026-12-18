/* ============================================================================
   APP.JS (v19) : Human Futuristic Design & Signature « Morphix Connection »
   Cartes variées aux détails subtils et formulaire relié au Cloud AWS
   ============================================================================ */

const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

let sb = null;
const isSupabaseConfigured =
  typeof SUPABASE_URL === 'string' &&
  typeof SUPABASE_KEY === 'string' &&
  SUPABASE_URL.startsWith('https://') &&
  !SUPABASE_URL.includes('VOTRE-PROJET') &&
  !SUPABASE_KEY.includes('VOTRE_CLE');

if (isSupabaseConfigured && typeof supabase !== 'undefined') {
  try {
    sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  } catch (e) {}
}

/* Textes naturels, clairs et chaleureux valorisant le savoir-faire sans exagération */
const DEF_SERVICES = [
  "Windows Server et sauvegarde | Organisation des comptes Active Directory, règles GPO utiles à l'équipe et sauvegarde planifiée avec test de restauration.",
  "Pare-feu pfSense et filtrage | Mise en place du pare-feu pfSense, structuration des règles de filtrage réseau et vérification de votre accès VPN existant.",
  "Supervision Zabbix, Wazuh et Splunk | Tableaux de suivi lisibles et alertes préventives pour repérer tôt une saturation ou une anomalie système.",
  "Systèmes Linux | Installation propre, configuration adaptée à vos usages et accompagnement pas à pas sur poste ou sur serveur.",
  "Réseau local et câblage | Raccordement des équipements, diagnostic de connectivité IP, DNS ou DHCP et appui concret au câblage réseau.",
  "Postes de travail et sites web | Préparation soignée des ordinateurs sur place (système, logiciels, pilotes) et création de sites vitrines clairs."
].join('\n');

const SERVICE_TAGS = [
  ['Windows Server', 'Active Directory', 'Sauvegarde'],
  ['pfSense', 'Filtrage réseau', 'VPN existant'],
  ['Zabbix', 'Wazuh', 'Splunk'],
  ['Linux', 'Poste et serveur', 'Assistance'],
  ['IP / DNS / DHCP', 'Réseau local', 'Câblage'],
  ['Postes Windows / Linux', 'Pilotes', 'Site vitrine']
];

function afficherServices(texte) {
  const el = $('liste-services');
  if (!el) return;
  const icons = window.ICON_LIST || ['server', 'shield', 'activity', 'chip', 'network', 'tools'];
  const iconMap = window.ICONS || {};
  const variants = window.SVC_CORNER_VARIANTS || [window.SVC_CORNER_SVG || ''];
  const arrowSvg = iconMap.arrow || '';

  el.innerHTML = texte
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l, i) => {
      const parts = l.split('|');
      const titre = (parts[0] || '').trim();
      const desc = (parts.slice(1).join('|') || '').trim();
      const icKey = icons[i % icons.length];
      const num = String(i + 1).padStart(2, '0');
      const tags = SERVICE_TAGS[i] || [];
      const cornerMotif = variants[i % variants.length] || '';
      return `
        <article class="svc is-visible">
          ${cornerMotif}
          <div class="svc-head-row">
            <div class="ic">${iconMap[icKey] || ''}</div>
            <span class="svc-num">${num}</span>
          </div>
          <h3>${esc(titre)}</h3>
          <p>${esc(desc)}</p>
          ${
            tags.length
              ? `<div class="card-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>`
              : ''
          }
          <div class="svc-actions-foot">
            <a class="card-link" href="intervention.html?prestation=${encodeURIComponent(titre)}">Échanger sur ce besoin ${arrowSvg}</a>
            <a class="svc-tarif-link" href="tarif.html">Voir tarif</a>
          </div>
        </article>
      `;
    })
    .join('');
}

afficherServices(DEF_SERVICES);

async function charger() {
  if (!sb) return;
  try {
    const { data: c } = await sb.from('contenus').select('*');
    const map = Object.fromEntries((c || []).map((r) => [r.cle, r.valeur]));

    document.querySelectorAll('[data-key]').forEach((el) => {
      if (map[el.dataset.key]) el.textContent = map[el.dataset.key];
    });

    document.querySelectorAll('[data-img]').forEach((el) => {
      const u = map[el.dataset.img];
      if (!u) return;
      if (el.tagName === 'IMG') el.src = u;
      else el.innerHTML = `<img src="${esc(u)}" alt="">`;
    });

    if (map.services_liste) afficherServices(map.services_liste);
  } catch (e) {}
}

charger();

/* Formulaire de contact sur intervention.html */
(function initInterventionForm() {
  const form = $('form-demande');
  if (!form) return;

  const params = new URLSearchParams(location.search);
  const prestation = params.get('prestation');
  const mode = params.get('mode');
  const selection = params.get('selection');
  const recu = params.get('recu');
  const contexte = params.get('contexte');
  const attachedBanner = $('receipt-attached-banner');

  if (prestation && $('champ-prestation')) {
    const sel = $('champ-prestation');
    let matched = false;
    Array.from(sel.options).forEach((opt) => {
      if (opt.value.toLowerCase() === prestation.toLowerCase()) {
        sel.value = opt.value;
        matched = true;
      }
    });
    if (!matched) {
      const customOpt = document.createElement('option');
      customOpt.value = prestation;
      customOpt.textContent = prestation;
      sel.prepend(customOpt);
      sel.value = prestation;
    }
  } else if (recu && $('champ-prestation')) {
    const sel = $('champ-prestation');
    const customOpt = document.createElement('option');
    customOpt.value = 'Validation de mon reçu de devis';
    customOpt.textContent = 'Validation de mon reçu de devis';
    sel.prepend(customOpt);
    sel.value = 'Validation de mon reçu de devis';
  }

  if (mode && $('champ-mode')) {
    const selMode = $('champ-mode');
    Array.from(selMode.options).forEach((opt) => {
      if (opt.value.toLowerCase().includes(mode.toLowerCase().slice(0, 8))) {
        selMode.value = opt.value;
      }
    });
  }

  const msgArea = form.querySelector('[name="message"]');
  if (msgArea) {
    if (recu) {
      if (attachedBanner) attachedBanner.hidden = false;
      msgArea.value =
        `Bonjour Reve, voici le reçu d'estimation que j'ai composé sur votre site :\n\n` +
        recu +
        `\n\nPrécisions complémentaires : `;
      msgArea.rows = 9;
      const nameMatch = recu.match(/Client \/ Structure : (.+)/);
      const nomInput = form.querySelector('[name="nom"]');
      if (nameMatch && nomInput && !nomInput.value) {
        nomInput.value = nameMatch[1].trim();
      }
    } else if (selection) {
      msgArea.value =
        `Bonjour Reve, voici les prestations qui m'intéressent :\n` +
        selection +
        `\n\nVoici quelques précisions sur mon besoin : `;
      msgArea.rows = 7;
    } else if (contexte === 'recrutement') {
      if ($('champ-prestation')) {
        $('champ-prestation').value = 'Proposition de stage, emploi ou collaboration';
      }
      if ($('champ-mode')) {
        $('champ-mode').value = 'Entretien ou échange';
      }
      msgArea.placeholder =
        "Bonjour Reve, nous aimerions échanger avec vous au sujet d'une opportunité au sein de notre équipe...";
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const m = $('msg');
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Envoi en cours...';
    if (m) {
      m.className = '';
      m.textContent = '';
    }

    const d = Object.fromEntries(new FormData(form));
    const payload = {
      nom: d.nom || '',
      email: d.email || '',
      telephone: d.telephone || '',
      prestation: `${d.prestation || 'Demande'} (${d.mode || 'À préciser'})`,
      message: d.message || ''
    };

    let sentOk = false;

    const awsBase =
      window.AWS_CONFIG && window.AWS_CONFIG.API_URL
        ? window.AWS_CONFIG.API_URL.replace(/\/+$/, '')
        : '';
    const apiCandidates = awsBase ? [`${awsBase}/demandes`, '/api/demandes'] : ['/api/demandes'];

    for (const endpoint of apiCandidates) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          sentOk = true;
          break;
        }
      } catch (err) {}
    }

    if (!sentOk && sb) {
      try {
        const { error } = await sb.from('demandes').insert([payload]);
        if (!error) sentOk = true;
      } catch (err) {}
    }

    btn.disabled = false;
    btn.textContent = originalText;

    if (sentOk) {
      if (m) {
        m.className = 'ok';
        m.textContent =
          'Merci beaucoup ! Votre message a bien été transmis. Je vous réponds personnellement très rapidement.';
      }
      form.reset();
      if (attachedBanner) attachedBanner.hidden = true;
    } else {
      const subject = encodeURIComponent(`[BBRS MORPHIX IT] ${payload.prestation} - ${payload.nom}`);
      const body = encodeURIComponent(
        `Nom : ${payload.nom}\nTéléphone : ${payload.telephone}\nE-mail : ${payload.email}\nSujet : ${payload.prestation}\n\nMessage :\n${payload.message}`
      );
      window.location.href = `mailto:bbrsmorphix@gmail.com?subject=${subject}&body=${body}`;
      if (m) {
        m.className = 'ok';
        m.textContent =
          'Votre messagerie vient de s’ouvrir avec votre texte préparé : cliquez sur Envoyer pour finaliser.';
      }
    }
  });
})();
