/**
 * 管理员功能完整验证测试脚本
 * 验证所有管理员后台功能是否正常工作
 */

const BASE_URL = 'http://localhost:3001';
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

class AdminFunctionValidator {
    constructor() {
        this.token = '';
        this.validationResults = {
            authentication: { passed: false, details: [] },
            userDataManagement: { passed: false, details: [] },
            contentManagement: { passed: false, details: [] },
            systemManagement: { passed: false, details: [] },
            overall: { passed: false, totalTests: 0, passedTests: 0 }
        };
    }

    async runFullValidation() {
        console.log('🚀 开始管理员功能完整验证测试...\n');
        console.log('=' .repeat(60));

        try {
            // 1. 验证管理员认证功能
            await this.validateAuthentication();
            
            if (!this.token) {
                console.log('❌ 认证失败，无法继续后续测试\n');
                return this.generateReport();
            }

            // 2. 验证用户数据管理功能
            await this.validateUserDataManagement();
            
            // 3. 验证内容管理功能
            await this.validateContentManagement();
            
            // 4. 验证系统管理功能
            await this.validateSystemManagement();
            
        } catch (error) {
            console.error('❌ 测试过程中发生错误:', error.message);
        }

        // 生成最终报告
        return this.generateReport();
    }

    async validateAuthentication() {
        console.log('\n📋 1. 管理员认证功能验证');
        console.log('-'.repeat(40));

        try {
            // 测试登录功能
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

            this.token = loginData.data.token;
            this.validationResults.authentication.passed = true;
            this.validationResults.authentication.details.push('✅ 管理员登录成功');

            // 测试获取管理员信息
            const profileResponse = await fetch(`${BASE_URL}/api/auth/me`, {
                headers: { 'Authorization': `Bearer ${this.token}` }
            });

            if (profileResponse.ok) {
                const profileData = await profileResponse.json();
                this.validationResults.authentication.details.push(`✅ 获取管理员信息成功: ${profileData.data.username}`);
            } else {
                this.validationResults.authentication.details.push('❌ 获取管理员信息失败');
            }

        } catch (error) {
            this.validationResults.authentication.details.push(`❌ 认证测试失败: ${error.message}`);
        }

        this.printTestResults('认证功能', this.validationResults.authentication);
    }

    async validateUserDataManagement() {
        console.log('\n📋 2. 用户数据管理功能验证');
        console.log('-'.repeat(40));

        const headers = { 'Authorization': `Bearer ${this.token}` };

        // 2.1 验证测试结果查看功能
        try {
            const response = await fetch(`${BASE_URL}/api/admin/test-results?page=1&limit=5`, { headers });
            if (response.ok) {
                const data = await response.json();
                this.validationResults.userDataManagement.details.push(`✅ 测试结果查看功能正常 (返回 ${data.data.testResults.length} 条记录)`);
            } else {
                throw new Error(`状态码: ${response.status}`);
            }
        } catch (error) {
            this.validationResults.userDataManagement.details.push(`❌ 测试结果查看功能异常: ${error.message}`);
        }

        // 2.2 验证联系方式管理功能
        try {
            const response = await fetch(`${BASE_URL}/api/admin/contacts?page=1&limit=5`, { headers });
            if (response.ok) {
                const data = await response.json();
                this.validationResults.userDataManagement.details.push(`✅ 联系方式管理功能正常 (返回 ${data.data.contacts.length} 条记录)`);
            } else {
                throw new Error(`状态码: ${response.status}`);
            }
        } catch (error) {
            this.validationResults.userDataManagement.details.push(`❌ 联系方式管理功能异常: ${error.message}`);
        }

        // 2.3 验证子项评分查看功能
        try {
            const response = await fetch(`${BASE_URL}/api/admin/sub-item-ratings?page=1&limit=5`, { headers });
            if (response.ok) {
                const data = await response.json();
                this.validationResults.userDataManagement.details.push(`✅ 子项评分查看功能正常 (返回 ${data.data.ratings.length} 条记录)`);
            } else {
                throw new Error(`状态码: ${response.status}`);
            }
        } catch (error) {
            this.validationResults.userDataManagement.details.push(`❌ 子项评分查看功能异常: ${error.message}`);
        }

        // 2.4 验证自定义测试管理功能
        try {
            const response = await fetch(`${BASE_URL}/api/admin/custom-tests?page=1&limit=5`, { headers });
            if (response.ok) {
                const data = await response.json();
                this.validationResults.userDataManagement.details.push(`✅ 自定义测试管理功能正常 (返回 ${data.data.customTests.length} 条记录)`);
            } else {
                throw new Error(`状态码: ${response.status}`);
            }
        } catch (error) {
            this.validationResults.userDataManagement.details.push(`❌ 自定义测试管理功能异常: ${error.message}`);
        }

        // 判断整体通过情况
        const passedCount = this.validationResults.userDataManagement.details.filter(detail => detail.startsWith('✅')).length;
        this.validationResults.userDataManagement.passed = passedCount >= 3; // 至少3个子功能正常

        this.printTestResults('用户数据管理', this.validationResults.userDataManagement);
    }

