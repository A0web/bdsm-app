/**
 * 安全工具函数
 * 提供XSS防护、输入验证等安全功能
 */

const SecurityUtils = {
    /**
     * HTML转义，防止XSS攻击
     * @param {string} text - 需要转义的文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        if (text === null || text === undefined) {
            return '';
        }
        const str = String(text);
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },

    /**
     * 反转义HTML（仅在必要时使用）
     * @param {string} html - 需要反转义的HTML
     * @returns {string} 反转义后的文本
     */
    unescapeHtml(html) {
        if (!html) return '';
        const div = document.createElement('div');
        div.innerHTML = html;
        return div.textContent;
    },

    /**
     * 验证输入是否为安全的字符串
     * @param {string} input - 输入字符串
     * @param {object} options - 验证选项
     * @returns {boolean}
     */
    isSafeString(input, options = {}) {
        const {
            maxLength = 1000,
            allowHtml = false,
            pattern = null
        } = options;

        if (typeof input !== 'string') {
            return false;
        }

        if (input.length > maxLength) {
            return false;
        }

        if (!allowHtml && /<[^>]*>/g.test(input)) {
            return false;
        }

        if (pattern && !pattern.test(input)) {
            return false;
        }

        // 检查危险字符
        const dangerousPatterns = [
            /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
            /javascript:/gi,
            /on\w+\s*=/gi,
            /data:text\/html/gi
        ];

        return !dangerousPatterns.some(p => p.test(input));
    },

    /**
     * 清理对象中的所有字符串属性
     * @param {object} obj - 需要清理的对象
     * @returns {object} 清理后的对象
     */
    sanitizeObject(obj) {
        if (typeof obj !== 'object' || obj === null) {
            return obj;
        }

        const sanitized = {};
        for (const [key, value] of Object.entries(obj)) {
            if (typeof value === 'string') {
                sanitized[key] = this.escapeHtml(value);
            } else if (typeof value === 'object' && value !== null) {
                sanitized[key] = this.sanitizeObject(value);
            } else {
                sanitized[key] = value;
            }
        }
        return sanitized;
    },

    /**
     * 生成CSRF令牌
     * @returns {string}
     */
    generateCSRFToken() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    },

    /**
     * 存储CSRF令牌
     */
    storeCSRFToken() {
        const token = this.generateCSRFToken();
        sessionStorage.setItem('csrfToken', token);
        return token;
    },

    /**
     * 获取CSRF令牌
     * @returns {string|null}
     */
    getCSRFToken() {
        return sessionStorage.getItem('csrfToken');
    },

    /**
     * 验证CSRF令牌
     * @param {string} token - 待验证的令牌
     * @returns {boolean}
     */
    validateCSRFToken(token) {
        return token === this.getCSRFToken();
    },

    /**
     * 安全的JSON解析
     * @param {string} jsonString - JSON字符串
     * @param {*} defaultValue - 解析失败时的默认值
     * @returns {*}
     */
    safeJSONParse(jsonString, defaultValue = null) {
        try {
            return JSON.parse(jsonString);
        } catch (error) {
            console.warn('JSON解析失败:', error);
            return defaultValue;
        }
    },

    /**
     * 验证URL是否安全
     * @param {string} url - URL字符串
     * @returns {boolean}
     */
    isSafeUrl(url) {
        if (!url) return false;
        
        try {
            const parsed = new URL(url, window.location.origin);
            // 只允许http和https协议
            return ['http:', 'https:'].includes(parsed.protocol);
        } catch (error) {
            // 相对路径视为安全
            return url.startsWith('/') && !url.startsWith('//');
        }
    },

    /**
     * 设置安全的innerHTML（使用DOMPurify思想）
     * @param {HTMLElement} element - 目标元素
     * @param {string} html - HTML内容
     */
    setSafeInnerHTML(element, html) {
        if (!element || typeof html !== 'string') return;

        // 创建临时容器
        const temp = document.createElement('div');
        temp.innerHTML = html;

        // 移除所有script标签和事件处理器
        const scripts = temp.querySelectorAll('script');
        scripts.forEach(script => script.remove());

        const allElements = temp.querySelectorAll('*');
        allElements.forEach(el => {
            // 移除所有on*属性
            for (const attr of el.attributes) {
                if (attr.name.startsWith('on')) {
                    el.removeAttribute(attr.name);
                }
            }
            // 移除javascript:链接
            if (el.tagName === 'A' && el.href && el.href.startsWith('javascript:')) {
                el.removeAttribute('href');
            }
        });

        element.innerHTML = temp.innerHTML;
    }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SecurityUtils;
}
