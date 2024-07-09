const WebSocket = require('ws');
const http = require('http');
const setupWebSocket = require('../websocket');
const app = require("../app");

describe('WebSocket Tests', () => {
    let server;
    let websocketServer;
    let clientSocket;
    let clientId;
    let previousClientIds = [];

    beforeAll((done) => {
        server = http.createServer(app);
        app.set('port', 3000);
        websocketServer = setupWebSocket(server);
        done();
    });

    beforeEach((done) => {
        clientSocket = new WebSocket('ws://localhost:3000');
        clientSocket.onopen = () => {
            done();
        };
    });

    afterEach((done) => {
        clientSocket.onclose = () => {
            done();
        };
        clientSocket.close();
    });
    
    //INFO: If this fails, comment out beforeAll((done) and start NodeJS manually before running tests
    test('Client receives clientId on connection', (done) => {
        clientSocket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            expect(message.type).toBe('clientId');
            //regex source: https://regex101.com/library/cC1yI5?orderBy=RELEVANCE&search=uuid4
            expect(message.clientId).toMatch(/^[a-fA-F\d]{8}(?:\-[a-fA-F\d]{4}){3}\-[a-fA-F\d]{12}$/);
            clientId = message.clientId;
            previousClientIds.push(clientId)
            done();
        };
    });

    test('Client can enqueue for a small grid', (done) => {
        let secondaryClientSocket = new WebSocket('ws://localhost:3000');
        let responsePrimary;
        let responseSecondary;
        let secondaryClientId;

        clientSocket.onmessage = (event) => {
            let msg = JSON.parse(event.data);
            if (msg.type === 'clientId') {
                clientId = msg.clientId;
            } else {
                responsePrimary = msg;
                expect(responsePrimary.type).toBe('matchFound');
                expect(responseSecondary.type).toBe('matchFound');
                expect(responsePrimary.opponent).toBe(secondaryClientId);
                expect(responseSecondary.opponent).toBe(clientId);
                expect(responsePrimary.shuffled.length).toBe(24);
                expect(responseSecondary.shuffled.length).toBe(24);
                expect(responsePrimary.position).toBe('second');
                expect(responseSecondary.position).toBe('first');
                done();
            }
        };
        clientSocket.send(JSON.stringify({type: 'enqueue', grid: '4x6'}));

        secondaryClientSocket.onopen = (event) => {
            secondaryClientSocket.send(JSON.stringify({type: 'enqueue', grid: '4x6'}));
            secondaryClientSocket.onmessage = (event) => {
                let msg = JSON.parse(event.data);
                if (msg.type === 'clientId') {
                    secondaryClientId = msg.clientId;
                } else {
                    responseSecondary = msg;
                }
            }
        };
    });

    test('Client reconnecting with older clientIds', (done) => {
        previousClientIds.forEach(id => {
            clientSocket.send(JSON.stringify({type: 'reconnect', clientId: clientId}));
            clientSocket.onmessage = (event) => {
                let msg = JSON.parse(event.data);
                if (msg.type === 'clientId') {
                    clientId = msg.clientId;
                } else {
                    let message = JSON.parse(event.data);
                    expect(message.type).toBe('reconnectSuccess');
                    done();
                }
            };
        });
    });
});