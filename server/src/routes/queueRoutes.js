const router = require('express').Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const { myQueue } = require('../controllers/queueController');

router.get('/my', auth, role('doctor'), myQueue);

module.exports = router;