const mongoose = require('mongoose');

const documentLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filename: { type: String, required: true },
  action: { type: String, enum: ['SIGNED', 'VERIFIED', 'ATTACK_SIMULATED'], required: true },
  status: { type: String, enum: ['SUCCESS', 'FAILED'], required: true },
  fileHash: { type: String }, // SHA-256 Hash
  signature: { type: String }, // Hex/Base64
  executionTimeMs: { type: Number },
  details: { type: String } // e.g. Failure reason
}, { timestamps: true });

module.exports = mongoose.model('DocumentLog', documentLogSchema);
