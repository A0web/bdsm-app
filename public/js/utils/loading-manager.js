/**
 * 加载状态管理工具类
 * 提供统一的加载、进度和通知功能
 */

class LoadingManager {
    constructor() {
        this.loadingCount = 0;
        this.defaultTimeout = 30000; // 30 秒默认超时
    }

    /**
     * 显示全局加载遮罩
     * @param {string} message - 加载提示文字
     * @param {Object} options - 配置选项
     */
    showLoading(message = '加载中...', options = {}) {
        const {
            timeout = this.defaultTimeout,
            closable = false,
            zIndex = 9999
        } = options;

        // 移除旧的加载层（如果有）
        this.hideLoading();

        const loadingHTML = `
            <div id="global-loading-overlay" class="global-loading-overlay" style="z-index: ${zIndex}">
                <div class="global-loading-content">
                    <div class="global-loading-spinner"></div>
                    <div class="global-loading-text">${this.escapeHtml(message)}</div>
                    ${closable ? '<button class="global-loading-close" onclick="loadingManager.hideLoading()">✕</button>' : ''}
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', loadingHTML);
        this.loadingCount++;

        // 设置超时自动隐藏
        if (timeout > 0) {
            setTimeout(() => {
                this.hideLoading();
                console.warn('加载超时，自动隐藏');
            }, timeout);
        }
    }

    /**
     * 隐藏全局加载遮罩
     */
    hideLoading() {
        const loadingOverlay = document.getElementById('global-loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.remove();
        }
        this.loadingCount = 0;
    }

    /**
     * 显示进度条
     * @param {number} percent - 进度百分比 (0-100)
     * @param {string} message - 进度提示
     */
    showProgress(percent, message = '') {
        const progress = Math.min(0, Math.max(100, percent));
        
        let progressBar = document.getElementById('global-progress-bar');
        
        if (!progressBar) {
            const progressHTML = `
                <div id="global-progress-container" class="global-progress-container">
                    <div class="global-progress-info">
                        <span id="global-progress-text" class="global-progress-text">${this.escapeHtml(message)}</span>
                        <span id="global-progress-percent" class="global-progress-percent">${Math.round(progress)}%</span>
                    </div>
                    <div id="global-progress-bar" class="global-progress-bar">
                        <div id="global-progress-fill" class="global-progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', progressHTML);
        } else {
            this.updateProgress(progress, message);
        }
    }

    /**
     * 更新进度条
     * @param {number} percent - 进度百分比
     * @param {string} message - 进度提示
     */
    updateProgress(percent, message = '') {
        const fill = document.getElementById('global-progress-fill');
        const percentText = document.getElementById('global-progress-percent');
        const infoText = document.getElementById('global-progress-text');

        if (fill && percentText) {
            fill.style.width = `${percent}%`;
            percentText.textContent = `${Math.round(percent)}%`;
        }

        if (infoText && message) {
            infoText.textContent = message;
        }
    }

    /**
     * 隐藏进度条
     */
    hideProgress() {
        const container = document.getElementById('global-progress-container');
        if (container) {
            container.remove();
        }
    }

    /**
     * 显示通知消息
     * @param {string} message - 消息内容
     * @param {string} type - 消息类型 (success, error, warning, info)
     * @param {number} duration - 显示时长 (毫秒)
     */
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `global-notification global-notification-${type}`;
        notification.innerHTML = `
            <div class="notification-icon">${this.getNotificationIcon(type)}</div>
            <div class="notification-message">${this.escapeHtml(message)}</div>
        `;

        // 添加到通知容器
        let container = document.getElementById('global-notification-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'global-notification-container';
            container.className = 'global-notification-container';
            document.body.appendChild(container);
        }

        container.appendChild(notification);

        // 自动移除
        setTimeout(() => {
            notification.classList.add('global-notification-hide');
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }

    /**
     * 获取通知图标
     */
    getNotificationIcon(type) {
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        return icons[type] || icons.info;
    }

    /**
     * HTML 转义防止 XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 显示确认对话框
     * @param {string} message - 确认信息
     * @returns {Promise<boolean>}
     */
    async showConfirm(message) {
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'global-confirm-overlay';
            overlay.innerHTML = `
                <div class="global-confirm-dialog">
                    <div class="global-confirm-message">${this.escapeHtml(message)}</div>
                    <div class="global-confirm-buttons">
                        <button id="confirm-cancel-btn" class="global-confirm-btn global-confirm-cancel">取消</button>
                        <button id="confirm-ok-btn" class="global-confirm-btn global-confirm-ok">确认</button>
                    </div>
                </div>
            `;

            document.body.appendChild(overlay);

            document.getElementById('confirm-ok-btn').onclick = () => {
                overlay.remove();
                resolve(true);
            };

            document.getElementById('confirm-cancel-btn').onclick = () => {
                overlay.remove();
                resolve(false);
            };
        });
    }
}

// 创建全局实例
window.loadingManager = new LoadingManager();

// 导出供模块使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LoadingManager;
}
