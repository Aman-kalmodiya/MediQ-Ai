const router = require('express').Router();
const { list } = require('../controllers/doctorController');

router.get('/', list);

module.exports = router;