// auth.js : connexion par e-mail + mot de passe (toi et ta sœur)
// Le site reste caché tant que personne n'est connecté.
// Les comptes se créent dans la console Firebase > Authentication > Utilisateurs.

// ⚠️ Mets "true" quand la connexion e-mail/mot de passe est activée dans Firebase
// et que vos deux comptes sont créés. Avec "false", le site s'ouvre sans connexion.
const CONNEXION_ACTIVE = false;

import { auth } from "./firebase.js";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

// ---------- Style de l'écran de connexion ----------
document.head.insertAdjacentHTML("beforeend", `
<style>
  body.attente > *:not(#ecranConnexion) { display: none !important; }
  #ecranConnexion {
    position: fixed; inset: 0; z-index: 1000;
    display: flex; align-items: center; justify-content: center;
    padding: 16px; background: #faf7f8;
    font-family: Arial, sans-serif;
  }
  #ecranConnexion form {
    width: 100%; max-width: 360px; box-sizing: border-box;
    background: white; padding: 30px 26px; border-radius: 20px;
    box-shadow: 0 10px 30px rgba(0,0,0,.08);
    display: flex; flex-direction: column; gap: 12px; margin: 0;
  }
  #ecranConnexion img { width: 120px; align-self: center; }
  #ecranConnexion h1 { margin: 0 0 6px; text-align: center; color: #d48ca3; font-size: 1.4rem; }
  #ecranConnexion input {
    font: inherit; padding: 12px; border: 1px solid #e3d6db; border-radius: 10px;
  }
  #ecranConnexion button[type=submit] {
    font: inherit; font-weight: bold; padding: 12px; border: none;
    border-radius: 12px; background: #c6a77d; color: white; cursor: pointer;
  }
  #ecranConnexion .lien {
    background: none; border: none; color: #888; text-decoration: underline;
    cursor: pointer; font: inherit; font-size: .85rem;
  }
  #ecranConnexion .msg { min-height: 1.2em; margin: 0; font-size: .9rem; color: #b03a2e; text-align: center; }
  #ecranConnexion .msg.ok { color: #3f8f5f; }
  .btn-deconnexion {
    background: none; border: none; cursor: pointer; font: inherit;
    color: #999; font-weight: bold; padding: 0;
  }
  .btn-deconnexion:hover { color: #d48ca3; }
</style>`);

if (CONNEXION_ACTIVE) document.body.classList.add("attente");

// ---------- Écran de connexion ----------
let ecran = null;

function montrerConnexion() {
  if (ecran) return;
  ecran = document.createElement("div");
  ecran.id = "ecranConnexion";
  ecran.innerHTML = `
    <form>
      <img src="images/logo.jpg" alt="Swanéa">
      <h1>Connexion</h1>
      <input type="email" name="email" placeholder="E-mail" autocomplete="email" required>
      <input type="password" name="mdp" placeholder="Mot de passe" autocomplete="current-password" required>
      <p class="msg" aria-live="polite"></p>
      <button type="submit">Se connecter</button>
      <button type="button" class="lien" data-oubli>Mot de passe oublié ?</button>
    </form>`;
  document.body.appendChild(ecran);

  const form = ecran.querySelector("form");
  const msg = ecran.querySelector(".msg");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    msg.className = "msg";
    msg.textContent = "Connexion...";
    try {
      await signInWithEmailAndPassword(auth, form.email.value.trim(), form.mdp.value);
    } catch (err) {
      console.error(err);
      msg.textContent = messageErreur(err.code);
    }
  });

  ecran.querySelector("[data-oubli]").addEventListener("click", async () => {
    const email = form.email.value.trim();
    if (!email) { msg.className = "msg"; msg.textContent = "Écris d'abord ton e-mail."; return; }
    try {
      await sendPasswordResetEmail(auth, email);
      msg.className = "msg ok";
      msg.textContent = "Un e-mail pour changer le mot de passe a été envoyé.";
    } catch (err) {
      msg.className = "msg";
      msg.textContent = messageErreur(err.code);
    }
  });
}

function messageErreur(code = "") {
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found"))
    return "E-mail ou mot de passe incorrect.";
  if (code.includes("invalid-email")) return "Cet e-mail n'est pas valide.";
  if (code.includes("too-many-requests")) return "Trop d'essais. Réessaie dans quelques minutes.";
  if (code.includes("network")) return "Pas de connexion internet.";
  if (code.includes("operation-not-allowed")) return "La connexion par e-mail n'est pas activée dans Firebase.";
  return "La connexion a échoué. Réessaie.";
}

// ---------- Bouton "Se déconnecter" ----------
function ajouterDeconnexion() {
  if (document.querySelector(".btn-deconnexion")) return;
  const bouton = document.createElement("button");
  bouton.className = "btn-deconnexion";
  bouton.textContent = "Se déconnecter";
  bouton.addEventListener("click", () => signOut(auth));

  const nav = document.querySelector(".nav ul");
  const navPlan = document.querySelector(".plan-nav");
  if (nav) {
    const li = document.createElement("li");
    li.appendChild(bouton);
    nav.appendChild(li);
  } else if (navPlan) {
    navPlan.appendChild(bouton);
  }
}

// ---------- Promesse "connecté" utilisée par db.js ----------
let resoudre;
const pret = new Promise(r => { resoudre = r; });

export function connecte() {
  return pret;
}

if (!CONNEXION_ACTIVE) resoudre(null);
else onAuthStateChanged(auth, user => {
  if (user) {
    if (ecran) { ecran.remove(); ecran = null; }
    document.body.classList.remove("attente");
    ajouterDeconnexion();
    resoudre(user);
  } else {
    // après une déconnexion : on recharge pour repartir de zéro
    if (!document.body.classList.contains("attente")) { location.reload(); return; }
    montrerConnexion();
  }
});
