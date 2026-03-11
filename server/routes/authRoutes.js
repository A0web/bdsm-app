/**
 * 认证路由
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticateAdmin } = require('../middleware/auth');
const { sensitiveRateLimit } = require('../middleware/rateLimit');

/**
 * @route POST /api/auth/login
 * @desc 管理员登录
 */
router.post('/login', sensitiveRateLimit, [
    body('username').isString().isLength({ min: 1, max: 50 }).withMessage('用户名无效'),
    body('password').isString().isLength({ min: 6, max: 100 }).withMessage('密码长度必须在6-100位之间')
], authController.login);

/**
 * @route GET /api/auth/me
 * @desc 获取当前管理员信息
 */
router.get('/me', authenticateAdmin, authController.getProfile);

router.post('/change-password', authenticateAdmin, [
    body('currentPassword').isString().isLength({ min: 6, max: 100 }).withMessage('当前密码无效'),
    body('newPassword').isString().isLength({ min: 6, max: 100 }).withMessage('新密码长度必须在6-100位之间')
], authController.changePassword);

module.exports = router;
