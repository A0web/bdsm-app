/**
 * BDSM喜好测试网站 - Node.js Express 后端服务器
 * 架构优化后的入口文件
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');

// 导入配置和中间件
require('dotenv').config();
const dbConfig = require('./server/config/database');
const logger = require('./server/middleware/logger');
const { 
    errorHandler, 
    notFoundHandler 
} = require('./server/middleware/errorHandler');
const { apiRateLimit, shareRespondRateLimit, startCleanupTask } = require('./server/middleware/rateLimit');
const performanceMonitor = require('./server/utils/performance');
const dbInitService = require('./server/services/dbInitService');

// 导入路由
const authRoutes = require('./server/routes/authRoutes');
const testRoutes = require('./server/routes/testRoutes');
const adminRoutes = require('./server/routes/adminRoutes');

// 验证必需的环境变量
if (!process.env.JWT_SECRET) {
    console.error('❌ 致命错误: JWT_SECRET 环境变量未设置！');
    process.exit(1);
}
if (!process.env.DATA_ENCRYPTION_KEY) {
    console.error('❌ 致命错误: DATA_ENCRYPTION_KEY 环境变量未设置！');
    process.exit(1);
}

// 创建Express应用
const app = express();
const PORT = process.env.PORT || 3001;

// === 中间件配置 ===

// 日志与监控
app.use(logger.requestLogger());
app.use(performanceMonitor.performanceMiddleware());

// 安全防护 - 动态CSP配置
app.use((req, res, next) => {
    // Determine which CSP to use
    // If request path contains 'admin', use loose CSP (allow inline scripts for admin panel)
    // Otherwise use strict CSP (no inline scripts for public pages)
    const isAdmin = req.path.includes('admin');
    
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
                fontSrc: ["'self'", "https://fonts.gstatic.com"],
                imgSrc: ["'self'", "data:", "https:"],
                scriptSrc: isAdmin ? ["'self'", "'unsafe-inline'"] : ["'self'"],
                connectSrc: ["'self'"],
                objectSrc: ["'none'"],
                upgradeInsecureRequests: [],
            }
        }
    })(req, res, next);
});

// 基础中间件
app.use(compression());
const isProduction = process.env.NODE_ENV === 'production';
app.use(morgan(isProduction ? 'combined' : 'dev'));

// CORS配置
const normalizeOrigin = (origin) => {
    const trimmedOrigin = (origin || '').trim().replace(/\/+$/, '');
    if (!trimmedOrigin) {
        return '';
    }
    if (/^https?:\/\//i.test(trimmedOrigin)) {
        try {
            const parsedUrl = new URL(trimmedOrigin);
            return `${parsedUrl.protocol}//${parsedUrl.hostname}${parsedUrl.port ? `:${parsedUrl.port}` : ''}`.toLowerCase();
        } catch (error) {
            return trimmedOrigin.toLowerCase();
        }
    }
    return trimmedOrigin.toLowerCase();
};

const expandOrigin = (origin) => {
    const normalizedOrigin = normalizeOrigin(origin);
    if (!normalizedOrigin) {
        return [];
    }
    if (/^https?:\/\//.test(normalizedOrigin)) {
        return [normalizedOrigin];
    }
    return [`https://${normalizedOrigin}`, `http://${normalizedOrigin}`];
};

const configuredOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
const allowedOrigins = configuredOrigins.length > 0
    ? configuredOrigins
    : (
        isProduction
            ? ['mykink.vip', 'www.mykink.vip']
            : ['http://localhost:3000', 'http://127.0.0.1:3000', `http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`]
    );
const allowedOriginSet = new Set(
    allowedOrigins
        .flatMap((origin) => expandOrigin(origin))
        .map((origin) => normalizeOrigin(origin))
        .filter(Boolean)
);
app.use(cors({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }
        const normalizedRequestOrigin = normalizeOrigin(origin);
        if (allowedOriginSet.has(normalizedRequestOrigin)) {
            return callback(null, true);
        }
        return callback(new Error('CORS origin not allowed'));
    },
    credentials: true
}));

// 解析数据
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use((req, res, next) => {
    if (req.path.endsWith('.html') && req.path.includes('admin')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
    }
    next();
});

// 静态文件服务
app.use(express.static(path.join(__dirname, 'public')));

// === 路由挂载 ===

app.use('/api', apiRateLimit);
app.use('/api/auth', authRoutes);
app.use('/api/tests', testRoutes); // Explicit path to avoid conflicts
app.use('/api/admin', adminRoutes);

// 根路径路由 - 确保index.html被正确返回
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 分享页面路由
app.get('/share/:shareCode', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'share.html'));
});

app.get('/review/:reviewCode', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'share.html'));
});

// 确保SPA路由也能正确处理 - 必须放在所有路由最后
app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
        // 如果是API请求且没被前面的路由处理，返回404
        res.status(404).json({ error: 'Not Found' });
    } else {
        // 对于非API请求，返回index.html以支持SPA路由
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    }
});

// === 错误处理 ===

// 404 处理
app.use(notFoundHandler);

// 全局错误处理
app.use(errorHandler);

// === 服务器启动 ===

async function startServer() {
    try {
        // 连接数据库
        await dbConfig.connect();
        
        // 初始化数据库表结构与默认数据
        await dbInitService.initialize();
        
        // 启动频率限制清理任务
        startCleanupTask();
        
        // 启动服务器
        app.listen(PORT, () => {
            logger.success(`BDSM测试服务器启动成功！`, {
                port: PORT,
                localUrl: `http://localhost:${PORT}`,
                networkUrl: `http://0.0.0.0:${PORT}`,
                startTime: new Date().toLocaleString()
            });
            console.log(`\n🚀 BDSM测试服务器启动成功！`);
            console.log(`📱 本地访问: http://localhost:${PORT}`);
            console.log(`⏰ 启动时间: ${new Date().toLocaleString()}\n`);
        });
        
    } catch (error) {
        logger.error('启动服务器失败', { error: error.message, stack: error.stack });
        process.exit(1);
    }
}

// 优雅关闭
const gracefulShutdown = async (signal) => {
    logger.info(`收到 ${signal} 信号，准备关闭服务器...`);
    await dbConfig.close();
    process.exit(0);
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// 启动应用
startServer();
