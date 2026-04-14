const express = require('express');
const router = express.Router();
const { getAlgorithms, generateData } = require('../controllers/dsaController');

router.get('/algorithms', getAlgorithms);
router.get('/generate', generateData);

module.exports = router;
