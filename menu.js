import themes from './themes.js';
console.log("Menu.js loaded");
document.addEventListener('DOMContentLoaded', () => {
    const themeButtons = document.querySelectorAll(".btn-theme");
    const playerButtons = document.querySelectorAll(".btn-players");
    const gridButtons = document.querySelectorAll(".btn-grid");
    const startButton = document.getElementById("start-game-button");

    let selectedTheme = "memes";
    let selectedPlayers = "single";
    let selectedGrid = "6x4";

    function updateButtonState(buttons, activeButton) {
        buttons.forEach(button => button.classList.remove("theme-active", "players-active", "grid-active"));
        activeButton.classList.add(activeButton.classList.contains("btn-theme") ? "theme-active" :
            activeButton.classList.contains("btn-players") ? "players-active" : "grid-active");
    }

    const themeContainer = document.querySelector('.selection-buttons');
    Object.keys(themes).forEach((themeKey, index) => {
        const button = document.createElement('button');
        button.className = `btn btn-mode btn-theme ${index === 0 ? 'theme-active' : ''}`;
        button.dataset.value = themeKey;
        button.textContent = themes[themeKey].name;
        themeContainer.appendChild(button);
    });

    themeButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedTheme = button.dataset.value;
            updateButtonState(themeButtons, button);
        });
    });

    playerButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedPlayers = button.dataset.value;
            updateButtonState(playerButtons, button);
        });
    });

    gridButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedGrid = button.dataset.value;
            updateButtonState(gridButtons, button);
        });
    });

    startButton.addEventListener("click", () => {
        localStorage.setItem("theme", selectedTheme);
        localStorage.setItem("grid", selectedGrid);
        localStorage.setItem("players", selectedPlayers);

        window.location.href = `gamefield.html?mode=${selectedPlayers}`;
    });
});