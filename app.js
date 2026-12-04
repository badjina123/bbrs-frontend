/* ============================================================================
   APP.JS
   Connexion Supabase, Assistant en 4 étapes, Onglets de services
   et Formulaire de demande en 3 étapes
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

const DEF_SERVICES = [
  "Windows Server et sauvegarde | Administration Windows Server, Active Directory (utilisateurs, groupes et GPO) et sauvegarde de Windows Server.",
  "Configuration du pare-feu pfSense et VPN | Installation et configuration du pare-feu pfSense pour protéger votre réseau et assistance sur VPN existant.",
  "Supervision Zabbix, Wazuh et Splunk | Mise en place de la supervision d'infrastructure avec Zabbix, suivi des alertes avec Wazuh et analyse avec Splunk.",
  "Systèmes Linux | Installation, configuration de base et assistance technique sur environnements Linux.",
  "Réseaux locaux et assistance au câblage | Raccordement de réseau local, diagnostic IP, DNS et DHCP, et participation en tant qu'assistante au câblage réseau.",
  "Postes de travail et sites web | Installation de Windows ou Linux sur site, logiciels, pilotes et création ou mise à jour de sites web vitrines."
].join('\n');

function afficherServices(texte) {
  const el = $('liste-services');
  if (!el) return;
  const icons = window.ICON_LIST || ['server', 'activity', 'shield', 'network', 'tools', 'globe'];
  const iconMap = window.ICONS || {};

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
      return `
        <article class="svc is-visible">
          <span class="svc-num">${num}</span>
          <div class="ic">${iconMap[icKey] || ''}</div>
          <h3>${esc(titre)}</h3>
          <p>${esc(desc)}</p>
          <a class="card-link" href="intervention.html?prestation=${encodeURIComponent(titre)}">Demander ce service</a>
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

    if ($('liste-portfolio')) {
      const { data: p } = await sb.from('portfolio').select('*').order('created_at', { ascending: false });
      if (p?.length) {
        $('liste-portfolio').hidden = false;
        $('liste-portfolio').innerHTML = p
          .map(
            (x) => `
            <figure class="m-card is-visible">
              <img src="${esc(x.image_url)}" alt="${esc(x.titre)}" loading="lazy">
              <figcaption>
                <b>${esc(x.titre)}</b>
                <p>${esc(x.description)}</p>
              </figcaption>
            </figure>`
          )
          .join('');
      }
    }

    if ($('liste-tarifs')) {
      const { data: t } = await sb.from('tarifs').select('*').order('ordre');
      if (t?.length) {
        $('liste-tarifs').innerHTML = t
          .map(
            (x) => `
            <article class="plan is-visible">
              <h3>${esc(x.nom)}</h3>
              <div class="big">${esc(x.prix)}</div>
              <p style="margin-bottom:1.2rem">${esc(x.description)}</p>
              <a class="btn sm ghost" href="intervention.html?prestation=${encodeURIComponent(x.nom)}">Choisir cette offre</a>
            </article>`
          )
          .join('');
      }
    }

    if ($('liste-docs')) {
      const { data: d } = await sb.from('documents').select('*').order('created_at', { ascending: false });
      if (d?.length) {
        $('liste-docs').innerHTML =
          '<h3 style="margin:2rem 0 1rem">Autres documents utiles</h3><div class="m-docs">' +
          d
            .map((x) => {
              const ext = (x.url.split('.').pop() || 'DOC').slice(0, 4).toUpperCase();
              return `
                <a class="m-doc" href="${esc(x.url)}" download>
                  <div class="doc-info">
                    <span class="m-ext">${esc(ext)}</span>
                    <div class="doc-meta">
                      <b>${esc(x.titre)}</b>
                      <small>Téléchargement direct</small>
                    </div>
                  </div>
                  <span class="btn sm ghost">Télécharger</span>
                </a>`;
            })
            .join('') +
          '</div>';
      }
    }
  } catch (e) {}
}

charger();

/* Onglets interactifs sur l'accueil */
(function initExplorerTabs() {
  const tabs = document.querySelectorAll('[data-exp-tab]');
  const panels = document.querySelectorAll('[data-exp-panel]');
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.expTab;
      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      panels.forEach((p) => p.classList.toggle('active', p.dataset.expPanel === target));
    });
  });
})();

