/* Menu, bas de page, illustrations, thème et animation du terminal (partagés par toutes les pages) */
const PAGES = [
  ["index.html","Accueil"],["apropos.html","À propos de moi"],["services.html","Services"],
  ["portfolio.html","Portfolio"],["tarif.html","Tarif"],["intervention.html","Demander une intervention"]
];
const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
const pageName = here.replace('.html','');

/* ---------- charge le thème bleu nuit (theme.css) après les autres styles ---------- */
const th = document.createElement('link');
th.rel = 'stylesheet'; th.href = 'theme.css';
document.head.appendChild(th);

/* ---------- petites icônes (affichées si une illustration est absente) ---------- */
const S = '<svg viewBox="0 0 64 64" fill="none" stroke="#0C1B45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const ICONS = {
  tools: S+'<path d="M40 8a14 14 0 0 0-12 20L10 46a6 6 0 0 0 8 8l18-18a14 14 0 0 0 20-12l-9 5-7-2-2-7 5-9z" fill="#F7B79B"/></svg>',
  shield: S+'<path d="M32 7l20 7v16c0 14-9 22-20 27C21 52 12 44 12 30V14z" fill="#B9C9FF"/><path d="M23 32l7 7 12-14"/></svg>',
  chip: S+'<rect x="16" y="16" width="32" height="32" rx="6" fill="#9BE3F7"/><rect x="25" y="25" width="14" height="14" rx="3" fill="#fff"/><path d="M24 8v8M32 8v8M40 8v8M24 48v8M32 48v8M40 48v8M8 24h8M8 32h8M8 40h8M48 24h8M48 32h8M48 40h8"/></svg>',
  cloud: S+'<path d="M18 46a10 10 0 0 1-1-20 14 14 0 0 1 27-3 11 11 0 0 1 2 23z" fill="#DCE5F8"/><path d="M26 36l6-6 6 6M32 30v14"/></svg>',
  frame: S+'<rect x="8" y="12" width="48" height="40" rx="6" fill="#fff"/><path d="M12 48l12-14 10 10 8-8 10 12z" fill="#F7B79B"/><circle cx="44" cy="24" r="4" fill="#FFD166"/></svg>',
  tag: S+'<path d="M8 32V12a4 4 0 0 1 4-4h20l24 24-24 24z" fill="#FFD166"/><circle cx="20" cy="20" r="4" fill="#fff"/></svg>',
  mail: S+'<rect x="8" y="14" width="48" height="36" rx="6" fill="#fff"/><path d="M10 18l22 18 22-18"/></svg>'
};
const ICON_LIST = ['tools','shield','chip','cloud'];

/* ---------- styles propres aux images ---------- */
const st = document.createElement('style');
st.textContent = `
.slot img{width:100%;height:100%;object-fit:contain;display:block}
.mascot.slot img{width:96%;height:auto;max-height:100%}
.mascot:not(.has-img) svg{width:52%}
/* photo d'accueil : cadre qui se déforme doucement */
.mascot.photo img{width:88%;height:auto;aspect-ratio:1/1;object-fit:cover;border:3px solid #0C1B45;
  box-shadow:10px 10px 0 #F08A5D;animation:morph 10s ease-in-out infinite}
.stage:has(.mascot.photo) .blob{opacity:.55}
.bowl-big{aspect-ratio:1/1;display:grid;place-items:center}
.bowl-big:not(.has-img) svg{width:55%}
.doodle.has-img img{width:112%;height:112%;max-width:none}
`;
document.head.appendChild(st);

/* Cherche l'image dans l'ordre. Sinon garde l'icône de secours. */
function slot(el, name, fallbackHTML){
  el.classList.add('slot');
  if (fallbackHTML) el.innerHTML = fallbackHTML;
  const noms = [];
  if (name === 'accueil') {
    // votre photo d'accueil (nom « accuel » ou « accueil », .jpeg ou .jpg)
    ['accuel','accueil'].forEach(n => ['jpeg','jpg','png'].forEach(e => noms.push(`image/${n}.${e}`)));
  }
  ['png','jpg','jpeg','svg'].forEach(e => noms.push(`image/illus-${name}.${e}`));
  (function essai(i){
    if (i >= noms.length) return;
    const im = new Image(); im.alt = name === 'accueil' ? 'BBRS_Morphix-it, services informatiques' : '';
    im.onload = () => {
      el.innerHTML = ''; el.appendChild(im); el.classList.add('has-img');
      if (name === 'accueil' && /accu[e]?il\.(jpe?g|png)$/.test(im.src)) el.classList.add('photo');
    };
    im.onerror = () => essai(i + 1);
    im.src = noms[i];
  })(0);
}

