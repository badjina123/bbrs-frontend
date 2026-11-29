const API_URL = "https://56gt2wqpti.execute-api.eu-north-1.amazonaws.com";

const statut = document.getElementById("docs-statut");
const liste = document.getElementById("docs-liste");

function nomAffiche(cle) {
  return cle.replace(/^docs\/\d+-/, "");
}

function taille(octets) {
  if (octets < 1024) return octets + " o";
  if (octets < 1048576) return (octets / 1024).toFixed(1) + " Ko";
  return (octets / 1048576).toFixed(1) + " Mo";
}

async function telecharger(cle) {
  try {
    const r = await fetch(API_URL + "/download-url?key=" + encodeURIComponent(cle));
    if (!r.ok) throw new Error("HTTP " + r.status);
    const { url } = await r.json();
    window.location.href = url;
  } catch (e) {
    alert("Téléchargement impossible pour le moment.");
  }
}

async function charger() {
  try {
    const r = await fetch(API_URL + "/documents");
    if (!r.ok) throw new Error("HTTP " + r.status);
    const docs = (await r.json()).filter(d => d.key !== "docs/");
    if (docs.length === 0) {
      statut.textContent = "Aucun document pour le moment.";
      return;
    }
    statut.hidden = true;
    docs.forEach(d => {
      const li = document.createElement("li");
      li.textContent = nomAffiche(d.key) + " (" + taille(d.size) + ") ";
      const bouton = document.createElement("button");
      bouton.className = "btn";
      bouton.textContent = "Télécharger";
      bouton.addEventListener("click", () => telecharger(d.key));
      li.appendChild(bouton);
      liste.appendChild(li);
    });
  } catch (e) {
    statut.textContent = "Impossible de charger les documents.";
  }
}

charger();