/* Assistant guidé en 4 étapes sur l'accueil */
(function initDiagnosticWizard() {
  const wiz = $('diagnostic-wizard');
  if (!wiz) return;

  const state = {
    step: 1,
    profil: 'Petite entreprise (2 à 10 postes)',
    besoin: 'supervision',
    mode: 'À distance'
  };

  const RECOMMENDATIONS = {
    poste: {
      titre: 'Installation Windows ou Linux, logiciels et pilotes',
      desc: 'Installation complète de Windows ou Linux sur site, configuration de vos logiciels et installation des pilotes.',
      remotePrice: 'De 3 000 à 12 000 FCFA',
      sitePrice: 'De 3 000 à 15 000 FCFA',
      intlPrice: 'De 8 à 12 $ par heure',
      prestationParam: 'Installation Windows, logiciels ou pilotes'
    },
    reseau: {
      titre: 'Pare-feu pfSense, réseau local, VPN et assistance câblage',
      desc: 'Configuration du pare-feu pfSense, diagnostic IP, DNS et DHCP, VPN existant et participation en tant qu’assistante au câblage réseau.',
      remotePrice: 'De 5 000 à 20 000 FCFA',
      sitePrice: 'De 5 000 à 25 000 FCFA',
      intlPrice: 'De 8 à 12 $ par heure',
      prestationParam: 'Configuration du pare-feu (pfSense)'
    },
    serveur: {
      titre: 'Windows Server, sauvegarde Windows Server et Linux',
      desc: 'Gestion Active Directory et GPO, sauvegarde de Windows Server, ainsi qu’installation et assistance sur systèmes Linux.',
      remotePrice: 'De 5 000 à 20 000 FCFA',
      sitePrice: 'Sur devis selon votre installation',
      intlPrice: 'De 8 à 12 $ par heure',
      prestationParam: 'Administration et sauvegarde Windows Server ou Linux'
    },
    supervision: {
      titre: 'Supervision Zabbix, Wazuh, Splunk et sécurité pfSense',
      desc: 'Installation et configuration de la supervision avec Zabbix, Wazuh ou Splunk, pare-feu pfSense et protection de vos données.',
      remotePrice: 'De 15 000 à 30 000 FCFA',
      sitePrice: 'Sur devis personnalisé',
      intlPrice: 'De 10 à 12 $ par heure',
      prestationParam: 'Supervision Zabbix, Wazuh, Splunk et sécurité'
    },
    opportunite: {
      titre: 'Stage, emploi ou collaboration en entreprise',
      desc: 'Disponible pour rejoindre votre équipe informatique à Dakar ou à distance, avec sérieux, rigueur et envie constante d’apprendre.',
      remotePrice: 'Échange direct',
      sitePrice: 'Entretien sur place ou en ligne',
      intlPrice: 'Collaboration à distance',
      prestationParam: 'Proposition de stage, emploi ou collaboration'
    }
  };

  const stepTabs = wiz.querySelectorAll('[data-wstep-btn]');
  const panes = wiz.querySelectorAll('[data-wstep-pane]');

  function goStep(n) {
    state.step = n;
    stepTabs.forEach((btn) => {
      const s = Number(btn.dataset.wstepBtn);
      btn.classList.toggle('active', s === n);
      btn.classList.toggle('done', s < n);
    });
    panes.forEach((p) => {
      p.classList.toggle('active', Number(p.dataset.wstepPane) === n);
    });
    if (n === 4) renderResult();
  }

  function renderResult() {
    const rec = RECOMMENDATIONS[state.besoin] || RECOMMENDATIONS.supervision;
    let tarifEstime = rec.remotePrice;
    if (state.besoin === 'opportunite') {
      tarifEstime = 'Contact direct';
    } else if (state.profil.includes('hors Sénégal')) {
      tarifEstime = rec.intlPrice;
    } else if (state.mode.includes('Sur site')) {
      tarifEstime = rec.sitePrice;
    } else if (state.mode.includes('Forfait')) {
      tarifEstime = 'De 30 000 à 50 000 FCFA par mois';
    }

    $('wiz-res-title').textContent = rec.titre;
    $('wiz-res-desc').textContent = rec.desc;
    $('wiz-res-meta').textContent = `${state.profil}, formule ${state.mode.toLowerCase()}`;
    $('wiz-res-price').textContent = tarifEstime;

    const notePre = `${state.profil}, demande concernant : ${rec.titre}`;
    $('wiz-res-cta').href =
      `intervention.html?prestation=${encodeURIComponent(rec.prestationParam)}` +
      `&mode=${encodeURIComponent(state.mode)}` +
      `&contexte=${encodeURIComponent(notePre)}`;
  }

  stepTabs.forEach((btn) => {
    btn.addEventListener('click', () => goStep(Number(btn.dataset.wstepBtn)));
  });

  wiz.querySelectorAll('[data-wchoice]').forEach((choice) => {
    choice.addEventListener('click', () => {
      const field = choice.dataset.wfield;
      const val = choice.dataset.wchoice;
      state[field] = val;

      choice.parentElement.querySelectorAll('[data-wchoice]').forEach((sib) =>
        sib.classList.toggle('selected', sib === choice)
      );

      setTimeout(() => {
        if (state.step < 4) goStep(state.step + 1);
      }, 180);
    });
  });

  const resetBtn = $('wiz-restart');
  if (resetBtn) resetBtn.addEventListener('click', () => goStep(1));
})();

