/**
 * 测试结果控制器
 */

const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const { validationResult } = require('express-validator');
const dbConfig = require('../config/database');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const logger = require('../middleware/logger');
const { encryptText, decryptTextSafe } = require('../utils/encryption');
const QRCode = require('qrcode'); // 引入 qrcode 库
const apiResponse = require('../utils/apiResponse');
const { StandardQuestions, BottleTypes, BottleSubItems } = require('../config/testData');
const { isValidQuestionContent, parseQuestionText, buildQuestionFingerprint } = require('../utils/questionFetcher');

const LANGUAGE_KEYS = ['zh-CN', 'zh-TW', 'ja-JP', 'en-US'];
const TRADITIONAL_TO_SIMPLIFIED = {
    '對': '对', '與': '与', '為': '为', '這': '这', '個': '个', '說': '说', '話': '话', '嗎': '吗',
    '裡': '里', '興': '兴', '覺': '觉', '愛': '爱', '歡': '欢', '從': '从', '點': '点', '關': '关',
    '係': '系', '會': '会', '應': '应', '擇': '择', '場': '场', '學': '学', '師': '师', '醫': '医',
    '實': '实', '種': '种', '間': '间', '過': '过', '進': '进', '問': '问', '題': '题', '測': '测',
    '還': '还', '號': '号', '戶': '户', '帳': '账', '體': '体', '親': '亲', '時': '时', '麼': '么',
    '風': '风', '貓': '猫', '戀': '恋', '認': '认', '護': '护', '處': '处', '樣': '样', '態': '态',
    '門': '门', '開': '开', '閉': '闭', '臺': '台', '願': '愿', '觸': '触', '語': '语', '導': '导',
    '檢': '检', '誤': '误', '無': '无', '務': '务', '將': '将', '專': '专', '業': '业', '轉': '转',
    '換': '换', '練': '练', '習': '习', '懲': '惩', '罰': '罚', '獎': '奖', '勵': '励', '讓': '让',
    '滿': '满', '適': '适', '當': '当', '總': '总', '國': '国', '擔': '担', '責': '责', '標': '标',
    '長': '长', '眾': '众', '輕': '轻', '強': '强', '針': '针', '帶': '带', '來': '来', '詞': '词',
    '雙': '双', '腳': '脚', '衛': '卫'
};
const SIMPLIFIED_TO_TRADITIONAL = Object.fromEntries(
    Object.entries(TRADITIONAL_TO_SIMPLIFIED).map(([traditional, simplified]) => [simplified, traditional])
);
const TRANSLATION_CACHE = new Map();
const REVIEW_RESUBMIT_COOLDOWN_MS = 30 * 1000;

function replaceByMap(text, mapping) {
    if (!text) {
        return '';
    }
    return Array.from(text).map((char) => mapping[char] || char).join('');
}

function cleanInputText(text) {
    const normalized = String(text || '')
        .replace(/^\s*\[[a-zA-Z-]+\]\s*/, '')
        .trim()
        .replace(/\s+/g, ' ');
    return normalized
        .replace(/([\u4e00-\u9fff\u3040-\u30ff])\s+([\u4e00-\u9fff\u3040-\u30ff])/g, '$1$2')
        .replace(/\s+([，。！？：；、）】》」』])/g, '$1')
        .replace(/([（【《「『])\s+/g, '$1');
}

function detectLanguageKey(text) {
    const value = cleanInputText(text);
    if (!value) {
        return 'en-US';
    }
    if (/[\u3040-\u30ff\u31f0-\u31ff]/.test(value)) {
        return 'ja-JP';
    }
    if (/[\u4e00-\u9fff]/.test(value)) {
        return 'zh-CN';
    }
    return 'en-US';
}

function buildPlaceholderTranslation(sourceText, targetLang) {
    const source = cleanInputText(sourceText);
    if (!source) {
        return '';
    }
    if (targetLang === 'zh-TW') {
        return replaceByMap(source, SIMPLIFIED_TO_TRADITIONAL);
    }
    if (targetLang === 'en-US') {
        return `Auto translation pending: ${source}`;
    }
    if (targetLang === 'ja-JP') {
        return `自動翻訳保留です。原文: ${source}`;
    }
    if (targetLang === 'zh-CN') {
        return replaceByMap(source, TRADITIONAL_TO_SIMPLIFIED);
    }
    return source;
}

function resolveTranslationResponse(payload) {
    if (!payload || typeof payload !== 'object') {
        return '';
    }
    if (typeof payload.translatedText === 'string') {
        return payload.translatedText;
    }
    if (payload.data && Array.isArray(payload.data.translations) && payload.data.translations[0]?.translatedText) {
        return payload.data.translations[0].translatedText;
    }
    if (Array.isArray(payload.translations) && payload.translations[0]?.text) {
        return payload.translations[0].text;
    }
    if (payload.result && typeof payload.result === 'string') {
        return payload.result;
    }
    return '';
}

