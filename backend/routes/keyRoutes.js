const express = require('express');
const router = express.Router();
const keyController = require('../controllers/keyController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/generate', authMiddleware, keyController.generateKeys);
router.get('/status', authMiddleware, keyController.getKeyStatus);

module.exports = router;
