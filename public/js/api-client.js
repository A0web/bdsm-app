/**
 * API客户端
 * 提供统一的API请求处理，包括超时、重试、错误处理等
 */

class ApiClient {
    constructor(options = {}) {
        this.baseURL = options.baseURL || '';
        this.timeout = options.timeout || 10000; // 默认10秒超时
        this.retries = options.retries || 3; // 默认重试3次
        this.retryDelay = options.retryDelay || 1000; // 重试延迟1秒
        this.defaultHeaders = {
            'Content-Type': 'application/json',
            ...options.headers
        };
    }

    /**
     * 获取认证令牌
     */
    getAuthToken() {
        return localStorage.getItem('adminToken');
    }

    /**
     * 构建请求头
     */
    buildHeaders(customHeaders = {}) {
        const headers = {
            ...this.defaultHeaders,
            ...customHeaders
        };

        const token = this.getAuthToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        // 添加CSRF令牌
        const csrfToken = SecurityUtils.getCSRFToken();
        if (csrfToken) {
            headers['X-CSRF-Token'] = csrfToken;
        }

        return headers;
    }

    /**
     * 带超时的fetch请求
     */
    async fetchWithTimeout(url, options, timeout = this.timeout) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            return response;
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                throw new Error('请求超时，请稍后重试');
            }
            throw error;
        }
    }

    /**
     * 执行请求（带重试机制）
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const headers = this.buildHeaders(options.headers);
        
        const fetchOptions = {
            method: options.method || 'GET',
            headers,
            ...options
        };

        // 处理请求体
        if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
            fetchOptions.body = JSON.stringify(options.body);
        }

        let lastError;
        
        for (let attempt = 0; attempt < this.retries; attempt++) {
            try {
                const response = await this.fetchWithTimeout(url, fetchOptions);
                
                // 如果响应成功，直接返回
                if (response.ok) {
                    const contentType = response.headers.get('content-type');
                    if (contentType && contentType.includes('application/json')) {
                        return await response.json();
                    }
                    return await response.text();
                }

                // 客户端错误 (400-499) 不应重试
                if (response.status >= 400 && response.status < 500) {
                    // 处理401错误（未授权）
                    if (response.status === 401) {
                        localStorage.removeItem('adminToken');
                        window.location.href = 'admin-login.html';
                        throw new Error('登录已过期，请重新登录');
                    }

                    // 处理403错误（禁止访问）
                    if (response.status === 403) {
                        throw new Error('权限不足，无法执行此操作');
                    }

                    // 处理429错误（请求过于频繁）
                    if (response.status === 429) {
                        const retryAfter = response.headers.get('Retry-After') || 60;
                        throw new Error(`请求过于频繁，请在 ${retryAfter} 秒后重试`);
                    }

                    // 其他 4xx 错误
                    const errorData = await response.json().catch(() => ({}));
                    const error = new Error(errorData.error?.message || `请求失败: ${response.status}`);
                    error.noRetry = true; // 标记为不可重试
                    throw error;
                }

                // 5xx 错误，抛出异常以触发重试
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error?.message || `服务器错误: ${response.status}`);

            } catch (error) {
                lastError = error;
                
                // 如果标记为不重试，或者特定错误，直接抛出
                if (error.noRetry || 
                    error.message.includes('登录已过期') || 
                    error.message.includes('权限不足') || 
                    error.message.includes('请求过于频繁')) {
                    throw error;
                }

                // 最后一次尝试失败
                if (attempt === this.retries - 1) {
                    throw error;
                }

                // 等待后重试
                await this.delay(this.retryDelay * (attempt + 1));
            }
        }

        throw lastError;
    }

    /**
     * 延迟函数
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // HTTP方法封装
    async get(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'GET' });
    }

    async post(endpoint, body, options = {}) {
        return this.request(endpoint, { ...options, method: 'POST', body });
    }

    async put(endpoint, body, options = {}) {
        return this.request(endpoint, { ...options, method: 'PUT', body });
    }

    async delete(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'DELETE' });
    }

    async patch(endpoint, body, options = {}) {
        return this.request(endpoint, { ...options, method: 'PATCH', body });
    }
}

// 创建全局API客户端实例
const apiClient = new ApiClient();

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ApiClient, apiClient };
}
