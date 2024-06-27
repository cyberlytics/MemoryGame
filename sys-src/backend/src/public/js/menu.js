import themes from './themes.js';
console.log("Menu.js loaded");

class AudioController
{
    constructor()
    {
        this.clickButtonSound = new Audio('../sounds/click-1.wav');
        this.startGameSound = new Audio('../sounds/heavy-punch.mp3');
        this.startMatchSound = new Audio('../sounds/kiblast.mp3');
    }
    clickSound()
    {
        this.clickButtonSound.play();
    }

    startSound()
    {
        this.startGameSound.play();
    }
    matchSound()
    {
        this.startMatchSound.play();
    }
}


document.addEventListener('DOMContentLoaded', () => {
    const audioController = new AudioController();
    const themeButtons = document.querySelectorAll(".btn-theme");
    const playerButtons = document.querySelectorAll(".btn-players");
    const gridButtons = document.querySelectorAll(".btn-grid");
    const startButton = document.querySelector(".image-button");
    let selectedTheme = "dragonball";
    let selectedPlayers = "single";
    let selectedGrid = "4x6";
    
    let websocket = new WebSocket('ws://localhost:3000');
    websocket.onmessage = function (event) {
        const message = JSON.parse(event.data);
        if (message.type === 'clientId') {
            console.log('ClientId received: ', message.clientId)
            localStorage.setItem("clientId", message.clientId);
        }
        if (message.type === 'singlePlayerSetResponse') {
            console.log('Cardset received: ', message.shuffled);
            localStorage.setItem("shuffled", JSON.stringify(message.shuffled));
            setTimeout(leaveMainMenu, 1500);
        }
        if (message.type === 'matchFound') {
            console.log('Match found against: ', message.opponent, ' Cardset: ', message.shuffled, ' as ', message.position);
            localStorage.setItem("shuffled", JSON.stringify(message.shuffled));
            localStorage.setItem("position", message.position);
            setTimeout(leaveMainMenu, 1500);
        }
    }

    function updateButtonState(buttons, activeButton) {
        buttons.forEach(button => button.classList.remove("theme-active", "players-active", "grid-active"));
        activeButton.classList.add(activeButton.classList.contains("btn-theme") ? "theme-active" :
            activeButton.classList.contains("btn-players") ? "players-active" : "grid-active");
    }

    function addSound(elements) {
        elements.forEach(element => {
            element.addEventListener('mouseclick', () => audioController.clickSound());
            element.addEventListener('mouseclick', () => audioController.startSound());
        });
    }
    addSound(themeButtons);
    addSound(playerButtons);
    addSound(gridButtons);
    //addSound(startButton);



    themeButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedTheme = button.dataset.value;
            updateButtonState(themeButtons, button);
            audioController.clickSound();
        });
    });

    playerButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedPlayers = button.dataset.value;
            updateButtonState(playerButtons, button);
            audioController.clickSound();
        });
    });

    gridButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedGrid = button.dataset.value;
            updateButtonState(gridButtons, button);
            audioController.clickSound();
        });
    });

    startButton.addEventListener("click", () => {
        let queueWaiting = document.getElementById("queueWaiting");
        startButton.classList.add('clicked');
        localStorage.setItem("theme", selectedTheme);
        localStorage.setItem("grid", selectedGrid);
        localStorage.setItem("players", selectedPlayers);
        audioController.startSound();

        startButton.textContent = "Spiel startet...";
        startButton.disabled = true;
        queueWaiting.hidden = false;

        if (selectedPlayers === 'single') {
            websocket.send(JSON.stringify({ type: 'singlePlayerSet', grid: selectedGrid}));
        } else {
            websocket.send(JSON.stringify({ type: 'enqueue', grid: selectedGrid }));
        }
    });

    document.getElementById('leaveQueueButton').addEventListener('click',() =>{
        websocket.send(JSON.stringify({ type: 'leaveQueue' }));
        document.getElementById("queueWaiting").hidden = true;
        document.querySelector(".image-button").disabled = false;
        startButton.classList.remove('clicked');
        startButton.textContent = "Start Game";
    });

    function leaveMainMenu() {
        window.location.href = `gamefield.html?mode=${selectedPlayers}`;
    }
});

