const express = require('express');
const router = express.Router();
const { getToday, listAll, create, remove } = require('../controllers/dailyController');
const adminMiddleware = require('../middleware/adminMiddleware');
const optionalAuth = require('../middleware/optionalAuth');

router.get('/today', optionalAuth, getToday);
router.get('/', adminMiddleware, listAll);
router.post('/', adminMiddleware, create);
router.delete('/:id', adminMiddleware, remove);

module.exports = router;
