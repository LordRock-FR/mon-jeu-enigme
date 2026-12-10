
const listeEnigmes = document.getElementById("listeEnigmes");

// Création des 20 énigmes
for (let i = 1; i <= 20; i++) {

    const bouton = document.createElement("a");

    bouton.className = "carte-enigme";
    bouton.href = `enigme${i}.html`;

    bouton.innerHTML = `
        <div class="numero-enigme">${i}</div>

        <div class="texte-enigme">
            <strong>ÉNIGME ${i}</strong>
            <small>Un nouveau mystère vous attend...</small>
        </div>

        <div class="fleche">›</div>
    `;

    listeEnigmes.appendChild(bouton);
}

// COMPTE À REBOURS : 60 MINUTES
const dureeTotale = 60 * 60;
let tempsRestant = dureeTotale;

const affichageTimer = document.getElementById("timer");
const progression = document.getElementById("progression");
const messageTimer = document.getElementById("messageTimer");

const circonference = 2 * Math.PI * 96;
progression.style.strokeDasharray = circonference;

function actualiserTimer() {

    const minutes = Math.floor(tempsRestant / 60);
    const secondes = tempsRestant % 60;

    affichageTimer.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(secondes).padStart(2, "0");

    const pourcentage = tempsRestant / dureeTotale;
    progression.style.strokeDashoffset =
        circonference * (1 - pourcentage);

    if (tempsRestant <= 0) {
        affichageTimer.textContent = "00:00";
        messageTimer.textContent = "✦ TEMPS ÉCOULÉ ✦";
        clearInterval(compteARebours);
        return;
    }

    if (tempsRestant <= 300) {
        messageTimer.textContent = "⚠ DERNIÈRES MINUTES !";
        progression.style.stroke = "#d75b4b";
    } else if (tempsRestant <= 1200) {
        messageTimer.textContent = "✦ LE TEMPS PRESSE ! ✦";
    }
}

actualiserTimer();

const compteARebours = setInterval(() => {
    if (tempsRestant > 0) {
        tempsRestant--;
        actualiserTimer();
    }
}, 1000);
