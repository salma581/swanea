// utils.js : dates, statuts et petits outils partagés

const pad = n => String(n).padStart(2, "0");

// date du jour au format AAAA-MM-JJ (heure locale)
export function aujourdhui() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// "2026-12-24" -> "24/12/2026"
export function formatDate(iso) {
  if (!iso) return "";
  const [a, m, j] = iso.split("-");
  return `${j}/${m}/${a}`;
}

export function formatPrix(p) {
  const n = Number(p) || 0;
  return n.toLocaleString("fr-FR") + " DA";
}

// Statut d'une location :
//  "terminee"   -> la robe a été rendue
//  "a-venir"    -> la location n'a pas encore commencé
//  "en-cours"   -> la robe est chez la cliente
//  "a-confirmer"-> la date de retour est passée mais personne n'a cliqué "Rendue"
export function statutLocation(loc, jour = aujourdhui()) {
  if (loc.rendue) return "terminee";
  if (jour < loc.dateDebut) return "a-venir";
  if (jour <= loc.dateFin) return "en-cours";
  return "a-confirmer";
}

export const LIBELLES_STATUT = {
  "en-cours": "En cours",
  "a-venir": "À venir",
  "a-confirmer": "Retour à confirmer",
  "terminee": "Rendue"
};

// État d'une robe à partir de ses locations.
// Une robe redevient automatiquement disponible après sa date de retour.
export function etatRobe(robeId, locations, jour = aujourdhui()) {
  const siennes = locations.filter(l => l.robeId === robeId);
  const enCours = siennes.find(l => statutLocation(l, jour) === "en-cours");
  const aVenir = siennes
    .filter(l => statutLocation(l, jour) === "a-venir")
    .sort((a, b) => a.dateDebut.localeCompare(b.dateDebut));

  if (enCours) {
    return {
      code: "louee",
      label: "Louée jusqu'au " + formatDate(enCours.dateFin),
      location: enCours
    };
  }
  if (aVenir.length) {
    return {
      code: "reservee",
      label: "Disponible · réservée le " + formatDate(aVenir[0].dateDebut),
      location: aVenir[0]
    };
  }
  return { code: "disponible", label: "Disponible" };
}

// Locations de la même robe dont les dates se chevauchent avec [debut, fin]
export function chevauchements(robeId, debut, fin, locations) {
  return locations.filter(l =>
    l.robeId === robeId &&
    !l.rendue &&
    debut <= l.dateFin &&
    fin >= l.dateDebut
  );
}

// Échappe le texte avant de l'insérer dans du HTML
export function esc(t) {
  return String(t ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

export function afficherErreur(conteneur, err) {
  console.error(err);
  const msg = String(err?.code || err?.message || err);
  const droits = msg.includes("permission");
  conteneur.innerHTML = `
    <div class="alerte">
      ${droits
        ? "Firebase refuse l'accès (règles de sécurité). Vérifie les règles Firestore dans la console Firebase."
        : "Impossible de joindre la base de données. Vérifie ta connexion internet puis recharge la page."}
    </div>`;
}
