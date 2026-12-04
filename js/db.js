// db.js
// Toutes les lectures / écritures Firebase du site passent par ici.
// Collections utilisées :
//   - "robe"      : infos modifiées d'une robe (nom, description, prix, taille...)
//   - "locations" : chaque location (robe, cliente, dates, prix, rendue ou non)
//   - "idees"     : idées de stories / publications / réels

import { db } from "./firebase.js";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { ROBES } from "./robes-data.js";
import { connecte } from "./auth.js";

// ---------- ROBES ----------

export async function getRobes() {
  await connecte();
  const modifs = {};
  const snap = await getDocs(collection(db, "robe"));
  snap.forEach(d => { modifs[d.id] = d.data(); });
  return ROBES.map(r => ({ ...r, ...nettoyer(modifs[r.id]) }));
}

export async function getRobe(id) {
  await connecte();
  const base = ROBES.find(r => r.id === id);
  if (!base) return null;
  const snap = await getDoc(doc(db, "robe", id));
  return snap.exists() ? { ...base, ...nettoyer(snap.data()) } : { ...base };
}

export function getRobesLocales() {
  return ROBES.map(r => ({ ...r }));
}

export async function saveRobe(id, data) {
  await connecte();
  await setDoc(doc(db, "robe", id), data, { merge: true });
}

// ---------- LOCATIONS ----------

export async function getLocations() {
  await connecte();
  const snap = await getDocs(collection(db, "locations"));
  const liste = [];
  snap.forEach(d => liste.push({ id: d.id, ...d.data() }));
  // les plus récentes en premier
  liste.sort((a, b) => (b.dateDebut || "").localeCompare(a.dateDebut || ""));
  return liste;
}

export async function addLocation(data) {
  await connecte();
  return addDoc(collection(db, "locations"), {
    ...data,
    rendue: false,
    dateRetour: null,
    creeLe: serverTimestamp()
  });
}

export async function updateLocation(id, data) {
  await connecte();
  await updateDoc(doc(db, "locations", id), data);
}

export async function deleteLocation(id) {
  await connecte();
  await deleteDoc(doc(db, "locations", id));
}

// ---------- IDÉES INSTAGRAM ----------

export async function getIdees() {
  await connecte();
  const snap = await getDocs(collection(db, "idees"));
  const liste = [];
  snap.forEach(d => liste.push({ id: d.id, ...d.data() }));
  // à faire d'abord, puis par date prévue
  liste.sort((a, b) =>
    (a.fait === b.fait ? 0 : a.fait ? 1 : -1) ||
    (a.datePrevue || "9999").localeCompare(b.datePrevue || "9999")
  );
  return liste;
}

export async function addIdee(data) {
  await connecte();
  return addDoc(collection(db, "idees"), { ...data, fait: false, creeLe: serverTimestamp() });
}

export async function updateIdee(id, data) {
  await connecte();
  await updateDoc(doc(db, "idees", id), data);
}

export async function deleteIdee(id) {
  await connecte();
  await deleteDoc(doc(db, "idees", id));
}

// enlève les champs vides pour ne pas écraser les valeurs par défaut
function nettoyer(obj) {
  if (!obj) return {};
  const res = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== "" && v !== null && v !== undefined) res[k] = v;
  }
  return res;
}
