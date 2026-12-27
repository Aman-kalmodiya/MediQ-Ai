const router = require('express').Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const { publicTriageLimiter } = require('../middleware/rateLimit');
const { bookLoggedIn, bookGuest, my } = require('../controllers/appointmentController');

router.post('/guest', publicTriageLimiter, bookGuest);
router.post('/', auth, role('patient'), publicTriageLimiter, bookLoggedIn);
router.get('/my', auth, role('patient'), my);

module.exports = router;