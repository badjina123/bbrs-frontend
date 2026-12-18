/* ============================================================================
   MEDIAS.JS (v19) : Portfolio « Human Futuristic » & Illustrations Morphix
   Palette officielle mate : #111B35, #20365A, #58ABA8, #F4F5F0 et #9299E8
   ============================================================================ */

const MEDIAS_API = (window.AWS_CONFIG && window.AWS_CONFIG.API_URL) || '';

(function () {
  const MO = 1024 * 1024;
  const THEMES = [
    ['supervision', 'Supervision'],
    ['securite', 'Sécurité'],
    ['systemes', 'Systèmes'],
    ['reseaux', 'Réseaux'],
    ['sauvegarde', 'Sauvegarde']
  ];
  const LABEL = Object.fromEntries(THEMES);

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  const taille = (o) =>
    o >= MO ? (o / MO).toFixed(1) + ' Mo' : Math.max(1, Math.round(o / 1024)) + ' Ko';

  /* Illustrations originales « Morphix Connection » variées selon le projet */
  function morphixProjectSVG(num, category, headline, pills, variantIndex) {
    const geometries = [
      /* 0 : Courbe organique & orbites de supervision */
      `<circle cx="388" cy="112" r="76" stroke="#20365A" stroke-width="1.2"/>
       <circle cx="388" cy="112" r="46" stroke="#9299E8" stroke-opacity="0.34" stroke-width="1" stroke-dasharray="3 5"/>
       <path d="M18 206 C 120 198, 195 128, 312 134 C 378 138, 418 96, 468 74" fill="none" stroke="#58ABA8" stroke-opacity="0.58" stroke-width="1.4"/>
       <line x1="196" y1="158" x2="388" y2="112" stroke="#9299E8" stroke-opacity="0.35" stroke-width="1"/>
       <circle cx="196" cy="158" r="4" fill="#58ABA8"/>
       <circle cx="312" cy="134" r="3.5" fill="#9299E8"/>
       <circle cx="388" cy="112" r="5" fill="#58ABA8"/>`,

      /* 1 : Maillage géométrique & noeuds interconnectés */
      `<polygon points="356,56 436,102 404,178 316,158" fill="rgba(32,54,90,0.45)" stroke="#9299E8" stroke-opacity="0.32" stroke-width="1"/>
       <path d="M26 196 Q 168 134 316 158 T 462 88" fill="none" stroke="#20365A" stroke-width="1.6"/>
       <line x1="356" y1="56" x2="404" y2="178" stroke="#58ABA8" stroke-opacity="0.48" stroke-width="1.1" stroke-dasharray="4 4"/>
       <circle cx="356" cy="56" r="4" fill="#9299E8"/>
       <circle cx="436" cy="102" r="4.5" fill="#58ABA8"/>
       <circle cx="316" cy="158" r="3.5" fill="#58ABA8"/>`,

      /* 2 : Pont d'architecture & anneaux concentriques */
      `<path d="M290 194 A 86 86 0 0 1 446 118" fill="none" stroke="#9299E8" stroke-opacity="0.34" stroke-width="1.1"/>
       <path d="M318 196 A 56 56 0 0 1 424 142" fill="none" stroke="#58ABA8" stroke-opacity="0.55" stroke-width="1.4"/>
       <line x1="40" y1="184" x2="368" y2="132" stroke="#20365A" stroke-width="1.3"/>
       <rect x="363" y="127" width="9" height="9" rx="2" transform="rotate(45 367.5 131.5)" fill="#58ABA8"/>
       <circle cx="242" cy="152" r="4" fill="#9299E8"/>
       <circle cx="424" cy="142" r="3.5" fill="#F4F5F0"/>`,

      /* 3 : Topologie double flux & constellation calme */
      `<circle cx="348" cy="118" r="28" fill="rgba(32,54,90,0.55)" stroke="#58ABA8" stroke-opacity="0.48" stroke-width="1.2"/>
       <circle cx="424" cy="86" r="16" stroke="#9299E8" stroke-opacity="0.42" stroke-width="1.1"/>
       <line x1="373" y1="107" x2="409" y2="92" stroke="#F4F5F0" stroke-opacity="0.4" stroke-width="1.1"/>
       <path d="M24 198 C 138 190, 224 162, 322 126" fill="none" stroke="#58ABA8" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="4 5"/>
       <circle cx="348" cy="118" r="4" fill="#58ABA8"/>
       <circle cx="424" cy="86" r="3" fill="#9299E8"/>`
    ];

    const art = geometries[variantIndex % geometries.length];

    return `
      <svg viewBox="0 0 480 294" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
        <rect width="480" height="294" fill="#111B35"/>
        <circle cx="420" cy="54" r="128" fill="#20365A" fill-opacity="0.52"/>
        ${art}

        <text x="34" y="52" fill="#9299E8" font-family="'Inter', sans-serif" font-size="11.5" font-weight="500">${category}</text>
        <text x="444" y="56" text-anchor="end" fill="rgba(244,245,240,0.16)" font-family="'JetBrains Mono', monospace" font-size="26" font-weight="500">${num}</text>
        <text x="34" y="92" fill="#F4F5F0" font-family="'Manrope', sans-serif" font-size="19" font-weight="600">${headline}</text>

        ${pills
          .map(
            (p, idx) => `
          <g transform="translate(${34 + idx * 140}, 226)">
            <rect width="130" height="31" rx="15.5" fill="#20365A" stroke="rgba(146,153,232,0.26)"/>
            <circle cx="15" cy="15.5" r="3" fill="${idx % 2 === 0 ? '#58ABA8' : '#9299E8'}"/>
            <text x="25" y="19.5" fill="#F4F5F0" font-family="'Inter', sans-serif" font-size="10.8" font-weight="500">${p}</text>
          </g>
        `
          )
          .join('')}
      </svg>
    `;
  }

  const VITRINE_ITEMS = [
    {
      id: 'case-zabbix',
      genre: 'case',
      theme: 'supervision',
      titre: 'Supervision des serveurs avec Zabbix',
      desc: 'Suivi continu de la disponibilité des machines et de l’espace disque avec alertes préventives.',
      stack: 'Zabbix et Linux',
      etapes: [
        'Repérage des serveurs et équipements réseau à surveiller.',
        'Installation de Zabbix et liaison des hôtes cibles.',
        'Configuration des alertes automatiques pour prévenir toute coupure.'
      ],
      resultat: 'Les saturations de disque ou arrêts de service sont repérés avant de gêner les utilisateurs.',
      svg: morphixProjectSVG('01', 'Supervision IT', 'Zabbix & Alertes Réseau', ['Serveurs suivis', 'Espace disque', 'Alertes actives'], 0)
    },
    {
      id: 'case-splunk',
      genre: 'case',
      theme: 'supervision',
      titre: 'Centralisation et analyse avec Splunk',
      desc: 'Collecte et lecture structurée des journaux systèmes pour comprendre rapidement l’activité du parc.',
      stack: 'Splunk et journaux systèmes',
      etapes: [
        'Mise en place de Splunk et collecte des journaux Windows et Linux.',
        'Création de vues lisibles pour suivre l’activité et les erreurs.',
        'Configuration de recherches rapides sur les événements importants.'
      ],
      resultat: 'Une lecture claire de l’activité des machines pour diagnostiquer rapidement chaque anomalie.',
      svg: morphixProjectSVG('02', 'Journaux & analyse', 'Splunk & Suivi Système', ['Collecte logs', 'Recherche vive', 'Vues claires'], 1)
    },
    {
      id: 'case-wazuh',
      genre: 'case',
      theme: 'securite',
      titre: 'Surveillance de sécurité avec Wazuh',
      desc: 'Observation des événements de sécurité, des connexions sensibles et de l’intégrité des fichiers.',
      stack: 'Wazuh et sécurité système',
      etapes: [
        'Déploiement de Wazuh et connexion des postes Windows et serveurs Linux.',
        'Vérification de l’intégrité des fichiers sensibles et des accès.',
        'Suivi régulier des alertes de sécurité.'
      ],
      resultat: 'Toute activité inhabituelle sur les postes et serveurs est signalée rapidement.',
      svg: morphixProjectSVG('03', 'Sécurité système', 'Wazuh & Intégrité', ['Postes reliés', 'Fichiers suivis', 'Accès contrôlés'], 2)
    },
    {
      id: 'case-pfsense',
      genre: 'case',
      theme: 'securite',
      titre: 'Pare-feu pfSense et filtrage réseau',
      desc: 'Protection de l’accès Internet, structuration des flux internes et accompagnement sur VPN existant.',
      stack: 'pfSense et sécurité réseau',
      etapes: [
        'Installation et configuration des interfaces WAN et LAN sur pfSense.',
        'Mise en place des règles de filtrage adaptées à la structure.',
        'Validation du DNS, du DHCP et de l’accès distant VPN existant.'
      ],
      resultat: 'Un réseau local proprement protégé et plus serein au quotidien.',
      svg: morphixProjectSVG('04', 'Pare-feu réseau', 'pfSense & Flux Sécurisés', ['Filtrage WAN/LAN', 'DNS & DHCP', 'VPN vérifié'], 3)
    },
    {
      id: 'case-ad',
      genre: 'case',
      theme: 'systemes',
      titre: 'Windows Server et Active Directory',
      desc: 'Organisation des comptes utilisateurs, des groupes par service, des partages et des stratégies GPO.',
      stack: 'Windows Server et AD',
      etapes: [
        'Configuration du rôle Active Directory et structuration des unités.',
        'Création des comptes, des groupes et des permissions de partage.',
        'Application des stratégies GPO utiles aux postes de l’équipe.'
      ],
      resultat: 'Des accès clairs et ordonnés pour chaque collaborateur.',
      svg: morphixProjectSVG('05', 'Administration', 'Windows Server & AD', ['Comptes & groupes', 'Partages sûrs', 'Règles GPO'], 1)
    },
    {
      id: 'case-aws-lan',
      genre: 'case',
      theme: 'reseaux',
      titre: 'Réseau sur Cloud AWS vers infrastructure physique',
      desc: 'Déploiement et validation d’une architecture réseau sur AWS suivis de sa migration vers des équipements physiques.',
      stack: 'Cloud AWS et réseau local',
      etapes: [
        'Conception et tests d’adressage IP et de routage sur le Cloud AWS.',
        'Préparation méthodique de la bascule vers l’infrastructure physique.',
        'Vérification complète de la connectivité et rédaction des repères.'
      ],
      resultat: 'Une migration fluide du laboratoire cloud vers le réseau physique réel.',
      svg: morphixProjectSVG('06', 'Cloud & réseau', 'AWS vers Infra Physique', ['Topologie AWS', 'Plan IP / DNS', 'Migration LAN'], 2)
    },
    {
      id: 'case-backup',
      genre: 'case',
      theme: 'sauvegarde',
      titre: 'Sauvegarde planifiée de Windows Server',
      desc: 'Automatisation des sauvegardes régulières du serveur accompagnée d’un test concret de restauration.',
      stack: 'Windows Server Backup',
      etapes: [
        'Sélection des dossiers essentiels et de l’état système à protéger.',
        'Planification automatique en dehors des heures d’activité.',
        'Test réel de restauration pour vérifier la fiabilité.'
      ],
      resultat: 'Vos données importantes restent récupérables en toute confiance.',
      svg: morphixProjectSVG('07', 'Continuité', 'Sauvegarde Windows Server', ['Planification', 'État système', 'Restauration OK'], 0)
    }
  ];

  async function charger(cat) {
    if (!MEDIAS_API || MEDIAS_API.includes('xxxx.execute-api')) return [];
    try {
      const r = await fetch(`${MEDIAS_API}/fichiers?categorie=${encodeURIComponent(cat)}`);
      if (!r.ok) return [];
      const d = await r.json();
      return d.items || [];
    } catch (e) {
      return [];
    }
  }

  function carte(i) {
    const tag = i.theme ? `<span class="m-tag">${esc(LABEL[i.theme] || i.theme)}</span>` : '';

    if (i.genre === 'case') {
      return `
        <figure class="m-card is-visible">
          <div class="m-card-visual">${i.svg}</div>
          <figcaption>
            <b>${esc(i.titre)}</b>
            <p>${esc(i.desc)}</p>
            <button type="button" class="case-more-btn" data-open-case="${esc(i.id)}">
              Découvrir les étapes réalisées →
            </button>
            <div class="m-card-foot">
              ${tag}
              <span class="m-stack-mini">${esc(i.stack)}</span>
            </div>
          </figcaption>
        </figure>
      `;
    }

    const legende = `
      <figcaption>
        <b>${esc(i.titre)}</b>
        ${i.description ? `<p>${esc(i.description)}</p>` : ''}
        <div class="m-card-foot">${tag}</div>
      </figcaption>`;

    if (i.genre === 'image') {
      return `<figure class="m-card is-visible"><img src="${esc(i.url)}" alt="${esc(i.titre)}" loading="lazy">${legende}</figure>`;
    }
    if (i.genre === 'video') {
      return `<figure class="m-card is-visible"><video src="${esc(i.url)}" controls preload="metadata" playsinline></video>${legende}</figure>`;
    }
    return `
      <a class="m-doc" href="${esc(i.url)}" target="_blank" rel="noopener">
        <div class="doc-info">
          <span class="m-ext">${esc((i.ext || 'DOC').toUpperCase())}</span>
          <div class="doc-meta">
            <b>${esc(i.titre)}</b>
            <small>Télécharger (${taille(i.taille || 0)})</small>
          </div>
        </div>
        <span class="btn sm ghost">Ouvrir</span>
      </a>`;
  }

  function ensureCaseModal() {
    let backdrop = document.getElementById('case-modal-backdrop');
    if (backdrop) return backdrop;
    backdrop = document.createElement('div');
    backdrop.id = 'case-modal-backdrop';
    backdrop.className = 'bbrs-modal-backdrop';
    backdrop.hidden = true;
    backdrop.innerHTML = `
      <div class="bbrs-modal" role="dialog" aria-modal="true" aria-labelledby="case-modal-title">
        <div class="bbrs-modal-head">
          <div>
            <span class="eyebrow" id="case-modal-tag" style="margin-bottom:0.4rem">Projet du portfolio</span>
            <h3 id="case-modal-title" style="font-size:1.3rem"></h3>
          </div>
          <button type="button" class="bbrs-modal-close" aria-label="Fermer">✕</button>
        </div>
        <p id="case-modal-desc" style="margin-bottom:1.15rem"></p>
        <h4 style="font-size:0.92rem;margin-bottom:0.6rem">Étapes mises en œuvre :</h4>
        <ol id="case-modal-steps" style="padding-left:1.25rem;display:grid;gap:0.5rem;color:var(--text-secondary);margin-bottom:1.2rem"></ol>
        <div class="note" id="case-modal-res" style="margin-bottom:1.4rem"></div>
        <div style="display:flex;gap:0.65rem;flex-wrap:wrap">
          <a class="btn sm turquoise" id="case-modal-cta" href="intervention.html">Demander une mise en place similaire</a>
          <button type="button" class="btn sm ghost" data-close-case>Fermer</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('.bbrs-modal-close') || e.target.closest('[data-close-case]')) {
        backdrop.hidden = true;
      }
    });
    return backdrop;
  }

  async function portfolio(el) {
    const apiItems = await charger('portfolio');
    const items = apiItems.length ? [...apiItems, ...VITRINE_ITEMS] : VITRINE_ITEMS;
    let currentTheme = 'tous';
    let query = '';

    const compte = {};
    items.forEach((i) => {
      compte[i.theme] = (compte[i.theme] || 0) + 1;
    });

    const boutons = [
      ['tous', 'Tout voir', items.length],
      ...THEMES.map(([k, l]) => [k, l, compte[k] || 0]).filter(([, , n]) => n > 0)
    ];

    el.innerHTML = `
      <div class="portfolio-toolbar">
        <div class="m-filtres" role="group" aria-label="Filtrer par domaine">
          ${boutons
            .map(
              ([k, l, n], idx) =>
                `<button type="button" data-theme="${k}" aria-pressed="${idx === 0}">${l}<small>(${n})</small></button>`
            )
            .join('')}
        </div>
        <div class="portfolio-search-wrap">
          <input type="search" class="portfolio-search-input" placeholder="Filtrer par outil (Splunk, pfSense, AWS...)" aria-label="Filtrer les projets du portfolio">
        </div>
      </div>
      <div class="m-grid"></div>
      <p class="m-vide" hidden></p>
    `;

    const grille = el.querySelector('.m-grid');
    const vide = el.querySelector('.m-vide');
    const searchInput = el.querySelector('.portfolio-search-input');

    function afficher() {
      const q = query.trim().toLowerCase();
      const liste = items.filter((i) => {
        const matchTheme = currentTheme === 'tous' || i.theme === currentTheme;
        if (!matchTheme) return false;
        if (!q) return true;
        const hay = `${i.titre || ''} ${i.desc || ''} ${i.description || ''} ${i.stack || ''} ${i.theme || ''}`.toLowerCase();
        return hay.includes(q);
      });
      grille.innerHTML = liste.map(carte).join('');
      vide.hidden = liste.length > 0;
      vide.textContent = 'Aucun projet du portfolio ne correspond à votre filtre actuel.';
    }

    el.querySelectorAll('.m-filtres button').forEach((b) => {
      b.addEventListener('click', () => {
        el.querySelectorAll('.m-filtres button').forEach((x) =>
          x.setAttribute('aria-pressed', String(x === b))
        );
        currentTheme = b.dataset.theme;
        afficher();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        query = searchInput.value || '';
        afficher();
      });
    }

    el.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-case]');
      if (!btn) return;
      const found = VITRINE_ITEMS.find((x) => x.id === btn.dataset.openCase);
      if (!found) return;
      const modal = ensureCaseModal();
      document.getElementById('case-modal-tag').textContent = found.stack;
      document.getElementById('case-modal-title').textContent = found.titre;
      document.getElementById('case-modal-desc').textContent = found.desc;
      document.getElementById('case-modal-steps').innerHTML = found.etapes
        .map((s) => `<li>${esc(s)}</li>`)
        .join('');
      document.getElementById('case-modal-res').innerHTML =
        `<strong>Résultat obtenu :</strong> ${esc(found.resultat)}`;
      document.getElementById('case-modal-cta').href =
        `intervention.html?prestation=${encodeURIComponent(found.titre)}`;
      modal.hidden = false;
    });

    afficher();
  }

  async function documents(el) {
    el.classList.add('m-docs');
    const items = await charger('documents');
    if (items.length) {
      el.innerHTML = items.map(carte).join('');
    }
  }

  document.querySelectorAll('[data-medias]').forEach((el) => {
    if (el.dataset.medias === 'portfolio') portfolio(el);
    else if (el.dataset.medias === 'documents') documents(el);
  });
})();
