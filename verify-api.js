#!/usr/bin/env node

/**
 * 自动化 API 验证脚本
 * 全面测试所有 API 端点的功能和响应格式
 */

const http = require('http');

const BASE_URL = 'http://localhost:3001';
const TEST_RESULTS = {
    passed: 0,
    failed: 0,
    total: 0
};

// 颜色输出
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

// HTTP 请求封装
function request(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname + url.search,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            
            res.on('data', (chunk) => {
                body += chunk;
            });
            
            res.on('end', () => {
                try {
                    resolve({
                        status: res.statusCode,
                        headers: res.headers,
                        data: body ? JSON.parse(body) : null
                    });
                } catch (e) {
                    resolve({
                        status: res.statusCode,
                        headers: res.headers,
                        data: body
                    });
                }
            });
        });

        req.on('error', reject);
        
        if (data) {
            req.write(JSON.stringify(data));
        }
        
        req.end();
    });
}

// 验证 API 响应格式
function validateApiResponse(response, expectedFields) {
    const { data } = response;
    
    if (!data) {
        return { valid: false, errors: ['缺少响应数据'] };
    }
    
    const errors = [];
    
    // 检查标准字段
    if (expectedFields.includes('success') && typeof data.success !== 'boolean') {
        errors.push('缺少 success 字段或类型错误');
    }
    
    if (expectedFields.includes('timestamp') && !data.timestamp) {
        errors.push('缺少 timestamp 字段');
    }
    
    if (expectedFields.includes('message') && typeof data.message !== 'string') {
        errors.push('缺少 message 字段或类型错误');
    }
    
    return {
        valid: errors.length === 0,
        errors
    };
}

// 测试用例定义
const testCases = [
    {
        name: '统计信息 API',
        method: 'GET',
        path: '/api/stats',
        expectedStatus: 200,
        validate: (res) => validateApiResponse(res, ['success', 'data', 'timestamp'])
    },
    {
        name: '获取瓶子类别',
        method: 'GET',
        path: '/api/admin/bottles/categories',
        expectedStatus: 200,
        validate: (res) => validateApiResponse(res, ['success', 'data'])
    },
    {
        name: '404 错误处理',
        method: 'GET',
        path: '/api/nonexistent',
        expectedStatus: 404,
        validate: (res) => {
            // 检查是否有错误信息
            const hasError = res.data && (res.data.error || res.data.message);
            return {
                valid: hasError,
                errors: hasError ? [] : ['缺少错误信息']
            };
        }
    }
];

// 运行单个测试
async function runTest(testCase) {
    TEST_RESULTS.total++;
    
    try {
        const response = await request(testCase.method, testCase.path);
        
        // 检查状态码
        if (response.status !== testCase.expectedStatus) {
            log(`❌ ${testCase.name}: 状态码不匹配 (期望 ${testCase.expectedStatus}, 实际 ${response.status})`, 'red');
            TEST_RESULTS.failed++;
            return;
        }
        
        // 验证响应格式
        if (testCase.validate) {
            const validation = testCase.validate(response);
            if (!validation.valid) {
                log(`❌ ${testCase.name}: ${validation.errors.join(', ')}`, 'red');
                TEST_RESULTS.failed++;
                return;
            }
        }
        
        log(`✅ ${testCase.name}: 通过`, 'green');
        TEST_RESULTS.passed++;
        
    } catch (error) {
        log(`❌ ${testCase.name}: ${error.message}`, 'red');
        TEST_RESULTS.failed++;
    }
}

// 运行所有测试
async function runAllTests() {
    log('\n🚀 开始 API 自动化验证...\n', 'blue');
    
    for (const testCase of testCases) {
        await runTest(testCase);
    }
    
    // 输出统计
    log('\n' + '='.repeat(50), 'blue');
    log('📊 测试结果统计:', 'blue');
    log('='.repeat(50), 'blue');
    log(`✅ 通过：${TEST_RESULTS.passed}`, 'green');
    log(`❌ 失败：${TEST_RESULTS.failed}`, 'red');
    log(`📝 总计：${TEST_RESULTS.total}`, 'blue');
    log('='.repeat(50), 'blue');
    
    // 退出码
    process.exit(TEST_RESULTS.failed > 0 ? 1 : 0);
}

// 检查服务器是否运行
async function checkServer() {
    try {
        await request('GET', '/api/stats');
        return true;
    } catch (error) {
        log('❌ 无法连接到服务器，请确保服务器正在运行', 'red');
        log(`   地址：${BASE_URL}`, 'yellow');
        return false;
    }
}

// 主流程
(async function main() {
    const serverAvailable = await checkServer();
    
    if (!serverAvailable) {
        process.exit(1);
    }
    
    await runAllTests();
})();