async function requestTranslationService(sourceText, sourceLang, targetLang) {
    const apiUrl = process.env.TRANSLATE_API_URL || process.env.TRANSLATION_API_URL || '';
    if (!apiUrl) {
        return '';
    }
    const apiKey = process.env.TRANSLATE_API_KEY || process.env.TRANSLATION_API_KEY || '';
    const timeoutMs = Number(process.env.TRANSLATE_TIMEOUT_MS || 3000);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const body = {
            q: sourceText,
            source: sourceLang === 'zh-TW' ? 'zh' : sourceLang.split('-')[0],
            target: targetLang === 'zh-TW' ? 'zh-TW' : targetLang.split('-')[0],
            format: 'text'
        };
        if (apiKey) {
            body.api_key = apiKey;
        }
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: controller.signal
        });
        if (!response.ok) {
            return '';
        }
        const payload = await response.json();
        return cleanInputText(resolveTranslationResponse(payload));
    } catch (error) {
        logger.warn('翻译服务调用失败', { error: error.message, sourceLang, targetLang });
        return '';
    } finally {
        clearTimeout(timer);
    }
}

async function translateWithFallback(sourceText, sourceLang, targetLang) {
    if (!sourceText) {
        return '';
    }
    if (sourceLang === targetLang) {
        return cleanInputText(sourceText);
    }
    const cacheKey = `${sourceLang}|${targetLang}|${sourceText}`;
    if (TRANSLATION_CACHE.has(cacheKey)) {
        return TRANSLATION_CACHE.get(cacheKey);
    }
    const translated = await requestTranslationService(sourceText, sourceLang, targetLang);
    const finalText = translated || buildPlaceholderTranslation(sourceText, targetLang);
    TRANSLATION_CACHE.set(cacheKey, finalText);
    return finalText;
}

function normalizeLocalizedTextPayload(input) {
    const localized = {
        'zh-CN': '',
        'zh-TW': '',
        'ja-JP': '',
        'en-US': ''
    };
    if (typeof input === 'string') {
        const text = cleanInputText(input);
        const key = detectLanguageKey(text);
        localized[key] = text;
        if (key === 'zh-CN') {
            localized['zh-TW'] = replaceByMap(text, SIMPLIFIED_TO_TRADITIONAL);
        }
        return localized;
    }
    if (!input || typeof input !== 'object') {
        return localized;
    }
    localized['zh-CN'] = cleanInputText(input['zh-CN'] || input.zh || '');
    localized['zh-TW'] = cleanInputText(input['zh-TW'] || '');
    localized['ja-JP'] = cleanInputText(input['ja-JP'] || '');
    localized['en-US'] = cleanInputText(input['en-US'] || '');
    if (localized['zh-CN'] && !localized['zh-TW']) {
        localized['zh-TW'] = replaceByMap(localized['zh-CN'], SIMPLIFIED_TO_TRADITIONAL);
    }
    if (!localized['zh-CN'] && localized['zh-TW']) {
        localized['zh-CN'] = replaceByMap(localized['zh-TW'], TRADITIONAL_TO_SIMPLIFIED);
    }
    return localized;
}

async function completeLocalizedText(localizedText) {
    const localized = normalizeLocalizedTextPayload(localizedText);
    const sourceText = localized['zh-CN'] || localized['zh-TW'] || localized['en-US'] || localized['ja-JP'] || '';
    const sourceLang = detectLanguageKey(sourceText);
    for (const key of LANGUAGE_KEYS) {
        if (!localized[key]) {
            localized[key] = await translateWithFallback(sourceText, sourceLang, key);
        }
    }
    localized['zh-CN'] = replaceByMap(cleanInputText(localized['zh-CN']), TRADITIONAL_TO_SIMPLIFIED);
    if (!localized['zh-TW']) {
        localized['zh-TW'] = replaceByMap(localized['zh-CN'], SIMPLIFIED_TO_TRADITIONAL);
    }
    return localized;
}

async function normalizeCustomQuestion(question) {
    const normalizedQuestion = { ...(question || {}) };
    normalizedQuestion.text = await completeLocalizedText(normalizedQuestion.text);
    return normalizedQuestion;
}

function generateReviewCode() {
    return crypto.randomBytes(18).toString('hex');
}

function buildReviewUrl(req, reviewCode) {
    return `${req.protocol}://${req.get('host')}/review/${reviewCode}`;
}

function buildTestFingerprint(name, description, questions) {
    return crypto
        .createHash('sha256')
        .update(JSON.stringify({ name, description, questions }))
        .digest('hex');
}