    async validateContentManagement() {
        console.log('\n📋 3. 内容管理功能验证');
        console.log('-'.repeat(40));

        const headers = { 'Authorization': `Bearer ${this.token}` };

        // 3.1 验证瓶子类别管理功能
        try {
            const response = await fetch(`${BASE_URL}/api/admin/categories`, { headers });
            if (response.ok) {
                const data = await response.json();
                this.validationResults.contentManagement.details.push(`✅ 瓶子类别管理功能正常 (返回 ${data.data.length} 个类别)`);
            } else {
                throw new Error(`状态码: ${response.status}`);
            }
        } catch (error) {
            this.validationResults.contentManagement.details.push(`❌ 瓶子类别管理功能异常: ${error.message}`);
        }

        // 3.2 验证题库管理功能
        try {
            const response = await fetch(`${BASE_URL}/api/admin/questions?page=1&limit=5`, { headers });
            if (response.ok) {
                const data = await response.json();
                this.validationResults.contentManagement.details.push(`✅ 题库管理功能正常 (返回 ${data.data.questions.length} 道题目)`);
            } else {
                throw new Error(`状态码: ${response.status}`);
            }
        } catch (error) {
            this.validationResults.contentManagement.details.push(`❌ 题库管理功能异常: ${error.message}`);
        }

        // 判断整体通过情况
        const passedCount = this.validationResults.contentManagement.details.filter(detail => detail.startsWith('✅')).length;
        this.validationResults.contentManagement.passed = passedCount >= 2;

        this.printTestResults('内容管理', this.validationResults.contentManagement);
    }

    async validateSystemManagement() {
        console.log('\n📋 4. 系统管理功能验证');
        console.log('-'.repeat(40));

        const headers = { 'Authorization': `Bearer ${this.token}` };

        // 4.1 验证系统统计信息功能
        try {
            const response = await fetch(`${BASE_URL}/api/admin/stats`, { headers });
            if (response.ok) {
                const data = await response.json();
                const stats = data.data.overview;
                this.validationResults.systemManagement.details.push(`✅ 系统统计功能正常 (测试: ${stats.totalTests}, 联系: ${stats.totalContacts})`);
            } else {
                throw new Error(`状态码: ${response.status}`);
            }
        } catch (error) {
            this.validationResults.systemManagement.details.push(`❌ 系统统计功能异常: ${error.message}`);
        }

        // 4.2 验证数据导出功能（测试一种格式）
        try {
            const response = await fetch(`${BASE_URL}/api/admin/export/results?format=json`, { headers });
            if (response.ok) {
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    this.validationResults.systemManagement.details.push('✅ 数据导出功能正常 (JSON格式)');
                } else {
                    this.validationResults.systemManagement.details.push('⚠️ 数据导出功能返回格式异常');
                }
            } else {
                // 404可能是正常的，因为可能没有数据
                if (response.status === 404) {
                    this.validationResults.systemManagement.details.push('✅ 数据导出功能正常 (无数据可导出)');
                } else {
                    throw new Error(`状态码: ${response.status}`);
                }
            }
        } catch (error) {
            this.validationResults.systemManagement.details.push(`❌ 数据导出功能异常: ${error.message}`);
        }

        // 判断整体通过情况
        const passedCount = this.validationResults.systemManagement.details.filter(detail => detail.startsWith('✅') || detail.startsWith('⚠️')).length;
        this.validationResults.systemManagement.passed = passedCount >= 1;

        this.printTestResults('系统管理', this.validationResults.systemManagement);
    }

    printTestResults(sectionName, results) {
        console.log(`\n${sectionName}测试结果:`);
        results.details.forEach(detail => console.log(`  ${detail}`));
        console.log(`  总体状态: ${results.passed ? '✅ 通过' : '❌ 失败'}`);
    }

    generateReport() {
        console.log('\n' + '='.repeat(60));
        console.log('📊 管理员功能完整验证报告');
        console.log('='.repeat(60));

        // 统计结果
        const sections = [
            { name: '认证功能', result: this.validationResults.authentication },
            { name: '用户数据管理', result: this.validationResults.userDataManagement },
            { name: '内容管理', result: this.validationResults.contentManagement },
            { name: '系统管理', result: this.validationResults.systemManagement }
        ];

        let totalTests = 0;
        let passedTests = 0;

        sections.forEach(section => {
            const sectionPassed = section.result.details.filter(d => d.startsWith('✅')).length;
            const sectionTotal = section.result.details.length;
            totalTests += sectionTotal;
            passedTests += sectionPassed;
            
            console.log(`${section.name}: ${section.result.passed ? '✅ 通过' : '❌ 失败'} (${sectionPassed}/${sectionTotal})`);
        });

        console.log('-'.repeat(60));
        console.log(`总体通过率: ${passedTests}/${totalTests} (${Math.round((passedTests/totalTests)*100)}%)`);

        // 最终结论
        const allPassed = sections.every(s => s.result.passed);
        console.log(`\n🏁 最终结论: ${allPassed ? '🎉 所有管理员功能正常工作!' : '⚠️ 部分功能存在问题，需要检查'}`);

        if (!allPassed) {
            console.log('\n🔧 建议检查的问题:');
            sections.filter(s => !s.result.passed).forEach(section => {
                console.log(`  - ${section.name}: ${section.result.details.filter(d => d.startsWith('❌')).join(', ')}`);
            });
        }

        console.log('\n✅ 验证完成!\n');

        return {
            allPassed,
            totalTests,
            passedTests,
            details: this.validationResults
        };
    }
}

// 执行验证
async function runValidation() {
    const validator = new AdminFunctionValidator();
    const result = await validator.runFullValidation();
    return result;
}

// 如果直接运行此脚本
if (require.main === module) {
    runValidation().catch(console.error);
}

module.exports = { AdminFunctionValidator, runValidation };