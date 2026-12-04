// idees.js : "Mes idées" de stories / publications / réels, partagées via Firebase

import { getIdees, addIdee, updateIdee, deleteIdee, getRobes, getRobesLocales } from "./db.js";
import { formatDate, aujourdhui, esc } from "./utils.js";

const form = document.getElementById("formIdee");
const conteneur = document.getElementById("mesIdees");
const message = document.getElementById("ideeMessage");
const filtres = document.getElementById("mesFiltres");
const selectRobe = document.getElementById("selectRobeIdee");

const TYPES = {
  stories: "Story", reels: "Réel", publications: "Publication",
  conseils: "Conseil", coulisses: "Coulisses"
};

let idees = [];
let robes = getRobesLocales();
let filtre = "afaire";

function remplirRobes() {
  selectRobe.innerHTML = `<option value="">Robe (optionnel)</option>` +
    robes.map(r => `<option value="${esc(r.id)}">${esc(r.nom)}</option>`).join("");
}

function afficher() {
  const jour = aujourdhui();
  const visibles = idees.filter(i =>
    filtre === "toutes" || (filtre === "faites" ? i.fait : !i.fait));

  conteneur.innerHTML = visibles.map(i => {
    const robe = robes.find(r => r.id === i.robeId);
    const enRetard = !i.fait && i.datePrevue && i.datePrevue < jour;
    return `
      <article class="idea-card ma-idee ${i.fait ? "faite" : ""}" data-id="${esc(i.id)}">
        <div class="card-header">
          <span class="category">${esc(TYPES[i.type] || i.type)}</span>
          <button class="icone-btn" data-action="supprimer" title="Supprimer"><i class="fa-regular fa-trash-can"></i></button>
        </div>
        <h3>${esc(i.titre)}</h3>
        ${i.description ? `<p>${esc(i.description)}</p>` : ""}
        ${robe ? `<a class="idee-robe" href="robe.html?id=${esc(robe.id)}"><img src="${esc(robe.image)}" alt=""> ${esc(robe.nom)}</a>` : ""}
        <div class="tags">
          ${i.datePrevue ? `<span class="${enRetard ? "retard" : ""}">📅 ${formatDate(i.datePrevue)}</span>` : ""}
        </div>
        <button class="details-btn" data-action="fait">
          ${i.fait ? "↺ Remettre à faire" : "✓ C'est publié"}
        </button>
      </article>`;
  }).join("") || `<p class="vide-idees">${
    filtre === "faites" ? "Rien de publié pour l'instant." : "Aucune idée à faire. Ajoute-en une ci-dessus ou pioche dans l'inspiration ↓"
  }</p>`;

  filtres.querySelector('[data-f="afaire"] span').textContent = idees.filter(i => !i.fait).length;
  filtres.querySelector('[data-f="faites"] span').textContent = idees.filter(i => i.fait).length;
}

async function recharger() {
  idees = await getIdees();
  afficher();
}

function erreur(err) {
  console.error(err);
  message.textContent = "Erreur de connexion à la base de données : rien n'a été enregistré.";
}

// ---------- Ajouter une idée ----------
form.addEventListener("submit", async e => {
  e.preventDefault();
  const f = form.elements;
  try {
    await addIdee({
      titre: f.titre.value.trim(),
      type: f.type.value,
      robeId: f.robeId.value,
      datePrevue: f.datePrevue.value,
      description: f.description.value.trim()
    });
    form.reset();
    message.textContent = "";
    await recharger();
  } catch (err) { erreur(err); }
});

// ---------- Publié / supprimer ----------
conteneur.addEventListener("click", async e => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const id = b.closest(".ma-idee").dataset.id;
  const idee = idees.find(i => i.id === id);
  try {
    if (b.dataset.action === "fait") {
      await updateIdee(id, { fait: !idee.fait });
    } else if (b.dataset.action === "supprimer") {
      if (!confirm("Supprimer cette idée ?")) return;
      await deleteIdee(id);
    }
    await recharger();
  } catch (err) { erreur(err); }
});

filtres.addEventListener("click", e => {
  const b = e.target.closest("[data-f]");
  if (!b) return;
  filtres.querySelectorAll("[data-f]").forEach(x => x.classList.toggle("active", x === b));
  filtre = b.dataset.f;
  afficher();
});

// ---------- Inspiration : "Ajouter à mes idées" ----------
document.querySelectorAll(".idea-card:not(.ma-idee) .details-btn").forEach(btn => {
  btn.innerHTML = '<i class="fa-solid fa-plus"></i> Ajouter à mes idées';
  btn.addEventListener("click", async () => {
    const carte = btn.closest(".idea-card");
    const points = [...carte.querySelectorAll("li")].map(li => li.textContent.trim());
    btn.disabled = true;
    try {
      await addIdee({
        titre: carte.querySelector("h3").textContent.trim(),
        type: carte.dataset.category,
        robeId: "",
        datePrevue: "",
        description: carte.querySelector("p")?.textContent.trim() +
          (points.length ? " À filmer : " + points.join(", ") + "." : "")
      });
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Ajoutée';
      await recharger();
      document.querySelector(".mes-idees").scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      erreur(err);
      btn.disabled = false;
    }
  });
});

// ---------- Démarrage ----------
remplirRobes();
afficher();
try {
  [idees, robes] = await Promise.all([getIdees(), getRobes()]);
  remplirRobes();
  afficher();
} catch (err) { erreur(err); }
