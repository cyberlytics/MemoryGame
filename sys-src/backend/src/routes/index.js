var express = require('express');
var router = express.Router();
const WebSocket = require('ws')
const {v4: uuidv4} = require('uuid');
const clients = {};

const wss = new WebSocket.Server({port: 5555}, () => {
    console.log('Initialized game websocket server')
})

wss.on('connection', function connection(ws) {
    const clientId = uuidv4();
    clients[clientId] = ws;
    console.log(`Client connected: ${clientId}`);

    ws.on('message', (data) => {
    })

    ws.on('close', () => {});
})
wss.on('listening', () => {
    console.log('Game websocket: Listening on port 5555')
})
/* GET home page. */
router.get('/', function (req, res, next) {
    res.render('index', {title: 'Express'});
});

module.exports = router;
