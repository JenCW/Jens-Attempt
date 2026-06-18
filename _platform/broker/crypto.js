'use strict';
const crypto = require('crypto');

// BROKER_MASTER_KEY: 64 hex chars (32 bytes). Lives ONLY in this service's env — never the shared env group.
function masterKey() {
  const hex = process.env.BROKER_MASTER_KEY || '';
  if (!/^[0-9a-f]{64}$/i.test(hex)) throw new Error('BROKER_MASTER_KEY missing or not 64 hex chars');
  return Buffer.from(hex, 'hex');
}

function encrypt(plaintextObj) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', masterKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(plaintextObj), 'utf8'), cipher.final()]);
  return { iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), ciphertext: ciphertext.toString('base64') };
}

function decrypt({ iv, tag, ciphertext }) {
  const decipher = crypto.createDecipheriv('aes-256-gcm', masterKey(), Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  const plain = Buffer.concat([decipher.update(Buffer.from(ciphertext, 'base64')), decipher.final()]);
  return JSON.parse(plain.toString('utf8'));
}

module.exports = { encrypt, decrypt };
