// COMPTE À REBOURS : 60 MINUTES

let tempsRestant = 60 * 60;

const affichage = document.getElementById("compteARebours");

function actualiserChronometre() {
    const minutes = Math.floor(tempsRestant / 60);
    const secondes = tempsRestant % 60;

    affichage.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(secondes).padStart(2, "0");

    if (tempsRestant > 0) {
        tempsRestant--;
    } else {
        clearInterval(chronometre);
        affichage.textContent = "00:00";
        alert("Temps écoulé !");
    }
}

actualiserChronometre();

const chronometre = setInterval(actualiserChronometre, 1000);


// BOUTON POUR OUVRIR UNE ÉNIGME

const boutonOuvrir = document.getElementById("boutonOuvrir");
const choixEnigme = document.getElementById("choixEnigme");

boutonOuvrir.addEventListener("click", function () {
    const numero = choixEnigme.value;
    window.location.href = "enigme" + numero + ".html";
});