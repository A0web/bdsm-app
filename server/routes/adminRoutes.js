/**
 * 管理员路由
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const authController = require('../controllers/authController');
const { authenticateAdmin, requireAdminRole } = require('../middleware/auth');
const { sensitiveRateLimit } = require('../middleware/rateLimit');

// 登录接口不需要认证
router.post('/login', sensitiveRateLimit, [
    body('username').isString().isLength({ min: 1, max: 50 }).withMessage('用户名无效'),
    body('password').isString().isLength({ min: 6, max: 100 }).withMessage('密码长度必须在6-100位之间')
], authController.login);

// 获取当前管理员信息
router.get('/me', authenticateAdmin, authController.getProfile);

// 所有其他路由都需要管理员身份
router.use(authenticateAdmin);

/**
 * 瓶子类别管理
 */
router.get('/categories', requireAdminRole(), adminController.getCategories);
router.post('/categories', requireAdminRole(), [
    body('name').isString().isLength({ min: 1, max: 50 }).withMessage('类别名称无效'),
    body('description').optional().isString().isLength({ max: 500 }).withMessage('描述过长'),
    body('color').optional().isString().matches(/^#[0-9A-Fa-f]{6}$/).withMessage('颜色格式无效'),
    body('icon').optional().isString().isLength({ max: 10 }).withMessage('图标无效')
], adminController.createCategory);
router.put('/categories/:id', requireAdminRole(), [
    body('name').optional().isString().isLength({ min: 1, max: 50 }).withMessage('类别名称无效'),
    body('description').optional().isString().isLength({ max: 500 }).withMessage('描述过长'),
    body('color').optional().isString().matches(/^#[0-9A-Fa-f]{6}$/).withMessage('颜色格式无效'),
    body('icon').optional().isString().isLength({ max: 10 }).withMessage('图标无效'),
    body('sort_order').optional().isInt({ min: 0 }).withMessage('排序值无效')
], adminController.updateCategory);
router.delete('/categories/:id', requireAdminRole(['super_admin']), adminController.deleteCategory);

/**
 * 瓶子子项管理
 */
router.get('/categories/:categoryId/sub-items', requireAdminRole(), adminController.getSubItems);
router.post('/categories/:categoryId/sub-items', requireAdminRole(), [
    body('name').isString().isLength({ min: 1, max: 50 }).withMessage('子项名称无效'),
    body('description').optional().isString().isLength({ max: 500 }).withMessage('描述过长')
], adminController.createSubItem);
router.put('/sub-items/:id', requireAdminRole(), [
    body('name').optional().isString().isLength({ min: 1, max: 50 }).withMessage('子项名称无效'),
    body('description').optional().isString().isLength({ max: 500 }).withMessage('描述过长'),
    body('sort_order').optional().isInt({ min: 0 }).withMessage('排序值无效')
], adminController.updateSubItem);
router.delete('/sub-items/:id', requireAdminRole(), adminController.deleteSubItem);

/**
 * 题库管理
 */
router.get('/questions', requireAdminRole(), adminController.getQuestions);
router.post('/questions', requireAdminRole(), [
    body('question_text').isString().isLength({ min: 1, max: 1000 }).withMessage('题目内容无效'),
    body('category').isString().isLength({ min: 1, max: 50 }).withMessage('瓶子类别ID无效'),
    body('difficulty').optional().isIn(['easy', 'medium', 'hard']).withMessage('难度级别无效'),
    body('tags').optional().isString().isLength({ max: 200 }).withMessage('标签过长')
], adminController.createQuestion);
router.put('/questions/:id', requireAdminRole(), [
    body('question_text').optional().isString().isLength({ min: 1, max: 1000 }).withMessage('题目内容无效'),
    body('category').optional().isString().isLength({ min: 1, max: 50 }).withMessage('瓶子类别ID无效'),
    body('difficulty').optional().isIn(['easy', 'medium', 'hard']).withMessage('难度级别无效'),
    body('tags').optional().isString().isLength({ max: 200 }).withMessage('标签过长')
], adminController.updateQuestion);
router.delete('/questions/:id', requireAdminRole(), adminController.deleteQuestion);
router.post('/questions/import', requireAdminRole(), [
    body('sources').isArray({ min: 1, max: 20 }).withMessage('导入来源无效'),
    body('sources.*').custom((value) => typeof value === 'string' || typeof value === 'object').withMessage('导入来源格式无效'),
    body('categoryId').optional().isString().isLength({ min: 1, max: 50 }).withMessage('瓶子类别ID无效'),
    body('categoryName').optional().isString().isLength({ min: 1, max: 50 }).withMessage('瓶子类别名称无效'),
    body('tags').optional().isString().isLength({ max: 200 }).withMessage('标签过长')
], adminController.importQuestions);

/**
 * 用户数据
 */
router.get('/test-results', requireAdminRole(), adminController.getTestResults);
router.get('/contacts', requireAdminRole(), adminController.getContacts);
router.get('/sub-item-ratings', requireAdminRole(), adminController.getSubItemRatings);
router.delete('/test-results/:id', requireAdminRole(['super_admin']), adminController.deleteTestResult);
router.delete('/contacts/:id', requireAdminRole(['super_admin']), adminController.deleteContact);
router.delete('/sub-item-ratings/:id', requireAdminRole(['super_admin']), adminController.deleteSubItemRating);

/**
 * 自定义问答管理
 */
router.get('/custom-tests', requireAdminRole(), adminController.getCustomTests);
router.get('/custom-tests/:id', requireAdminRole(), adminController.getCustomTestDetail);
router.get('/custom-tests/:id/responses', requireAdminRole(), adminController.getCustomTestResponses);
router.put('/custom-tests/:id', requireAdminRole(), [
    body('name').optional().isString().isLength({ min: 1, max: 100 }).withMessage('测试名称无效'),
    body('description').optional().isString().isLength({ max: 500 }).withMessage('描述过长'),
    body('isPublic').optional().isBoolean().withMessage('公开状态无效')
], adminController.updateCustomTest);
router.put('/custom-tests/:id/audit', requireAdminRole(), [
    body('auditStatus').isIn(['pending', 'approved', 'rejected']).withMessage('审核状态无效')
], adminController.updateCustomTestAuditStatus);
router.delete('/custom-tests/:id', requireAdminRole(), adminController.deleteCustomTest);
router.put('/custom-responses/:id/audit', requireAdminRole(), [
    body('auditStatus').isIn(['pending', 'approved', 'rejected']).withMessage('审核状态无效')
], adminController.updateCustomTestResponseAuditStatus);
router.delete('/custom-responses/:id', requireAdminRole(), adminController.deleteCustomTestResponse);

/**
 * 系统监控与缓存
 */
router.get('/stats', requireAdminRole(), adminController.getStats);
router.get('/metrics', requireAdminRole(), adminController.getMetrics);
router.post('/cache/clear', requireAdminRole(), adminController.clearCache);
router.post('/metrics/reset', requireAdminRole(), adminController.resetMetrics);
router.get('/export/:type', requireAdminRole(), adminController.exportData);

module.exports = router;
