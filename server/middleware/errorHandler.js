/**
 * 统一错误处理中间件
 * 提供全局错误捕获、格式化和日志记录
 */

const logger = require('./logger');

/**
 * 自定义错误类
 */
class AppError extends Error {
    constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * 异步路由错误包装器
 */
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

/**
 * 错误响应格式化
 */
const formatErrorResponse = (err, req) => {
    const isProduction = process.env.NODE_ENV === 'production';
    
    const errorResponse = {
        success: false,
        error: {
            message: err.message || '服务器内部错误',
            code: err.code || 'INTERNAL_ERROR',
            statusCode: err.statusCode || 500
        }
    };

    // 开发环境提供更多调试信息
    if (!isProduction) {
        errorResponse.error.stack = err.stack;
        errorResponse.error.path = req.path;
        errorResponse.error.method = req.method;
    }

    return errorResponse;
};

/**
 * 全局错误处理中间件
 */
const errorHandler = (err, req, res, next) => {
    // 记录错误日志
    logger.error('请求错误', {
        error: err.message,
        code: err.code,
        statusCode: err.statusCode,
        path: req.path,
        method: req.method,
        ip: req.ip,
        stack: err.stack
    });

    // 设置状态码
    const statusCode = err.statusCode || 500;
    
    // 发送错误响应
    res.status(statusCode).json(formatErrorResponse(err, req));
};

/**
 * 404错误处理
 */
const notFoundHandler = (req, res, next) => {
    const error = new AppError(
        `接口不存在: ${req.method} ${req.path}`,
        404,
        'NOT_FOUND'
    );
    next(error);
};

/**
 * 验证错误处理
 */
const validationErrorHandler = (errors) => {
    const message = errors.array()
        .map(err => `${err.param}: ${err.msg}`)
        .join(', ');
    
    return new AppError(message, 400, 'VALIDATION_ERROR');
};

/**
 * 数据库错误处理
 */
const dbErrorHandler = (err) => {
    if (err.code === 'SQLITE_CONSTRAINT') {
        return new AppError('数据约束冲突', 400, 'DB_CONSTRAINT_ERROR');
    }
    if (err.code === 'SQLITE_BUSY') {
        return new AppError('数据库繁忙，请稍后重试', 503, 'DB_BUSY');
    }
    return new AppError('数据库操作失败', 500, 'DB_ERROR');
};

module.exports = {
    AppError,
    asyncHandler,
    errorHandler,
    notFoundHandler,
    validationErrorHandler,
    dbErrorHandler
};
