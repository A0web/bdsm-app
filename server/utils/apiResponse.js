/**
 * 统一 API 响应工具类
 * 提供标准化的成功和错误响应格式
 */

/**
 * 成功响应
 * @param {Object} res - Express 响应对象
 * @param {*} data - 返回的数据
 * @param {string} message - 成功消息
 * @param {number} statusCode - HTTP 状态码 (默认 200)
 */
function successResponse(res, data = null, message = '操作成功', statusCode = 200) {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
        timestamp: new Date().toISOString()
    });
}

/**
 * 错误响应
 * @param {Object} res - Express 响应对象
 * @param {string} message - 错误消息
 * @param {string} code - 错误代码
 * @param {*} details - 详细错误信息
 * @param {number} statusCode - HTTP 状态码 (默认 400)
 */
function errorResponse(res, message = '操作失败', code = 'ERROR', details = null, statusCode = 400) {
    return res.status(statusCode).json({
        success: false,
        message,
        code,
        details,
        timestamp: new Date().toISOString()
    });
}

/**
 * 分页响应
 * @param {Object} res - Express 响应对象
 * @param {Array} items - 数据项
 * @param {Object} pagination - 分页信息 { page, pageSize, total }
 * @param {string} message - 成功消息
 */
function paginatedResponse(res, items, pagination, message = '获取成功') {
    return res.status(200).json({
        success: true,
        message,
        data: {
            items,
            pagination: {
                page: pagination.page,
                pageSize: pagination.pageSize,
                total: pagination.total,
                totalPages: Math.ceil(pagination.total / pagination.pageSize)
            }
        },
        timestamp: new Date().toISOString()
    });
}

/**
 * 验证错误响应
 * @param {Object} res - Express 响应对象
 * @param {Array} errors - 验证错误数组
 */
function validationErrorResponse(res, errors) {
    return errorResponse(
        res, 
        '输入数据格式错误', 
        'VALIDATION_ERROR', 
        errors, 
        400
    );
}

/**
 * 认证错误响应
 * @param {Object} res - Express 响应对象
 * @param {string} message - 错误消息
 */
function authErrorResponse(res, message = '未授权访问') {
    return errorResponse(res, message, 'AUTH_ERROR', null, 401);
}

/**
 * 权限错误响应
 * @param {Object} res - Express 响应对象
 * @param {string} message - 错误消息
 */
function permissionErrorResponse(res, message = '权限不足') {
    return errorResponse(res, message, 'PERMISSION_ERROR', null, 403);
}

/**
 * 资源不存在响应
 * @param {Object} res - Express 响应对象
 * @param {string} resourceName - 资源名称
 */
function notFoundErrorResponse(res, resourceName = '资源') {
    return errorResponse(res, `${resourceName}不存在`, 'NOT_FOUND', null, 404);
}

/**
 * 服务器错误响应
 * @param {Object} res - Express 响应对象
 * @param {string} message - 错误消息
 * @param {string} code - 错误代码
 */
function serverErrorResponse(res, message = '服务器内部错误', code = 'SERVER_ERROR') {
    return errorResponse(res, message, code, null, 500);
}

/**
 * 限流错误响应
 * @param {Object} res - Express 响应对象
 * @param {string} message - 错误消息
 * @param {number} retryAfter - 重试等待时间（秒）
 */
function rateLimitErrorResponse(res, message = '操作过于频繁', retryAfter = 60) {
    return res.status(429).json({
        success: false,
        message,
        code: 'RATE_LIMIT_ERROR',
        retryAfter,
        timestamp: new Date().toISOString()
    });
}

module.exports = {
    successResponse,
    errorResponse,
    paginatedResponse,
    validationErrorResponse,
    authErrorResponse,
    permissionErrorResponse,
    notFoundErrorResponse,
    serverErrorResponse,
    rateLimitErrorResponse
};
