const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

function setupWebSocket(server) {
    const clients = {};

    const wss = new WebSocket.Server({ server });

    wss.on('connection', function connection(ws) {
        const clientId = uuidv4();
        clients[clientId] = ws;
        console.log(`Client connected: ${clientId}`);

        ws.on('message', (data) => {
        });

        ws.on('close', () => {
            console.log(`Client disconnected: ${clientId}`);
            delete clients[clientId];
        });
    });

    return wss;
}

module.exports = setupWebSocket;