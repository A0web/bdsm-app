/**
 * 认证控制器
 */

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const dbConfig = require('../config/database');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const rateLimiter = require('../utils/rateLimiter');
const AuditLogger = require('../utils/auditLogger');
const apiResponse = require('../utils/apiResponse');

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * AuthController 类 - 处理管理员认证与授权
 * 包含登录、权限验证以及个人信息管理功能
 */
class AuthController {
    /**
     * 管理员登录处理
     * @param {Object} req - Express 请求对象，包含 username 和 password
     * @param {Object} res - Express 响应对象
     */
    login = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入验证失败', 400, 'VALIDATION_ERROR', errors.array());
        }

        const { username, password } = req.body;
        const clientIp = req.ip || req.connection.remoteAddress;
        const userAgent = req.headers['user-agent'];

        // 检查速率限制
        const rateLimitKey = `login:${clientIp}`;
        const rateLimitResult = rateLimiter.check(rateLimitKey, 5, 900000); // 15分钟内最多5次

        if (!rateLimitResult.allowed) {
            // 记录失败的登录尝试
            await AuditLogger.logLogin({
                adminUsername: username,
                success: false,
                ip: clientIp,
                userAgent,
                reason: '请求过于频繁'
            });

            res.setHeader('Retry-After', Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000));
            throw new AppError(rateLimitResult.message, 429, 'RATE_LIMIT_EXCEEDED');
        }

        // 查找管理员
        const admin = await dbConfig.get(
            'SELECT * FROM admins WHERE username = ? AND is_active = 1',
            [username]
        );

        if (!admin) {
            // 记录失败的登录尝试
            rateLimiter.record(rateLimitKey);
            await AuditLogger.logLogin({
                adminUsername: username,
                success: false,
                ip: clientIp,
                userAgent,
                reason: '用户名不存在'
            });
            throw new AppError('用户名或密码错误', 401);
        }

        // 验证密码
        const isValidPassword = await bcrypt.compare(password, admin.password_hash);
        if (!isValidPassword) {
            // 记录失败的登录尝试
            rateLimiter.record(rateLimitKey);
            await AuditLogger.logLogin({
                adminId: admin.id,
                adminUsername: username,
                success: false,
                ip: clientIp,
                userAgent,
                reason: '密码错误'
            });
            throw new AppError('用户名或密码错误', 401);
        }

        // 登录成功，重置速率限制
        rateLimiter.reset(rateLimitKey);

        // 更新最后登录时间
        await dbConfig.run(
            'UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
            [admin.id]
        );

        // 生成JWT令牌
        const token = jwt.sign(
            { 
                id: admin.id, 
                username: admin.username, 
                role: admin.role 
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        // 记录成功的登录
        await AuditLogger.logLogin({
            adminId: admin.id,
            adminUsername: username,
            success: true,
            ip: clientIp,
            userAgent,
            reason: '登录成功'
        });

        apiResponse.successResponse(res, {
            token,
            admin: {
                id: admin.id,
                username: admin.username,
                role: admin.role,
                email: admin.email
            }
        }, '登录成功');
    });

    /**
     * 获取当前登录管理员信息
     */
    getProfile = asyncHandler(async (req, res) => {
        const admin = await dbConfig.get(
            'SELECT id, username, email, role, last_login, created_at FROM admins WHERE id = ?',
            [req.admin.id]
        );

        if (!admin) {
            throw new AppError('管理员不存在', 404);
        }

        apiResponse.successResponse(res, {
            profile: admin
        }, '获取个人信息成功');
    });

    changePassword = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入验证失败', 400, 'VALIDATION_ERROR', errors.array());
        }

        const { currentPassword, newPassword } = req.body;

        const admin = await dbConfig.get(
            'SELECT id, password_hash FROM admins WHERE id = ? AND is_active = 1',
            [req.admin.id]
        );

        if (!admin) {
            throw new AppError('管理员不存在', 404);
        }

        const isValidPassword = await bcrypt.compare(currentPassword, admin.password_hash);
        if (!isValidPassword) {
            throw new AppError('当前密码错误', 400);
        }

        const newHash = await bcrypt.hash(newPassword, 10);
        await dbConfig.run(
            'UPDATE admins SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [newHash, admin.id]
        );

        await AuditLogger.logAdminAction({
            adminId: admin.id,
            adminUsername: req.admin.username,
            action: 'UPDATE',
            resourceType: 'admin_password',
            resourceId: admin.id,
            details: { changed: true },
            ip: req.ip,
            userAgent: req.headers['user-agent']
        });

        apiResponse.successResponse(res, null, '密码修改成功');
    });
}

module.exports = new AuthController();
