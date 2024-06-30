import themes from "./themes.js";
import AudioController from './audio.js';

let game;
let websocket;

document.querySelectorAll('.restart-btn, .back-btn').forEach(btn => {
    btn.addEventListener('click', () => this.closeResultModal());
});

document.addEventListener('DOMContentLoaded', () => {
    const clientId = localStorage.getItem('clientId');
    const urlParams = new URLSearchParams(window.location.search);
    const gameMode = urlParams.get('mode');
    if (clientId) {
        websocket = new WebSocket(`ws://${window.location.host}`);

        websocket.onopen = function () {
            websocket.send(JSON.stringify({ type: 'reconnect', clientId: clientId }));
        };

        websocket.onmessage = function (event) {
            const message = event.data;
        };
        initGame(gameMode === 'multi');
    } else {
        window.location.href = 'index.html';
    }
});

function loadGameSettings() {
    return {
        theme: localStorage.getItem("theme") || "memes",
        grid: localStorage.getItem("grid") || "6x4",
        players: localStorage.getItem("players") || "single"
    };
}

function initGame(isMultiplayer)
{
    game = new Memory(isMultiplayer);
    game.startGame();

    const restartButton = document.querySelector('.restart-btn');
    if (restartButton) {
        restartButton.addEventListener('click', () => game.restartGame());
    }
    const backButton = document.querySelector('.back-btn');
    if(backButton)
        backButton.addEventListener('click', () => game.backToMainMenu());
}

/*
function loadCSS(url)
{
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    document.head.appendChild(link);
}
loadCSS('styles.css');
 */

class Memory
{

    constructor(cards, isMultiplayer)
    {
        this.gameContainer = document.getElementById('game-container');
        this.cardsArray = [];
        this.audioController = new AudioController();
        this.timer = null;
        this.currentPlayer = 0;
        this.movesCounter = 0;
        this.playerScores = [];
        this.matchedCards = [];
        this.cardToCheck = null;
        this.busy = false;
        this.numberOfPlayers = 1;

        this.isMultiplayer = isMultiplayer;
        this.numberOfPlayers = isMultiplayer ? 2 : 1;
        this.currentTheme = null;
    }

    /*What to do when the game starts*/
    startGame()
    {
        const settings = loadGameSettings();
        this.currentTheme = themes[settings.theme];
        this.grid = settings.grid;
        this.isMultiplayer = settings.players === "multi";
        this.setGridCSS();
        this.createCards();
        this.setupCards();
        if (this.timer) {
            clearInterval(this.timer);
        }
        this.audioController.backgroundSoundStop();
        this.audioController.backgroundSound();
        this.currentPlayer = 0;
        this.movesCounter = 0;
        this.numberOfPlayers = this.isMultiplayer ? 2 : 1;
        this.playerScores = new Array(this.numberOfPlayers).fill(0);
        this.matchedCards = [];
        this.busy = true;
        this.position = localStorage.getItem("position");
        let shuffledOrder = JSON.parse(localStorage.getItem("shuffled"));
        for (let i = 0; i < shuffledOrder.length; i++) {
            const cardPosition = shuffledOrder[i];
            this.cardsArray[i].style.order = (String)(cardPosition);
        }
        this.updateScoreDisplay();
        this.updateCurrentPlayerDisplay();
        if (this.isMultiplayer && this.position === 'second'){
            this.switchPlayer()
            this.pauseAndWaitField();
        } 
        
        

        setTimeout(() => {
            this.hideCards();
            this.busy = false;
            this.startTimer();
            this.updatePlayerInfoDisplay();
        }, 500);
        this.updatePlayerInfoDisplay();
    }

    //Restart-timer fixed
    //AudioController-issues fixed
    restartGame()
    {
        this.audioController.backgroundSound();
        clearInterval(this.timer);
        this.startGame();
    }

    backToMainMenu()
    {
        this.audioController.backgroundSoundStop();
        clearInterval(this.timer);

        window.history.pushState({page: 'mainMenu'}, 'Main Menu', 'index.html');
        window.dispatchEvent(new PopStateEvent('popstate', { state: {page: 'mainMenu'} }));
    }

