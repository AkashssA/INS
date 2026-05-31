const express = require('express');
const router = express.Router();
const logController = require('../controllers/logController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/history', authMiddleware, logController.getHistory);
router.delete('/history', authMiddleware, logController.clearHistory);
router.delete('/history/:id', authMiddleware, logController.deleteLogEntry);
router.get('/performance', authMiddleware, logController.getPerformance);

module.exports = router;
