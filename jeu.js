
const listeEnigmes = document.getElementById("listeEnigmes");

const cleScore = "grandDefiScore";
const cleReussites = "grandDefiReussites";
const cleBlocages = "grandDefiBlocages";
const cleTentatives = "grandDefiTentatives";

const tentativesMax = 3;
const nombreEnigmes = 30;

let score = Number(localStorage.getItem(cleScore)) || 0;
let reussites = JSON.parse(localStorage.getItem(cleReussites) || "[]");
let blocages = JSON.parse(localStorage.getItem(cleBlocages) || "{}");
let tentatives = JSON.parse(localStorage.getItem(cleTentatives) || "{}");

// =========================================
// AFFICHAGE DU SCORE
// =========================================

let affichageScore = document.getElementById("scoreTotal");

if (!affichageScore) {
    affichageScore = document.createElement("p");
    affichageScore.id = "scoreTotal";
    affichageScore.className = "score-total";
    document.querySelector(".titre-liste").after(affichageScore);
}

function afficherScore() {
    score = Number(localStorage.getItem(cleScore)) || 0;
    affichageScore.textContent = "✦ VOTRE SCORE : " + score + " POINTS ✦";
}

// =========================================
// GESTION DU TEMPS DE BLOCAGE
// =========================================

function tempsRestant(numero) {
    const finBlocage = Number(blocages[numero]) || 0;
    return Math.max(0, finBlocage - Date.now());
}

function formaterTemps(milliseconds) {
    const totalSecondes = Math.ceil(milliseconds / 1000);
    const minutes = Math.floor(totalSecondes / 60);
    const secondes = totalSecondes % 60;

    return minutes + ":" + String(secondes).padStart(2, "0");
}

// =========================================
// CONSTRUCTION DES 30 ÉNIGMES
// =========================================

function construireListe() {

    listeEnigmes.innerHTML = "";

    // Relire les données sauvegardées

    reussites = JSON.parse(localStorage.getItem(cleReussites) || "[]");
    blocages = JSON.parse(localStorage.getItem(cleBlocages) || "{}");
    tentatives = JSON.parse(localStorage.getItem(cleTentatives) || "{}");

    for (let i = 1; i <= nombreEnigmes; i++) {

        const numero = String(i);
        const bouton = document.createElement("a");

        const nombreTentatives = Number(tentatives[numero]) || 0;
        const reussie = reussites.includes(numero);
        const definitivementBloquee = nombreTentatives >= tentativesMax;

        const restant = tempsRestant(numero);
        const enPause = restant > 0;

        bouton.className = "carte-enigme";
        bouton.href = `enigme${i}.html`;

        let statut = "Un nouveau mystère vous attend...";
        let classeStatut = "";
        let icone = "›";

        // ÉNIGME RÉUSSIE

        if (reussie) {

            bouton.classList.add("enigme-reussie");
            statut = "✓ RÉUSSI";
            classeStatut = "statut-reussi";
            icone = "✓";

        }

        // ÉNIGME DÉFINITIVEMENT BLOQUÉE

        else if (definitivementBloquee) {

            bouton.classList.add("enigme-bloquee");
            statut = "✕ ÉCHEC DÉFINITIF";
            classeStatut = "statut-bloque";
            icone = "🔒";

        }

        // ÉNIGME TEMPORAIREMENT BLOQUÉE

        else if (enPause) {

            bouton.classList.add("enigme-bloquee");
            statut = "⏳ Réessayez dans " + formaterTemps(restant);
            classeStatut = "statut-bloque";
            icone = "🔒";

        }

        // ÉNIGME DISPONIBLE

        else {

            statut = "Tentatives utilisées : " +
                nombreTentatives + " / " + tentativesMax;

        }

        const familleIndex = Math.floor((i - 1) / 6) + 1;

        bouton.innerHTML = `
        <div class="numero-enigme">${i}</div>

        <div class="texte-enigme">
            <strong>ÉNIGME ${i}</strong>
            <small class="${classeStatut}" id="statut-${i}">
            ${statut}
            </small>
        </div>

        <div class="drapeau-famille">
            <img
            src="drapeau ${familleIndex}.PNG"
            alt="Drapeau famille ${familleIndex}"
            >
        </div>

        <div class="fleche">${icone}</div>
        `;

        // EMPÊCHER L'OUVERTURE SI L'ÉNIGME EST BLOQUÉE

        bouton.addEventListener("click", function(event) {

            const reussitesActuelles = JSON.parse(
                localStorage.getItem(cleReussites) || "[]"
            );

            const blocagesActuels = JSON.parse(
                localStorage.getItem(cleBlocages) || "{}"
            );

            const tentativesActuelles = JSON.parse(
                localStorage.getItem(cleTentatives) || "{}"
            );

            const dejaReussie = reussitesActuelles.includes(numero);

            const dejaBloquee =
                (Number(tentativesActuelles[numero]) || 0) >= tentativesMax;

            const encoreEnPause =
                (Number(blocagesActuels[numero]) || 0) > Date.now();

            if (dejaReussie || dejaBloquee || encoreEnPause) {
                event.preventDefault();
                return;
            }

        });

        listeEnigmes.appendChild(bouton);
    }

    afficherScore();
}

