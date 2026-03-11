const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

/**
 * 获取HTML内容
 * @param {string} url 
 * @returns {Promise<string>}
 */
const fetchHtml = (url) => new Promise((resolve, reject) => {
    if (url.startsWith('file://')) {
        try {
            // Remove file:// prefix and normalize path
            const filePath = path.resolve(process.cwd(), url.replace('file:///', '').replace('file://', ''));
            const content = fs.readFileSync(filePath, 'utf8');
            resolve(content);
            return;
        } catch (error) {
            reject(new Error(`文件读取失败: ${error.message}`));
            return;
        }
    }

    const client = url.startsWith('https') ? https : http;
    const req = client.get(url, (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location) {
            const redirectUrl = new URL(res.headers.location, url).toString();
            fetchHtml(redirectUrl).then(resolve).catch(reject);
            return;
        }
        if (status >= 400) {
            reject(new Error(`请求失败: ${status}`));
            return;
        }
        
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
            const buffer = Buffer.concat(chunks);
            let html = '';
            
            // Try to detect encoding from content-type header
            const contentType = res.headers['content-type'] || '';
            const charsetMatch = contentType.match(/charset=([\w-]+)/i);
            const charset = charsetMatch ? charsetMatch[1].toLowerCase() : 'utf-8';
            
            try {
                const decoder = new TextDecoder(charset);
                html = decoder.decode(buffer);
            } catch (e) {
                // Fallback to utf-8 if specified charset fails or is unsupported
                try {
                    // Try gbk for Chinese sites if utf-8 fails or charset is unknown
                    if (!charsetMatch && (url.includes('.cn') || url.includes('chinese'))) {
                         const decoder = new TextDecoder('gbk');
                         html = decoder.decode(buffer);
                    } else {
                        html = buffer.toString('utf8');
                    }
                } catch (e2) {
                    html = buffer.toString('utf8');
                }
            }
            resolve(html);
        });
    });
    req.on('error', reject);
    req.setTimeout(15000, () => {
        req.destroy(new Error('请求超时'));
    });
});

/**
 * 规范化HTML文本
 * @param {string} html 
 * @returns {string}
 */
const normalizeText = (html) => html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\r/g, '')
    .replace(/\n{2,}/g, '\n')
    .trim();

/**
 * 规范化题目文本
 * @param {string} text 
 * @returns {string}
 */
const normalizeQuestion = (text) => text.replace(/\s+/g, ' ').trim();

const QUESTION_BLACKLIST_PATTERNS = [
    /还没有账号吗/i,
    /没有账号\??/i,
    /登录|登入|log\s*in|sign\s*in/i,
    /注册|註冊|sign\s*up|register|create\s+account/i,
    /密码|密碼|password/i,
    /验证码|驗證碼|verification\s*code/i,
    /contact\s*us|联系客服|聯繫客服|联系我们|聯絡我們/i,
    /隐私|隱私|privacy\s*policy|terms\s*of\s*service/i,
    /下载|下載|download\s+app/i
];

const pickQuestionText = (value) => {
    if (typeof value === 'string') {
        return value;
    }
    if (value && typeof value === 'object' && !Array.isArray(value)) {
        return value['zh-CN'] || value['zh-TW'] || value['en-US'] || value['ja-JP'] || Object.values(value).find((item) => typeof item === 'string') || '';
    }
    return '';
};

const parseQuestionText = (value) => {
    if (typeof value !== 'string') {
        return value;
    }
    const trimmed = value.trim();
    if (!trimmed) {
        return '';
    }
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
        try {
            return JSON.parse(trimmed);
        } catch (error) {
            return value;
        }
    }
    return value;
};

const extractCandidateTexts = (value) => {
    const parsed = parseQuestionText(value);
    if (typeof parsed === 'string') {
        return [parsed];
    }
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return Object.values(parsed).filter((item) => typeof item === 'string');
    }
    return [];
};

const hasBlockedContent = (text) => {
    const normalized = normalizeQuestion(String(text || '')).toLowerCase();
    if (!normalized) {
        return false;
    }
    return QUESTION_BLACKLIST_PATTERNS.some((pattern) => pattern.test(normalized));
};

const isValidQuestionText = (text) => {
    const normalized = normalizeQuestion(String(text || ''));
    if (!normalized) {
        return false;
    }
    if (normalized.length < 6 || normalized.length > 240) {
        return false;
    }
    if (!/[\u4e00-\u9fffA-Za-z]/.test(normalized)) {
        return false;
    }
    if (hasBlockedContent(normalized)) {
        return false;
    }
    return true;
};

const isValidQuestionContent = (value) => {
    const candidateTexts = extractCandidateTexts(value).map((item) => normalizeQuestion(item)).filter(Boolean);
    if (candidateTexts.length === 0) {
        return false;
    }
    if (candidateTexts.some((item) => hasBlockedContent(item))) {
        return false;
    }
    return candidateTexts.some((item) => isValidQuestionText(item));
};

const buildQuestionFingerprint = (value) => {
    const candidateTexts = extractCandidateTexts(value)
        .map((item) => normalizeQuestion(String(item || '')).toLowerCase())
        .filter(Boolean);
    if (candidateTexts.length > 0) {
        return Array.from(new Set(candidateTexts)).sort().join('|');
    }
    const fallback = normalizeQuestion(String(pickQuestionText(parseQuestionText(value)) || '')).toLowerCase();
    return fallback;
};

/**
 * 从文本中提取题目
 * @param {string} text 
 * @returns {string[]}
 */
const extractQuestionsFromText = (text) => {
    const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
    const questions = [];
    const used = new Set();
    const patterns = [
        /^\d+\s*[\.、\)]\s*(.+)$/,
        /^[（(]?\d+[）)]\s*(.+)$/
    ];
    for (const line of lines) {
        let matchText = '';
        for (const pattern of patterns) {
            const match = line.match(pattern);
            if (match && match[1]) {
                matchText = match[1].trim();
                break;
            }
        }
        if (!matchText && /[？?]/.test(line) && line.length >= 8 && line.length <= 200) {
            matchText = line;
        }
        if (!matchText || matchText.includes('人格报告') || matchText.includes('个人信息')) {
            continue;
        }
        const normalized = normalizeQuestion(matchText);
        if (!isValidQuestionContent(normalized) || used.has(normalized)) {
            continue;
        }
        used.add(normalized);
        questions.push(normalized);
    }
    return questions;
};

/**
 * 从URL抓取题目
 * @param {string} url 
 * @returns {Promise<Array<string|object>>}
 */
const fetchQuestionsFromUrl = async (url) => {
    const html = await fetchHtml(url);
    
    // Handle JSON content (e.g. local file or API)
    if (url.toLowerCase().endsWith('.json') || html.trim().startsWith('[')) {
        try {
            const data = JSON.parse(html);
            if (Array.isArray(data)) {
                return data;
            }
        } catch (e) {
            console.warn('JSON parse failed, falling back to regex extraction');
        }
    }

    const text = normalizeText(html);
    return extractQuestionsFromText(text);
};

module.exports = {
    fetchHtml,
    normalizeText,
    normalizeQuestion,
    pickQuestionText,
    parseQuestionText,
    isValidQuestionText,
    isValidQuestionContent,
    buildQuestionFingerprint,
    extractQuestionsFromText,
    fetchQuestionsFromUrl
};
