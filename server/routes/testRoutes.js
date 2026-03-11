/**
 * 测试结果相关路由
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const testController = require('../controllers/testController');
const performanceMonitor = require('../utils/performance');
const { apiRateLimit, shareRespondRateLimit } = require('../middleware/rateLimit');

// 更严格的限制用于敏感操作
const strictLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: {
        error: '操作过于频繁，请稍后再试'
    }
});

/**
 * @route GET /api/config
 * @desc 获取测试配置
 */
router.get('/config', testController.getTestConfig);

/**
 * @route POST /api/results
 * @desc 提交测试结果
 */
router.post('/results', [
    body('results').isObject().withMessage('测试结果必须是对象格式'),
    body('testType').optional().isString().withMessage('测试类型必须是字符串')
], testController.submitResults);

/**
 * @route POST /api/contact
 * @desc 提交联系方式
 */
router.post('/contact', strictLimiter, [
    body('method').isString().isLength({ min: 1, max: 50 }).withMessage('联系方式类型无效'),
    body('info').isString().isLength({ min: 1, max: 200 }).withMessage('联系信息无效'),
    body('note').optional().isString().isLength({ max: 500 }).withMessage('备注信息过长'),
    body('testResultId').optional().isString().isLength({ min: 1, max: 100 }).withMessage('测试结果ID无效'),
    body('testResults').optional().isObject().withMessage('测试结果格式错误')
], testController.submitContact);

/**
 * @route POST /api/custom-test
 * @desc 保存自定义测试
 */
router.post('/custom-test', strictLimiter, [
    body('name').isString().isLength({ min: 1, max: 100 }).withMessage('测试名称无效'),
    body('description').isString().isLength({ min: 1, max: 500 }).withMessage('测试描述无效'),
    body('questions').isArray().isLength({ min: 1, max: 50 }).withMessage('问题数量无效'),
    body('isPublic').optional().isBoolean().withMessage('公开状态必须是布尔值')
], testController.saveCustomTest);

/**
 * @route GET /api/custom-test/:id
 * @desc 获取自定义测试
 */
router.get('/custom-test/:id', testController.getCustomTest);

/**
 * @route POST /api/share
 * @desc 创建分享链接
 */
router.post('/share', [
    body('resultId').isString().withMessage('结果ID无效')
], testController.createShareLink);

/**
 * @route GET /api/share/:id
 * @desc 获取分享结果
 */
router.get('/share/:id', testController.getShareResult);

/**
 * @route GET /api/stats
 * @desc 获取统计信息
 */
router.get('/stats', 
    performanceMonitor.cacheMiddleware({ ttl: 300 }), 
    testController.getStats
);

/**
 * @route POST /api/share/custom-test
 * @desc 创建自定义测试分享链接
 */
router.post('/share/custom-test', [
    body('customTestId').isString().withMessage('测试ID无效'),
    body('creatorName').optional().isString().isLength({ max: 100 }).withMessage('创建者名称过长'),
    body('creatorContact').optional().isString().isLength({ max: 200 }).withMessage('联系方式过长'),
    body('watermarkEnabled').optional().isBoolean().withMessage('水印设置必须是布尔值'),
    body('watermarkText').optional().isString().isLength({ max: 50 }).withMessage('水印内容过长'),
    body('maxResponses').optional().isInt({ min: 0, max: 10000 }).withMessage('最大回答数量无效'),
    body('expiresInDays').optional().isInt({ min: 1, max: 365 }).withMessage('过期天数无效')
], testController.createCustomTestShare);

/**
 * @route GET /api/share/custom-test/:shareCode
 * @desc 获取分享的自定义测试
 */
router.get('/share/custom-test/:shareCode', testController.getSharedCustomTest);

router.get('/review/custom-test/:reviewCode', testController.getCustomTestReview);

router.put('/review/custom-test/:reviewCode/resubmit', strictLimiter, [
    body('name').isString().isLength({ min: 1, max: 100 }).withMessage('测试名称无效'),
    body('description').isString().isLength({ min: 1, max: 500 }).withMessage('测试描述无效'),
    body('questions').isArray().isLength({ min: 1, max: 50 }).withMessage('问题数量无效')
], testController.resubmitCustomTestReview);

/**
 * @route POST /api/share/custom-test/:shareCode/respond
 * @desc 提交自定义测试回答
 */
router.post('/share/custom-test/:shareCode/respond', shareRespondRateLimit, [
    body('answers').isObject().withMessage('回答格式无效'),
    body('completionTime').optional().isInt({ min: 0 }).withMessage('完成时间无效')
], testController.submitCustomTestResponse);

/**
 * @route POST /api/share/responder-contact
 * @desc 提交回答者联系方式
 */
router.post('/share/responder-contact', strictLimiter, [
    body('shareCode').isString().withMessage('分享码无效'),
    body('responseId').isString().withMessage('回答ID无效'),
    body('contactMethod').isString().isLength({ min: 1, max: 50 }).withMessage('联系方式类型无效'),
    body('contactInfo').isString().isLength({ min: 1, max: 200 }).withMessage('联系信息无效'),
    body('nickname').optional().isString().isLength({ max: 100 }).withMessage('昵称过长'),
    body('note').optional().isString().isLength({ max: 500 }).withMessage('备注信息过长')
], testController.submitResponderContact);

/**
 * @route GET /api/share/custom-test/:shareCode/stats
 * @desc 获取分享统计数据
 */
router.get('/share/custom-test/:shareCode/stats', testController.getShareStats);

/**
 * @route POST /api/share/custom-test/:shareCode/close
 * @desc 关闭分享
 */
router.post('/share/custom-test/:shareCode/close', testController.closeShare);

router.post('/translate/fallback', strictLimiter, [
    body('targetLang').isString().isLength({ min: 2, max: 10 }).withMessage('目标语言无效'),
    body('sourceLang').optional().isString().isLength({ min: 2, max: 10 }).withMessage('源语言无效'),
    body('texts').isArray({ min: 1, max: 120 }).withMessage('文本列表无效'),
    body('texts.*').isString().isLength({ min: 1, max: 200 }).withMessage('文本内容无效')
], testController.translateFallback);

/**
 * @route GET /api/qrcode
 * @desc 生成二维码
 */
router.get('/qrcode', testController.generateQRCode);

module.exports = router;
