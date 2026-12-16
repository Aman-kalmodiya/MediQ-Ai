const router = require('express').Router();
const { list } = require('../controllers/hospitalController');

router.get('/', list);

module.exports = router;