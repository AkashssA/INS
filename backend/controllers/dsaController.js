const crypto = require('crypto');
const KeyPair = require('../models/KeyPair');
const DocumentLog = require('../models/DocumentLog');
const { decryptPrivateKey } = require('../utils/cryptoUtils');

exports.signDocument = async (req, res) => {
  const startTime = Date.now();
  try {
    if (!req.file) return res.status(400).json({ message: 'No file provided' });
    const fileBuffer = req.file.buffer;

    const keyPair = await KeyPair.findOne({ userId: req.user.id });
    if (!keyPair) return res.status(400).json({ message: 'No keys found for user. Please generate keys first.' });

    const privateKey = decryptPrivateKey(keyPair.encryptedPrivateKey);

    const hash = crypto.createHash('sha256').update(fileBuffer).digest();

    const sign = crypto.createSign('SHA256');
    sign.update(fileBuffer);
    sign.end();
    const signature = sign.sign(privateKey, 'hex');

    const executionTimeMs = Date.now() - startTime;

    await DocumentLog.create({
      userId: req.user.id,
      filename: req.file.originalname,
      action: 'SIGNED',
      status: 'SUCCESS',
      fileHash: hash.toString('hex'),
      signature,
      executionTimeMs
    });

    res.json({
      signature,
      fileHash: hash.toString('hex'),
      executionTimeMs,
      message: 'Document signed successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during signing' });
  }
};

exports.verifyDocument = async (req, res) => {
  const startTime = Date.now();
  try {
    if (!req.file) return res.status(400).json({ message: 'No file provided' });
    const fileBuffer = req.file.buffer;
    const { signature, publicKey } = req.body;
    
    if (!signature || !publicKey) {
      return res.status(400).json({ message: 'Signature and public key are required' });
    }

    const hash = crypto.createHash('sha256').update(fileBuffer).digest();

    const verify = crypto.createVerify('SHA256');
    verify.update(fileBuffer);
    verify.end();

    const isValid = verify.verify(publicKey, signature, 'hex');

    const executionTimeMs = Date.now() - startTime;

    await DocumentLog.create({
      userId: req.user.id,
      filename: req.file.originalname,
      action: 'VERIFIED',
      status: isValid ? 'SUCCESS' : 'FAILED',
      fileHash: hash.toString('hex'),
      executionTimeMs,
      details: isValid ? 'Signature verified' : 'Invalid signature or tampered file'
    });

    res.json({
      isValid,
      fileHash: hash.toString('hex'),
      executionTimeMs,
      message: isValid ? 'Signature is valid' : 'Signature is invalid'
    });
  } catch (error) {
    console.error(error);
    // Verification can fail if keys are formatted wrong or sig is garbage
    res.status(400).json({ message: 'Failed to verify. Ensure signature and key formats are correct.' });
  }
};

exports.simulateAttack = async (req, res) => {
  const startTime = Date.now();
  try {
    if (!req.files || !req.files['originalFile'] || !req.files['tamperedFile']) {
      return res.status(400).json({ message: 'Both original and tampered files are required' });
    }
    const originalFile = req.files['originalFile'][0].buffer;
    const tamperedFile = req.files['tamperedFile'][0].buffer;
    
    const keyPair = await KeyPair.findOne({ userId: req.user.id });
    if (!keyPair) return res.status(400).json({ message: 'No keys found' });

    const privateKey = decryptPrivateKey(keyPair.encryptedPrivateKey);

    const sign = crypto.createSign('SHA256');
    sign.update(originalFile);
    sign.end();
    const signature = sign.sign(privateKey, 'hex');

    const verify = crypto.createVerify('SHA256');
    verify.update(tamperedFile);
    verify.end();

    const isValid = verify.verify(keyPair.publicKey, signature, 'hex');
    const executionTimeMs = Date.now() - startTime;

    await DocumentLog.create({
      userId: req.user.id,
      filename: req.files['tamperedFile'][0].originalname,
      action: 'ATTACK_SIMULATED',
      status: 'SUCCESS',
      executionTimeMs,
      details: `Attack Simulation. Original signature tested on tampered file. Valid: ${isValid}`
    });

    res.json({
      originalSignature: signature,
      tamperedFileVerified: isValid,
      executionTimeMs,
      message: 'Attack simulation completed'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during attack simulation' });
  }
};