/* Formulaire en 3 étapes sur la page Intervention */
(function initInterventionForm() {
  const form = $('form-demande');
  if (!form) return;

  const fsBtns = document.querySelectorAll('[data-fstep-btn]');
  const fsPanes = document.querySelectorAll('[data-fstep-pane]');
  let curStep = 1;

  function showFormStep(n) {
    curStep = n;
    fsBtns.forEach((b) => {
      const s = Number(b.dataset.fstepBtn);
      b.classList.toggle('active', s === n);
      b.classList.toggle('done', s < n);
    });
    fsPanes.forEach((p) => {
      p.classList.toggle('active', Number(p.dataset.fstepPane) === n);
    });
  }

  fsBtns.forEach((b) => {
    b.addEventListener('click', () => showFormStep(Number(b.dataset.fstepBtn)));
  });

  document.querySelectorAll('[data-fnext]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.fnext);
      if (curStep === 2 && next === 3) {
        const msgInput = form.querySelector('[name="message"]');
        if (msgInput && !msgInput.value.trim()) {
          msgInput.focus();
          msgInput.reportValidity();
          return;
        }
      }
      showFormStep(next);
    });
  });

  const params = new URLSearchParams(location.search);
  const prestation = params.get('prestation');
  const mode = params.get('mode');
  const selection = params.get('selection');
  const contexte = params.get('contexte');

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
    if (selection) {
      msgArea.value =
        `Bonjour, je souhaite un devis pour les prestations suivantes :\n` +
        selection.split(', ').map((x) => `* ${x}`).join('\n') +
        `\n\nPrécisions : `;
      if (fsPanes.length) showFormStep(2);
    } else if (contexte) {
      msgArea.value = `${contexte}\n\nBonjour, voici mon besoin : `;
      if (fsPanes.length) showFormStep(2);
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const m = $('msg');
    const fd = new FormData(form);

    const nom = (fd.get('nom') || '').toString().trim();
    const email = (fd.get('email') || '').toString().trim();
    const telephone = (fd.get('telephone') || '').toString().trim();
    const prest = (fd.get('prestation') || '').toString().trim();
    const md = (fd.get('mode') || '').toString().trim();
    const messageBrut = (fd.get('message') || '').toString().trim();

    const precision = [
      prest ? `Objet : ${prest}` : '',
      md ? `Mode : ${md}` : ''
    ].filter(Boolean).join(', ');

    const messageComplet = precision ? `${precision}\n\n${messageBrut}` : messageBrut;

    if (sb) {
      m.innerHTML = `<div class="msg-box">Envoi de votre message en cours...</div>`;
      const { error } = await sb.from('demandes').insert({
        nom,
        email,
        telephone,
        message: messageComplet
      });

      if (!error) {
        m.innerHTML = `<div class="msg-box success"><strong>Votre message a bien été envoyé !</strong><br>Merci ${esc(nom)}. Je vous réponds très vite.</div>`;
        form.reset();
        return;
      }
    }

    /* Enregistrement également sur le backend local si actif */
    try {
      const resp = await fetch(((window.AWS_CONFIG && AWS_CONFIG.API_URL) || '') + '/demandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, email, telephone, prestation: prest, mode: md, message: messageComplet })
      });
      if (resp.ok) {
        const resumeWALocal = encodeURIComponent(
          `Bonjour BBRS Morphix IT,\n\nNom : ${nom}\nE-mail : ${email}\n` +
          (telephone ? `Téléphone : ${telephone}\n` : '') +
          (prest ? `Objet : ${prest}\n` : '') +
          (md ? `Mode : ${md}\n` : '') +
          `\nMessage :\n${messageBrut}`
        );
        m.innerHTML = `
          <div class="msg-box success">
            <strong>Votre message a bien été enregistré !</strong>
            <p style="margin:0.4rem 0 0.8rem;font-size:0.9rem">Merci ${esc(nom)}. Vous pouvez aussi doubler votre envoi directement sur WhatsApp si c'est urgent :</p>
            <a class="btn sm" href="https://wa.me/221769758927?text=${resumeWALocal}" target="_blank" rel="noopener">Continuer sur WhatsApp</a>
          </div>
        `;
        form.reset();
        return;
      }
    } catch (e) {}

    const resumeWA = encodeURIComponent(
      `Bonjour BBRS Morphix IT,\n\n` +
      `Nom : ${nom}\n` +
      `E-mail : ${email}\n` +
      (telephone ? `Téléphone : ${telephone}\n` : '') +
      (prest ? `Objet : ${prest}\n` : '') +
      (md ? `Mode : ${md}\n` : '') +
      `\nMessage :\n${messageBrut}`
    );
    const sujetMail = encodeURIComponent(`Contact BBRS Morphix IT : ${nom}`);

    m.innerHTML = `
      <div class="msg-box direct">
        <strong>Votre message est prêt à partir !</strong>
        <p style="margin:0.45rem 0 0.9rem;font-size:0.9rem">Cliquez sur le moyen de votre choix pour m'envoyer directement votre message :</p>
        <div style="display:flex;gap:0.65rem;flex-wrap:wrap">
          <a class="btn sm" href="https://wa.me/221769758927?text=${resumeWA}" target="_blank" rel="noopener">Envoyer sur WhatsApp</a>
          <a class="btn sm ghost" href="mailto:bbrsmorphix@gmail.com?subject=${sujetMail}&body=${resumeWA}">Envoyer par e-mail</a>
        </div>
      </div>
    `;
  });
})();
