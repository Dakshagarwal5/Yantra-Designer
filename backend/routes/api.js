const express = require('express');
const router = express.Router();
const { generateHandler } = require('../controllers/generateController');

router.post('/generate', generateHandler);

module.exports = router;
