const crypto = require('crypto');

function getKey() {
    const key = process.env.DATA_ENCRYPTION_KEY;
    if (!key) {
        throw new Error('DATA_ENCRYPTION_KEY is required');
    }
    return crypto.createHash('sha256').update(key).digest();
}

function encryptText(plainText) {
    if (plainText === null || plainText === undefined) {
        return null;
    }
    const key = getKey();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(String(plainText), 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return [iv.toString('base64'), tag.toString('base64'), encrypted.toString('base64')].join('.');
}

function decryptText(cipherText) {
    if (cipherText === null || cipherText === undefined) {
        return null;
    }
    const parts = String(cipherText).split('.');
    if (parts.length !== 3) {
        throw new Error('Invalid cipher text');
    }
    const [ivB64, tagB64, dataB64] = parts;
    const iv = Buffer.from(ivB64, 'base64');
    const tag = Buffer.from(tagB64, 'base64');
    const data = Buffer.from(dataB64, 'base64');
    const key = getKey();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
    return decrypted.toString('utf8');
}

function decryptTextSafe(value) {
    if (value === null || value === undefined) {
        return null;
    }
    try {
        return decryptText(value);
    } catch (error) {
        return value;
    }
}

module.exports = {
    encryptText,
    decryptText,
    decryptTextSafe
};
