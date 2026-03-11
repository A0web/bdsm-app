/**
 * 性能监控和缓存工具
 * 提供请求缓存和性能指标收集
 */

const NodeCache = require('node-cache');

class PerformanceMonitor {
    constructor() {
        // 创建缓存实例
        this.cache = new NodeCache({
            stdTTL: 600,           // 默认缓存10分钟
            checkperiod: 120,      // 每2分钟检查过期项
            useClones: false       // 性能优化，不克隆对象
        });

        // 性能指标
        this.metrics = {
            requests: 0,
            cacheHits: 0,
            cacheMisses: 0,
            totalResponseTime: 0,
            slowRequests: []
        };
    }

    /**
     * 获取缓存数据
     */
    getCache(key) {
        const value = this.cache.get(key);
        
        if (value !== undefined) {
            this.metrics.cacheHits++;
            return value;
        }
        
        this.metrics.cacheMisses++;
        return null;
    }

    /**
     * 设置缓存数据
     */
    setCache(key, value, ttl = null) {
        if (ttl) {
            return this.cache.set(key, value, ttl);
        }
        return this.cache.set(key, value);
    }

    /**
     * 删除缓存
     */
    deleteCache(key) {
        return this.cache.del(key);
    }

    /**
     * 清空所有缓存
     */
    clearCache() {
        return this.cache.flushAll();
    }

    /**
     * 获取缓存统计
     */
    getCacheStats() {
        return {
            keys: this.cache.keys().length,
            hits: this.metrics.cacheHits,
            misses: this.metrics.cacheMisses,
            hitRate: this.metrics.cacheHits / (this.metrics.cacheHits + this.metrics.cacheMisses) || 0
        };
    }

    /**
     * 性能监控中间件
     */
    performanceMiddleware() {
        return (req, res, next) => {
            const start = Date.now();
            this.metrics.requests++;

            // 监听响应结束
            res.on('finish', () => {
                const duration = Date.now() - start;
                this.metrics.totalResponseTime += duration;

                // 记录慢请求（超过1秒）
                if (duration > 1000) {
                    this.metrics.slowRequests.push({
                        path: req.path,
                        method: req.method,
                        duration,
                        timestamp: new Date().toISOString()
                    });

                    // 只保留最近50条慢请求
                    if (this.metrics.slowRequests.length > 50) {
                        this.metrics.slowRequests.shift();
                    }
                }
            });

            next();
        };
    }

    /**
     * 缓存中间件（用于GET请求）
     */
    cacheMiddleware(options = {}) {
        const {
            ttl = 300,  // 默认5分钟
            keyGenerator = (req) => `cache:${req.path}:${JSON.stringify(req.query)}`
        } = options;

        return (req, res, next) => {
            // 只缓存GET请求
            if (req.method !== 'GET') {
                return next();
            }

            const key = keyGenerator(req);
            const cachedData = this.getCache(key);

            if (cachedData) {
                // 返回缓存数据
                return res.json(cachedData);
            }

            // 拦截原始json方法
            const originalJson = res.json.bind(res);
            res.json = (data) => {
                // 只缓存成功响应
                if (res.statusCode === 200) {
                    this.setCache(key, data, ttl);
                }
                return originalJson(data);
            };

            next();
        };
    }

    /**
     * 获取性能指标
     */
    getMetrics() {
        const avgResponseTime = this.metrics.requests > 0
            ? this.metrics.totalResponseTime / this.metrics.requests
            : 0;

        return {
            totalRequests: this.metrics.requests,
            averageResponseTime: `${avgResponseTime.toFixed(2)}ms`,
            cache: this.getCacheStats(),
            slowRequests: this.metrics.slowRequests.slice(-10) // 最近10条慢请求
        };
    }

    /**
     * 重置指标
     */
    resetMetrics() {
        this.metrics = {
            requests: 0,
            cacheHits: 0,
            cacheMisses: 0,
            totalResponseTime: 0,
            slowRequests: []
        };
    }

    /**
     * 清理过期的慢请求记录
     */
    cleanupSlowRequests(hours = 24) {
        const cutoffTime = Date.now() - (hours * 60 * 60 * 1000);
        this.metrics.slowRequests = this.metrics.slowRequests.filter(req => {
            return new Date(req.timestamp).getTime() > cutoffTime;
        });
    }
}

// 导出单例
const performanceMonitor = new PerformanceMonitor();
module.exports = performanceMonitor;
