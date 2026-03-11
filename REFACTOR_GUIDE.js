/**
 * 重构模块集成示例
 * 
 * 此文件展示如何在现有server.js中逐步集成新的模块
 * 采用渐进式重构策略，保持向后兼容
 */

// ===== 第一步：导入新模块 =====
const dbConfig = require('./server/config/database');
const logger = require('./server/middleware/logger');
const { 
    errorHandler, 
    notFoundHandler, 
    asyncHandler,
    AppError 
} = require('./server/middleware/errorHandler');
const performanceMonitor = require('./server/utils/performance');

// ===== 第二步：在Express应用中使用中间件 =====

// 替换现有的日志（如果有）
app.use(logger.requestLogger());

// 添加性能监控
app.use(performanceMonitor.performanceMiddleware());

// 在路由定义之前添加...

// ===== 第三步：在现有路由中使用缓存示例 =====

// 示例：缓存瓶子类别列表（原GET /api/categories）
app.get('/api/categories', 
    performanceMonitor.cacheMiddleware({ ttl: 600 }), // 缓存10分钟
    asyncHandler(async (req, res) => {
        const categories = await dbConfig.query(
            'SELECT * FROM bottle_categories ORDER BY display_order'
        );
        
        res.json({
            success: true,
            data: categories
        });
    })
);

// ===== 第四步：使用统一错误处理 =====

// 示例：带错误处理的路由
app.post('/api/test-results',
    asyncHandler(async (req, res) => {
        const { results, userId } = req.body;
        
        // 验证输入
        if (!results || !Array.isArray(results)) {
            throw new AppError('无效的测试结果数据', 400, 'INVALID_INPUT');
        }
        
        // 数据库操作
        const result = await dbConfig.run(
            'INSERT INTO test_results (user_id, results, created_at) VALUES (?, ?, ?)',
            [userId, JSON.stringify(results), new Date().toISOString()]
        );
        
        logger.success('测试结果已保存', { resultId: result.lastID });
        
        res.json({
            success: true,
            data: { id: result.lastID }
        });
    })
);

// ===== 第五步：添加性能监控端点 =====

// 性能指标端点（仅管理员可访问）
app.get('/api/admin/metrics', 
    verifyToken, // 现有的JWT验证中间件
    asyncHandler(async (req, res) => {
        const metrics = performanceMonitor.getMetrics();
        res.json({
            success: true,
            data: metrics
        });
    })
);

// 清理缓存端点
app.post('/api/admin/cache/clear',
    verifyToken,
    asyncHandler(async (req, res) => {
        performanceMonitor.clearCache();
        logger.info('缓存已清空', { admin: req.user.username });
        
        res.json({
            success: true,
            message: '缓存已清空'
        });
    })
);

// ===== 第六步：在所有路由之后添加错误处理 =====

// 404处理
app.use(notFoundHandler);

// 全局错误处理（必须在最后）
app.use(errorHandler);

// ===== 使用新的数据库模块示例 =====

// 在服务器启动时初始化数据库
async function startServer() {
    try {
        // 连接数据库
        await dbConfig.connect();
        
        // 现有的数据库初始化代码...
        
        // 启动服务器
        app.listen(PORT, () => {
            logger.success(`服务器运行在 http://localhost:${PORT}`);
        });
    } catch (error) {
        logger.error('服务器启动失败', { error: error.message });
        process.exit(1);
    }
}

// 优雅关闭
process.on('SIGTERM', async () => {
    logger.info('收到SIGTERM信号，准备关闭服务器...');
    await dbConfig.close();
    process.exit(0);
});

process.on('SIGINT', async () => {
    logger.info('收到SIGINT信号，准备关闭服务器...');
    await dbConfig.close();
    process.exit(0);
});

// ===== 前端XSS防护使用示例 =====

/*
在HTML中引入：
<script src="/js/utils/dom-security.js"></script>

在script.js中使用：

// 原来的不安全代码：
element.innerHTML = userInput; // 危险！

// 新的安全代码：
DOMSecurity.setContent(element, userInput); // 安全

// 创建复杂元素：
const card = DOMSecurity.createElement('div', 
    { className: 'result-card' },
    [
        DOMSecurity.createElement('h3', {}, userName),
        DOMSecurity.createElement('p', {}, userScore)
    ]
);
container.appendChild(card);

// 创建安全链接：
const link = DOMSecurity.createLink('查看详情', resultUrl, {
    className: 'result-link',
    target: '_blank'
});

// 创建列表：
const list = DOMSecurity.createList(categories.map(c => c.name));

// 创建表格：
const table = DOMSecurity.createTable(
    ['姓名', '分数', '等级'],
    [
        ['张三', '85', 'A'],
        ['李四', '92', 'S']
    ]
);
*/
