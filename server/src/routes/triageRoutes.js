const router = require('express').Router();
const auth = require('../middleware/auth');
const { publicTriageLimiter } = require('../middleware/rateLimit');
const { emergency, guest, loggedIn } = require('../controllers/triageController');

router.post('/emergency', publicTriageLimiter, emergency);
router.post('/guest', publicTriageLimiter, guest);
router.post('/', auth, publicTriageLimiter, loggedIn);

module.exports = router;