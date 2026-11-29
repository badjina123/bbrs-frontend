/* Affiche sur le site les fichiers envoyés depuis l'administration.
   <div data-medias="portfolio"></div>  : réalisations avec filtres par catégorie
   <div data-medias="documents"></div>  : documents à télécharger */
const MEDIAS_API = "https://xxxx.execute-api.REGION.amazonaws.com";  // même adresse que API_URL

(function(){
  const MO = 1024 * 1024;
  const THEMES = [['supervision','Supervision'], ['cloud','Cloud'], ['securite','Sécurité'],
                  ['systemes','Systèmes'], ['sauvegarde','Sauvegarde']];
  const LABEL = Object.fromEntries(THEMES);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const taille = o => o >= MO ? (o / MO).toFixed(1) + ' Mo' : Math.max(1, Math.round(o / 1024)) + ' Ko';

  async function charger(cat){
    try{
      const r = await fetch(`${MEDIAS_API}/fichiers?categorie=${encodeURIComponent(cat)}`);
      if(!r.ok) return [];
      const d = await r.json();
      return d.items || [];
    }catch(e){ return []; }
  }

  function carte(i){
    const tag = i.theme ? `<br><span class="m-tag">${esc(LABEL[i.theme] || i.theme)}</span>` : '';
    const legende = `<figcaption><b>${esc(i.titre)}</b>${tag}</figcaption>`;
    if(i.genre === 'image')
      return `<figure class="m-card"><img src="${esc(i.url)}" alt="${esc(i.titre)}" loading="lazy">${legende}</figure>`;
    if(i.genre === 'video')
      return `<figure class="m-card"><video src="${esc(i.url)}" controls preload="metadata" playsinline></video>${legende}</figure>`;
    return `<a class="m-doc" href="${esc(i.url)}" target="_blank" rel="noopener">
      <span class="m-ext">${esc(i.ext.toUpperCase())}</span>
      <span><b>${esc(i.titre)}</b><small>Télécharger · ${taille(i.taille)}</small></span></a>`;
  }

  async function portfolio(el){
    const items = await charger('portfolio');
    const compte = {};
    items.forEach(i => { compte[i.theme] = (compte[i.theme] || 0) + 1; });

    const boutons = [['tous', 'Tous', items.length], ...THEMES.map(([k, l]) => [k, l, compte[k] || 0])];
    el.innerHTML = `<div class="m-filtres" role="group" aria-label="Catégories">
        ${boutons.map(([k, l, n], idx) =>
          `<button type="button" data-theme="${k}" aria-pressed="${idx === 0}">${l}<small>${n}</small></button>`).join('')}
      </div>
      <div class="m-grid"></div>
      <p class="m-vide" hidden></p>`;

    const grille = el.querySelector('.m-grid'), vide = el.querySelector('.m-vide');
    function afficher(theme){
      const liste = theme === 'tous' ? items : items.filter(i => i.theme === theme);
      grille.innerHTML = liste.map(carte).join('');
      vide.hidden = liste.length > 0;
      vide.textContent = items.length ? 'Aucune réalisation dans cette catégorie pour le moment.'
                                      : 'Les premières réalisations arrivent bientôt.';
    }
    el.querySelectorAll('.m-filtres button').forEach(b => b.onclick = () => {
      el.querySelectorAll('.m-filtres button').forEach(x => x.setAttribute('aria-pressed', x === b));
      afficher(b.dataset.theme);
    });
    afficher('tous');
  }

  async function documents(el){
    el.classList.add('m-docs');
    const items = await charger('documents');
    el.innerHTML = items.map(carte).join('');
  }

  document.querySelectorAll('[data-medias]').forEach(el => {
    if(el.dataset.medias === 'portfolio') portfolio(el);
    else if(el.dataset.medias === 'documents') documents(el);
  });
})();