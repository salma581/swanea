// index.js : page d'accueil (liste des robes avec leur disponibilité)

import { getRobes, getRobesLocales, getLocations } from "./db.js";
import { etatRobe, formatPrix, esc, afficherErreur } from "./utils.js";

const grille = document.getElementById("robesGrid");
const message = document.getElementById("messageRobes");
const filtres = document.getElementById("filtresRobes");

let robes = [];
let filtreActif = "toutes";

// ---------- Animation de la boule + texte de bienvenue ----------
const balle = document.querySelector(".ball-container");
const texte = document.querySelector(".description-text");
const observer = new IntersectionObserver(entries => {
  if (entries.some(e => e.isIntersecting)) {
    balle.classList.add("animate");
    texte.classList.add("animate");
    observer.disconnect();
  }
}, { threshold: 0.3 });
observer.observe(document.querySelector(".description-site"));

// ---------- Robes ----------
function afficherRobes() {
  const liste = robes.filter(r =>
    filtreActif === "toutes" ||
    (filtreActif === "louee" ? r.etat?.code === "louee" : r.etat?.code !== "louee")
  );

  grille.innerHTML = liste.map(r => `
    <a class="card" href="robe.html?id=${esc(r.id)}">
      <div class="card-img">
        <img src="${esc(r.image)}" alt="${esc(r.nom)}" loading="lazy">
        ${r.etat ? `<span class="badge-robe ${r.etat.code}">${esc(r.etat.code === "louee" ? r.etat.label : r.etat.code === "reservee" ? "Réservée bientôt" : "Disponible")}</span>` : ""}
      </div>
      <h3>${esc(r.nom)}</h3>
      <p class="card-type">${esc(r.type)}</p>
      <span>${formatPrix(r.prix)}</span>
    </a>`).join("") || `<p class="vide">Aucune robe dans cette catégorie.</p>`;

  // compteurs dans les boutons
  const nbLouees = robes.filter(r => r.etat?.code === "louee").length;
  filtres.querySelector('[data-filtre="toutes"] span').textContent = robes.length;
  filtres.querySelector('[data-filtre="disponible"] span').textContent = robes.length - nbLouees;
  filtres.querySelector('[data-filtre="louee"] span').textContent = nbLouees;
}

filtres.addEventListener("click", e => {
  const b = e.target.closest(".filtre");
  if (!b) return;
  filtres.querySelectorAll(".filtre").forEach(x => x.classList.toggle("actif", x === b));
  filtreActif = b.dataset.filtre;
  afficherRobes();
});

async function charger() {
  // affichage immédiat avec la liste de base, puis mise à jour avec Firebase
  robes = getRobesLocales();
  afficherRobes();
  try {
    const [liste, locations] = await Promise.all([getRobes(), getLocations()]);
    robes = liste.map(r => ({ ...r, etat: etatRobe(r.id, locations) }));
    afficherRobes();
  } catch (err) {
    afficherErreur(message, err);
  }
}

charger();
