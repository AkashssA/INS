const express = require('express');
const router = express.Router();
const multer = require('multer');
const dsaController = require('../controllers/dsaController');
const authMiddleware = require('../middleware/authMiddleware');

const upload = multer({ storage: multer.memoryStorage() });

router.post('/sign', authMiddleware, upload.single('file'), dsaController.signDocument);
router.post('/verify', authMiddleware, upload.single('file'), dsaController.verifyDocument);
router.post('/simulate', authMiddleware, upload.fields([
  { name: 'originalFile', maxCount: 1 },
  { name: 'tamperedFile', maxCount: 1 }
]), dsaController.simulateAttack);

module.exports = router;
