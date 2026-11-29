const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sb = null;
try { sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY); } catch(e) { console.warn('Supabase non configuré'); }

const DEF_SERVICES = "Dépannage | Réparation et remise en route de votre matériel informatique.\nSécurité | Antivirus, sauvegardes et protection de vos données.\nRéseaux | Installation et réglage de votre Wi-Fi et de vos équipements.\nSites web | Création et mise à jour de votre site professionnel.";

function afficherServices(texte){
  const el = $('liste-services'); if(!el) return;
  el.innerHTML = texte.split('\n').filter(Boolean).map((l,i) => {
    const [t,d] = l.split('|');
    return `<article class="svc"><div class="ic">${ICONS[ICON_LIST[i % ICON_LIST.length]]}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`;
  }).join('');
}
afficherServices(DEF_SERVICES);   // affichés tout de suite, même sans base de données

async function charger(){
  if(!sb) return;
  try{
    const {data:c} = await sb.from('contenus').select('*');
    const map = Object.fromEntries((c||[]).map(r => [r.cle, r.valeur]));

    document.querySelectorAll('[data-key]').forEach(el => { if(map[el.dataset.key]) el.textContent = map[el.dataset.key]; });
    document.querySelectorAll('[data-img]').forEach(el => {
      const u = map[el.dataset.img]; if(!u) return;
      if(el.tagName === 'IMG') el.src = u;
      else el.innerHTML = `<img src="${esc(u)}" alt="">`;
    });
    if(map.services_liste) afficherServices(map.services_liste);

    if($('liste-portfolio')){
      const {data:p} = await sb.from('portfolio').select('*').order('created_at',{ascending:false});
      if(p?.length) $('liste-portfolio').innerHTML = p.map(x =>
        `<article class="work"><img src="${esc(x.image_url)}" alt="${esc(x.titre)}" loading="lazy"><div><h3>${esc(x.titre)}</h3><p>${esc(x.description)}</p></div></article>`).join('');
    }
    if($('liste-tarifs')){
      const {data:t} = await sb.from('tarifs').select('*').order('ordre');
      if(t?.length) $('liste-tarifs').innerHTML = t.map(x =>
        `<article class="tarif"><h3>${esc(x.nom)}</h3><div class="prix">${esc(x.prix)}</div><p>${esc(x.description)}</p></article>`).join('');
    }
    if($('liste-docs')){
      const {data:d} = await sb.from('documents').select('*').order('created_at',{ascending:false});
      if(d?.length) $('liste-docs').innerHTML = '<h2 style="margin-bottom:1rem">Documents à télécharger</h2>' +
        d.map(x => `<a href="${esc(x.url)}" download>${esc(x.titre)}</a>`).join('');
    }
  }catch(e){ console.error(e); }
}
charger();

/* formulaire de demande d'intervention */
const form = $('form-demande');
if(form) form.addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('msg');
  if(!sb){ m.textContent = "Le formulaire n'est pas encore connecté à la base de données."; return; }
  const {error} = await sb.from('demandes').insert(Object.fromEntries(new FormData(form)));
  m.textContent = error ? "L'envoi a échoué. Réessayez dans un instant." : "Demande envoyée. Je vous réponds rapidement.";
  if(!error) form.reset();
});