/* ============================================================================
   LAYOUT.JS (v19) : Human Futuristic Design & Signature « Morphix Connection »
   Palette mate : #111B35, #20365A, #58ABA8, #F4F5F0, #FFFFFF et #9299E8
   ============================================================================ */

(function () {
  const savedTheme = localStorage.getItem('bbrs_theme_v10') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  if (!document.querySelector('link[href^="theme.css"]')) {
    const th = document.createElement('link');
    th.rel = 'stylesheet';
    th.href = 'theme.css?v=33';
    document.head.appendChild(th);
  }

  /* Barre fine de progression au défilement */
  const prog = document.createElement('div');
  prog.className = 'scroll-progress';
  document.body.prepend(prog);

  /* Icônes cohérentes sur mesure (#58ABA8 Turquoise signature + #9299E8 discret) */
  const V = '<svg viewBox="0 0 28 28" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const V24 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';

  const ICONS = {
    shield:
      V +
      '<path d="M14 3.4 5.8 6.9v6.3c0 5.7 3.5 9.5 8.2 11.2 4.7-1.7 8.2-5.5 8.2-11.2V6.9L14 3.4Z" stroke="currentColor" stroke-width="1.65"/>' +
      '<path d="m10.6 14.2 2.3 2.3 4.7-4.8" stroke="#58ABA8" stroke-width="2"/>' +
      '<circle cx="14" cy="7.4" r="1.25" fill="#9299E8"/></svg>',

    server:
      V +
      '<rect x="4.2" y="4.8" width="19.6" height="7.2" rx="2.4" stroke="currentColor" stroke-width="1.65"/>' +
      '<rect x="4.2" y="16" width="19.6" height="7.2" rx="2.4" stroke="currentColor" stroke-width="1.65"/>' +
      '<circle cx="8.4" cy="8.4" r="1.35" fill="#58ABA8"/>' +
      '<circle cx="8.4" cy="19.6" r="1.35" fill="#9299E8"/>' +
      '<path d="M13.2 8.4h6.2M13.2 19.6h6.2" stroke="#58ABA8" stroke-width="1.65"/></svg>',

    activity:
      V +
      '<rect x="3.8" y="4.8" width="20.4" height="18.4" rx="4" stroke="currentColor" stroke-width="1.65"/>' +
      '<path d="M7 15.4h3.1l2.3-5 3.1 8 2.3-4.3H21" stroke="#58ABA8" stroke-width="1.95"/>' +
      '<circle cx="12.4" cy="10.4" r="1.3" fill="#9299E8"/></svg>',

    chip:
      V +
      '<rect x="6.8" y="6.8" width="14.4" height="14.4" rx="3" stroke="currentColor" stroke-width="1.65"/>' +
      '<rect x="10.6" y="10.6" width="6.8" height="6.8" rx="1.5" stroke="#58ABA8" stroke-width="1.65"/>' +
      '<path d="M11 3.8v3M17 3.8v3M11 21.2v3M17 21.2v3M3.8 11h3M3.8 17h3M21.2 11h3M21.2 17h3" stroke="currentColor" stroke-width="1.55"/></svg>',

    network:
      V +
      '<circle cx="14" cy="6.6" r="2.8" stroke="#58ABA8" stroke-width="1.75"/>' +
      '<circle cx="7" cy="20.4" r="2.6" stroke="currentColor" stroke-width="1.65"/>' +
      '<circle cx="21" cy="20.4" r="2.6" stroke="currentColor" stroke-width="1.65"/>' +
      '<path d="M14 9.5v4.2M14 13.7l-6 3.9M14 13.7l6 3.9" stroke="currentColor" stroke-width="1.6"/>' +
      '<circle cx="14" cy="13.7" r="1.6" fill="#9299E8"/></svg>',

    globe:
      V +
      '<circle cx="14" cy="14" r="9.6" stroke="currentColor" stroke-width="1.65"/>' +
      '<ellipse cx="14" cy="14" rx="4.2" ry="9.6" stroke="#58ABA8" stroke-width="1.6"/>' +
      '<path d="M4.8 14h18.4" stroke="currentColor" stroke-width="1.55"/></svg>',

    cloud:
      V +
      '<path d="M19.4 20.4H9.9A5.5 5.5 0 1 1 11 9.5a6.4 6.4 0 0 1 11.8 3.1 4 4 0 0 1-3.4 7.8Z" stroke="currentColor" stroke-width="1.65"/>' +
      '<path d="M11.6 16.2h5.2" stroke="#58ABA8" stroke-width="1.85"/></svg>',

    pin:
      V +
      '<path d="M20.8 12c0 5.4-6.8 11.6-6.8 11.6S7.2 17.4 7.2 12a6.8 6.8 0 0 1 13.6 0Z" stroke="currentColor" stroke-width="1.65"/>' +
      '<circle cx="14" cy="12" r="2.5" fill="#58ABA8"/></svg>',

    layers:
      V +
      '<polygon points="14 4.4 4.8 9 14 13.6 23.2 9 14 4.4" stroke="currentColor" stroke-width="1.65"/>' +
      '<polyline points="4.8 14 14 18.6 23.2 14" stroke="#58ABA8" stroke-width="1.75"/>' +
      '<polyline points="4.8 18.6 14 23.2 23.2 18.6" stroke="currentColor" stroke-width="1.65"/></svg>',

    tools:
      V +
      '<rect x="4.2" y="6.2" width="19.6" height="13.6" rx="2.5" stroke="currentColor" stroke-width="1.65"/>' +
      '<path d="M9.6 23.2h8.8M14 19.8v3.4" stroke="currentColor" stroke-width="1.65"/>' +
      '<path d="m11.3 13 2 2 3.7-3.9" stroke="#58ABA8" stroke-width="1.9"/></svg>',

    check: V24 + '<circle cx="12" cy="12" r="9.2" stroke="#58ABA8"/><path d="m8.8 12.2 2.2 2.2 4.4-4.5" stroke="#58ABA8"/></svg>',
    arrow: V24 + '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    mail: V24 + '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    phone: V24 + '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    clock: V24 + '<circle cx="12" cy="12" r="9"/><path d="M12 7.2V12l3.2 2" stroke="#58ABA8"/></svg>',
    pin24: V24 + '<path d="M19 10.5c0 5-7 10.5-7 10.5S5 15.5 5 10.5a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10.5" r="2.4" stroke="#58ABA8"/></svg>',
    doc: V24 + '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4" stroke="#58ABA8"/></svg>',
    receipt: V24 + '<path d="M6 3h12a1 1 0 0 1 1 1v16l-2.5-1.6L14 20l-2-1.6L10 20l-2.5-1.6L5 20V4a1 1 0 0 1 1-1Z"/><path d="M9 8.5h6M9 12.5h3.5" stroke="#58ABA8"/><circle cx="15" cy="12.5" r="1" fill="#58ABA8" stroke="none"/></svg>',
    sun: V24 + '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: V24 + '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    menu: V24 + '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    close: V24 + '<line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.32-1.66a11.86 11.86 0 0 0 5.74 1.46h.01c6.55 0 11.89-5.34 11.9-11.9a11.82 11.82 0 0 0-3.45-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.75.98 1-3.65-.24-.38a9.85 9.85 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.89 9.89Zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/></svg>'
  };

  /* 3 variantes du motif exclusif « Morphix Connection » pour éviter toute répétition */
  window.SVC_CORNER_VARIANTS = [
    `<svg class="svc-corner-motif" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M100 18C72 18 52 38 52 66" stroke="#20365A" stroke-opacity="0.16" stroke-width="1.1"/>
      <path d="M100 44C80 44 68 28 68 0" stroke="#9299E8" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="3 4"/>
      <circle cx="52" cy="66" r="4.5" stroke="#58ABA8" stroke-width="1.2"/>
      <circle cx="72" cy="24" r="2.2" fill="#58ABA8"/>
      <circle cx="84" cy="42" r="1.8" fill="#9299E8"/>
    </svg>`,
    `<svg class="svc-corner-motif" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="88" cy="14" r="34" stroke="#20365A" stroke-opacity="0.14" stroke-width="1"/>
      <circle cx="88" cy="14" r="54" stroke="#9299E8" stroke-opacity="0.24" stroke-width="1" stroke-dasharray="3 5"/>
      <line x1="42" y1="36" x2="72" y2="22" stroke="#58ABA8" stroke-opacity="0.45" stroke-width="1.1"/>
      <circle cx="42" cy="36" r="2.4" fill="#58ABA8"/>
      <rect x="69" y="19" width="5" height="5" rx="1" transform="rotate(45 71.5 21.5)" fill="#9299E8"/>
    </svg>`,
    `<svg class="svc-corner-motif" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M36 0C42 28 64 50 100 56" stroke="#20365A" stroke-opacity="0.15" stroke-width="1.1"/>
      <line x1="58" y1="18" x2="82" y2="42" stroke="#9299E8" stroke-opacity="0.34" stroke-width="1"/>
      <circle cx="58" cy="18" r="3.6" stroke="#9299E8" stroke-width="1.1"/>
      <circle cx="82" cy="42" r="2.3" fill="#58ABA8"/>
    </svg>`
  ];
  window.SVC_CORNER_SVG = window.SVC_CORNER_VARIANTS[0];

  window.ICONS = ICONS;
  window.ICON_LIST = ['server', 'shield', 'activity', 'chip', 'network', 'tools'];

  const PAGES = [
    ['index.html', 'Accueil'],
    ['apropos.html', 'À propos'],
    ['services.html', 'Services'],
    ['portfolio.html', 'Portfolio'],
    ['documents.html', 'Documents'],
    ['tarif.html', 'Tarifs'],
    ['intervention.html', 'Me contacter']
  ];

  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  const header = document.getElementById('site-header');
  if (header) {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    header.innerHTML = `
      <div class="nav">
        <a class="logo" href="index.html?v=33" aria-label="Accueil BBRS MORPHIX IT Solutions">
          <span class="logo-mark"><img src="image/logo.png?v=33" alt="Logo BBRS MORPHIX IT Solutions"></span>
          <span class="logo-text">
            <span class="logo-title">BBRS <b>MORPHIX</b> IT</span>
            <span class="logo-sub">Reve · Solutions IT</span>
          </span>
        </a>

        <ul class="menu" id="main-menu">
          ${PAGES.map(([h, t], i) => {
            const isCta = i === PAGES.length - 1;
            const isActive = h === here;
            return `<li><a href="${h}?v=33" class="${isActive ? 'on' : ''} ${isCta ? 'cta' : ''}">${t}</a></li>`;
          }).join('')}
        </ul>

        <div class="nav-actions">
          <button type="button" class="theme-btn" id="theme-toggle" aria-label="Changer le mode clair ou sombre" title="Mode clair ou sombre">
            ${currentTheme === 'dark' ? ICONS.sun : ICONS.moon}
          </button>
          <button type="button" class="burger" aria-label="Ouvrir ou fermer le menu" aria-expanded="false" aria-controls="main-menu">
            <span class="burger-ic">${ICONS.menu}</span>
            <span class="burger-lbl">Menu</span>
          </button>
        </div>
      </div>
    `;

    const nav = header.querySelector('.nav');
    const burger = header.querySelector('.burger');
    const burgerIc = header.querySelector('.burger-ic');
    const burgerLbl = header.querySelector('.burger-lbl');
    const themeBtn = header.querySelector('#theme-toggle');

    function setMenuOpen(open) {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      if (burgerIc) burgerIc.innerHTML = open ? ICONS.close : ICONS.menu;
      if (burgerLbl) burgerLbl.textContent = open ? 'Fermer' : 'Menu';
    }

    burger.addEventListener('click', () => {
      setMenuOpen(!nav.classList.contains('open'));
    });

    header.querySelectorAll('#main-menu a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('open') && !nav.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        setMenuOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080 && nav.classList.contains('open')) {
        setMenuOpen(false);
      }
    });

    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('bbrs_theme_v10', next);
      themeBtn.innerHTML = next === 'dark' ? ICONS.sun : ICONS.moon;
    });
  }

  const footer = document.getElementById('site-footer');
  if (footer) {
    const DOMAIN_ITEMS = [
      ['services.html', 'server', 'Serveurs Windows et Linux'],
      ['services.html', 'shield', 'Pare-feu pfSense et réseau local'],
      ['services.html', 'activity', 'Supervision Zabbix, Wazuh et Splunk'],
      ['documents.html', 'doc', 'Supports Word, PDF et notes'],
      ['tarif.html', 'receipt', 'Tarifs et reçu de devis']
    ];

    const SKILLS = [
      'Windows Server',
      'Sauvegarde Windows Server',
      'Active Directory',
      'Linux',
      'pfSense',
      'Zabbix',
      'Wazuh',
      'Splunk'
    ];

    footer.innerHTML = `
      <!-- Frise supérieure « Morphix Connection » : lignes fines, nœuds connectés et géométrie -->
      <div class="foot-morphix-crest" aria-hidden="true">
        <span class="foot-crest-line"></span>
        <svg class="foot-crest-node" viewBox="0 0 132 22" fill="none">
          <line x1="2" y1="11" x2="46" y2="11" stroke="#20365A" stroke-width="1.2"/>
          <line x1="86" y1="11" x2="130" y2="11" stroke="#20365A" stroke-width="1.2"/>
          <circle cx="20" cy="11" r="2.2" fill="#58ABA8" fill-opacity="0.72"/>
          <circle cx="66" cy="11" r="8" stroke="#20365A" stroke-width="1.2"/>
          <rect x="63" y="8" width="6" height="6" rx="1.2" transform="rotate(45 66 11)" fill="#58ABA8"/>
          <circle cx="112" cy="11" r="2.2" fill="#58ABA8" fill-opacity="0.72"/>
        </svg>
        <span class="foot-crest-line"></span>
      </div>

      <!-- Filigrane architectural « Morphix Connection » (#111B35, #20365A, #58ABA8) -->
      <div class="foot-morphix-bg" aria-hidden="true">
        <svg viewBox="0 0 1440 480" fill="none" preserveAspectRatio="xMidYMid slice">
          <path d="M-40 390 C 260 330, 520 430, 880 285 C 1120 188, 1280 215, 1490 120" stroke="#20365A" stroke-opacity="0.78" stroke-width="1.15"/>
          <path d="M920 38 C 1050 132, 1210 104, 1410 232" stroke="#58ABA8" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="4 6"/>
          <line x1="880" y1="285" x2="1085" y2="148" stroke="#20365A" stroke-width="1"/>
          <line x1="1085" y1="148" x2="1270" y2="188" stroke="#58ABA8" stroke-opacity="0.22" stroke-width="1"/>
          <circle cx="1085" cy="148" r="54" stroke="#20365A" stroke-opacity="0.85" stroke-width="1"/>
          <circle cx="1085" cy="148" r="22" stroke="#58ABA8" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="3 4"/>
          <circle cx="152" cy="112" r="68" stroke="#20365A" stroke-opacity="0.52" stroke-width="1"/>
          <circle cx="880" cy="285" r="3" fill="#58ABA8" fill-opacity="0.58"/>
          <circle cx="1085" cy="148" r="3.2" fill="#58ABA8" fill-opacity="0.68"/>
          <circle cx="1270" cy="188" r="2.5" fill="#58ABA8" fill-opacity="0.45"/>
          <rect x="444" y="362" width="6" height="6" rx="1.2" transform="rotate(45 447 365)" stroke="#58ABA8" stroke-opacity="0.42" stroke-width="1"/>
        </svg>
      </div>

      <div class="wrap foot-grid">
        <!-- 1. Identité affirmée de la marque & compétences techniques -->
        <div class="foot-brand">
          <a class="foot-logo" href="index.html?v=33" aria-label="Accueil BBRS MORPHIX IT Solutions">
            <span class="foot-logo-medallion">
              <svg class="foot-logo-orbit" viewBox="0 0 76 76" fill="none" aria-hidden="true">
                <circle cx="38" cy="38" r="35" stroke="#20365A" stroke-width="1.2"/>
                <path d="M38 3 A35 35 0 0 1 71 26" stroke="#58ABA8" stroke-width="1.4" stroke-linecap="round"/>
                <path d="M10 59 A35 35 0 0 0 38 73" stroke="#58ABA8" stroke-opacity="0.45" stroke-width="1.1" stroke-dasharray="3 4"/>
                <circle cx="71" cy="26" r="2.6" fill="#58ABA8"/>
                <circle cx="10" cy="59" r="2" fill="#58ABA8" fill-opacity="0.7"/>
              </svg>
              <img src="image/logo.png?v=33" alt="Logo BBRS MORPHIX IT Solutions">
            </span>
            <span class="foot-logo-txt">
              <strong class="foot-brand-name">BBRS <b>MORPHIX</b> IT <em>Solutions</em></strong>
              <small class="foot-brand-role"><i aria-hidden="true"></i>Reve · Réseaux &amp; Systèmes</small>
            </span>
          </a>

          <p class="foot-bio">J'aime aider les particuliers et les entreprises à trouver des solutions simples et fiables pour leur informatique, à Dakar comme à distance. Toujours curieuse d'apprendre, je suis aussi ouverte à un stage, un emploi ou un projet d'équipe.</p>

          <div class="foot-skills-wrap">
            <span class="foot-skills-label"><i aria-hidden="true"></i>Compétences techniques pratiquées</span>
            <div class="foot-stack" aria-label="Technologies pratiquées">
              ${SKILLS.map((s) => `<span class="foot-skill-tag"><i aria-hidden="true"></i>${s}</span>`).join('')}
            </div>
          </div>
        </div>

        <!-- 2. Navigation -->
        <nav class="foot-col foot-col-nav" aria-label="Navigation du site">
          <h4 class="foot-heading">
            <span>Navigation</span>
            <i class="foot-heading-rule" aria-hidden="true"></i>
          </h4>
          <ul class="foot-nav-list">
            ${PAGES.map(([h, t]) => {
              const isCurrent = h === here;
              return `<li>
                <a href="${h}?v=33" class="foot-nav-link${isCurrent ? ' is-current' : ''}"${isCurrent ? ' aria-current="page"' : ''}>
                  <span class="foot-link-node" aria-hidden="true"></span>
                  <span class="foot-link-label">${t}</span>
                </a>
              </li>`;
            }).join('')}
          </ul>
        </nav>

        <!-- 3. Domaines pratiqués avec icônes cohérentes -->
        <div class="foot-col foot-col-domains">
          <h4 class="foot-heading">
            <span>Domaines pratiqués</span>
            <i class="foot-heading-rule" aria-hidden="true"></i>
          </h4>
          <ul class="foot-domain-list">
            ${DOMAIN_ITEMS.map(([href, iconKey, label]) => `
              <li>
                <a href="${href}?v=33" class="foot-domain-link">
                  <span class="foot-domain-ic" aria-hidden="true">${ICONS[iconKey]}</span>
                  <span class="foot-link-label">${label}</span>
                  <span class="foot-domain-arrow" aria-hidden="true">→</span>
                </a>
              </li>
            `).join('')}
          </ul>
        </div>

        <!-- 4. Contact direct avec icônes dédiées -->
        <div class="foot-col foot-col-contact">
          <h4 class="foot-heading">
            <span>Contact direct</span>
            <i class="foot-heading-rule" aria-hidden="true"></i>
          </h4>
          <ul class="contact foot-contact-list">
            <li>
              <span class="foot-contact-ic" aria-hidden="true">${ICONS.whatsapp}</span>
              <div class="foot-contact-body">
                <span class="foot-contact-lbl">WhatsApp</span>
                <a href="https://wa.me/221769758927" target="_blank" rel="noopener">Écrire à Reve sur WhatsApp</a>
              </div>
            </li>
            <li>
              <span class="foot-contact-ic" aria-hidden="true">${ICONS.phone}</span>
              <div class="foot-contact-body">
                <span class="foot-contact-lbl">Téléphone</span>
                <a href="tel:+221769758927">+221 76 975 89 27</a>
              </div>
            </li>
            <li>
              <span class="foot-contact-ic" aria-hidden="true">${ICONS.mail}</span>
              <div class="foot-contact-body">
                <span class="foot-contact-lbl">E-mail</span>
                <a href="mailto:bbrsmorphix@gmail.com">bbrsmorphix@gmail.com</a>
              </div>
            </li>
            <li>
              <span class="foot-contact-ic is-static" aria-hidden="true">${ICONS.clock}</span>
              <div class="foot-contact-body">
                <span class="foot-contact-lbl">Disponibilité</span>
                <span class="foot-contact-val">Du lundi au samedi, de 8h à 18h</span>
              </div>
            </li>
            <li>
              <span class="foot-contact-ic is-static" aria-hidden="true">${ICONS.pin24}</span>
              <div class="foot-contact-body">
                <span class="foot-contact-lbl">Intervention</span>
                <span class="foot-contact-val">À Dakar et partout à distance</span>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <div class="foot-bottom">
        <div class="wrap">
          <div class="foot-bottom-inner">
            <span class="foot-copyright">© ${new Date().getFullYear()} <strong>BBRS MORPHIX IT Solutions</strong> · Reve.</span>
            <div class="foot-meta-nodes" aria-label="Pôles d'accompagnement">
              <span>Réseaux</span>
              <i aria-hidden="true"></i>
              <span>Systèmes</span>
              <i aria-hidden="true"></i>
              <span>Supervision</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  document.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = ICONS[el.dataset.icon] || ICONS.chip;
  });

  const autoRevealSelectors = [
    '.sec-head',
    '.sec-head-split',
    '.services-glide-showcase',
    '.svc-featured',
    '.services-bento-stack > *',
    '.discreet-sec-head',
    '.discreet-card',
    '.atelier-showcase > *',
    '.tiles-2 > *',
    '.tiles-3 > *',
    '.cards > *',
    '.plans > *',
    '.faq-item',
    '.skill-card',
    '.skills-pavilion',
    '.doc-stat-tile',
    '.process-strip'
  ];

  autoRevealSelectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, idx) => {
      if (!el.hasAttribute('data-reveal')) {
        el.setAttribute('data-reveal', 'up');
        el.style.transitionDelay = `${Math.min(idx % 4, 3) * 70}ms`;
      }
    });
  });

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            target.classList.add('is-visible');
            revealObs.unobserve(target);
            setTimeout(() => {
              target.removeAttribute('data-reveal');
              target.style.transitionDelay = '';
            }, 680);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -18px 0px' }
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => revealObs.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      el.classList.add('is-visible');
      el.removeAttribute('data-reveal');
      el.style.transitionDelay = '';
    });
  }

  // Carrousel étape par étape ("information par information") du parcours & compétences
  document.querySelectorAll('[data-ps-deck]').forEach((deck) => {
    const tabs = Array.from(deck.querySelectorAll('[data-ps-tab]'));
    const slides = Array.from(deck.querySelectorAll('[data-ps-slide]'));
    const counter = deck.querySelector('[data-ps-counter]');
    const prevBtn = deck.querySelector('[data-ps-prev]');
    const nextBtn = deck.querySelector('[data-ps-next]');
    const progressEl = deck.querySelector('[data-ps-progress]');
    if (!slides.length) return;

    const total = slides.length;
    const STEP_MS = 6500;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let activeIdx = 0;
    let paused = false;
    let elapsed = 0;
    let lastTs = performance.now();

    function showSlide(nextIdx) {
      activeIdx = ((nextIdx % total) + total) % total;
      elapsed = 0;
      slides.forEach((sl, idx) => {
        const isCurrent = idx === activeIdx;
        sl.classList.toggle('is-active', isCurrent);
        sl.hidden = !isCurrent;
      });
      tabs.forEach((tb, idx) => {
        const isCurrent = idx === activeIdx;
        tb.classList.toggle('is-active', isCurrent);
        tb.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
      if (counter) {
        const cur = String(activeIdx + 1).padStart(2, '0');
        const tot = String(total).padStart(2, '0');
        counter.textContent = `${cur} / ${tot}`;
      }
      if (progressEl) {
        progressEl.style.width = '0%';
      }
    }

    tabs.forEach((tb, idx) => {
      tb.addEventListener('click', () => showSlide(idx));
    });
    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(activeIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(activeIdx + 1));

    deck.addEventListener('mouseenter', () => { paused = true; });
    deck.addEventListener('mouseleave', () => { paused = false; lastTs = performance.now(); });
    deck.addEventListener('focusin', () => { paused = true; });
    deck.addEventListener('focusout', () => { paused = false; lastTs = performance.now(); });

    let touchStartX = 0;
    deck.addEventListener('touchstart', (e) => {
      paused = true;
      if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    deck.addEventListener('touchend', (e) => {
      if (e.changedTouches && e.changedTouches[0] && touchStartX) {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 45) {
          showSlide(dx < 0 ? activeIdx + 1 : activeIdx - 1);
        }
      }
      touchStartX = 0;
      setTimeout(() => { paused = false; lastTs = performance.now(); }, 1500);
    }, { passive: true });

    if (!reduceMotion) {
      function tick(now) {
        const dt = Math.min(120, Math.max(0, now - lastTs));
        lastTs = now;
        if (!paused && !document.hidden) {
          elapsed += dt;
          if (progressEl) {
            progressEl.style.width = `${Math.min(100, (elapsed / STEP_MS) * 100)}%`;
          }
          if (elapsed >= STEP_MS) {
            showSlide(activeIdx + 1);
          }
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  });

  function onScrollUpdate() {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (docH > 0) {
      prog.style.width = `${Math.min(100, (window.scrollY / docH) * 100)}%`;
    }
  }

  window.addEventListener('scroll', onScrollUpdate, { passive: true });
  onScrollUpdate();
})();
