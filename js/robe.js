// robe.js : fiche d'une robe, sa disponibilité, son historique, louer / modifier

import { getRobe, getLocations, saveRobe } from "./db.js";
import { etatRobe, formatPrix, afficherErreur } from "./utils.js";
import {
  champsLocationHTML, brancherFormulaire, carteLocationHTML, brancherActions
} from "./locations-ui.js";

const robeId = new URLSearchParams(location.search).get("id");
const message = document.getElementById("message");
const formRobe = document.getElementById("formRobe");
const formLoc = document.getElementById("formLocation");
const historique = document.getElementById("historique");

let robe = null;
let locations = [];

formLoc.insertAdjacentHTML("beforeend", champsLocationHTML());

function afficherFiche() {
  document.title = robe.nom + " - Swanéa by YSH";
  document.getElementById("robeImg").src = robe.image;
  document.getElementById("robeImg").alt = robe.nom;
  document.getElementById("robeTitle").textContent = robe.nom;
  document.getElementById("robeType").textContent = robe.type || "";
  document.getElementById("robePrice").textContent = formatPrix(robe.prix);
  document.getElementById("robeDesc").textContent = robe.description || "";
  document.getElementById("robeDetails").textContent =
    [robe.taille && "Taille : " + robe.taille, robe.couleur && "Couleur : " + robe.couleur]
      .filter(Boolean).join(" · ");

  const etat = etatRobe(robe.id, locations);
  const statut = document.getElementById("robeStatut");
  statut.textContent = etat.label;
  statut.className = "statut-robe " + etat.code;
}

function afficherHistorique() {
  const siennes = locations.filter(l => l.robeId === robe.id);
  historique.innerHTML = siennes.length
    ? siennes.map(l => carteLocationHTML(l, null)).join("")
    : `<p class="vide">Cette robe n'a pas encore été louée.</p>`;
}

async function recharger() {
  locations = await getLocations();
  afficherFiche();
  afficherHistorique();
}

async function init() {
  if (!robeId) {
    message.innerHTML = `<div class="alerte">Aucune robe sélectionnée. <a href="index.html#robes">Voir les robes</a></div>`;
    return;
  }
  try {
    robe = await getRobe(robeId);
    if (!robe) {
      message.innerHTML = `<div class="alerte">Cette robe n'existe pas. <a href="index.html#robes">Voir les robes</a></div>`;
      return;
    }
    locations = await getLocations();
  } catch (err) {
    afficherErreur(message, err);
    return;
  }

  document.getElementById("fiche").hidden = false;
  document.getElementById("blocHistorique").hidden = false;
  afficherFiche();
  afficherHistorique();
  formLoc.elements.prix.value = robe.prix || "";
}

// ---------- Boutons ----------
document.getElementById("btnLouer").addEventListener("click", () => {
  formRobe.hidden = true;
  formLoc.hidden = !formLoc.hidden;
  if (!formLoc.hidden) formLoc.elements.client.focus();
});

document.getElementById("btnModifier").addEventListener("click", () => {
  formLoc.hidden = true;
  formRobe.hidden = !formRobe.hidden;
  if (!formRobe.hidden) {
    const f = formRobe.elements;
    f.nom.value = robe.nom || "";
    f.prix.value = robe.prix || "";
    f.type.value = robe.type || "Location";
    f.taille.value = robe.taille || "";
    f.couleur.value = robe.couleur || "";
    f.description.value = robe.description || "";
  }
});

// ---------- Enregistrer les infos de la robe ----------
formRobe.addEventListener("submit", async e => {
  e.preventDefault();
  const f = formRobe.elements;
  const msg = formRobe.querySelector(".form-message");
  const data = {
    nom: f.nom.value.trim(),
    prix: Number(f.prix.value) || 0,
    type: f.type.value,
    taille: f.taille.value.trim(),
    couleur: f.couleur.value.trim(),
    description: f.description.value.trim()
  };
  msg.textContent = "Enregistrement...";
  try {
    await saveRobe(robe.id, data);
    robe = { ...robe, ...data };
    afficherFiche();
    msg.textContent = "Infos enregistrées ✓";
    setTimeout(() => { formRobe.hidden = true; msg.textContent = ""; }, 900);
  } catch (err) {
    console.error(err);
    msg.textContent = "Erreur : rien n'a été enregistré.";
  }
});

// ---------- Nouvelle location ----------
brancherFormulaire(formLoc, {
  getRobeId: () => robe?.id,
  getLocations: () => locations,
  onSaved: async () => {
    formLoc.reset();
    formLoc.elements.prix.value = robe.prix || "";
    await recharger();
    setTimeout(() => { formLoc.hidden = true; formLoc.querySelector(".form-message").textContent = ""; }, 900);
  }
});

brancherActions(historique, recharger);

init();
