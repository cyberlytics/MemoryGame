class AudioController
{
    constructor()
    {
        this.startMainMenuSound = new Audio('../sounds/prologue-music.wav');
        this.clickButtonSound = new Audio('../sounds/click-1.wav');
        this.startGameSound = new Audio('../sounds/heavy-punch.mp3');
        this.flipSound = new Audio('../sounds/page-flip.wav');
        this.startMatchSound = new Audio("../sounds/kiblast.mp3");
        this.startMismatchSound = new Audio('../sounds/mismatch-1.wav');
        this.startBackgroundSound = new Audio('../sounds/ingamesound.wav');

        this.startBackgroundSound.volume = 0.1;
        this.startBackgroundSound.loop = true;
    }
    //Main Menu
    menuBackgroundSound()
    {
        this.startMainMenuSound.play();
    }
    clickSound()
    {
        this.clickButtonSound.play();
    }
    startSound()
    {
        this.startGameSound.play();
    }

    //In game
    flip() {
        this.flipSound.play();
    }
    matchSound()
    {
        this.startMatchSound.play();
    }
    mismatchSound()
    {
        this.startMismatchSound.play();
    }
    backgroundSound()
    {
        this.startBackgroundSound.play();
    }
    backgroundSoundStop()
    {
        this.startBackgroundSound.pause();
        this.startBackgroundSound.currentTime = 0;
    }
}
export default AudioController;