const KeyPair = require('../models/KeyPair');
const crypto = require('crypto');
const { encryptPrivateKey } = require('../utils/cryptoUtils');

exports.generateKeys = async (req, res) => {
  try {
    const existingKeys = await KeyPair.findOne({ userId: req.user.id });
    if (existingKeys) {
      return res.status(400).json({ message: 'Keys already exist for this user' });
    }

    // Generate DSA key pair
    crypto.generateKeyPair('dsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
    }, async (err, publicKey, privateKey) => {
      if (err) {
        console.error('Key generation error:', err);
        return res.status(500).json({ message: 'Error generating keys' });
      }

      const encryptedPrivateKey = encryptPrivateKey(privateKey);

      const keyPair = new KeyPair({
        userId: req.user.id,
        publicKey,
        encryptedPrivateKey
      });

      await keyPair.save();

      res.status(201).json({ message: 'Keys generated successfully', publicKey });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getKeyStatus = async (req, res) => {
  try {
    const keyPair = await KeyPair.findOne({ userId: req.user.id });
    if (!keyPair) {
      return res.json({ hasKeys: false });
    }
    res.json({ hasKeys: true, publicKey: keyPair.publicKey, createdAt: keyPair.createdAt });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
