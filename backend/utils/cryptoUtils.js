const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';
// ENCRYPTION_KEY must be a 64 char hex string (32 bytes)
const getEncryptionKey = () => Buffer.from(process.env.ENCRYPTION_KEY, 'hex');

exports.encryptPrivateKey = (text) => {
  const iv = crypto.randomBytes(16);
  const key = getEncryptionKey();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
};

exports.decryptPrivateKey = (encryptedText) => {
  const [ivHex, encrypted] = encryptedText.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};