async function ensureReviewCode(testId, existingReviewCode) {
    if (existingReviewCode) {
        return existingReviewCode;
    }
    for (let i = 0; i < 6; i++) {
        const candidate = generateReviewCode();
        try {
            await dbConfig.run(
                `UPDATE custom_tests SET review_code = ? WHERE id = ? AND (review_code IS NULL OR review_code = '')`,
                [candidate, testId]
            );
            const row = await dbConfig.get(`SELECT review_code FROM custom_tests WHERE id = ?`, [testId]);
            if (row?.review_code) {
                return row.review_code;
            }
        } catch (error) {
            if (!String(error.message || '').includes('UNIQUE')) {
                throw error;
            }
        }
    }
    throw new AppError('临时链接生成失败，请稍后重试', 500);
}

/**
 * TestController 类 - 处理测试结果、联系方式及自定义测试的核心逻辑
 * 负责数据的验证、存储以及分享功能的实现
 */
class TestController {
    /**
     * 获取测试配置数据
     */
    getTestConfig = asyncHandler(async (req, res) => {
        let mergedQuestions = StandardQuestions;
        try {
            const normalizeCategoryName = (value) => (value || '').toLowerCase().replace(/\s+/g, '');
            const typeKeyByName = new Map();
            Object.entries(BottleTypes).forEach(([key, type]) => {
                if (type?.name) {
                    typeKeyByName.set(normalizeCategoryName(type.name), key);
                }
                if (type?.description) {
                    typeKeyByName.set(normalizeCategoryName(type.description), key);
                }
            });

            const existingTexts = new Set(
                StandardQuestions
                    .map((question) => buildQuestionFingerprint(question.text))
                    .filter(Boolean)
            );

            const bankQuestions = await dbConfig.query(
                `SELECT qb.id, qb.question_text, qb.question_type, qb.options, qb.category_id, bc.name as category_name
                 FROM question_bank qb
                 LEFT JOIN bottle_categories bc ON qb.category_id = bc.id
                 WHERE qb.is_active = 1
                 ORDER BY qb.created_at ASC`
            );

            const extraQuestions = bankQuestions.map((row) => {
                const categoryKey = row.category_name
                    ? typeKeyByName.get(normalizeCategoryName(row.category_name))
                    : null;
                if (!categoryKey) {
                    return null;
                }
                if (!isValidQuestionContent(row.question_text)) {
                    return null;
                }
                const fingerprint = buildQuestionFingerprint(row.question_text);
                if (!fingerprint || existingTexts.has(fingerprint)) {
                    return null;
                }
                const defaultLabels = ['完全不同意', '完全同意'];
                
                let textObj = {};
                const parsed = parseQuestionText(row.question_text);
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    textObj = parsed;
                } else {
                    textObj = { 'zh-CN': String(parsed || '').trim() };
                }
                if (!isValidQuestionContent(textObj)) {
                    return null;
                }
                existingTexts.add(fingerprint);

                return {
                    id: row.id,
                    category: categoryKey,
                    type: 'slider',
                    min: 1,
                    max: 10,
                    labels: defaultLabels,
                    text: textObj
                };
            }).filter(Boolean);

            if (extraQuestions.length > 0) {
                mergedQuestions = [...StandardQuestions, ...extraQuestions];
            }
        } catch (error) {
            logger.error('获取题库扩展失败', error);
        }

        apiResponse.successResponse(res, {
            questions: mergedQuestions,
            bottleTypes: BottleTypes,
            bottleSubItems: BottleSubItems
        }, '获取配置成功');
    });

    /**
     * 提交标准或专项测试结果
     * @param {Object} req - Express 请求对象，包含 results 和 testType
     * @param {Object} res - Express 响应对象
     */
    submitResults = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入数据格式错误', 400, 'VALIDATION_ERROR', errors.array());
        }
        
        const { results, testType = 'standard' } = req.body;
        const userIp = req.ip || req.connection.remoteAddress;
        const resultId = uuidv4();
        
        const encryptedResults = encryptText(JSON.stringify(results));
        await dbConfig.run(
            `INSERT INTO test_results (id, user_ip, results, test_type) 
             VALUES (?, ?, ?, ?)`,
            [resultId, userIp, encryptedResults, testType]
        );
        
        apiResponse.successResponse(res, {
            resultId: resultId
        }, '测试结果保存成功');
    });

    /**
     * 提交联系方式
     */
    submitContact = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入数据格式错误', 400, 'VALIDATION_ERROR', errors.array());
        }
        
        const { method, info, note = '', testResults, testResultId } = req.body;
        const userIp = req.ip || req.connection.remoteAddress;
        const contactId = uuidv4();
        
        // 敏感信息过滤
        const sanitizedInfo = info.replace(/[<>\"']/g, '');
        const sanitizedNote = note.replace(/[<>\"']/g, '');
        const encryptedInfo = encryptText(sanitizedInfo);
        const encryptedNote = encryptText(sanitizedNote);
        
        let linkedTestResultId = null;
        if (testResultId) {
            const existingResult = await dbConfig.get('SELECT id FROM test_results WHERE id = ?', [testResultId]);
            if (existingResult) {
                linkedTestResultId = testResultId;
            }
        }
        if (!linkedTestResultId && testResults) {
            linkedTestResultId = uuidv4();
            const encryptedTestResults = encryptText(JSON.stringify(testResults));
            await dbConfig.run(
                `INSERT INTO test_results (id, user_ip, results, test_type) 
                 VALUES (?, ?, ?, ?)`,
                [linkedTestResultId, userIp, encryptedTestResults, 'standard']
            );
        }
        
        await dbConfig.run(
            `INSERT INTO contacts (id, test_result_id, contact_method, contact_info, contact_note, user_ip) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [contactId, linkedTestResultId, method, encryptedInfo, encryptedNote, userIp]
        );
        
        apiResponse.successResponse(res, {
            contactId: contactId
        }, '联系方式提交成功');
    });

    /**
     * 保存自定义测试
     */
    saveCustomTest = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入数据格式错误', 400, 'VALIDATION_ERROR', errors.array());
        }
        
        const { name, description, questions, isPublic = false } = req.body;
        const userIp = req.ip || req.connection.remoteAddress;
        const testId = uuidv4();
        const reviewCode = generateReviewCode();
        
        const normalizedQuestions = await Promise.all(questions.map((question) => normalizeCustomQuestion(question)));
        const encryptedName = encryptText(name);
        const encryptedDescription = encryptText(description);
        const encryptedQuestions = encryptText(JSON.stringify(normalizedQuestions));
        await dbConfig.run(
            `INSERT INTO custom_tests (id, name, description, questions, creator_ip, is_public, audit_status, review_code) 
             VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
            [testId, encryptedName, encryptedDescription, encryptedQuestions, userIp, isPublic ? 1 : 0, reviewCode]
        );
        
        apiResponse.successResponse(res, {
            testId: testId,
            shareUrl: `${req.protocol}://${req.get('host')}/?custom=${testId}`,
            reviewUrl: buildReviewUrl(req, reviewCode),
            reviewCode,
            auditStatus: 'pending'
        }, '自定义测试保存成功');
    });

    /**
     * 获取自定义测试
     */
    getCustomTest = asyncHandler(async (req, res) => {
        const testId = req.params.id;
        const userIp = req.ip || req.connection.remoteAddress;
        
        const row = await dbConfig.get(
            `SELECT id, name, description, questions, is_public, audit_status, created_at 
             FROM custom_tests 
             WHERE id = ? AND ((is_public = 1 AND audit_status = 'approved') OR creator_ip = ?)`,
            [testId, userIp]
        );
        
        if (!row) {
            throw new AppError('测试不存在或无权访问', 404);
        }
        
        const decryptedQuestions = decryptTextSafe(row.questions);
        apiResponse.successResponse(res, {
            test: {
                id: row.id,
                name: decryptTextSafe(row.name),
                description: decryptTextSafe(row.description),
                questions: JSON.parse(decryptedQuestions),
                isPublic: row.is_public === 1,
                auditStatus: row.audit_status || 'pending',
                createdAt: row.created_at
            }
        }, '获取自定义测试成功');
    });

    /**
     * 创建分享链接
     */
    createShareLink = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入数据格式错误', 400, 'VALIDATION_ERROR', errors.array());
        }
        
        const { resultId } = req.body;
        const shareId = uuidv4();
        const shareUrl = `${req.protocol}://${req.get('host')}/?share=${shareId}`;
        
        const row = await dbConfig.get(`SELECT id FROM test_results WHERE id = ?`, [resultId]);
        if (!row) {
            throw new AppError('测试结果不存在', 404);
        }
        
        await dbConfig.run(
            `INSERT INTO share_records (id, test_result_id, share_url) 
             VALUES (?, ?, ?)`,
            [shareId, resultId, shareUrl]
        );
        
        apiResponse.successResponse(res, {
            shareUrl: shareUrl,
            shareId: shareId
        }, '分享链接创建成功');
    });

    /**
     * 获取分享的测试结果
     */
    getShareResult = asyncHandler(async (req, res) => {
        const shareId = req.params.id;
        
        const row = await dbConfig.get(
            `SELECT sr.id, sr.access_count, tr.results, tr.test_type, tr.created_at
             FROM share_records sr
             JOIN test_results tr ON sr.test_result_id = tr.id
             WHERE sr.id = ?`,
            [shareId]
        );
        
        if (!row) {
            throw new AppError('分享链接不存在或已过期', 404);
        }
        
        // 更新访问次数 (异步，不等待)
        dbConfig.run(
            `UPDATE share_records SET access_count = access_count + 1 WHERE id = ?`,
            [shareId]
        ).catch(err => logger.error('更新访问次数失败', { error: err.message }));
        
        const decryptedResults = decryptTextSafe(row.results);
        apiResponse.successResponse(res, {
            result: {
                results: JSON.parse(decryptedResults),
                testType: row.test_type,
                createdAt: row.created_at,
                accessCount: row.access_count + 1
            }
        }, '获取分享结果成功');
    });

    /**
     * 获取统计信息
     */
    getStats = asyncHandler(async (req, res) => {
        const testCount = await dbConfig.get(`SELECT COUNT(*) as count FROM test_results`);
        const contactCount = await dbConfig.get(`SELECT COUNT(*) as count FROM contacts`);
        const customTestCount = await dbConfig.get(`SELECT COUNT(*) as count FROM custom_tests`);
        
        apiResponse.successResponse(res, {
            stats: {
                totalTests: testCount.count,
                totalContacts: contactCount.count,
                totalCustomTests: customTestCount.count
            }
        }, '获取统计信息成功');
    });

    /**
     * 创建自定义测试分享链接
     */
    createCustomTestShare = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入数据格式错误', 400, 'VALIDATION_ERROR', errors.array());
        }
        
        const { customTestId, creatorName, creatorContact, watermarkEnabled, watermarkText, maxResponses, expiresInDays } = req.body;
        const userIp = req.ip || req.connection.remoteAddress;
        
        // 验证自定义测试存在
        const testRow = await dbConfig.get(
            `SELECT id, name, description, questions, audit_status, review_code FROM custom_tests WHERE id = ?`,
            [customTestId]
        );
        
        if (!testRow) {
            throw new AppError('自定义测试不存在', 404);
        }

        if (testRow.audit_status !== 'approved') {
            throw new AppError('内容审核中，暂不可生成正式分享链接', 403, 'AUDIT_PENDING');
        }
        
        // 检查是否已经分享过
        const existingShare = await dbConfig.get(
            `SELECT id, share_url FROM shared_custom_tests WHERE custom_test_id = ? AND is_active = 1`,
            [customTestId]
        );
        
        if (existingShare) {
            res.json({
                success: true,
                message: '分享链接已存在',
                shareId: existingShare.id,
                shareUrl: existingShare.share_url,
                isExisting: true
            });
            return;
        }
        
        const shareId = uuidv4();
        const shareCode = uuidv4().replace(/-/g, '').substring(0, 12);
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        const shareUrl = `${baseUrl}/share/${shareCode}`;
        
        // 计算过期时间
        let expiresAt = null;
        if (expiresInDays && expiresInDays > 0) {
            expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString();
        }
        
        const encryptedCreatorName = creatorName ? encryptText(creatorName) : null;
        const encryptedCreatorContact = creatorContact ? encryptText(creatorContact) : null;
        await dbConfig.run(
            `INSERT INTO shared_custom_tests (
                id, custom_test_id, share_code, share_url, 
                creator_name, creator_contact, watermark_enabled, watermark_text,
                max_responses, expires_at, is_active, audit_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'approved')`,
            [
                shareId, customTestId, shareCode, shareUrl,
                encryptedCreatorName, encryptedCreatorContact, 
                watermarkEnabled || false, watermarkText || '', maxResponses || 0, expiresAt
            ]
        );
        
        logger.info('创建分享链接', { shareId, customTestId, userIp });
        
        res.json({
            success: true,
            message: '分享链接创建成功',
            shareId: shareId,
            shareCode: shareCode,
            shareUrl: shareUrl,
            qrCodeUrl: `${baseUrl}/api/qrcode?text=${encodeURIComponent(shareUrl)}`
        });
    });

    getCustomTestReview = asyncHandler(async (req, res) => {
        const { reviewCode } = req.params;
        const row = await dbConfig.get(
            `SELECT id, name, description, questions, audit_status, review_code, created_at, updated_at
             FROM custom_tests
             WHERE review_code = ?`,
            [reviewCode]
        );

        if (!row) {
            throw new AppError('临时链接不存在或已失效', 404);
        }

        const activeShare = await dbConfig.get(
            `SELECT share_url, share_code
             FROM shared_custom_tests
             WHERE custom_test_id = ? AND is_active = 1
             ORDER BY created_at DESC
             LIMIT 1`,
            [row.id]
        );

        const decryptedQuestions = decryptTextSafe(row.questions);
        apiResponse.successResponse(res, {
            review: {
                reviewCode: row.review_code,
                reviewUrl: buildReviewUrl(req, row.review_code),
                auditStatus: row.audit_status || 'pending',
                canEdit: (row.audit_status || 'pending') === 'rejected',
                shareUrl: activeShare?.share_url || '',
                shareCode: activeShare?.share_code || ''
            },
            test: {
                id: row.id,
                name: decryptTextSafe(row.name),
                description: decryptTextSafe(row.description),
                questions: JSON.parse(decryptedQuestions),
                auditStatus: row.audit_status || 'pending',
                createdAt: row.created_at,
                updatedAt: row.updated_at
            }
        }, '获取临时审核页面成功');
    });

    resubmitCustomTestReview = asyncHandler(async (req, res) => {
        const { reviewCode } = req.params;
        const { name, description, questions } = req.body;
        const userIp = req.ip || req.connection.remoteAddress;

        const row = await dbConfig.get(
            `SELECT id, name, description, questions, audit_status, review_last_submit_at
             FROM custom_tests
             WHERE review_code = ?`,
            [reviewCode]
        );

        if (!row) {
            throw new AppError('临时链接不存在或已失效', 404);
        }

        if ((row.audit_status || 'pending') !== 'rejected') {
            throw new AppError('仅驳回状态可修改并重新提交', 403);
        }

        if (row.review_last_submit_at) {
            const lastSubmitTime = new Date(row.review_last_submit_at).getTime();
            if (!Number.isNaN(lastSubmitTime) && Date.now() - lastSubmitTime < REVIEW_RESUBMIT_COOLDOWN_MS) {
                throw new AppError('提交过于频繁，请稍后再试', 429);
            }
        }

        const normalizedQuestions = await Promise.all((questions || []).map((question) => normalizeCustomQuestion(question)));
        const currentQuestions = JSON.parse(decryptTextSafe(row.questions) || '[]');
        const incomingFingerprint = buildTestFingerprint(name, description, normalizedQuestions);
        const existingFingerprint = buildTestFingerprint(
            decryptTextSafe(row.name),
            decryptTextSafe(row.description),
            currentQuestions
        );
        if (incomingFingerprint === existingFingerprint) {
            throw new AppError('内容未发生变化，请修改后再提交', 400);
        }

        const encryptedName = encryptText(name);
        const encryptedDescription = encryptText(description);
        const encryptedQuestions = encryptText(JSON.stringify(normalizedQuestions));

        await dbConfig.run(
            `UPDATE custom_tests
             SET name = ?, description = ?, questions = ?, audit_status = 'pending', auditor_id = NULL, audited_at = NULL,
                 updated_at = CURRENT_TIMESTAMP, review_last_submit_at = CURRENT_TIMESTAMP,
                 review_submit_count = COALESCE(review_submit_count, 0) + 1, review_last_editor_ip = ?
             WHERE id = ?`,
            [encryptedName, encryptedDescription, encryptedQuestions, userIp, row.id]
        );

        await dbConfig.run(
            `UPDATE shared_custom_tests
             SET audit_status = 'pending', auditor_id = NULL, audited_at = NULL
             WHERE custom_test_id = ?`,
            [row.id]
        );

        apiResponse.successResponse(res, {
            reviewCode,
            reviewUrl: buildReviewUrl(req, reviewCode),
            auditStatus: 'pending'
        }, '已重新提交审核');
    });

    /**
     * 获取分享的自定义测试
     */
    getSharedCustomTest = asyncHandler(async (req, res) => {
        const { shareCode } = req.params;
        const userIp = req.ip || req.connection.remoteAddress;
        
        const row = await dbConfig.get(
            `SELECT 
                sct.id, sct.share_code, sct.share_url, sct.creator_name, 
                sct.creator_contact, sct.watermark_enabled, sct.watermark_text, sct.max_responses,
                sct.current_responses, sct.expires_at, sct.is_active,
                sct.audit_status as share_audit_status,
                ct.id as test_id, ct.name, ct.description, ct.questions, ct.audit_status as test_audit_status
             FROM shared_custom_tests sct
             JOIN custom_tests ct ON sct.custom_test_id = ct.id
             WHERE sct.share_code = ? AND sct.is_active = 1`,
            [shareCode]
        );
        
        if (!row) {
            throw new AppError('分享链接不存在或已过期', 404);
        }

        if (row.test_audit_status !== 'approved') {
            throw new AppError('该分享内容审核中，暂不可访问', 403);
        }
        
        // 检查是否过期
        if (row.expires_at && new Date(row.expires_at) < new Date()) {
            throw new AppError('此分享链接已过期', 410);
        }
        
        // 检查回答数量限制
        if (row.max_responses > 0 && row.current_responses >= row.max_responses) {
            throw new AppError('此分享已达到最大回答数量', 403);
        }
        
        // 记录访问日志
        await dbConfig.run(
            `INSERT INTO access_logs (id, user_ip, user_agent, request_path, request_method, response_status)
             VALUES (?, ?, ?, ?, ?, 200)`,
            [uuidv4(), userIp, req.get('user-agent'), `/share/${shareCode}`, 'GET']
        );
        
        const decryptedSharedQuestions = decryptTextSafe(row.questions);
        res.json({
            success: true,
            share: {
                shareId: row.id,
                shareCode: row.share_code,
                shareUrl: row.share_url,
                creatorName: decryptTextSafe(row.creator_name),
                creatorContact: decryptTextSafe(row.creator_contact),
                watermarkEnabled: row.watermark_enabled === 1,
                watermarkText: row.watermark_text || 'BDSM',
                remainingResponses: row.max_responses > 0 ? row.max_responses - row.current_responses : null,
                expiresAt: row.expires_at
            },
            test: {
                id: row.test_id,
                name: decryptTextSafe(row.name),
                description: decryptTextSafe(row.description),
                questions: JSON.parse(decryptedSharedQuestions)
            }
        });
    });

    /**
     * 提交自定义测试回答
     */
    submitCustomTestResponse = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入数据格式错误', 400, 'VALIDATION_ERROR', errors.array());
        }
        
        const shareCode = req.params.shareCode || req.body.shareCode;
        const { answers, completionTime } = req.body;
        const userIp = req.ip || req.connection.remoteAddress;
        const userAgent = req.get('user-agent');
        const responseId = uuidv4();
        
        // 验证分享链接
        const shareRow = await dbConfig.get(
            `SELECT id, max_responses, current_responses, expires_at, is_active, audit_status FROM shared_custom_tests WHERE share_code = ?`,
            [shareCode]
        );
        
        if (!shareRow) {
            throw new AppError('分享链接不存在', 404);
        }
        
        if (shareRow.is_active !== 1) {
            throw new AppError('此分享链接已关闭', 403);
        }

        if (shareRow.expires_at && new Date(shareRow.expires_at) < new Date()) {
            throw new AppError('此分享链接已过期', 410);
        }
        
        if (shareRow.max_responses > 0 && shareRow.current_responses >= shareRow.max_responses) {
            throw new AppError('此分享已达到最大回答数量', 403);
        }
        
        // 允许同一IP多次回答，依赖max_responses进行总体数量控制
        
        // 保存回答
        const encryptedAnswers = encryptText(JSON.stringify(answers));
        await dbConfig.run(
            `INSERT INTO custom_test_responses (id, shared_test_id, answers, respondent_ip, respondent_user_agent, completion_time, audit_status)
             VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
            [responseId, shareRow.id, encryptedAnswers, userIp, userAgent, completionTime || 0]
        );
        
        // 更新回答数量
        await dbConfig.run(
            `UPDATE shared_custom_tests SET current_responses = current_responses + 1 WHERE id = ?`,
            [shareRow.id]
        );
        
        // 记录访问日志
        await dbConfig.run(
            `INSERT INTO access_logs (id, user_ip, user_agent, request_path, request_method, response_status)
             VALUES (?, ?, ?, ?, ?, 200)`,
            [uuidv4(), userIp, userAgent, `/api/share/${shareCode}/respond`, 'POST']
        );
        
        logger.info('提交回答成功', { responseId, shareCode, userIp });
        
        res.json({
            success: true,
            message: '回答提交成功，感谢您的参与！',
            responseId: responseId
        });
    });

    /**
     * 提交回答者联系方式
     */
    submitResponderContact = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入数据格式错误', 400, 'VALIDATION_ERROR', errors.array());
        }
        
        const { shareCode, responseId, contactMethod, contactInfo, nickname, note } = req.body;
        
        // 调试日志
        logger.info('DEBUG - submitResponderContact called', { shareCode, responseId, contactMethod });
        
        const userIp = req.ip || req.connection.remoteAddress;
        const contactId = uuidv4();
        
        // 验证回答ID和分享码是否存在
        logger.info('DEBUG - validating response', { responseId, shareCode });
        const responseRow = await dbConfig.get(
            `SELECT id FROM custom_test_responses WHERE id = ? AND shared_test_id IN (
                SELECT id FROM shared_custom_tests WHERE share_code = ?
            )`,
            [responseId, shareCode]
        );
        
        logger.info('DEBUG - validation result', { responseRow });
        
        if (!responseRow) {
            logger.error('DEBUG - response record not found', { responseId, shareCode });
            throw new AppError('回答记录不存在', 404);
        }
        
        // 敏感信息过滤
        const sanitizedInfo = contactInfo.replace(/[<>\"']/g, '');
        const sanitizedNote = note ? note.replace(/[<>\"']/g, '') : '';
        const sanitizedNickname = nickname ? nickname.replace(/[<>\"']/g, '') : '';
        
        const encryptedInfo = encryptText(sanitizedInfo);
        const encryptedNote = encryptText(sanitizedNote);
        const encryptedNickname = encryptText(sanitizedNickname);
        
        await dbConfig.run(
            `INSERT INTO responder_contacts (id, response_id, contact_method, contact_info, nickname, note, ip_address) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [contactId, responseId, contactMethod, encryptedInfo, encryptedNickname, encryptedNote, userIp]
        );
        
        res.json({
            success: true,
            message: '联系方式提交成功',
            contactId: contactId
        });
    });

    /**
     * 获取分享的统计数据（创建者查看）
     */
    getShareStats = asyncHandler(async (req, res) => {
        const { shareCode } = req.params;
        const userIp = req.ip || req.connection.remoteAddress;
        
        const shareRow = await dbConfig.get(
            `SELECT sct.*, ct.name as test_name
             FROM shared_custom_tests sct
             JOIN custom_tests ct ON sct.custom_test_id = ct.id
             WHERE sct.share_code = ?`,
            [shareCode]
        );
        
        if (!shareRow) {
            throw new AppError('分享链接不存在', 404);
        }
        
        // 获取回答统计
        const responseCount = await dbConfig.get(
            `SELECT COUNT(*) as count FROM custom_test_responses WHERE shared_test_id = ?`,
            [shareRow.id]
        );
        
        // 获取最近回答
        const recentResponses = await dbConfig.all(
            `SELECT id, answers, completion_time, created_at 
             FROM custom_test_responses 
             WHERE shared_test_id = ? 
             ORDER BY created_at DESC LIMIT 10`,
            [shareRow.id]
        );
        
        res.json({
            success: true,
            stats: {
                totalResponses: responseCount.count,
                maxResponses: shareRow.max_responses,
                currentResponses: shareRow.current_responses,
                views: shareRow.current_responses,
                createdAt: shareRow.created_at,
                expiresAt: shareRow.expires_at
            },
            recentResponses: recentResponses.map(r => ({
                id: r.id,
                completionTime: r.completion_time,
                createdAt: r.created_at
            }))
        });
    });

    /**
     * 关闭分享
     */
    closeShare = asyncHandler(async (req, res) => {
        const { shareCode } = req.params;
        
        await dbConfig.run(
            `UPDATE shared_custom_tests SET is_active = 0 WHERE share_code = ?`,
            [shareCode]
        );
        
        res.json({
            success: true,
            message: '分享已关闭'
        });
    });

    translateFallback = asyncHandler(async (req, res) => {
        const targetLang = LANGUAGE_KEYS.includes(req.body?.targetLang) ? req.body.targetLang : '';
        if (!targetLang) {
            throw new AppError('目标语言无效', 400);
        }

        const sourceLangHint = LANGUAGE_KEYS.includes(req.body?.sourceLang) ? req.body.sourceLang : '';
        const rawTexts = Array.isArray(req.body?.texts) ? req.body.texts : [];
        const uniqueTexts = [];
        const seen = new Set();
        rawTexts.forEach((item) => {
            const text = cleanInputText(item);
            if (!text || text.length > 120) {
                return;
            }
            if (seen.has(text)) {
                return;
            }
            seen.add(text);
            uniqueTexts.push(text);
        });

        if (uniqueTexts.length === 0) {
            throw new AppError('待翻译文本不能为空', 400);
        }

        if (uniqueTexts.length > 120) {
            throw new AppError('单次翻译数量过多', 400);
        }

        const translations = {};
        for (const text of uniqueTexts) {
            const sourceLang = sourceLangHint || detectLanguageKey(text);
            translations[text] = await translateWithFallback(text, sourceLang, targetLang);
        }

        res.json({
            success: true,
            targetLang,
            translations
        });
    });

    /**
     * 生成二维码
     */
    generateQRCode = asyncHandler(async (req, res) => {
        const { text } = req.query;
        
        if (!text) {
            throw new AppError('缺少二维码内容', 400);
        }
        
        try {
            res.setHeader('Content-Type', 'image/png');
            // 生成二维码流并直接通过管道传输给响应
            await QRCode.toFileStream(res, text, {
                width: 300,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#ffffff'
                },
                errorCorrectionLevel: 'H'
            });
        } catch (err) {
            logger.error('二维码生成失败', err);
            // 如果流已开始，不能再发送JSON错误
            if (!res.headersSent) {
                throw new AppError('二维码生成失败', 500);
            }
        }
    });
}

module.exports = new TestController();
