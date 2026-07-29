import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

console.log("Index.js est chargé !");

async function chargerRobes() {

    try {

        console.log("Connexion à Firestore...");

        const snapshot = await getDocs(collection(db, "robe"));

        console.log("Nombre de robes :", snapshot.size);

        snapshot.forEach(doc => {

            console.log("ID :", doc.id);

            console.log("Données :", doc.data());

        });

    } catch (error) {

        console.error("Erreur Firestore :", error);

    }

}

chargerRobes();