// =========================================
// ACTUALISATION DES COMPTES À REBOURS
// =========================================

function actualiserListe() {

    blocages = JSON.parse(localStorage.getItem(cleBlocages) || "{}");
    tentatives = JSON.parse(localStorage.getItem(cleTentatives) || "{}");
    reussites = JSON.parse(localStorage.getItem(cleReussites) || "[]");

    let reconstruire = false;

    for (let i = 1; i <= nombreEnigmes; i++) {

        const numero = String(i);
        const statut = document.getElementById("statut-" + i);

        if (!statut || reussites.includes(numero)) continue;

        const nombreTentatives = Number(tentatives[numero]) || 0;

        if (nombreTentatives >= tentativesMax) {

            if (statut.textContent !== "✕ ÉCHEC DÉFINITIF") {
                reconstruire = true;
            }

            continue;
        }

        const restant = tempsRestant(numero);

        if (restant > 0) {

            statut.textContent =
                "⏳ Réessayez dans " + formaterTemps(restant);

        } else if (blocages[numero]) {

            delete blocages[numero];

            localStorage.setItem(
                cleBlocages,
                JSON.stringify(blocages)
            );

            reconstruire = true;
        }
    }

    if (reconstruire) {
        construireListe();
    }
}

construireListe();

setInterval(actualiserListe, 1000);


// =========================================
// CHRONOMÈTRE GLOBAL : 60 MINUTES
// =========================================

const dureeTotale = 60 * 60 * 1000;
const cleDebutTimer = "grandDefiDebutTimer";

let debutTimer = Number(localStorage.getItem(cleDebutTimer));

if (!debutTimer) {
    debutTimer = Date.now();
    localStorage.setItem(cleDebutTimer, debutTimer);
}

const affichageTimer = document.getElementById("timer");
const progressionTimer = document.getElementById("progression");
const messageTimer = document.getElementById("messageTimer");

const circonference = 2 * Math.PI * 96;

if (progressionTimer) {
    progressionTimer.style.strokeDasharray = circonference;
}

let compteARebours = null;

function actualiserTimer() {

    const tempsEcoule = Date.now() - debutTimer;

    const tempsRestantGeneral = Math.max(
        0,
        dureeTotale - tempsEcoule
    );

    const minutes = Math.floor(tempsRestantGeneral / 60000);

    const secondes = Math.floor(
        (tempsRestantGeneral % 60000) / 1000
    );

    if (affichageTimer) {

        affichageTimer.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(secondes).padStart(2, "0");

    }

    if (progressionTimer) {

        const pourcentage = tempsRestantGeneral / dureeTotale;

        progressionTimer.style.strokeDashoffset =
            circonference * (1 - pourcentage);

    }

    if (messageTimer) {

        if (tempsRestantGeneral <= 0) {

            messageTimer.textContent = "✦ TEMPS ÉCOULÉ ! ✦";

        } else {

            messageTimer.textContent = "✦ Que le défi continue ! ✦";

        }

    }

    if (tempsRestantGeneral <= 0 && compteARebours !== null) {

        clearInterval(compteARebours);
        compteARebours = null;

    }
}

actualiserTimer();

if (Number(localStorage.getItem(cleDebutTimer))) {

    compteARebours = setInterval(actualiserTimer, 1000);

}
