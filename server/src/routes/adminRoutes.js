const router = require('express').Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const hospitals = require('../controllers/hospitalController');
const doctors = require('../controllers/doctorController');

router.use(auth, role('admin'));

router.post('/hospitals', hospitals.create);
router.put('/hospitals/:id', hospitals.update);
router.delete('/hospitals/:id', hospitals.remove);

router.post('/doctors', doctors.create);
router.put('/doctors/:id', doctors.update);
router.delete('/doctors/:id', doctors.remove);

module.exports = router;