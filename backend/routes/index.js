const router = require('express').Router();
router.use('/bots', require('./bots'));
router.use('/external', require('./external'));
router.use('/', require('./system'));
module.exports = router;
