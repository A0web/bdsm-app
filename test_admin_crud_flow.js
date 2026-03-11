const http = require('http');

function request(options, data) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(body);
                    resolve({ statusCode: res.statusCode, headers: res.headers, body: parsed });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, headers: res.headers, body });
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

const baseUrl = '127.0.0.1';
const port = 3000;
let token = '';

async function runTest() {
    console.log('开始全局自动化测试 (CRUD Flow)...');

    try {
        // 1. Admin Login
        console.log('\n1. 管理员登录...');
        const loginRes = await request({
            hostname: baseUrl,
            port: port,
            path: '/api/auth/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { username: 'admin', password: 'admin123' });

        if (!loginRes.body.success) throw new Error('登录失败: ' + JSON.stringify(loginRes.body));
        token = loginRes.body.data.token;
        console.log('✅ 登录成功');

        // 2. Create Category
        console.log('\n2. 创建瓶子类别...');
        const catRes = await request({
            hostname: baseUrl,
            port: port,
            path: '/api/admin/categories',
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        }, { name: 'AutoTestCat', description: 'Test Desc', color: '#123456', icon: '🧪' });

        if (!catRes.body.success) throw new Error('创建类别失败: ' + JSON.stringify(catRes.body));
        const categoryId = catRes.body.data.id;
        console.log(`✅ 创建类别成功 (ID: ${categoryId})`);

        // 3. Create SubItem
        console.log('\n3. 创建子项...');
        const subRes = await request({
            hostname: baseUrl,
            port: port,
            path: `/api/admin/categories/${categoryId}/sub-items`,
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        }, { name: 'AutoTestSub', description: 'Sub Desc' });

        if (!subRes.body.success) throw new Error('创建子项失败: ' + JSON.stringify(subRes.body));
        const subItemId = subRes.body.data.id;
        console.log(`✅ 创建子项成功 (ID: ${subItemId})`);

        // 4. Create Question
        console.log('\n4. 创建题目...');
        const qRes = await request({
            hostname: baseUrl,
            port: port,
            path: '/api/admin/questions',
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        }, { 
            question_text: 'Auto Test Question?', 
            category: categoryId, 
            difficulty: 'medium',
            tags: 'test'
        });

        if (!qRes.body.success) throw new Error('创建题目失败: ' + JSON.stringify(qRes.body));
        const questionId = qRes.body.data.id;
        console.log(`✅ 创建题目成功 (ID: ${questionId})`);

        // 5. Update Question
        console.log('\n5. 更新题目...');
        const uqRes = await request({
            hostname: baseUrl,
            port: port,
            path: `/api/admin/questions/${questionId}`,
            method: 'PUT',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        }, { question_text: 'Updated Question?' });

        if (!uqRes.body.success) throw new Error('更新题目失败: ' + JSON.stringify(uqRes.body));
        console.log('✅ 更新题目成功');

        // 6. Delete Question
        console.log('\n6. 删除题目...');
        const dqRes = await request({
            hostname: baseUrl,
            port: port,
            path: `/api/admin/questions/${questionId}`,
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!dqRes.body.success) throw new Error('删除题目失败: ' + JSON.stringify(dqRes.body));
        console.log('✅ 删除题目成功');

        // 7. Delete SubItem
        console.log('\n7. 删除子项...');
        const dsubRes = await request({
            hostname: baseUrl,
            port: port,
            path: `/api/admin/sub-items/${subItemId}`,
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!dsubRes.body.success) throw new Error('删除子项失败: ' + JSON.stringify(dsubRes.body));
        console.log('✅ 删除子项成功');

        // 8. Delete Category
        console.log('\n8. 删除类别...');
        const dcRes = await request({
            hostname: baseUrl,
            port: port,
            path: `/api/admin/categories/${categoryId}`,
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!dcRes.body.success) throw new Error('删除类别失败: ' + JSON.stringify(dcRes.body));
        console.log('✅ 删除类别成功');

        console.log('\n🎉 所有自动化测试通过！');

    } catch (error) {
        console.error('\n❌ 测试失败:', error.message);
        process.exit(1);
    }
}

runTest();
