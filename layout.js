/* ============================================================================
   LAYOUT.JS
   Menu principal épuré, Pied de page et Animations fluides
   ============================================================================ */

(function () {
  const savedTheme = localStorage.getItem('bbrs_theme_v10') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  if (!document.querySelector('link[href^="theme.css"]')) {
    const th = document.createElement('link');
    th.rel = 'stylesheet';
    th.href = 'theme.css?v=10';
    document.head.appendChild(th);
  }

  /* Barre fine de progression au défilement */
  const prog = document.createElement('div');
  prog.className = 'scroll-progress';
  document.body.prepend(prog);

  const V = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const ICONS = {
    tools: V + '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    shield: V + '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    chip: V + '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
    cloud: V + '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>',
    frame: V + '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    tag: V + '<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>',
    mail: V + '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    server: V + '<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></svg>',
    network: V + '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/></svg>',
    activity: V + '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
    globe: V + '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
    check: V + '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    pin: V + '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    layers: V + '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    briefcase: V + '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    phone: V + '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    sun: V + '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: V + '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    menu: V + '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.32-1.66a11.86 11.86 0 0 0 5.74 1.46h.01c6.55 0 11.89-5.34 11.9-11.9a11.82 11.82 0 0 0-3.45-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.75.98 1-3.65-.24-.38a9.85 9.85 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.89 9.89Zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/></svg>'
  };

  window.ICONS = ICONS;
  window.ICON_LIST = ['server', 'activity', 'shield', 'network', 'tools', 'globe'];

  const PAGES = [
    ['index.html', 'Accueil'],
    ['apropos.html', 'À propos'],
    ['services.html', 'Services'],
    ['portfolio.html', 'Portfolio'],
    ['tarif.html', 'Tarifs'],
    ['documents.html', 'Documents'],
    ['intervention.html', 'Demander une intervention']
  ];

  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  /* En-tête propre sans numéro de téléphone en haut */
  const header = document.getElementById('site-header');
  if (header) {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    header.innerHTML = `
      <div class="nav">
        <a class="logo" href="index.html" aria-label="Accueil BBRS Morphix IT">
          <span class="logo-mark"><img src="image/logo.png?v=5" alt="Logo BBRS Morphix IT"></span>
          <span class="logo-text">
            <span class="logo-title">BBRS <b>MORPHIX</b> IT</span>
            <span class="logo-sub">IT Solutions</span>
          </span>
        </a>

        <ul class="menu" id="main-menu">
          ${PAGES.map(([h, t], i) => {
            const isCta = i === PAGES.length - 1;
            const isActive = h === here;
            return `<li><a href="${h}" class="${isActive ? 'on' : ''} ${isCta ? 'cta' : ''}">${t}</a></li>`;
          }).join('')}
        </ul>

        <div class="nav-actions">
          <button type="button" class="theme-btn" id="theme-toggle" aria-label="Changer le mode clair ou sombre" title="Mode clair ou sombre">
            ${currentTheme === 'dark' ? ICONS.sun : ICONS.moon}
          </button>
          <button type="button" class="burger" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="main-menu">
            ${ICONS.menu} <span>Menu</span>
          </button>
        </div>
      </div>
    `;

    const nav = header.querySelector('.nav');
    const burger = header.querySelector('.burger');
    const themeBtn = header.querySelector('#theme-toggle');

    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('open') && !nav.contains(e.target)) {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });

    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('bbrs_theme_v10', next);
      themeBtn.innerHTML = next === 'dark' ? ICONS.sun : ICONS.moon;
    });
  }

  /* Pied de page avec technologies maîtrisées et slogan officiel */
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML = `
      <div class="wrap foot-grid">
        <div class="foot-brand">
          <a class="foot-logo" href="index.html">
            <img src="image/logo.png?v=5" alt="Logo BBRS Morphix IT">
            <span class="foot-logo-txt">
              <strong>BBRS <b>MORPHIX</b> IT</strong>
              <small>IT Solutions</small>
            </span>
          </a>
          <p>Profil junior sérieux et motivé en administration systèmes, réseaux locaux, pare-feu pfSense et supervision informatique à Dakar et à distance. Ouverte aux stages, emplois et collaborations.</p>
          <div class="foot-stack" aria-label="Technologies maîtrisées">
            <span>Windows Server</span>
            <span>Sauvegarde Windows Server</span>
            <span>Active Directory</span>
            <span>Linux</span>
            <span>Zabbix</span>
            <span>Wazuh</span>
            <span>Splunk</span>
            <span>pfSense</span>
          </div>
        </div>

        <nav class="foot-col" aria-label="Navigation du site">
          <h4>Navigation</h4>
          <ul>
            ${PAGES.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}
          </ul>
        </nav>

        <div class="foot-col">
          <h4>Prestations</h4>
          <ul>
            <li><a href="services.html">Administration systèmes</a></li>
            <li><a href="services.html">Supervision Zabbix, Wazuh et Splunk</a></li>
            <li><a href="services.html">Réseaux locaux, VPN et pfSense</a></li>
            <li><a href="tarif.html#forfaits">Forfaits mensuels</a></li>
            <li><a href="apropos.html#opportunites">Stage, emploi et collaboration</a></li>
          </ul>
        </div>

        <div class="foot-col">
          <h4>Contact</h4>
          <ul class="contact">
            <li><span>E-mail</span><a href="mailto:bbrsmorphix@gmail.com">bbrsmorphix@gmail.com</a></li>
            <li><span>Téléphone</span><a href="tel:+221769758927">+221 76 975 89 27</a></li>
            <li><span>WhatsApp</span><a href="https://wa.me/221769758927" target="_blank" rel="noopener">Écrire sur WhatsApp</a></li>
            <li><span>Horaires</span>Du lundi au samedi de 8h à 18h</li>
            <li><span>Zone</span>Dakar au Sénégal et à distance</li>
          </ul>
        </div>
      </div>

      <div class="foot-bottom">
        <div class="wrap foot-bottom-inner">
          <span>© ${new Date().getFullYear()} BBRS Morphix IT Solutions. Tous droits réservés.</span>
          <span>« En informatique, on ne peut pas tout connaître, mais on peut tout apprendre. »</span>
        </div>
      </div>
    `;
  }

  /* Injection des icônes */
  document.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = ICONS[el.dataset.icon] || ICONS.chip;
  });

  /* Animations fluides au défilement */
  const autoRevealSelectors = [
    '.sec-head',
    '.tiles > *',
    '.tiles-2 > *',
    '.tiles-3 > *',
    '.cards > *',
    '.plans > *',
    '.metrics-grid > *',
    '.tl-step',
    '.faq-item',
    '.profile-card',
    '.founder-portrait-card',
    '.about-brand-panel',
    '.skill-card',
    '.commitment-banner',
    '.doc-stat-tile',
    '.wizard-shell',
    '.window',
    '.contact-box',
    '.side-photo-card',
    '.band-photo'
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
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -25px 0px' }
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => revealObs.observe(el));

    /* Compteurs animés */
    const countObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          countObs.unobserve(el);
          const target = parseInt(el.dataset.count, 10);
          const prefix = el.dataset.prefix || '';
          const suffix = el.dataset.suffix || '';
          if (isNaN(target)) return;
          const dur = 1100;
          const t0 = performance.now();
          (function step(now) {
            const p = Math.min(1, (now - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 4);
            const cur = Math.round(target * eased);
            el.textContent = prefix + cur.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + suffix;
            if (p < 1) requestAnimationFrame(step);
          })(t0);
        });
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll('[data-count]').forEach((el) => countObs.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
  }

  /* Ligne verticale animée des 5 étapes */
  const tlWrap = document.querySelector('.timeline-wrap');
  const tlFill = document.querySelector('.timeline-line-fill');
  const tlSteps = document.querySelectorAll('.tl-step');

  function onScrollUpdate() {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (docH > 0) {
      prog.style.width = `${Math.min(100, (window.scrollY / docH) * 100)}%`;
    }
    if (tlWrap && tlFill) {
      const rect = tlWrap.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.62;
      const pct = Math.max(0, Math.min(1, (triggerY - rect.top) / rect.height));
      tlFill.style.height = `${pct * 100}%`;
      tlSteps.forEach((st) => {
        const sRect = st.getBoundingClientRect();
        st.classList.toggle('active-step', sRect.top < triggerY);
      });
    }
  }

  window.addEventListener('scroll', onScrollUpdate, { passive: true });
  onScrollUpdate();
})();
