const WebSocket = require('ws');
const {v4: uuidv4} = require('uuid');

function setupWebSocket(server) {
    const clients = {};
    const queueSmallGrid = [];
    const queueLargeGrid = [];
    const wss = new WebSocket.Server({server});

    wss.on('connection', function connection(ws) {
        let clientId = uuidv4();
        let opponent;
        let score = 0;
        clients[clientId] = {socket: ws, opponent: null};
        console.log(`Client connected: ${clientId}`);
        ws.send(JSON.stringify({type: 'clientId', clientId: clientId}));


        ws.on('message', (data) => {
                let msg = JSON.parse(data);
                let matched = false;

                if (msg.type === 'reconnect') {
                    delete clients[clientId];
                    clientId = msg.clientId;
                    if (clients[clientId]) {
                        clients[clientId].socket = ws;
                        ws.send(JSON.stringify({type: 'reconnectSuccess'}))
                        console.log(`Client reconnected: ${clientId}`);
                    } else {
                        console.log(`Wrong clientId for reconnect: ${clientId}`);
                    }
                }

                if (msg.type === 'singlePlayerSet') {
                    ws.send(JSON.stringify({
                        type: 'singlePlayerSetResponse',
                        shuffled: shuffle(parseGridToLength(msg.grid))
                    }));
                }

                if (msg.type === 'enqueue') {
                    console.log("enqueued")
                    if (msg.grid === '4x6') {
                        console.log("enqueued4x6")
                        if (queueSmallGrid.length > 0) {
                            opponent = queueSmallGrid.pop()
                            matched = true;
                        } else {
                            queueSmallGrid.push(clientId);
                        }
                    }

                    if (msg.grid === '6x6') {
                        console.log("enqueued6x6")
                        if (queueLargeGrid.length > 0) {
                            opponent = queueLargeGrid.pop()
                            matched = true;
                        } else {
                            queueLargeGrid.push(clientId);
                        }
                    }

                    if (matched) {
                        let shuffledCards = shuffle(parseGridToLength(msg.grid));
                        console.log("Players matched: ", clientId, ' vs. ', opponent, ' playing set: ', shuffledCards);
                        clients[clientId].opponent = opponent;
                        ws.send(JSON.stringify({
                            type: 'matchFound',
                            opponent: opponent,
                            shuffled: shuffledCards,
                            position: 'first'
                        }));
                        let opponentSocket = clients[opponent].socket;
                        clients[opponent].opponent = clientId;
                        opponentSocket.send(JSON.stringify({
                            type: 'matchFound',
                            opponent: clientId,
                            shuffled: shuffledCards,
                            position: 'second'
                        }));
                        console.log('Sent card sets to both players.')
                    }
                }

                if (msg.type === 'leaveQueue') {
                    console.log("Player ", clientId, ' left queue.')
                    delete queueSmallGrid[clientId];
                    delete queueLargeGrid[clientId];
                }

                if (msg.type === 'tookTurn') {
                    console.log("Player ", clientId, ' took turn.')
                    if (msg.success) {
                        score += 1;
                        clients[clients[clientId].opponent].socket.send(JSON.stringify({
                            type: 'opponentSolved',
                            opponentScore: score
                        }))
                    } else {
                        clients[clients[clientId].opponent].socket.send(JSON.stringify({
                            type: 'yourTurn',
                            opponentScore: score
                        }))
                    }
                }
            }
        );
    });

    return wss;
}

function shuffle(length) {
    console.log('Shuffling..')
    let shuffled = Array.from({length: length}, (_, i) => i);
    for (let i = 0; i < length; i++) {
        let j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function parseGridToLength(gridSize) {
    return gridSize[0] * gridSize[2];
}

module.exports = setupWebSocket;