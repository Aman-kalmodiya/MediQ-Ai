const router = require('express').Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const { publicTriageLimiter } = require('../middleware/rateLimit');
const { bookLoggedIn, bookGuest, my } = require('../controllers/appointmentController');
const { updateStatus, position } = require('../controllers/queueController');

router.post('/guest', publicTriageLimiter, bookGuest);
router.post('/', auth, role('patient'), publicTriageLimiter, bookLoggedIn);
router.get('/my', auth, role('patient'), my);
router.get('/:id/position', position);
router.patch('/:id/status', auth, role('doctor'), updateStatus);

module.exports = router;