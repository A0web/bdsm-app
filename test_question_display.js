/**
 * 题库管理端到端测试
 * 自动化验证题库显示功能
 */

const http = require('http');

async function runTest() {
    console.log('🧪 开始题库管理端到端测试...\n');
    
    try {
        // 1. 管理员登录获取 Token
        console.log('步骤 1: 管理员登录...');
        const loginResult = await new Promise((resolve, reject) => {
            const data = JSON.stringify({
                username: 'admin',
                password: 'admin123'
            });
            
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/admin/login',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': data.length
                }
            };
            
            const req = http.request(options, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => {
                    try {
                        const result = JSON.parse(body);
                        if (result.success) {
                            console.log('✅ 登录成功');
                            resolve(result.data.token);
                        } else {
                            reject(new Error(`登录失败: ${result.message}`));
                        }
                    } catch (e) {
                        reject(new Error(`解析登录响应失败: ${e.message}`));
                    }
                });
            });
            
            req.on('error', reject);
            req.write(data);
            req.end();
        });
        
        // 2. 获取统计信息
        console.log('\n步骤 2: 获取统计信息...');
        const statsResult = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/stats',
                method: 'GET'
            };
            
            http.get(options, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => {
                    try {
                        const result = JSON.parse(body);
                        if (result.success) {
                            console.log('✅ 统计信息获取成功');
                            console.log(`📊 总用户数: ${result.data.totalUsers}`);
                            console.log(`📝 总测试数: ${result.data.totalTests}`);
                            console.log(`❓ 总试题数: ${result.data.totalQuestions}`);
                            resolve(result.data);
                        } else {
                            reject(new Error(`获取统计失败: ${result.message}`));
                        }
                    } catch (e) {
                        reject(new Error(`解析统计响应失败: ${e.message}`));
                    }
                });
            }).on('error', reject);
        });
        
        // 3. 获取瓶子类别
        console.log('\n步骤 3: 获取瓶子类别...');
        const categoriesResult = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/admin/categories',
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${loginResult}`
                }
            };
            
            http.get(options, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => {
                    try {
                        const result = JSON.parse(body);
                        if (result.success) {
                            console.log(`✅ 类别获取成功 (${result.data.length} 个)`);
                            result.data.slice(0, 3).forEach(cat => {
                                console.log(`   - ${cat.name} (${cat.question_count} 题)`);
                            });
                            resolve(result.data);
                        } else {
                            reject(new Error(`获取类别失败: ${result.message}`));
                        }
                    } catch (e) {
                        reject(new Error(`解析类别响应失败: ${e.message}`));
                    }
                });
            }).on('error', reject);
        });
        
        // 4. 获取试题列表
        console.log('\n步骤 4: 获取试题列表...');
        const questionsResult = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/admin/questions?page=1&limit=5',
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${loginResult}`
                }
            };
            
            http.get(options, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => {
                    try {
                        const result = JSON.parse(body);
                        if (result.success) {
                            console.log(`✅ 试题获取成功 (${result.data.questions.length} 条)`);
                            console.log(`📋 分页信息: 第${result.data.pagination.currentPage}/${result.data.pagination.totalPages}页`);
                            result.data.questions.slice(0, 2).forEach(q => {
                                console.log(`   - ID:${q.id} ${q.question_text.substring(0, 30)}...`);
                            });
                            resolve(result.data);
                        } else {
                            reject(new Error(`获取试题失败: ${result.message}`));
                        }
                    } catch (e) {
                        reject(new Error(`解析试题响应失败: ${e.message}`));
                    }
                });
            }).on('error', reject);
        });
        
        // 5. 测试搜索功能
        console.log('\n步骤 5: 测试搜索功能...');
        const searchResult = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/admin/questions?search=安全&page=1&limit=5',
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${loginResult}`
                }
            };
            
            http.get(options, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => {
                    try {
                        const result = JSON.parse(body);
                        if (result.success) {
                            console.log(`✅ 搜索成功 (${result.data.questions.length} 条结果)`);
                            resolve(result.data);
                        } else {
                            reject(new Error(`搜索失败: ${result.message}`));
                        }
                    } catch (e) {
                        reject(new Error(`解析搜索响应失败: ${e.message}`));
                    }
                });
            }).on('error', reject);
        });
        
        // 6. 验证数据一致性
        console.log('\n步骤 6: 验证数据一致性...');
        const dbStats = statsResult;
        const apiStats = {
            totalQuestions: questionsResult.pagination.totalItems,
            categoriesCount: categoriesResult.length
        };
        
        console.log('📊 数据一致性检查:');
        console.log(`   数据库试题数: ${dbStats.totalQuestions}`);
        console.log(`   API返回试题数: ${apiStats.totalQuestions}`);
        console.log(`   一致性: ${dbStats.totalQuestions === apiStats.totalQuestions ? '✅ 一致' : '❌ 不一致'}`);
        
        // 测试总结
        console.log('\n🎉 题库管理测试完成！');
        console.log('📋 测试结果摘要:');
        console.log(`   ✅ 登录认证: 通过`);
        console.log(`   ✅ 统计信息: 通过 (${dbStats.totalQuestions} 题)`);
        console.log(`   ✅ 类别管理: 通过 (${categoriesResult.length} 个类别)`);
        console.log(`   ✅ 试题列表: 通过 (${questionsResult.questions.length}/5 条)`);
        console.log(`   ✅ 搜索功能: 通过 (${searchResult.questions.length} 条结果)`);
        console.log(`   ✅ 数据一致性: ${dbStats.totalQuestions === apiStats.totalQuestions ? '通过' : '失败'}`);
        
        return true;
        
    } catch (error) {
        console.error('\n❌ 测试失败:', error.message);
        return false;
    }
}

// 运行测试
runTest().then(success => {
    process.exit(success ? 0 : 1);
});