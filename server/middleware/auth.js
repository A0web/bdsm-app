/**
 * 认证中间件
 */

const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

/**
 * JWT认证中间件
 */
const authenticateAdmin = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            error: '访问令牌缺失' 
        });
    }

    jwt.verify(token, JWT_SECRET, (err, admin) => {
        if (err) {
            return res.status(403).json({ 
                success: false, 
                error: '访问令牌无效或已过期' 
            });
        }
        req.admin = admin;
        next();
    });
};

/**
 * 检查管理员权限中间件
 */
const requireAdminRole = (roles = ['admin', 'super_admin']) => {
    return (req, res, next) => {
        if (!req.admin || !roles.includes(req.admin.role)) {
            return res.status(403).json({ 
                success: false, 
                error: '权限不足' 
            });
        }
        next();
    };
};

module.exports = {
    authenticateAdmin,
    requireAdminRole
};
