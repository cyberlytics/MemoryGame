var express = require('express');
var router = express.Router();var standing = {}
router.get('/solve', function(req, res, next) {
    standing += {'user': req.user, solved_num: req.query.solved_num ? req.query.solved_num : 0};
});


module.exports = router;