    createCards() {
        console.log("Creating cards with grid:", this.grid);
        this.gameContainer.innerHTML = ''; // Leert den Container
        const [rows, cols] = this.grid.split('x').map(Number);
        const totalCards = rows * cols;

        //console.log("Total cards to create:", totalCards);

        for (let i = 0; i < totalCards; i++) {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
            <div class="card-back card-face">
                <img class="card-back-image" src="${this.currentTheme.cardBack}">
            </div>
            <div class="card-front card-face">
                <img class="card-value" src="">
            </div>
        `;
            this.gameContainer.appendChild(card);

            card.addEventListener('click', () => this.flipCard(card));
        }
        this.cardsArray = Array.from(this.gameContainer.getElementsByClassName('card')).sort();
        console.log("Cards created:", this.cardsArray.length);
    }

    setupCards() {
        const [rows, cols] = this.grid.split('x').map(Number);
        const totalCards = rows * cols;
        const cardPairs = this.currentTheme.cards.slice(0, totalCards / 2);
        const gameCards = [...cardPairs, ...cardPairs];

        this.cardsArray.forEach((card, index) => {
            const cardFront = card.querySelector('.card-front img');
            cardFront.src = gameCards[index].image;
            card.dataset.value = gameCards[index].value;
        });
    }

    setGridCSS() {
        const [rows, cols] = this.grid.split('x').map(Number);
        this.gameContainer.style.gridTemplateColumns = `repeat(${cols}, auto)`;
    }

    startTimer()
    {
        const minutes = document.querySelector(".minutes");
        const seconds = document.querySelector(".seconds");
        let mins = 0; // minutes
        let secs = 0; // seconds

        /* Sets the game time countdown */
        this.timer = setInterval(() => {
            if (secs === 59) {
                secs = 0;
                mins++;
            } else {
                secs++;
            }

            minutes.textContent = mins;
            seconds.textContent = (secs < 10) ? "0" + secs : secs;

            if (!this.isMultiplayer) {
                this.updateTimeDisplay();
            }
        }, 1000);
    }

    hideCards()
    {
        this.cardsArray.forEach(card => {
            card.classList.remove('visible');
            card.classList.remove('matched');
        });
    }

    flipCard(card)
    {
        const moves = document.querySelector(".moves");
        if(this.canFlipCard(card))
        {
            this.audioController.flip();
            card.classList.add('visible');

            if(this.cardToCheck)
            {
                this.checkForCardMatch(card);
                this.movesCounter++;
                moves.textContent = this.movesCounter;
            }

            else
            {
                this.cardToCheck = card;
            }
        }

    }

    getCardType(card)
    {
        return card.dataset.value;
    }

    checkForCardMatch(card) {
        if (this.getCardType(card) === this.getCardType(this.cardToCheck)) {
            this.cardMatch(card, this.cardToCheck);
            this.playerScores[this.currentPlayer] += 1;
            this.cardToCheck = null;
            if (this.isMultiplayer){
                websocket.send(JSON.stringify({type: 'tookTurn', success: true}))
            }
        } else {
            this.cardMismatch(card, this.cardToCheck);
            this.cardToCheck = null;
            if (this.isMultiplayer){
                websocket.send(JSON.stringify({type: 'tookTurn', success: false}))
                this.pauseAndWaitField();
            }
        }
    }

    pauseAndWaitField(){
        let gamefield = document.getElementById('game-container')
        let waiting = document.getElementById('waiting')
        gamefield.style.pointerEvents = 'none';
        waiting.hidden = false;
        websocket.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            if (msg.type === 'yourTurn') {
                gamefield.style.pointerEvents = 'auto';
                waiting.hidden = true;
                this.playerScores[1] = msg.opponentScore;
                this.switchPlayer();
            }
            if (msg.type === 'opponentSolved') {
                this.playerScores[1] = msg.opponentScore;
                this.updatePlayerInfoDisplay()
            }
        };
    }
    
    cardMatch(card1, card2)
    {
        this.matchedCards.push(card1);
        this.matchedCards.push(card2);
        card1.classList.add('matched');
        card2.classList.add('matched');
        this.audioController.matchSound();
        this.updateScoreDisplay();
        this.updatePlayerInfoDisplay();
        if(this.matchedCards.length === this.cardsArray.length) this.victory();
    }

    cardMismatch(card1, card2)
    {
        this.audioController.mismatchSound();
        this.busy = true;
        setTimeout (() =>{
            card1.classList.remove('visible');
            card2.classList.remove('visible');
            if (this.isMultiplayer) this.switchPlayer();

            this.busy = false;
        }, 1000);
    }

    switchPlayer()
    {
        this.currentPlayer = (this.currentPlayer + 1) % this.numberOfPlayers;
        this.updatePlayerInfoDisplay();
    }

    updateScoreDisplay()
    {
        for (let i = 0; i < this.numberOfPlayers; i++) {
            const scoreElement = document.getElementById(`player${i+1}Score`);
            if (scoreElement) scoreElement.textContent = this.playerScores[i];
        }
    }

    updateCurrentPlayerDisplay() {
        const currentPlayerElement = document.getElementById('currentPlayer');
        if (currentPlayerElement) currentPlayerElement.textContent = `Spieler ${this.currentPlayer + 1}`;
    }

    updateTimeDisplay() {
        const minutes = document.querySelector(".minutes").textContent;
        const seconds = document.querySelector(".seconds").textContent;

        const timeDisplayElement = document.getElementById('timeDisplay');
        if (timeDisplayElement) timeDisplayElement.textContent = `Zeit: ${minutes}:${seconds}`;
    }

    updatePlayerInfoDisplay() {
        const playerInfo = document.getElementById('playerInfo');
        const timeInfo = document.getElementById('timeInfo');
        const movesInfo = document.getElementById('movesInfo');
        if (!playerInfo || !timeInfo || !movesInfo) return;

        playerInfo.innerHTML = '';

        if (this.isMultiplayer)
        {
            for (let i = 0; i < this.numberOfPlayers; i++)
            {
                const playerBox = document.createElement('div');
                playerBox.className = `player-box ${i === this.currentPlayer ? 'active' : ''}`;
                playerBox.innerHTML = `
                <h3>Spieler ${i + 1}</h3>
                <p>Punkte: ${this.playerScores[i]}</p>
            `;
                playerInfo.appendChild(playerBox);
            }
            timeInfo.style.display = 'none';
            movesInfo.style.display = 'none';
        }
        else
        {
            playerInfo.style.display = 'none';
            timeInfo.style.display = 'block';
            movesInfo.style.display = 'block';
            movesInfo.innerHTML = `<span class="moves">${this.movesCounter}</span> Züge`;
            this.updateTimeDisplay();
        }
    }

    updateResultModal() {
        const modal = document.getElementById('result-modal');
        const singlePlayerResult = modal.querySelector('.single-player-result');
        const multiPlayerResult = modal.querySelector('.multi-player-result');
        if (this.isMultiplayer)
        {
            multiPlayerResult.classList.add('active');
            singlePlayerResult.classList.remove('active');
            const resultTitle = multiPlayerResult.querySelector('.multiplayer-result');
            const playerResults = multiPlayerResult.querySelector('.player-results');

            let maxScore = Math.max(...this.playerScores);
            let winners = this.playerScores.reduce((acc, score, index) =>
                score === maxScore ? acc.concat(index + 1) : acc, []);

            if (winners.length > 1)
            {
                resultTitle.textContent = `Unentschieden zwischen Spieler ${winners.join(' und ')}!`;
            }
            else
            {
                resultTitle.textContent = `Gewinner ist Spieler ${winners[0]}!`;
            }

            playerResults.innerHTML = this.playerScores.map((score, index) =>
                `<li>Spieler ${index + 1}: ${score} Paare</li>`
            ).join('');

        }
        else
        {
            singlePlayerResult.classList.add('active');
            multiPlayerResult.classList.remove('active');

            const timeResult = singlePlayerResult.querySelector('.time-result');
            const movesResult = singlePlayerResult.querySelector('.moves-result');

            const minutes = document.querySelector(".minutes").textContent;
            const seconds = document.querySelector(".seconds").textContent;
            timeResult.textContent = `${minutes}:${seconds}`;
            movesResult.textContent = this.movesCounter;
        }
        setTimeout(() => {
            modal.classList.add('show');
        }, 100);
    }
    closeResultModal() {
        const modal = document.getElementById('result-modal');
        modal.classList.remove('show');
    }


    victory()
    {
        this.audioController.backgroundSoundStop();
        clearInterval(this.timer);
        this.updateResultModal();
    }


    canFlipCard(card)
    {
        return !this.busy && !this.matchedCards.includes(card) && card !== this.cardToCheck;
    }
}