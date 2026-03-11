/**
 * 前端性能优化工具
 * - 防抖和节流函数
 * - 事件监听器管理
 * - 资源懒加载
 * - 全局错误处理
 */

class PerformanceOptimizer {
    constructor() {
        this.listeners = new Map(); // 存储事件监听器引用,防止内存泄漏
        this.imageObserver = null;
        this.initGlobalErrorHandler();
    }

    /**
     * 防抖函数 - 延迟执行
     * @param {Function} func - 要防抖的函数
     * @param {number} delay - 延迟时间(毫秒)
     * @returns {Function} 防抖后的函数
     */
    debounce(func, delay = 300) {
        let timeoutId;
        const wrapper = function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
        // 尝试保留原函数名称，以便在事件管理器中识别
        if (func.name) {
            Object.defineProperty(wrapper, 'name', { value: `debounced_${func.name}` });
        }
        return wrapper;
    }

    /**
     * 节流函数 - 限制执行频率
     * @param {Function} func - 要节流的函数
     * @param {number} limit - 时间间隔(毫秒)
     * @returns {Function} 节流后的函数
     */
    throttle(func, limit = 100) {
        let inThrottle;
        const wrapper = function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
        // 尝试保留原函数名称，以便在事件管理器中识别
        if (func.name) {
            Object.defineProperty(wrapper, 'name', { value: `throttled_${func.name}` });
        }
        return wrapper;
    }

    /**
     * 管理事件监听器 - 防止重复绑定和内存泄漏
     * @param {Element|Document|Window} element - DOM元素或document/window
     * @param {string} event - 事件类型
     * @param {Function} handler - 事件处理函数
     * @param {Object} options - 事件选项
     */
    addEventListener(element, event, handler, options = {}) {
        // 创建唯一标识符
        const elementId = element === document ? 'document' : (element === window ? 'window' : (element.id || element.className || 'element'));
        const handlerId = handler.name || 'anonymous';
        const key = `${elementId}_${event}_${handlerId}`;
        
        // 如果已存在完全相同的监听器(元素+事件+处理器名),先移除
        if (this.listeners.has(key)) {
            const oldHandler = this.listeners.get(key);
            element.removeEventListener(event, oldHandler, options);
        }
        
        // 添加新监听器
        element.addEventListener(event, handler, options);
        this.listeners.set(key, handler);
    }

    /**
     * 移除事件监听器
     * @param {Element|Document|Window} element - DOM元素
     * @param {string} event - 事件类型
     * @param {Function} handler - 可选，特定的处理器
     * @param {Object} options - 事件选项
     */
    removeEventListener(element, event, handler = null, options = {}) {
        const elementId = element === document ? 'document' : (element === window ? 'window' : (element.id || element.className || 'element'));
        const handlerId = handler ? (handler.name || 'anonymous') : null;
        
        if (handlerId) {
            const key = `${elementId}_${event}_${handlerId}`;
            if (this.listeners.has(key)) {
                const storedHandler = this.listeners.get(key);
                element.removeEventListener(event, storedHandler, options);
                this.listeners.delete(key);
            }
        } else {
            // 如果没提供handler，尝试移除该元素该事件下的所有匹配（较弱，仅能按前缀匹配）
            const prefix = `${elementId}_${event}_`;
            for (const [key, storedHandler] of this.listeners.entries()) {
                if (key.startsWith(prefix)) {
                    element.removeEventListener(event, storedHandler, options);
                    this.listeners.delete(key);
                }
            }
        }
    }

    /**
     * 清理所有事件监听器
     */
    clearAllListeners() {
        this.listeners.clear();
    }

