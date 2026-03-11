/**
 * 审计日志工具
 * 记录管理员操作和系统事件
 */

const logger = require('../middleware/logger');
const dbConfig = require('../config/database');

class AuditLogger {
    /**
     * 记录管理员操作
     * @param {object} options - 操作信息
     */
    static async logAdminAction(options) {
        const {
            adminId,
            adminUsername,
            action,
            resourceType,
            resourceId,
            details = {},
            ip,
            userAgent
        } = options;

        try {
            // 写入数据库
            await dbConfig.run(
                `INSERT INTO admin_audit_logs 
                (id, admin_id, admin_username, action, resource_type, resource_id, details, ip_address, user_agent, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
                [
                    this.generateId(),
                    adminId,
                    adminUsername,
                    action,
                    resourceType,
                    resourceId,
                    JSON.stringify(details),
                    ip,
                    userAgent
                ]
            );

            // 同时写入应用日志
            logger.info('管理员操作', {
                adminId,
                adminUsername,
                action,
                resourceType,
                resourceId,
                ip
            });
        } catch (error) {
            logger.error('审计日志记录失败', { error: error.message, options });
        }
    }

    /**
     * 记录登录事件
     */
    static async logLogin(options) {
        const { adminId, adminUsername, success, ip, userAgent, reason = '' } = options;

        try {
            await dbConfig.run(
                `INSERT INTO admin_login_logs 
                (id, admin_id, admin_username, success, ip_address, user_agent, reason, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
                [
                    this.generateId(),
                    adminId,
                    adminUsername,
                    success ? 1 : 0,
                    ip,
                    userAgent,
                    reason
                ]
            );
        } catch (error) {
            logger.error('登录日志记录失败', { error: error.message, options });
        }
    }

    /**
     * 生成唯一ID
     */
    static generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * 查询审计日志
     */
    static async queryLogs(options = {}) {
        const {
            adminId,
            action,
            resourceType,
            startDate,
            endDate,
            page = 1,
            limit = 50
        } = options;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (adminId) {
            whereClause += ' AND admin_id = ?';
            params.push(adminId);
        }
        if (action) {
            whereClause += ' AND action = ?';
            params.push(action);
        }
        if (resourceType) {
            whereClause += ' AND resource_type = ?';
            params.push(resourceType);
        }
        if (startDate) {
            whereClause += ' AND datetime(created_at) >= datetime(?)';
            params.push(startDate);
        }
        if (endDate) {
            whereClause += ' AND datetime(created_at) <= datetime(?)';
            params.push(`${endDate} 23:59:59`);
        }

        const offset = (page - 1) * limit;

        const totalRow = await dbConfig.get(
            `SELECT COUNT(*) as count FROM admin_audit_logs ${whereClause}`,
            params
        );

        const logs = await dbConfig.query(
            `SELECT * FROM admin_audit_logs ${whereClause} 
             ORDER BY created_at DESC LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        return {
            logs: logs.map(log => ({
                ...log,
                details: JSON.parse(log.details || '{}')
            })),
            pagination: {
                page,
                limit,
                total: totalRow.count,
                totalPages: Math.ceil(totalRow.count / limit)
            }
        };
    }
}

module.exports = AuditLogger;
