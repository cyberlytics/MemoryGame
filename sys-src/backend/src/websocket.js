const WebSocket = require('ws');
const {v4: uuidv4} = require('uuid');

function setupWebSocket(server) {
    const clients = {};
    const queueSmallGrid = {};
    const queueLargeGrid = {};
    const ongoing = {};

    const wss = new WebSocket.Server({server});

    wss.on('connection', function connection(ws) {
        const clientId = uuidv4();
        clients[clientId] = ws;
        console.log(`Client connected: ${clientId}`);

        ws.on('message', (data) => {
            let msg = JSON.parse(data);
            let matched = false;
            if (msg.type === 'singlePlayerSet') {
                ws.send(JSON.stringify({type: 'singlePlayerSetResponse', shuffled: shuffle(msg.lengthCards)}));
            }

            let opponent;
            if (msg.type === 'enqueue') {
                if (msg.grid === '6x4') {
                    queueSmallGrid.push(clientId);
                    if (queueSmallGrid.length > 1) {
                        queueSmallGrid.remove(clientId.indexOf(clientId));
                        opponent = queueSmallGrid.pop()
                        ongoing.push([clientId, opponent])
                        matched = true;
                    }
                }

                if (msg.grid === '6x6') {
                    queueLargeGrid.push(clientId);
                    if (queueLargeGrid.length > 1) {
                        queueLargeGrid.remove(clientId.indexOf(clientId));
                        opponent = queueLargeGrid.pop()
                        ongoing.push([clientId, opponent])
                        matched = true;
                    }
                }

                if (matched) {
                    let shuffledCards = shuffle(msg.lengthCards)
                    ws.send(JSON.stringify({
                        type: 'matchFound',
                        opponent: opponent,
                        shuffled: shuffledCards
                    }))

                    clients[opponent].send(JSON.stringify({
                        type: 'matchFound',
                        opponent: clientId,
                        shuffled: shuffledCards
                    }))
                }
            }
        });

        ws.on('close', () => {
            console.log(`Client disconnected: ${clientId}`);
            delete clients[clientId];
        });
    });

    return wss;
}

function shuffle(length) {
    let shuffled = new Array(length);
    for (let i = 0; i < length; i++) {
        let randIndex = Math.floor(Math.random() * (i + 1));
        shuffled[i] = randIndex;
    }
    return shuffled;
}

module.exports = setupWebSocket;