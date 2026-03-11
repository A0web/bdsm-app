/**
 * 简单内存缓存工具
 * 用于缓存频繁访问的数据
 */

class Cache {
    constructor() {
        this.cache = new Map();
        this.timers = new Map();
    }

    /**
     * 设置缓存
     * @param {string} key - 缓存键
     * @param {*} value - 缓存值
     * @param {number} ttl - 过期时间（秒）
     */
    set(key, value, ttl = 300) {
        // 清除旧的定时器
        if (this.timers.has(key)) {
            clearTimeout(this.timers.get(key));
        }

        // 设置缓存值
        this.cache.set(key, {
            value,
            timestamp: Date.now()
        });

        // 设置过期定时器
        const timer = setTimeout(() => {
            this.delete(key);
        }, ttl * 1000);

        this.timers.set(key, timer);
    }

    /**
     * 获取缓存
     * @param {string} key - 缓存键
     * @returns {*} 缓存值或null
     */
    get(key) {
        const item = this.cache.get(key);
        if (!item) {
            return null;
        }
        return item.value;
    }

    /**
     * 删除缓存
     * @param {string} key - 缓存键
     */
    delete(key) {
        this.cache.delete(key);
        if (this.timers.has(key)) {
            clearTimeout(this.timers.get(key));
            this.timers.delete(key);
        }
    }

    /**
     * 检查缓存是否存在
     * @param {string} key - 缓存键
     * @returns {boolean}
     */
    has(key) {
        return this.cache.has(key);
    }

    /**
     * 清空所有缓存
     */
    clear() {
        this.timers.forEach(timer => clearTimeout(timer));
        this.timers.clear();
        this.cache.clear();
    }

    /**
     * 获取缓存统计
     */
    getStats() {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys())
        };
    }

    /**
     * 根据模式删除缓存
     * @param {string} pattern - 匹配模式（支持 * 通配符）
     */
    deletePattern(pattern) {
        const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
        for (const key of this.cache.keys()) {
            if (regex.test(key)) {
                this.delete(key);
            }
        }
    }
}

// 导出单例
const cache = new Cache();
module.exports = cache;
