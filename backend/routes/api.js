var express = require('express');
var router = express.Router();
var randomizedSet = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
var results = {}
var standing = {}
router.get('/solve', function (req, res, next) {
    standing += {'user': req.user, solved_num: req.query.solved_num ? req.query.solved_num : 0};
});

router.get('/rng', function (req, res, next) {
    res.send(randomizedSet.sort(() => Math.random() - 0.5));
});

router.get('/result', function (req, res, next) {
    results.append({'player': req.user, 'score': req.score})
});

module.exports = router;
