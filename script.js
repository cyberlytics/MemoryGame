
class memory
{
    constructor(cards)
    {
        this.cardsArray = cards;
    }

    /*What to do when the game starts*/
    startGame()
    {
        this.cardToCheck = null;
        this.matchedCards = [];
        this.busy = true;

        this.shuffleCards();

        setTimeout(() =>
        {
            this.shuffleCards();
            this.busy = false;

        },500);
        this.hideCards();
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
        if(this.canFlipCard(card))
        {
            card.classList.add('visible');

            if(this.cardToCheck)
            {
                this.checkForCardMatch(card);
            }

            else
            {
                this.cardToCheck = card;
            }
        }
    }

    getCardType(card)
    {
        return card.getElementsByClassName('card_value')[0].src;
    }

    checkForCardMatch(card)
    {
        if(this.getCardType(card) === this.getCardType(this.cardToCheck))
            this.cardMatch(card, this.cardToCheck);

        else
            this.cardMismatch(card, this.cardToCheck);
        this.cardToCheck = null;
    }

    cardMatch(card1, card2)
    {
        this.matchedCards.push(card1);
        this.matchedCards.push(card2);
        card1.classList.add('matched');
        card2.classList.add('matched');
    }

    cardMismatch(card1, card2)
    {
        this.busy = true;
        setTimeout (() =>{
            card1.classList.remove('visible');
            card2.classList.remove('visible');
            //next player

            this.busy = false;
        }, 1000);
    }


    /*Card shuffle algorithm*/
    shuffleCards()
    {
        for(let i = this.cardsArray.length -1; i>0; i--)
        {
            let randIndex = Math.floor(Math.random() * (i+1));
            this.cardsArray[randIndex].style.order = i;
            this.cardsArray[i].style.order = randIndex;
        }
    }

    canFlipCard(card)
    {
        return !this.busy && !this.matchedCards.includes(card) && card !== this.cardToCheck;
    }
}

function ready()
{

    let cards = Array.from(document.getElementsByClassName('card'));
    let game = new memory(cards);

    document.getElementById('startbutton').addEventListener('click', function()
    {
        game.startGame();

    });

    cards.forEach(card => {
        card.addEventListener('click', () => {
            game.flipCard(card);
        });
    });
}

if(document.readyState === 'loading')
{
    document.addEventListener('DOMContentLoaded', ready());
}
else
{
    ready();
}