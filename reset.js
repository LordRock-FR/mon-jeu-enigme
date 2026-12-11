
/* =================================
   RÉINITIALISATION COMPLÈTE DU JEU
================================= */

const boutonReset = document.getElementById("resetJeu");

if (boutonReset) {
    boutonReset.addEventListener("click", function () {

        const confirmation = confirm(
            "Attention ! Voulez-vous vraiment recommencer le jeu ?\n\n" +
            "Le chronomètre, le score, les énigmes réussies, " +
            "les réponses et les blocages seront remis à zéro."
        );

        if (!confirmation) {
            return;
        }

        // Suppression de toutes les données du jeu
        localStorage.removeItem("grandDefiDebutTimer");
        localStorage.removeItem("grandDefiScore");
        localStorage.removeItem("grandDefiReussites");
        localStorage.removeItem("grandDefiBlocages");
        localStorage.removeItem("grandDefiTentatives");

        // Retour à l'accueil avec un jeu entièrement réinitialisé
        alert("Le jeu a été réinitialisé ! Bonne chance !");
        window.location.reload();
    });
}
