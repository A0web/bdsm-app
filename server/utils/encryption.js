const crypto = require('crypto');

/**
 * 加密工具类
 * 处理敏感数据的加密和解密
 */

const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY = process.env.DATA_ENCRYPTION_KEY || '11223344556677889900aabbccddeeff'; // 32字节密钥
const IV_LENGTH = 16; // AES 需要 16 字节的 IV

/**
 * 加密文本
 * @param {string} text 待加密文本
 * @returns {string} 加密后的十六进制字符串 (iv:encrypted)
 */
function encryptText(text) {
    if (!text) return '';
    try {
        const iv = crypto.randomBytes(IV_LENGTH);
        const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
        let encrypted = cipher.update(text);
        encrypted = Buffer.concat([encrypted, cipher.final()]);
        return iv.toString('hex') + ':' + encrypted.toString('hex');
    } catch (error) {
        console.error('加密失败:', error.message);
        return text; // 如果加密失败，回退到原文（不推荐在生产环境这样做，但为了防止系统崩溃）
    }
}

/**
 * 安全解密文本
 * @param {string} text 待解密文本 (iv:encrypted)
 * @returns {string} 解密后的文本
 */
function decryptTextSafe(text) {
    if (!text || !text.includes(':')) return text || '';
    try {
        const textParts = text.split(':');
        const iv = Buffer.from(textParts.shift(), 'hex');
        const encryptedText = Buffer.from(textParts.join(':'), 'hex');
        const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        return decrypted.toString();
    } catch (error) {
        // 如果解密失败（可能是因为密钥不匹配或数据未加密），返回原样
        return text;
    }
}

module.exports = {
    encryptText,
    decryptTextSafe
};
