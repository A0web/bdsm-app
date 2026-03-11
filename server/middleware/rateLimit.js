/**
 * 频率限制中间件（防爆破）
 * 使用数据库记录请求频率，实现分布式限流
 */

const { v4: uuidv4 } = require('uuid');
const dbConfig = require('../config/database');
const { AppError, asyncHandler } = require('./errorHandler');
const logger = require('./logger');

/**
 * 频率限制配置
 */
const rateLimitConfig = {
    // 默认限制
    default: {
        windowMs: 60 * 1000, // 1分钟
        max: 30, // 每分钟最多30次请求
        blockDuration: 5 * 60 * 1000 // 封锁5分钟
    },
    
    // 敏感操作限制（登录、注册等）
    sensitive: {
        windowMs: 15 * 60 * 1000, // 15分钟
        max: 10, // 每15分钟最多10次
        blockDuration: 30 * 60 * 1000 // 封锁30分钟
    },
    
    // API限制
    api: {
        windowMs: 60 * 1000, // 1分钟
        max: 100, // 每分钟最多100次
        blockDuration: 5 * 60 * 1000 // 封锁5分钟
    },
    
    // 分享回答限制
    shareRespond: {
        windowMs: 60 * 60 * 1000, // 1小时
        max: 10, // 每小时最多10次回答
        blockDuration: 24 * 60 * 60 * 1000 // 封锁24小时
    }
};

/**
 * 获取客户端IP
 */
function getClientIP(req) {
    return req.ip || 
           req.connection.remoteAddress || 
           req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
           req.headers['x-real-ip'] ||
           'unknown';
}

/**
 * 记录请求
 */
async function recordRequest(ip, path, method) {
    const recordId = uuidv4();
    const now = new Date().toISOString();
    
    await dbConfig.run(
        `INSERT INTO rate_limit_records 
         (id, user_ip, request_path, request_method, request_count, window_start, last_request_at)
         VALUES (?, ?, ?, ?, 1, ?, ?)`,
        [recordId, ip, path, method, now, now]
    );
}

/**
 * 检查并处理频率限制
 */
async function checkRateLimit(ip, path, method, config) {
    const now = new Date();
    const nowISO = now.toISOString();
    
    // 1. 查询记录 (不带时间条件，找到该IP和Path的记录)
    const existingRecord = await dbConfig.get(
        `SELECT * FROM rate_limit_records 
         WHERE user_ip = ? AND request_path = ?`,
        [ip, path]
    );

    // 2. 如果没有记录，创建新记录
    if (!existingRecord) {
        await recordRequest(ip, path, method);
        return 1;
    }

    // 3. 检查是否被封锁
    if (existingRecord.is_blocked) {
        const blockExpires = new Date(existingRecord.block_expires_at);
        if (blockExpires > now) {
            const remainingTime = Math.ceil((blockExpires - now) / 1000 / 60);
            throw new AppError(
                `请求过于频繁，请等待${remainingTime}分钟后再试`,
                429,
                'RATE_LIMITED'
            );
        } else {
            // 封锁已过期，重置状态（视为新窗口）
            await dbConfig.run(
                `UPDATE rate_limit_records 
                 SET is_blocked = 0, request_count = 1, window_start = ?, last_request_at = ?, block_expires_at = NULL 
                 WHERE id = ?`,
                [nowISO, nowISO, existingRecord.id]
            );
            return 1;
        }
    }

    // 4. 检查窗口是否已过期 (重置计数)
    const windowStart = new Date(existingRecord.window_start);
    if (now - windowStart > config.windowMs) {
        // 新窗口，重置计数
        await dbConfig.run(
            `UPDATE rate_limit_records 
             SET request_count = 1, window_start = ?, last_request_at = ? 
             WHERE id = ?`,
            [nowISO, nowISO, existingRecord.id]
        );
        return 1;
    }

    // 5. 窗口内，增加计数
    const newCount = existingRecord.request_count + 1;
    
    // 允许 max 次请求，超过 max 次才封锁
    if (newCount > config.max) {
        // 达到限制，封锁IP
        const blockExpires = new Date(now.getTime() + config.blockDuration).toISOString();
        
        await dbConfig.run(
            `UPDATE rate_limit_records 
             SET is_blocked = 1, block_expires_at = ?, last_request_at = ?
             WHERE id = ?`,
            [blockExpires, nowISO, existingRecord.id]
        );
        
        logger.warn('IP被封锁（频率限制）', {
            ip,
            path,
            requestCount: newCount,
            blockDuration: config.blockDuration / 1000 / 60
        });
        
        throw new AppError(
            `请求过于频繁，已被临时封锁。请等待${Math.ceil(config.blockDuration / 1000 / 60)}分钟后重试。`,
            429,
            'RATE_LIMITED'
        );
    }
    
    // 更新计数
    await dbConfig.run(
        `UPDATE rate_limit_records 
         SET request_count = ?, last_request_at = ? 
         WHERE id = ?`,
        [newCount, nowISO, existingRecord.id]
    );
    
    return newCount;
}

/**
 * 通用频率限制中间件工厂
 */
function createRateLimitMiddleware(options = {}) {
    const config = { ...rateLimitConfig.default, ...options };
    
    return asyncHandler(async (req, res, next) => {
        const ip = getClientIP(req);
        const path = req.path;
        const method = req.method;
        
        try {
            const requestCount = await checkRateLimit(ip, path, method, config);
            
            // 添加频率限制头信息
            res.setHeader('X-RateLimit-Limit', config.max);
            res.setHeader('X-RateLimit-Remaining', config.max - requestCount);
            res.setHeader('X-RateLimit-Reset', Math.ceil(Date.now() / 1000) + config.windowMs / 1000);
            
            next();
        } catch (error) {
            if (error.code === 'RATE_LIMITED') {
                res.setHeader('Retry-After', Math.ceil(config.blockDuration / 1000));
            }
            throw error;
        }
    });
}

/**
 * API频率限制中间件
 */
const apiRateLimit = createRateLimitMiddleware(rateLimitConfig.api);

/**
 * 敏感操作频率限制中间件
 */
const sensitiveRateLimit = createRateLimitMiddleware(rateLimitConfig.sensitive);

/**
 * 分享回答频率限制中间件
 */
const shareRespondRateLimit = createRateLimitMiddleware(rateLimitConfig.shareRespond);

/**
 * 清理过期的频率限制记录
 */
async function cleanupRateLimitRecords() {
    const expiredDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    
    try {
        const result = await dbConfig.run(
            `DELETE FROM rate_limit_records 
             WHERE datetime(created_at) < datetime(?)`,
            [expiredDate]
        );
        
        if (result.changes > 0) {
            logger.info(`清理了${result.changes}条过期的频率限制记录`);
        }
    } catch (error) {
        logger.error('清理频率限制记录失败', { error: error.message });
    }
}

/**
 * 启动定期清理任务
 */
function startCleanupTask() {
    // 每小时清理一次
    setInterval(cleanupRateLimitRecords, 60 * 60 * 1000);
    logger.info('频率限制记录清理任务已启动');
}

module.exports = {
    createRateLimitMiddleware,
    apiRateLimit,
    sensitiveRateLimit,
    shareRespondRateLimit,
    cleanupRateLimitRecords,
    startCleanupTask,
    getClientIP,
    rateLimitConfig
};
