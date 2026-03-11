
const BASE_URL = 'http://localhost:3000';
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

async function runTests() {
    console.log('开始接口连通性测试...');
    
    let token = '';

    // 1. 测试登录
    try {
        console.log('1. 测试管理员登录...');
        const loginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(ADMIN_CREDENTIALS)
        });

        if (!loginResponse.ok) {
            throw new Error(`登录失败: ${loginResponse.status} ${loginResponse.statusText}`);
        }

        const loginData = await loginResponse.json();
        if (!loginData.success || !loginData.data.token) {
            throw new Error('登录响应格式错误');
        }

        token = loginData.data.token;
        console.log('✅ 登录成功');
    } catch (error) {
        console.error('❌ 登录测试失败:', error.message);
        return; // 无法继续
    }

    const headers = {
        'Authorization': `Bearer ${token}`
    };

    // 2. 测试获取瓶子类别 (管理瓶子页面)
    try {
        console.log('2. 测试获取瓶子类别 (admin-bottles.html)...');
        const res = await fetch(`${BASE_URL}/api/admin/categories`, { headers });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        console.log(`✅ 获取瓶子类别成功 (数量: ${data.data.length})`);
    } catch (error) {
        console.error('❌ 获取瓶子类别失败:', error.message);
    }

    // 3. 测试获取题目 (管理题库页面)
    try {
        console.log('3. 测试获取题目 (admin-questions.html)...');
        const res = await fetch(`${BASE_URL}/api/admin/questions?page=1&limit=10`, { headers });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        console.log(`✅ 获取题目成功 (当前页数量: ${data.data.questions.length}, 总数: ${data.data.pagination.totalItems})`);
    } catch (error) {
        console.error('❌ 获取题目失败:', error.message);
    }

    // 4. 测试获取联系方式 (查看用户数据 - 联系方式Tab)
    try {
        console.log('4. 测试获取联系方式 (admin-users.html - contacts)...');
        const res = await fetch(`${BASE_URL}/api/admin/contacts?page=1&limit=10`, { headers });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        console.log(`✅ 获取联系方式成功 (当前页数量: ${data.data.contacts.length})`);
    } catch (error) {
        console.error('❌ 获取联系方式失败:', error.message);
    }

    // 5. 测试获取测试结果 (admin-users.html - results)
    try {
        console.log('5. 测试获取测试结果 (admin-users.html - results)...');
        // Corrected endpoint from /api/admin/results to /api/admin/test-results
        const res = await fetch(`${BASE_URL}/api/admin/test-results?page=1&limit=10`, { headers });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        // Corrected data property access from results to testResults
        console.log(`✅ 获取测试结果成功 (当前页数量: ${data.data.testResults ? data.data.testResults.length : 0})`);
    } catch (error) {
        console.error('❌ 获取测试结果失败:', error.message);
    }

    // 6. 测试获取子项评分 (查看用户数据 - 子项评分Tab)
    try {
        console.log('6. 测试获取子项评分 (admin-users.html - sub-item-ratings)...');
        const res = await fetch(`${BASE_URL}/api/admin/sub-item-ratings?page=1&limit=10`, { headers });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        console.log(`✅ 获取子项评分成功 (当前页数量: ${data.data.ratings.length})`);
    } catch (error) {
        console.error('❌ 获取子项评分失败:', error.message);
    }

    // 7. 测试获取自定义测试 (查看用户数据 - 自定义测试Tab)
    try {
        console.log('7. 测试获取自定义测试 (admin-users.html - custom-tests)...');
        const res = await fetch(`${BASE_URL}/api/admin/custom-tests?page=1&limit=10`, { headers });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        console.log(`✅ 获取自定义测试成功 (当前页数量: ${data.data.customTests.length})`);
    } catch (error) {
        console.error('❌ 获取自定义测试失败:', error.message);
    }

    // 8. 测试获取仪表板统计 (admin-dashboard.html)
    try {
        console.log('8. 测试获取仪表板统计 (admin-dashboard.html)...');
        const res = await fetch(`${BASE_URL}/api/admin/stats`, { headers });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        console.log(`✅ 获取仪表板统计成功 (总测试数: ${data.data.totalTests})`);
    } catch (error) {
        console.error('❌ 获取仪表板统计失败:', error.message);
    }

    console.log('\n测试完成');
}

runTests();
