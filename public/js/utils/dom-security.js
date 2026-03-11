/**
 * DOM安全操作工具
 * 提供XSS防护的DOM操作函数
 * 
 * 使用原则：
 * 1. 禁止使用 innerHTML 直接设置用户输入
 * 2. 使用 textContent 或 DOM API 创建元素
 * 3. 对所有动态内容进行转义
 */

const DOMSecurity = {
    /**
     * HTML特殊字符转义
     * 防止XSS攻击
     */
    escapeHTML(text) {
        if (typeof text !== 'string') {
            return '';
        }
        
        const escapeMap = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;',
            '/': '&#x2F;'
        };
        
        return text.replace(/[&<>"'/]/g, (char) => escapeMap[char]);
    },

    /**
     * 安全地创建DOM元素
     * @param {string} tag - 元素标签名
     * @param {Object} attrs - 元素属性（自动转义）
     * @param {Array|string} children - 子元素或文本内容
     * @returns {HTMLElement}
     */
    createElement(tag, attrs = {}, children = []) {
        const element = document.createElement(tag);
        
        // 设置属性（自动转义）
        Object.keys(attrs).forEach(key => {
            if (key === 'textContent') {
                // 直接设置文本内容（安全）
                element.textContent = attrs[key];
            } else if (key === 'className') {
                element.className = attrs[key];
            } else if (key === 'style' && typeof attrs[key] === 'object') {
                // 样式对象
                Object.assign(element.style, attrs[key]);
            } else if (key.startsWith('data-')) {
                // data属性
                element.setAttribute(key, attrs[key]);
            } else {
                // 其他属性（转义处理）
                element.setAttribute(key, this.escapeHTML(String(attrs[key])));
            }
        });
        
        // 添加子元素
        if (Array.isArray(children)) {
            children.forEach(child => {
                if (typeof child === 'string') {
                    element.appendChild(document.createTextNode(child));
                } else if (child instanceof HTMLElement) {
                    element.appendChild(child);
                }
            });
        } else if (typeof children === 'string') {
            element.appendChild(document.createTextNode(children));
        } else if (children instanceof HTMLElement) {
            element.appendChild(children);
        }
        
        return element;
    },

    /**
     * 安全地设置元素内容
     * @param {HTMLElement} element - 目标元素
     * @param {string|HTMLElement|Array} content - 内容
     */
    setContent(element, content) {
        // 清空现有内容
        while (element.firstChild) {
            element.removeChild(element.firstChild);
        }
        
        if (typeof content === 'string') {
            // 文本内容（安全）
            element.textContent = content;
        } else if (content instanceof HTMLElement) {
            // DOM元素
            element.appendChild(content);
        } else if (Array.isArray(content)) {
            // 混合内容数组
            content.forEach(item => {
                if (typeof item === 'string') {
                    element.appendChild(document.createTextNode(item));
                } else if (item instanceof HTMLElement) {
                    element.appendChild(item);
                }
            });
        }
    },

    /**
     * 安全地设置HTML（仅用于可信内容）
     * 使用DOMPurify清理HTML（如果可用）
     */
    setHTML(element, html) {
        // 如果有DOMPurify，使用它清理HTML
        if (window.DOMPurify) {
            element.innerHTML = DOMPurify.sanitize(html);
        } else {
            // 否则，警告并使用textContent（安全但失去格式）
            console.warn('DOMPurify未加载，使用textContent代替innerHTML');
            element.textContent = html;
        }
    },

    /**
     * 创建安全的链接元素
     * @param {string} text - 链接文本
     * @param {string} href - 链接地址
     * @param {Object} attrs - 额外属性
     */
    createLink(text, href, attrs = {}) {
        // 只允许安全的协议
        const safeProtocols = ['http:', 'https:', 'mailto:'];
        let safeHref = '#';
        
        try {
            const url = new URL(href, window.location.origin);
            if (safeProtocols.includes(url.protocol)) {
                safeHref = url.href;
            }
        } catch (e) {
            console.warn('无效的URL:', href);
        }
        
        return this.createElement('a', {
            href: safeHref,
            textContent: text,
            ...attrs
        });
    },

    /**
     * 创建安全的列表
     * @param {Array} items - 列表项数组
     * @param {boolean} ordered - 是否有序列表
     */
    createList(items, ordered = false) {
        const listTag = ordered ? 'ol' : 'ul';
        const list = document.createElement(listTag);
        
        items.forEach(item => {
            const li = this.createElement('li', {}, 
                typeof item === 'string' ? item : [item]
            );
            list.appendChild(li);
        });
        
        return list;
    },

    /**
     * 创建安全的表格
     * @param {Array} headers - 表头数组
     * @param {Array} rows - 数据行数组
     */
    createTable(headers, rows) {
        const table = document.createElement('table');
        
        // 创建表头
        if (headers && headers.length > 0) {
            const thead = document.createElement('thead');
            const headerRow = document.createElement('tr');
            
            headers.forEach(header => {
                const th = this.createElement('th', {}, header);
                headerRow.appendChild(th);
            });
            
            thead.appendChild(headerRow);
            table.appendChild(thead);
        }
        
        // 创建表体
        if (rows && rows.length > 0) {
            const tbody = document.createElement('tbody');
            
            rows.forEach(rowData => {
                const tr = document.createElement('tr');
                
                rowData.forEach(cellData => {
                    const td = this.createElement('td', {}, 
                        typeof cellData === 'string' ? cellData : [cellData]
                    );
                    tr.appendChild(td);
                });
                
                tbody.appendChild(tr);
            });
            
            table.appendChild(tbody);
        }
        
        return table;
    },

    /**
     * 安全地添加事件监听器
     * @param {HTMLElement} element - 目标元素
     * @param {string} event - 事件名称
     * @param {Function} handler - 事件处理函数
     */
    addEventListener(element, event, handler) {
        if (element && typeof handler === 'function') {
            element.addEventListener(event, handler);
        }
    },

    /**
     * 批量创建元素（性能优化）
     * @param {Array} configs - 元素配置数组
     * @returns {DocumentFragment}
     */
    createFragment(configs) {
        const fragment = document.createDocumentFragment();
        
        configs.forEach(config => {
            const element = this.createElement(
                config.tag,
                config.attrs,
                config.children
            );
            fragment.appendChild(element);
        });
        
        return fragment;
    }
};

// 导出到全局
if (typeof window !== 'undefined') {
    window.DOMSecurity = DOMSecurity;
}

// 如果支持模块化，也导出为模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DOMSecurity;
}
