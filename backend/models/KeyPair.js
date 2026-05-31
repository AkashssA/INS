const mongoose = require('mongoose');

const keyPairSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  publicKey: { type: String, required: true },
  encryptedPrivateKey: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('KeyPair', keyPairSchema);
