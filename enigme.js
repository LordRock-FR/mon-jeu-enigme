
/* =========================================
   GESTION INDIVIDUELLE DES ÉNIGMES
========================================= */

const formulaire = document.getElementById("formEnigme");
const message = document.getElementById("message");
const scoreAffiche = document.getElementById("score");
const bouton = document.getElementById("verifier");

const numero = document.body.dataset.numero;
const bonneReponse = document.body.dataset.reponse;
const points = Number(document.body.dataset.points) || 0;
const dureeBlocage = (Number(document.body.dataset.delai) || 1) * 60 * 1000;
const tentativesMax = Number(document.body.dataset.tentativesMax) || 3;

const cleScore = "grandDefiScore";
const cleReussites = "grandDefiReussites";
const cleBlocages = "grandDefiBlocages";
const cleTentatives = "grandDefiTentatives";

let score = Number(localStorage.getItem(cleScore)) || 0;
let reussites = JSON.parse(localStorage.getItem(cleReussites) || "[]");
let blocages = JSON.parse(localStorage.getItem(cleBlocages) || "{}");
let tentatives = JSON.parse(localStorage.getItem(cleTentatives) || "{}");

let actualisation = null;

/* NORMALISATION DES RÉPONSES */

function normaliser(texte) {
    return texte.trim().toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

/* AFFICHAGE DU SCORE */

function afficherScore() {
    if (scoreAffiche) {
        scoreAffiche.textContent = "SCORE : " + score + " POINTS";
    }
}

/* SAUVEGARDE */

function sauvegarder() {
    localStorage.setItem(cleScore, score);
    localStorage.setItem(cleReussites, JSON.stringify(reussites));
    localStorage.setItem(cleBlocages, JSON.stringify(blocages));
    localStorage.setItem(cleTentatives, JSON.stringify(tentatives));
}

/* RÉCUPÉRATION DE LA RÉPONSE */

function recupererReponse() {
    const choix = formulaire.querySelector('input[type="radio"]:checked');

    if (choix) {
        return choix.value;
    }

    const champ = formulaire.querySelector(
        'input[type="text"], input:not([type]), textarea'
    );

    return champ ? champ.value : "";
}

/* VERROUILLAGE DU FORMULAIRE */

function bloquerFormulaire() {
    formulaire.querySelectorAll("input, textarea, select").forEach(element => {
        element.disabled = true;
    });

    if (bouton) bouton.disabled = true;
}

function afficherMessage(texte, classe) {
    if (!message) return;

    message.textContent = texte;
    message.className = "message " + classe;
}

/* TEMPS DE BLOCAGE */

function formaterTemps(ms) {
    const secondes = Math.ceil(ms / 1000);
    const minutes = Math.floor(secondes / 60);
    const reste = secondes % 60;

    return minutes + " min " + String(reste).padStart(2, "0") + " s";
}

function verifierEtat() {
    if (reussites.includes(numero)) {
        bloquerFormulaire();

        if (bouton) bouton.textContent = "ÉNIGME RÉUSSIE";

        afficherMessage("✦ Cette énigme a déjà été réussie !", "succes");
        return;
    }

    const nombreTentatives = Number(tentatives[numero]) || 0;

    if (nombreTentatives >= tentativesMax) {
        bloquerFormulaire();

        if (bouton) bouton.textContent = "ÉNIGME TERMINÉE";

        afficherMessage(
            "✦ Vous avez utilisé vos " + tentativesMax +
            " tentatives. Cette énigme est définitivement bloquée.",
            "erreur"
        );

        return;
    }

    actualiserBlocage();
}

function actualiserBlocage() {
    const finBlocage = Number(blocages[numero]) || 0;
    const restant = finBlocage - Date.now();

    if (restant > 0) {
        bloquerFormulaire();

        afficherMessage(
            "Nouvelle tentative possible dans " + formaterTemps(restant),
            "erreur"
        );

        if (bouton) bouton.textContent = "ÉNIGME EN PAUSE";

        return;
    }

    delete blocages[numero];
    sauvegarder();

    formulaire.querySelectorAll("input, textarea, select").forEach(element => {
        element.disabled = false;
    });

    if (bouton) {
        bouton.disabled = false;
        bouton.textContent = "VÉRIFIER MA RÉPONSE";
    }

    afficherMessage(
        "Tentative(s) utilisée(s) : " +
        (Number(tentatives[numero]) || 0) + " / " + tentativesMax,
        ""
    );
}

/* INITIALISATION */

afficherScore();
verifierEtat();

actualisation = setInterval(() => {
    const nombreTentatives = Number(tentatives[numero]) || 0;

    if (!reussites.includes(numero) && nombreTentatives < tentativesMax) {
        actualiserBlocage();
    }
}, 1000);

/* VALIDATION DE LA RÉPONSE */

formulaire.addEventListener("submit", function(event) {
    event.preventDefault();

    if (bouton && bouton.disabled) return;

    const nombreTentatives = Number(tentatives[numero]) || 0;

    if (nombreTentatives >= tentativesMax) {
        verifierEtat();
        return;
    }

    if ((Number(blocages[numero]) || 0) > Date.now()) {
        actualiserBlocage();
        return;
    }

    const reponse = recupererReponse();

    if (!reponse.trim()) {
        afficherMessage("Veuillez saisir ou sélectionner une réponse.", "erreur");
        return;
    }

    /* CORRECTION : ÉGALITÉ EXACTE */

        const reponseNormalisee = normaliser(reponse);
        const bonneReponseNormalisee = normaliser(bonneReponse);

        const estCorrecte = document.body.dataset.modeReponse === "contient"
            ? reponseNormalisee.includes(bonneReponseNormalisee)
            : reponseNormalisee === bonneReponseNormalisee;

        if (estCorrecte) {

        if (!reussites.includes(numero)) {
            score += points;
            reussites.push(numero);
        }

        delete blocages[numero];
        sauvegarder();
        afficherScore();

        clearInterval(actualisation);
        bloquerFormulaire();

        if (bouton) bouton.textContent = "ÉNIGME RÉUSSIE";

        afficherMessage(
            "✦ BRAVO ! Vous remportez " + points + " points ! ✦",
            "succes"
        );

        setTimeout(() => {
            window.location.href = "jeu.html";
        }, 2000);

    } else {

        tentatives[numero] = nombreTentatives + 1;
        delete blocages[numero];

        sauvegarder();

        const restantes = tentativesMax - tentatives[numero];

        if (restantes <= 0) {

            clearInterval(actualisation);
            bloquerFormulaire();

            if (bouton) bouton.textContent = "ÉNIGME TERMINÉE";

            afficherMessage(
                "✦ Mauvaise réponse. Vous avez épuisé vos " +
                tentativesMax + " tentatives. Cette énigme est définitivement bloquée !",
                "erreur"
            );

        } else {

            blocages[numero] = Date.now() + dureeBlocage;
            sauvegarder();

            bloquerFormulaire();

            if (bouton) bouton.textContent = "ÉNIGME EN PAUSE";

            afficherMessage(
                "Mauvaise réponse ! Il vous reste " + restantes +
                " tentative(s). Réessayez dans " +
                Number(document.body.dataset.delai || 1) + " minute(s).",
                "erreur"
            );
        }
    }
});
