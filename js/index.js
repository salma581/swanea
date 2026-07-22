import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

async function chargerRobes() {

    const snapshot = await getDocs(collection(db, "robes"));

    snapshot.forEach(doc => {

        console.log(doc.id, doc.data());

    });

}

chargerRobes();