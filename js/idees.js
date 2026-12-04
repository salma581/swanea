// idees.js : carnet Instagram simple
//  - "À faire" : les idées à publier
//  - "Déjà publié" : ce qui a été publié, avec la date
//  - en haut : la dernière publication de chaque type

import { getIdees, addIdee, updateIdee, deleteIdee } from "./db.js";
import { aujourdhui, formatDate, esc, afficherErreur } from "./utils.js";

const TYPES = { stories: "Story", reels: "Réel", publications: "Publication", conseils: "Conseil" };

const form = document.getElementById("formIdee");
const aFaire = document.getElementById("aFaire");
const publiees = document.getElementById("publiees");
const voirPlus = document.getElementById("voirPlus");
const dernieres = document.getElementById("dernieres");

let idees = [];
let nbAffichees = 10;
let faitDemande = false;

form.elements.date.value = aujourdhui();

// "il y a 3 jours"
function ilYa(iso) {
  const jours = Math.round((new Date(aujourdhui()) - new Date(iso)) / 86400000);
  if (jours <= 0) return "aujourd'hui";
  if (jours === 1) return "hier";
  return `il y a ${jours} jours`;
}

const dateDe = i => i.datePrevue || "";
const nomType = t => TYPES[t] || t || "Autre";

function afficher() {
  // ---- dernière publication de chaque type ----
  dernieres.innerHTML = Object.entries(TYPES).map(([cle, nom]) => {
    const derniere = idees
      .filter(i => i.fait && i.type === cle && dateDe(i))
      .sort((a, b) => dateDe(b).localeCompare(dateDe(a)))[0];
    return `
      <div class="derniere">
        <strong>${nom}</strong>
        <span>${derniere ? ilYa(dateDe(derniere)) : "jamais"}</span>
      </div>`;
  }).join("");

  // ---- à faire ----
  const todo = idees.filter(i => !i.fait)
    .sort((a, b) => (dateDe(a) || "9999").localeCompare(dateDe(b) || "9999"));
  aFaire.innerHTML = todo.map(i => `
    <li data-id="${esc(i.id)}">
      <span class="tag">${esc(nomType(i.type))}</span>
      <span class="texte">${esc(i.titre)}${dateDe(i) ? ` <em>· ${formatDate(dateDe(i))}</em>` : ""}</span>
      <button class="btn petit" data-action="publier">✓ Publié</button>
      <button class="supprimer" data-action="supprimer" title="Supprimer">✕</button>
    </li>`).join("") || `<li class="vide">Rien à faire pour l'instant.</li>`;

  // ---- déjà publié ----
  const faites = idees.filter(i => i.fait)
    .sort((a, b) => dateDe(b).localeCompare(dateDe(a)));
  publiees.innerHTML = faites.slice(0, nbAffichees).map(i => `
    <li data-id="${esc(i.id)}">
      <span class="date">${formatDate(dateDe(i))}</span>
      <span class="tag">${esc(nomType(i.type))}</span>
      <span class="texte">${esc(i.titre)}</span>
      <button class="supprimer" data-action="supprimer" title="Supprimer">✕</button>
    </li>`).join("") || `<li class="vide">Aucune publication notée.</li>`;
  voirPlus.hidden = faites.length <= nbAffichees;
}

async function recharger() {
  idees = await getIdees();
  afficher();
}

// ---------- Ajouter ----------
form.querySelectorAll("button[data-fait]").forEach(b =>
  b.addEventListener("click", () => { faitDemande = b.dataset.fait === "true"; }));

form.addEventListener("submit", async e => {
  e.preventDefault();
  const f = form.elements;
  const date = f.date.value || (faitDemande ? aujourdhui() : "");
  try {
    const ref = await addIdee({ titre: f.titre.value.trim(), type: f.type.value, datePrevue: date, description: "", robeId: "" });
    if (faitDemande) await updateIdee(ref.id, { fait: true });
    f.titre.value = "";
    f.date.value = aujourdhui();
    await recharger();
  } catch (err) { afficherErreur(document.getElementById("message"), err); }
});

// ---------- Publié / supprimer ----------
document.querySelector("main").addEventListener("click", async e => {
  const b = e.target.closest("button[data-action]");
  if (!b) return;
  const id = b.closest("li").dataset.id;
  try {
    if (b.dataset.action === "publier") {
      await updateIdee(id, { fait: true, datePrevue: aujourdhui() });
    } else {
      if (!confirm("Supprimer cette ligne ?")) return;
      await deleteIdee(id);
    }
    await recharger();
  } catch (err) { afficherErreur(document.getElementById("message"), err); }
});

voirPlus.addEventListener("click", () => { nbAffichees += 20; afficher(); });

afficher();
try { await recharger(); }
catch (err) { afficherErreur(document.getElementById("message"), err); }
