// locations-ui.js : formulaire de location + affichage d'une location (partagés)

import { addLocation, updateLocation, deleteLocation } from "./db.js";
import {
  aujourdhui, formatDate, formatPrix, statutLocation,
  LIBELLES_STATUT, chevauchements, esc
} from "./utils.js";

// HTML des champs du formulaire de location
export function champsLocationHTML() {
  return `
    <div class="champs">
      <label>Nom de la cliente
        <input type="text" name="client" required>
      </label>
      <label>Téléphone
        <input type="tel" name="telephone" required>
      </label>
      <label>Date de sortie
        <input type="date" name="dateDebut" required>
      </label>
      <label>Date de retour
        <input type="date" name="dateFin" required>
      </label>
      <label>Prix (DA)
        <input type="number" name="prix" min="0" required>
      </label>
      <label>Caution / acompte (DA)
        <input type="number" name="caution" min="0">
      </label>
      <label class="large">N° de carte (pièce d'identité laissée)
        <input type="text" name="carte">
      </label>
      <label class="large">Notes
        <textarea name="notes" rows="2" placeholder="Retouches, accessoires prêtés, événement..."></textarea>
      </label>
    </div>
    <p class="form-message" aria-live="polite"></p>
    <button type="submit" class="btn">Enregistrer la location</button>`;
}

// Branche la logique d'enregistrement sur un <form>
//  - getRobeId() : renvoie l'id de la robe choisie
//  - getLocations() : renvoie les locations déjà connues (pour vérifier les dates)
//  - onSaved() : appelé après l'enregistrement
export function brancherFormulaire(form, { getRobeId, getLocations, onSaved }) {
  const msg = form.querySelector(".form-message");
  const debut = form.elements.dateDebut;
  const fin = form.elements.dateFin;

  debut.value = aujourdhui();
  debut.addEventListener("change", () => {
    fin.min = debut.value;
    if (fin.value && fin.value < debut.value) fin.value = debut.value;
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const robeId = getRobeId();
    if (!robeId) { afficher(msg, "Choisis une robe.", true); return; }

    const f = form.elements;
    if (f.dateFin.value < f.dateDebut.value) {
      afficher(msg, "La date de retour doit être après la date de sortie.", true);
      return;
    }

    const conflits = chevauchements(robeId, f.dateDebut.value, f.dateFin.value, getLocations());
    if (conflits.length) {
      const c = conflits[0];
      const ok = confirm(
        `Attention : cette robe est déjà prévue pour ${c.client} ` +
        `du ${formatDate(c.dateDebut)} au ${formatDate(c.dateFin)}.\n\nEnregistrer quand même ?`
      );
      if (!ok) return;
    }

    const bouton = form.querySelector('button[type="submit"]');
    bouton.disabled = true;
    afficher(msg, "Enregistrement...");
    try {
      await addLocation({
        robeId,
        client: f.client.value.trim(),
        telephone: f.telephone.value.trim(),
        dateDebut: f.dateDebut.value,
        dateFin: f.dateFin.value,
        prix: Number(f.prix.value) || 0,
        caution: Number(f.caution.value) || 0,
        carte: f.carte.value.trim(),
        notes: f.notes.value.trim()
      });
      afficher(msg, "Location enregistrée ✓");
      onSaved && onSaved();
    } catch (err) {
      console.error(err);
      afficher(msg, "Erreur : la location n'a pas été enregistrée. Vérifie ta connexion.", true);
    } finally {
      bouton.disabled = false;
    }
  });
}

function afficher(el, texte, erreur = false) {
  el.textContent = texte;
  el.classList.toggle("erreur", erreur);
}

// Carte d'une location (avec boutons "Rendue" et "Supprimer")
export function carteLocationHTML(loc, robe) {
  const statut = statutLocation(loc);
  const tel = esc(loc.telephone);
  return `
    <article class="loc-card statut-${statut}" data-id="${esc(loc.id)}">
      ${robe ? `
        <a href="robe.html?id=${esc(robe.id)}" class="loc-robe">
          <img src="${esc(robe.image)}" alt="">
          <span>${esc(robe.nom)}</span>
        </a>` : ""}
      <div class="loc-infos">
        <div class="loc-haut">
          <strong>${esc(loc.client)}</strong>
          <span class="badge badge-${statut}">${LIBELLES_STATUT[statut]}</span>
        </div>
        <p>📅 ${formatDate(loc.dateDebut)} → ${formatDate(loc.dateFin)}
          ${loc.rendue && loc.dateRetour ? ` · rendue le ${formatDate(loc.dateRetour)}` : ""}</p>
        <p>📞 <a href="tel:${tel}">${tel}</a> · 💰 ${formatPrix(loc.prix)}
          ${loc.caution ? ` · caution ${formatPrix(loc.caution)}` : ""}</p>
        ${loc.carte ? `<p>🪪 Carte : ${esc(loc.carte)}</p>` : ""}
        ${loc.notes ? `<p class="loc-notes">📝 ${esc(loc.notes)}</p>` : ""}
        <div class="loc-actions">
          ${loc.rendue
            ? `<button class="btn-lien" data-action="annuler-retour">Annuler "rendue"</button>`
            : `<button class="btn petit" data-action="rendue">✓ Robe rendue</button>`}
          <button class="btn-lien danger" data-action="supprimer">Supprimer</button>
        </div>
      </div>
    </article>`;
}

// Gère les clics sur les boutons des cartes de location dans un conteneur
export function brancherActions(conteneur, onChange) {
  conteneur.addEventListener("click", async e => {
    const bouton = e.target.closest("button[data-action]");
    if (!bouton) return;
    const id = bouton.closest(".loc-card").dataset.id;
    const action = bouton.dataset.action;
    bouton.disabled = true;
    try {
      if (action === "rendue") {
        await updateLocation(id, { rendue: true, dateRetour: aujourdhui() });
      } else if (action === "annuler-retour") {
        await updateLocation(id, { rendue: false, dateRetour: null });
      } else if (action === "supprimer") {
        if (!confirm("Supprimer définitivement cette location ?")) { bouton.disabled = false; return; }
        await deleteLocation(id);
      }
      onChange();
    } catch (err) {
      console.error(err);
      alert("Erreur : la modification n'a pas été enregistrée.");
      bouton.disabled = false;
    }
  });
}