/* ---------- menu ---------- */
const header = document.getElementById('site-header');
if (header) {
  header.innerHTML = `<div class="nav">
    <a class="logo" href="index.html"><img src="image/logo.png" alt="">BBRS_<b>Morphix</b>-it</a>
    <button class="burger" aria-label="Ouvrir le menu" aria-expanded="false">Menu</button>
    <ul class="menu">${PAGES.map(([h,t],i) =>
      `<li><a href="${h}" class="${h===here?'on':''} ${i===5?'cta':''}">${t}</a></li>`).join('')}</ul>
  </div>`;
  const nav = header.querySelector('.nav'), b = header.querySelector('.burger');
  b.onclick = () => { const o = nav.classList.toggle('open'); b.setAttribute('aria-expanded', o); };
}

/* ---------- bas de page avec coordonnées ---------- */
const footer = document.getElementById('site-footer');
if (footer) footer.innerHTML = `
<div class="wrap foot-grid">
  <div class="foot-brand">
    <a class="foot-logo" href="index.html"><img src="image/logo.png" alt="">BBRS_<b>Morphix</b>-it</a>
    <p>Dépannage, réseaux et sécurité informatique, sur site ou à distance.</p>
  </div>
  <nav class="foot-col" aria-label="Pages du site">
    <h4>Navigation</h4>
    <ul>${PAGES.map(([h,t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
  </nav>
  <div class="foot-col">
    <h4>Contact</h4>
    <ul class="contact">
      <li><span>E-mail</span><a href="mailto:bbrsmorphix@gmail.com">bbrsmorphix@gmail.com</a></li>
      <li><span>Téléphone</span><a href="tel:+221769758927">+221 76 975 89 27</a></li>
      <li><span>WhatsApp</span><a href="https://wa.me/221769758927" target="_blank" rel="noopener">Écrire sur WhatsApp</a></li>
      <li><span>Zone</span>Dakar, Sénégal</li>
    </ul>
  </div>
</div>
<div class="foot-bottom"><div class="wrap">© ${new Date().getFullYear()} BBRS_Morphix-it. Tous droits réservés.</div></div>`;

/* ---------- accueil : petit badge avec le logo ---------- */
if (pageName === 'index') {
  const col = document.querySelector('.hero-grid > div');
  if (col) col.insertAdjacentHTML('afterbegin',
    '<div class="hero-brand"><img src="image/logo.png" alt="Logo BBRS Morphix IT Solutions"><span>BBRS_Morphix-it<small>IT Solutions</small></span></div>');
}

/* ---------- page Tarif : la présentatrice (image/tenir.jpeg) ---------- */
if (pageName === 'tarif') {
  const grid = document.querySelector('.pagehead .ph-grid');
  const noms = ['tenir.jpeg','tenir.jpg','tenir.png'];
  (function essai(i){
    if (!grid || i >= noms.length) return;
    const im = new Image(); im.alt = 'Présentation des tarifs BBRS_Morphix-it';
    im.onload = () => {
      const fig = document.createElement('figure'); fig.className = 'presenter'; fig.appendChild(im);
      const ancien = grid.querySelector('.stage'); if (ancien) ancien.remove();
      grid.prepend(fig); document.body.classList.add('has-presenter');
    };
    im.onerror = () => essai(i + 1);
    im.src = 'image/' + noms[i];
  })(0);
}

/* ---------- icônes et illustrations ---------- */
document.querySelectorAll('[data-icon]').forEach(el => {
  const icone = ICONS[el.dataset.icon] || '';
  if (el.classList.contains('doodle')) slot(el, pageName, icone);   // en-têtes de page
  else el.innerHTML = icone;
});
document.querySelectorAll('[data-slot]').forEach(el =>
  slot(el, el.dataset.slot, ICONS[el.dataset.fallback] || ''));

/* ---------- animation « terminal » (inutilisée si la page n'en a plus) ---------- */
document.querySelectorAll('[data-type]').forEach(el => {
  const text = el.dataset.type.split('|').join('\n');
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = text; return; }
  const cur = document.createElement('span'); cur.className = 'cur';
  let i = 0;
  (function tick(){
    el.textContent = text.slice(0, i); el.appendChild(cur);
    if (i++ < text.length) setTimeout(tick, text[i-1] === '\n' ? 380 : 32);
  })();
});