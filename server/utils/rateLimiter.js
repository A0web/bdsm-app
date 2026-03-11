/**
 * 速率限制工具
 * 用于防止暴力破解和API滥用
 */

class RateLimiter {
    constructor() {
        this.attempts = new Map();
        this.windows = new Map();
    }

    /**
     * 检查是否超过速率限制
     * @param {string} key - 标识符（如IP地址或用户ID）
     * @param {number} maxAttempts - 最大尝试次数
     * @param {number} windowMs - 时间窗口（毫秒）
     * @returns {object} { allowed: boolean, remaining: number, resetTime: number }
     */
    check(key, maxAttempts = 5, windowMs = 900000) { // 默认15分钟
        const now = Date.now();
        const windowStart = now - windowMs;

        // 清理过期的记录
        if (this.attempts.has(key)) {
            const attempts = this.attempts.get(key);
            const validAttempts = attempts.filter(time => time > windowStart);
            this.attempts.set(key, validAttempts);
        }

        // 获取当前尝试次数
        const attempts = this.attempts.get(key) || [];
        const currentAttempts = attempts.length;

        if (currentAttempts >= maxAttempts) {
            const oldestAttempt = attempts[0];
            const resetTime = oldestAttempt + windowMs;
            return {
                allowed: false,
                remaining: 0,
                resetTime,
                message: `请求过于频繁，请在 ${Math.ceil((resetTime - now) / 1000)} 秒后重试`
            };
        }

        return {
            allowed: true,
            remaining: maxAttempts - currentAttempts - 1,
            resetTime: now + windowMs
        };
    }

    /**
     * 记录一次尝试
     * @param {string} key - 标识符
     */
    record(key) {
        const attempts = this.attempts.get(key) || [];
        attempts.push(Date.now());
        this.attempts.set(key, attempts);
    }

    /**
     * 重置限制
     * @param {string} key - 标识符
     */
    reset(key) {
        this.attempts.delete(key);
    }

    /**
     * 清理所有过期记录
     */
    cleanup(windowMs = 900000) {
        const now = Date.now();
        const windowStart = now - windowMs;

        for (const [key, attempts] of this.attempts.entries()) {
            const validAttempts = attempts.filter(time => time > windowStart);
            if (validAttempts.length === 0) {
                this.attempts.delete(key);
            } else {
                this.attempts.set(key, validAttempts);
            }
        }
    }

    /**
     * 获取限制状态
     * @param {string} key - 标识符
     * @param {number} windowMs - 时间窗口
     */
    getStatus(key, windowMs = 900000) {
        const now = Date.now();
        const windowStart = now - windowMs;
        const attempts = this.attempts.get(key) || [];
        const validAttempts = attempts.filter(time => time > windowStart);

        return {
            currentAttempts: validAttempts.length,
            oldestAttempt: validAttempts[0] || null,
            nextReset: validAttempts[0] ? validAttempts[0] + windowMs : null
        };
    }
}

// 导出单例
const rateLimiter = new RateLimiter();

// 定期清理过期记录
setInterval(() => {
    rateLimiter.cleanup();
}, 60000); // 每分钟清理一次

module.exports = rateLimiter;
