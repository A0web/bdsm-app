const http = require('http');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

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

function openDb(dbPath) {
    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(db);
        });
    });
}

function getRow(db, sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(row);
        });
    });
}

async function runTest() {
    console.log('开始分享流程测试...');
    const baseUrl = 'localhost';
    const port = 3000;
    const dbPath = path.join(process.cwd(), 'bdsm_test.db');

    try {
        console.log('1. 提交标准测试结果...');
        const testRes = await request({
            hostname: baseUrl,
            port: port,
            path: '/api/results',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, {
            results: { a: 1, b: 2 },
            testType: 'standard'
        });

        if (!testRes.body.success) {
            throw new Error('提交测试结果失败: ' + JSON.stringify(testRes.body));
        }
        const resultId = testRes.body.resultId;
        console.log(`✅ 标准测试结果已保存 (ID: ${resultId})`);

        console.log('2. 提交联系方式(标准测试)...');
        const contactRes = await request({
            hostname: baseUrl,
            port: port,
            path: '/api/contact',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, {
            method: 'email',
            info: 'dbcheck@example.com',
            note: 'ok',
            testResults: { a: 1 }
        });

        if (!contactRes.body.success) {
            throw new Error('提交联系方式失败: ' + JSON.stringify(contactRes.body));
        }
        const contactId = contactRes.body.contactId;
        console.log(`✅ 联系方式已保存 (ID: ${contactId})`);

        console.log('3. 管理员登录...');
        const loginRes = await request({
            hostname: baseUrl,
            port: port,
            path: '/api/auth/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { username: 'admin', password: 'admin123' });

        if (!loginRes.body.success) {
            throw new Error('登录失败: ' + JSON.stringify(loginRes.body));
        }
        const token = loginRes.body.data.token;
        console.log('✅ 登录成功');

        console.log('4. 创建自定义测试...');
        const customTestRes = await request({
            hostname: baseUrl,
            port: port,
            path: '/api/custom-test',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, {
            name: `DBCheck ${Date.now()}`,
            description: 'DBCheck',
            questions: [{ id: 'q1', text: 'Q1', type: 'text' }],
            isPublic: true
        });

        if (!customTestRes.body.success) {
            throw new Error('创建自定义测试失败: ' + JSON.stringify(customTestRes.body));
        }
        const testId = customTestRes.body.testId;
        console.log(`✅ 自定义测试已保存 (ID: ${testId})`);

        console.log('5. 创建分享链接...');
        const shareRes = await request({
            hostname: baseUrl,
            port: port,
            path: '/api/share/custom-test',
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        }, { 
            customTestId: testId
        });

        if (!shareRes.body.success) {
            throw new Error('创建分享失败: ' + JSON.stringify(shareRes.body));
        }
        const shareCode = shareRes.body.shareCode;
        const code = shareCode || shareRes.body.shareUrl.split('/').pop();
        console.log(`✅ 分享成功 (Code: ${code})`);

        console.log('6. 提交回答...');
        const answers = { "q1": "test answer" }; 
        let submitRes = await request({
            hostname: baseUrl,
            port: port,
            path: `/api/share/custom-test/${code}/respond`,
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, {
            shareCode: code,
            answers: answers,
            completionTime: 10
        });

        if (submitRes.statusCode === 200 && submitRes.body.success) {
            console.log('✅ 提交回答成功');
        } else {
            throw new Error(`提交失败 (${submitRes.statusCode}): ` + JSON.stringify(submitRes.body));
        }

        const responseId = submitRes.body.responseId;
        console.log('7. 提交联系方式(分享页)...');
        const responderContactRes = await request({
            hostname: baseUrl,
            port: port,
            path: '/api/share/responder-contact',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, {
            shareCode: code,
            responseId: responseId,
            contactMethod: 'email',
            contactInfo: 'test@example.com',
            nickname: '测试用户',
            note: ''
        });

        if (responderContactRes.statusCode === 200 && responderContactRes.body.success) {
            console.log('✅ 提交联系方式成功');
        } else {
            throw new Error(`提交联系方式失败 (${responderContactRes.statusCode}): ` + JSON.stringify(responderContactRes.body));
        }

        const responderContactId = responderContactRes.body.contactId;
        const db = await openDb(dbPath);
        const testResultRow = await getRow(db, 'SELECT id FROM test_results WHERE id = ?', [resultId]);
        const contactRow = await getRow(db, 'SELECT id, test_result_id FROM contacts WHERE id = ?', [contactId]);
        const customTestRow = await getRow(db, 'SELECT id FROM custom_tests WHERE id = ?', [testId]);
        const shareRow = await getRow(db, 'SELECT share_code FROM shared_custom_tests WHERE share_code = ?', [code]);
        const responseRow = await getRow(db, 'SELECT id FROM custom_test_responses WHERE id = ?', [responseId]);
        const responderContactRow = await getRow(db, 'SELECT id FROM responder_contacts WHERE id = ?', [responderContactId]);
        db.close();

        console.log('8. 数据库校验结果...');
        console.log(JSON.stringify({
            test_results: !!testResultRow,
            contacts: !!contactRow,
            contacts_has_test_result_id: !!(contactRow && contactRow.test_result_id),
            custom_tests: !!customTestRow,
            shared_custom_tests: !!shareRow,
            custom_test_responses: !!responseRow,
            responder_contacts: !!responderContactRow
        }));
    } catch (error) {
        console.error('❌ 测试失败:', error.message);
    }
}

runTest();
