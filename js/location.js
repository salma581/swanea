// location.js : page "Nouvelle location" (choix de la robe + formulaire)

import { getRobes, getRobesLocales, getLocations } from "./db.js";
import { etatRobe, esc, afficherErreur } from "./utils.js";
import { champsLocationHTML, brancherFormulaire } from "./locations-ui.js";

const form = document.getElementById("formLocation");
const select = document.getElementById("selectRobe");
const apercu = document.getElementById("apercu");
const etatChoisie = document.getElementById("etatChoisie");

form.insertAdjacentHTML("beforeend", champsLocationHTML());

let robes = getRobesLocales();
let locations = [];

function remplirListe() {
  const choisie = select.value || new URLSearchParams(location.search).get("id") || "";
  select.innerHTML = `<option value="">— Choisir une robe —</option>` +
    robes.map(r => {
      const etat = etatRobe(r.id, locations);
      const note = etat.code === "louee" ? " (louée)" : "";
      return `<option value="${esc(r.id)}">${esc(r.nom)} — ${r.prix} DA${note}</option>`;
    }).join("");
  select.value = choisie;
  majApercu();
}

function majApercu() {
  const r = robes.find(x => x.id === select.value);
  apercu.hidden = !r;
  etatChoisie.textContent = "";
  if (!r) return;
  apercu.src = r.image;
  const etat = etatRobe(r.id, locations);
  etatChoisie.textContent = etat.label;
  etatChoisie.className = "statut-robe " + etat.code;
  form.elements.prix.value = r.prix || "";
}

select.addEventListener("change", majApercu);

brancherFormulaire(form, {
  getRobeId: () => select.value,
  getLocations: () => locations,
  onSaved: () => {
    setTimeout(() => { location.href = "robe.html?id=" + encodeURIComponent(select.value); }, 700);
  }
});

remplirListe();
try {
  [robes, locations] = await Promise.all([getRobes(), getLocations()]);
  remplirListe();
} catch (err) {
  afficherErreur(document.getElementById("message"), err);
}
