// historique.js : toutes les locations, avec filtres, recherche et chiffres clés

import { getRobes, getRobesLocales, getLocations } from "./db.js";
import { statutLocation, aujourdhui, formatPrix, afficherErreur } from "./utils.js";
import { carteLocationHTML, brancherActions } from "./locations-ui.js";

const liste = document.getElementById("liste");
const recherche = document.getElementById("recherche");
const filtres = document.getElementById("filtres");

let robes = getRobesLocales();
let locations = [];
let filtre = "tous";

const ORDRE = { "a-confirmer": 0, "en-cours": 1, "a-venir": 2, "terminee": 3 };

function afficher() {
  const q = recherche.value.trim().toLowerCase();
  const robeDe = id => robes.find(r => r.id === id);

  const visibles = locations
    .map(l => ({ ...l, statut: statutLocation(l) }))
    .filter(l => filtre === "tous" || l.statut === filtre)
    .filter(l => {
      if (!q) return true;
      const r = robeDe(l.robeId);
      return [l.client, l.telephone, l.notes, l.carte, r?.nom]
        .join(" ").toLowerCase().includes(q);
    })
    .sort((a, b) =>
      ORDRE[a.statut] - ORDRE[b.statut] ||
      (a.statut === "a-venir"
        ? a.dateDebut.localeCompare(b.dateDebut)
        : b.dateDebut.localeCompare(a.dateDebut))
    );

  liste.innerHTML = visibles.length
    ? visibles.map(l => carteLocationHTML(l, robeDe(l.robeId))).join("")
    : `<p class="vide">${locations.length ? "Aucune location ne correspond." : "Aucune location enregistrée pour l'instant."}</p>`;
}

function afficherStats() {
  const jour = aujourdhui();
  const mois = jour.slice(0, 7);
  const compte = s => locations.filter(l => statutLocation(l, jour) === s).length;
  const duMois = locations.filter(l => (l.dateDebut || "").startsWith(mois));
  const total = duMois.reduce((s, l) => s + (Number(l.prix) || 0), 0);

  document.getElementById("statEnCours").textContent = compte("en-cours");
  document.getElementById("statAVenir").textContent = compte("a-venir");
  document.getElementById("statAConfirmer").textContent = compte("a-confirmer");
  document.getElementById("statMois").textContent = formatPrix(total);
  document.getElementById("statMoisLabel").textContent =
    `${duMois.length} location${duMois.length > 1 ? "s" : ""} ce mois-ci`;
}

async function recharger() {
  locations = await getLocations();
  afficherStats();
  afficher();
}

recherche.addEventListener("input", afficher);
filtres.addEventListener("click", e => {
  const b = e.target.closest(".filtre");
  if (!b) return;
  filtres.querySelectorAll(".filtre").forEach(x => x.classList.toggle("actif", x === b));
  filtre = b.dataset.filtre;
  afficher();
});

brancherActions(liste, recharger);

try {
  [robes, locations] = await Promise.all([getRobes(), getLocations()]);
  afficherStats();
  afficher();
} catch (err) {
  afficherErreur(document.getElementById("message"), err);
}