    /**
     * 图片懒加载
     * @param {string} selector - 图片选择器
     */
    lazyLoadImages(selector = 'img[data-lazy]') {
        if (!('IntersectionObserver' in window)) {
            // 回退方案:直接加载所有图片
            document.querySelectorAll(selector).forEach(img => {
                if (img.dataset.lazy) {
                    img.src = img.dataset.lazy;
                }
            });
            return;
        }

        if (this.imageObserver) {
            this.imageObserver.disconnect();
        }

        this.imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.lazy) {
                        img.src = img.dataset.lazy;
                        img.removeAttribute('data-lazy');
                    }
                    observer.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px 0px',
            threshold: 0.01
        });

        document.querySelectorAll(selector).forEach(img => {
            this.imageObserver.observe(img);
        });
    }

    /**
     * 初始化全局错误处理
     */
    initGlobalErrorHandler() {
        // 捕获未处理的Promise错误
        window.addEventListener('unhandledrejection', (event) => {
            const message = event.reason?.message || String(event.reason);
            if (
                message.includes('/api/setIsSelect') ||
                message.includes('/api/selectedElement') ||
                message.includes('/api/webviewClick')
            ) {
                event.preventDefault();
                return;
            }
            console.error('未处理的Promise拒绝:', event.reason);
            this.logError({
                type: 'unhandledRejection',
                message: message,
                stack: event.reason?.stack
            });
            event.preventDefault();
        });

        // 捕获全局JS错误
        window.addEventListener('error', (event) => {
            if (event.target && event.target !== window) {
                return;
            }
            console.error('全局错误:', event.error);
            this.logError({
                type: 'globalError',
                message: event.error?.message || event.message,
                stack: event.error?.stack,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno
            });
        }, true);

        // 捕获资源加载错误
        window.addEventListener('error', (event) => {
            // 忽略 window 自身的错误，只处理资源加载错误（event.target 不为 window）
            // 同时也需要排除 extension 相关的错误，避免误报
            if (event.target !== window && event.target instanceof HTMLElement) {
                // 忽略非 HTTP/HTTPS 协议的资源错误 (如 chrome-extension://)
                const src = event.target.src || event.target.href;
                if (!src || (src && !src.startsWith('http'))) {
                    return;
                }

                // 使用 warn 而不是 error，避免干扰正常调试
                console.warn('资源加载失败 (已捕获):', event.target);
                this.logError({
                    type: 'resourceError',
                    element: event.target.tagName,
                    src: src
                });
            }
        }, true);
    }

    /**
     * 记录错误到服务器(可选)
     * @param {Object} errorInfo - 错误信息
     */
    logError(errorInfo) {
        // 添加时间戳和用户代理信息
        const logData = {
            ...errorInfo,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        // 存储到localStorage作为备份
        try {
            const errors = JSON.parse(localStorage.getItem('app_errors') || '[]');
            errors.push(logData);
            // 只保留最近100条错误
            if (errors.length > 100) {
                errors.shift();
            }
            localStorage.setItem('app_errors', JSON.stringify(errors));
        } catch (e) {
            console.error('无法保存错误日志:', e);
        }

        // 可选:发送到服务器
        // this.sendErrorToServer(logData);
    }

    /**
     * 发送错误到服务器(可选实现)
     * @param {Object} errorData - 错误数据
     */
    sendErrorToServer(errorData) {
        // 使用Beacon API或fetch发送错误日志
        if ('sendBeacon' in navigator) {
            const blob = new Blob([JSON.stringify(errorData)], { type: 'application/json' });
            navigator.sendBeacon('/api/log/error', blob);
        } else {
            fetch('/api/log/error', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(errorData),
                keepalive: true
            }).catch(e => console.error('发送错误日志失败:', e));
        }
    }

    /**
     * 请求动画帧节流
     * @param {Function} func - 要节流的函数
     * @returns {Function} 节流后的函数
     */
    rafThrottle(func) {
        let scheduled = false;
        return function(...args) {
            if (!scheduled) {
                scheduled = true;
                requestAnimationFrame(() => {
                    func.apply(this, args);
                    scheduled = false;
                });
            }
        };
    }

    /**
     * 动态导入脚本
     * @param {string} src - 脚本URL
     * @returns {Promise} 加载完成的Promise
     */
    loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    /**
     * 检查网络状态
     * @returns {Object} 网络状态信息
     */
    getNetworkStatus() {
        return {
            online: navigator.onLine,
            effectiveType: navigator.connection?.effectiveType || 'unknown',
            downlink: navigator.connection?.downlink || 'unknown',
            rtt: navigator.connection?.rtt || 'unknown',
            saveData: navigator.connection?.saveData || false
        };
    }

    /**
     * 本地存储优化 - 批量操作
     */
    batchLocalStorage = {
        queue: [],
        timer: null,

        set(key, value) {
            this.queue.push({ action: 'set', key, value });
            this.scheduleFlush();
        },

        remove(key) {
            this.queue.push({ action: 'remove', key });
            this.scheduleFlush();
        },

        scheduleFlush() {
            if (this.timer) clearTimeout(this.timer);
            this.timer = setTimeout(() => this.flush(), 100);
        },

        flush() {
            this.queue.forEach(({ action, key, value }) => {
                try {
                    if (action === 'set') {
                        localStorage.setItem(key, JSON.stringify(value));
                    } else if (action === 'remove') {
                        localStorage.removeItem(key);
                    }
                } catch (e) {
                    console.error('LocalStorage操作失败:', e);
                }
            });
            this.queue = [];
        }
    };
}

// 导出单例
const performanceOptimizer = new PerformanceOptimizer();

// 兼容全局window对象
if (typeof window !== 'undefined') {
    window.performanceOptimizer = performanceOptimizer;
}
