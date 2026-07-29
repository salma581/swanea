import { db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

// ----------------------------
// Récupération de l'ID de la robe
// ----------------------------

const params = new URLSearchParams(window.location.search);
const robeId = params.get("id");

if (!robeId) {
    alert("Aucune robe sélectionnée.");
    throw new Error("ID de robe introuvable.");
}

// ----------------------------
// Chargement de la robe
// ----------------------------

chargerRobe();

async function chargerRobe() {

    try {

        const robeRef = doc(db, "robe", robeId);

        const robeSnap = await getDoc(robeRef);

        if (!robeSnap.exists()) {

            alert("Cette robe n'existe pas.");
            return;

        }

        const robe = robeSnap.data();

        console.log("Robe chargée :", robe);

        // ----------------------------
        // Affichage
        // ----------------------------

        document.getElementById("robeTitle").textContent =
            robe.nom || "";

        document.getElementById("robeDesc").textContent =
            robe.description || "";

        document.getElementById("robePrice").textContent =
            (robe.prix || 0) + " DA";

        document.getElementById("robeStatut").textContent =
            robe.statut || "Disponible";

        document.getElementById("robeImg").src =
            robe.image || "";

    }

    catch (error) {

        console.error(error);

    }

}

// ----------------------------
// Bouton Louer
// ----------------------------

document.getElementById("btnLocation").addEventListener("click", () => {

    window.location.href =
        "location.html?id=" + robeId;

});