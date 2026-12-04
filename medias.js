/* ============================================================================
   MEDIAS.JS
   Portfolio avec filtres par catégorie et fenêtre de détail (Zabbix, Wazuh,
   Splunk, Windows Server, pfSense et Réseaux locaux)
   ============================================================================ */

const MEDIAS_API = (window.AWS_CONFIG && window.AWS_CONFIG.API_URL) || "";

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

  function diagramSVG(accent1, accent2, badge, lines) {
    const gid = 'g-' + badge.replace(/\W/g, '');
    return `
      <svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${accent1}" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="${accent2}" stop-opacity="0.10"/>
          </linearGradient>
        </defs>
        <rect width="480" height="300" fill="#141138"/>
        <circle cx="390" cy="60" r="125" fill="url(#${gid})"/>
        <rect x="26" y="26" width="428" height="248" rx="14" fill="#1F1A54" stroke="rgba(125,211,252,0.25)"/>
        <rect x="44" y="42" width="22" height="10" rx="5" fill="#38BDF8"/>
        <text x="76" y="51" fill="#E0F2FE" font-family="sans-serif" font-size="10.5" font-weight="600">BBRS MORPHIX IT</text>
        <text x="432" y="51" text-anchor="end" fill="#7DD3FC" font-family="sans-serif" font-size="11" font-weight="bold">${badge}</text>
        <line x1="26" y1="66" x2="454" y2="66" stroke="rgba(255,255,255,0.14)"/>
        ${lines
          .map(
            (l, idx) => `
          <rect x="46" y="${88 + idx * 42}" width="388" height="30" rx="8" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)"/>
          <circle cx="64" cy="${103 + idx * 42}" r="4" fill="${idx === 0 ? '#34D399' : '#38BDF8'}"/>
          <text x="80" y="${107 + idx * 42}" fill="#FFFFFF" font-family="monospace" font-size="11.5">${l[0]}</text>
          <text x="418" y="${107 + idx * 42}" text-anchor="end" fill="#BAE6FD" font-family="monospace" font-size="11">${l[1]}</text>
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
      desc: 'Suivi en direct de l’état des machines, de l’espace disque et de la disponibilité réseau avec alertes en cas d’anomalie.',
      stack: 'Zabbix et Linux',
      etapes: [
        'Repérage des serveurs et équipements réseau à surveiller.',
        'Installation de Zabbix et connexion des machines cibles.',
        'Configuration des alertes automatiques pour prévenir les coupures.'
      ],
      resultat: 'Les saturations de disque ou arrêts de service sont repérés avant de bloquer le travail.',
      svg: diagramSVG('#3B82F6', '#38BDF8', 'SUPERVISION ZABBIX', [
        ['Serveur Windows principal', 'EN LIGNE'],
        ['Équipements du réseau local', 'STABLES'],
        ['Espace disque des serveurs', 'DISQUE OK'],
        ['Envoi automatique des alertes', 'ACTIF']
      ])
    },
    {
      id: 'case-splunk',
      genre: 'case',
      theme: 'supervision',
      titre: 'Centralisation et supervision avec Splunk',
      desc: 'Collecte, recherche et visualisation claire des journaux systèmes et événements pour comprendre rapidement ce qui se passe sur le parc.',
      stack: 'Splunk et analyse de logs',
      etapes: [
        'Mise en place de Splunk et collecte des journaux des systèmes Windows et Linux.',
        'Création de tableaux de bord clairs pour suivre l’activité et les erreurs.',
        'Configuration de recherches et d’alertes sur les événements critiques.'
      ],
      resultat: 'Une vue claire sur l’activité des serveurs pour diagnostiquer rapidement la moindre anomalie.',
      svg: diagramSVG('#6366F1', '#38BDF8', 'SUPERVISION SPLUNK', [
        ['Collecte des journaux systèmes', 'EN DIRECT'],
        ['Tableaux de bord de suivi', 'ACTIFS'],
        ['Recherche rapide d’événements', 'INDEXÉE'],
        ['Alertes sur erreurs critiques', 'PRÊTES']
      ])
    },
    {
      id: 'case-wazuh',
      genre: 'case',
      theme: 'securite',
      titre: 'Surveillance de sécurité avec Wazuh',
      desc: 'Contrôle des événements de sécurité, des connexions anormales et de l’intégrité des fichiers sur les postes et les serveurs.',
      stack: 'Wazuh et sécurité système',
      etapes: [
        'Installation de Wazuh et liaison avec les postes Windows et systèmes Linux.',
        'Surveillance des fichiers importants et des connexions administrateur.',
        'Suivi des alertes de sécurité depuis l’interface centrale.'
      ],
      resultat: 'Toute activité inhabituelle sur les machines surveillées est signalée rapidement.',
      svg: diagramSVG('#10B981', '#60A5FA', 'SÉCURITÉ WAZUH', [
        ['Postes et serveurs reliés', 'PROTÉGÉS'],
        ['Surveillance des fichiers sensibles', 'ACTIVE'],
        ['Journal des connexions système', 'CONTRÔLÉ'],
        ['Alertes de sécurité centralisées', 'OK']
      ])
    },
    {
      id: 'case-pfsense',
      genre: 'case',
      theme: 'securite',
      titre: 'Pare-feu pfSense et configuration VPN',
      desc: 'Filtrage des flux réseau avec pfSense et assistance à la configuration d’accès VPN sécurisés pour travailler à distance.',
      stack: 'pfSense et VPN',
      etapes: [
        'Installation et paramétrage du pare-feu pfSense.',
        'Définition des règles de filtrage pour protéger le réseau local.',
        'Assistance à la configuration du VPN pour les accès distants.'
      ],
      resultat: 'Un réseau mieux protégé et un accès distant fiable pour les utilisateurs autorisés.',
      svg: diagramSVG('#2563EB', '#34D399', 'PARE-FEU PFSENSE', [
        ['Filtrage des accès réseau', 'ACTIF'],
        ['Règles du pare-feu pfSense', 'APPLIQUÉES'],
        ['Connexion VPN distante', 'CONFIGURÉE'],
        ['Protection du réseau local', 'EN PLACE']
      ])
    },
    {
      id: 'case-ad',
      genre: 'case',
      theme: 'systemes',
      titre: 'Administration Windows Server et Active Directory',
      desc: 'Création et gestion des comptes utilisateurs, des groupes de travail et des stratégies GPO pour structurer le parc informatique.',
      stack: 'Windows Server et Active Directory',
      etapes: [
        'Installation et configuration de Windows Server et Active Directory.',
        'Organisation des comptes utilisateurs et des groupes par service.',
        'Mise en place des stratégies GPO et vérification DNS et DHCP.'
      ],
      resultat: 'Une gestion propre et structurée des comptes et des droits d’accès en entreprise.',
      svg: diagramSVG('#4F46E5', '#38BDF8', 'WINDOWS SERVER', [
        ['Annuaire Active Directory', 'OPÉRATIONNEL'],
        ['Utilisateurs et groupes', 'ORGANISÉS'],
        ['Stratégies de groupe GPO', 'APPLIQUÉES'],
        ['Services DNS et DHCP', 'ACTIFS']
      ])
    },
    {
      id: 'case-lan',
      genre: 'case',
      theme: 'reseaux',
      titre: 'Réseau local et assistance au câblage',
      desc: 'Participation en tant qu’assistante à la mise en place du câblage, raccordement des postes sur le réseau local et diagnostic IP, DNS et DHCP.',
      stack: 'Réseau local et assistance câblage',
      etapes: [
        'Participation en tant qu’assistante au passage et au rangement des câbles réseau.',
        'Branchement et configuration des postes sur le réseau local.',
        'Tests de connectivité et vérification des paramètres IP, DNS et DHCP.'
      ],
      resultat: 'Des postes bien reliés sur le réseau local avec des paramètres IP vérifiés.',
      svg: diagramSVG('#38BDF8', '#34D399', 'RÉSEAU LOCAL', [
        ['Raccordement des postes', 'CONNECTÉ'],
        ['Assistance au câblage', 'SOIGNÉE'],
        ['Adressage IP, DNS et DHCP', 'VÉRIFIÉ'],
        ['Tests de connectivité', 'VALIDÉS']
      ])
    },
    {
      id: 'case-winbackup',
      genre: 'case',
      theme: 'sauvegarde',
      titre: 'Sauvegarde de Windows Server',
      desc: 'Mise en place, planification et test de restauration des sauvegardes sur Windows Server afin de protéger les dossiers et l’état du système.',
      stack: 'Sauvegarde Windows Server',
      etapes: [
        'Installation de la fonctionnalité Sauvegarde Windows Server.',
        'Configuration des sauvegardes régulières des volumes critiques et de l’état du système.',
        'Vérification et test de restauration pour garantir l’intégrité des données.'
      ],
      resultat: 'Les données et configurations importantes du serveur peuvent être restaurées sereinement en cas d’incident.',
      svg: diagramSVG('#6366F1', '#0EA5E9', 'SAUVEGARDE SERVEUR', [
        ['Fonctionnalité Windows Server Backup', 'INSTALLÉE'],
        ['Planification automatique', 'ACTIVE'],
        ['État du système et dossiers', 'SAUVEGARDÉS'],
        ['Test de restauration', 'VALIDÉ']
      ])
    }
  ];

  async function charger(cat) {
    if (!MEDIAS_API || MEDIAS_API.includes('xxxx.execute-api')) return [];
    try {
      const r = await fetch(`${MEDIAS_API}/${cat === "portfolio" ? "portfolio" : "fichiers?categorie=" + encodeURIComponent(cat)}`, { cache: "no-store" });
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
              Voir les étapes de réalisation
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
            <span class="eyebrow" id="case-modal-tag" style="margin-bottom:0.4rem">Réalisation</span>
            <h3 id="case-modal-title" style="font-size:1.35rem"></h3>
          </div>
          <button type="button" class="bbrs-modal-close" aria-label="Fermer">✕</button>
        </div>
        <p id="case-modal-desc" style="margin-bottom:1.25rem"></p>
        <h4 style="font-size:0.95rem;margin-bottom:0.65rem">Comment cette intervention est réalisée :</h4>
        <ol id="case-modal-steps" style="padding-left:1.25rem;display:grid;gap:0.55rem;color:var(--text-secondary);margin-bottom:1.3rem"></ol>
        <div class="note" id="case-modal-res" style="margin-bottom:1.5rem"></div>
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap">
          <a class="btn sm" id="case-modal-cta" href="intervention.html">Demander cette prestation</a>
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

    const compte = {};
    items.forEach((i) => {
      compte[i.theme] = (compte[i.theme] || 0) + 1;
    });

    const boutons = [
      ['tous', 'Tout voir', items.length],
      ...THEMES.map(([k, l]) => [k, l, compte[k] || 0]).filter(([, , n]) => n > 0)
    ];

    el.innerHTML = `
      <div class="m-filtres" role="group" aria-label="Catégories">
        ${boutons
          .map(
            ([k, l, n], idx) =>
              `<button type="button" data-theme="${k}" aria-pressed="${idx === 0}">${l}<small>(${n})</small></button>`
          )
          .join('')}
      </div>
      <div class="m-grid"></div>
      <p class="m-vide" hidden></p>
    `;

    const grille = el.querySelector('.m-grid');
    const vide = el.querySelector('.m-vide');

    function afficher(theme) {
      const liste = theme === 'tous' ? items : items.filter((i) => i.theme === theme);
      grille.innerHTML = liste.map(carte).join('');
      vide.hidden = liste.length > 0;
      vide.textContent = 'Aucune réalisation dans cette catégorie pour le moment.';
    }

    el.querySelectorAll('.m-filtres button').forEach((b) => {
      b.addEventListener('click', () => {
        el.querySelectorAll('.m-filtres button').forEach((x) =>
          x.setAttribute('aria-pressed', String(x === b))
        );
        afficher(b.dataset.theme);
      });
    });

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
        `<strong>Résultat concret :</strong> ${esc(found.resultat)}`;
      document.getElementById('case-modal-cta').href =
        `intervention.html?prestation=${encodeURIComponent(found.titre)}`;
      modal.hidden = false;
    });

    afficher('tous');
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
