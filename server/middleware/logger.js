/**
 * 日志记录中间件
 * 提供结构化日志记录功能
 */

const fs = require('fs');
const path = require('path');

class Logger {
    constructor() {
        this.logDir = path.join(__dirname, '../../logs');
        this.ensureLogDir();
    }

    /**
     * 确保日志目录存在
     */
    ensureLogDir() {
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
    }

    /**
     * 格式化日志消息
     */
    formatMessage(level, message, meta = {}) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            message,
            ...meta
        };
        return JSON.stringify(logEntry);
    }

    /**
     * 写入日志文件
     */
    writeToFile(level, message) {
        const date = new Date().toISOString().split('T')[0];
        const logFile = path.join(this.logDir, `${level}-${date}.log`);
        
        fs.appendFile(logFile, message + '\n', (err) => {
            if (err) {
                console.error('写入日志文件失败:', err);
            }
        });
    }

    /**
     * 控制台输出
     */
    logToConsole(level, message, meta) {
        const colors = {
            info: '\x1b[36m',    // 青色
            warn: '\x1b[33m',    // 黄色
            error: '\x1b[31m',   // 红色
            success: '\x1b[32m', // 绿色
            reset: '\x1b[0m'
        };

        const color = colors[level] || colors.reset;
        const timestamp = new Date().toLocaleString('zh-CN');
        
        console.log(`${color}[${level.toUpperCase()}] ${timestamp}${colors.reset} - ${message}`);
        
        if (Object.keys(meta).length > 0) {
            console.log(`${color}  详情:${colors.reset}`, meta);
        }
    }

    /**
     * 通用日志方法
     */
    log(level, message, meta = {}) {
        const formattedMessage = this.formatMessage(level, message, meta);
        
        // 控制台输出
        this.logToConsole(level, message, meta);
        
        // 文件输出（仅记录warn和error）
        if (['warn', 'error'].includes(level)) {
            this.writeToFile(level, formattedMessage);
        }
    }

    /**
     * Info 级别日志
     */
    info(message, meta = {}) {
        this.log('info', message, meta);
    }

    /**
     * Success 级别日志
     */
    success(message, meta = {}) {
        this.log('success', message, meta);
    }

    /**
     * Warn 级别日志
     */
    warn(message, meta = {}) {
        this.log('warn', message, meta);
    }

    /**
     * Error 级别日志
     */
    error(message, meta = {}) {
        this.log('error', message, meta);
    }

    /**
     * 请求日志中间件
     */
    requestLogger() {
        return (req, res, next) => {
            const start = Date.now();
            
            // 记录响应结束
            res.on('finish', () => {
                const duration = Date.now() - start;
                const logData = {
                    method: req.method,
                    path: req.path,
                    statusCode: res.statusCode,
                    duration: `${duration}ms`,
                    ip: req.ip || req.connection.remoteAddress,
                    userAgent: req.get('user-agent')
                };

                // 根据状态码选择日志级别
                if (res.statusCode >= 500) {
                    this.error('请求错误', logData);
                } else if (res.statusCode >= 400) {
                    this.warn('请求警告', logData);
                } else {
                    this.info('请求完成', logData);
                }
            });

            next();
        };
    }
}

// 导出单例
const logger = new Logger();
module.exports = logger;
