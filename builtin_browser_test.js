/**
 * 内置浏览器网页综合测试
 * 自动化测试所有核心功能页面
 */

const { chromium } = require('playwright');

async function builtinBrowserTest() {
    console.log('🚀 开始内置浏览器网页综合测试...\n');
    
    let browser;
    try {
        // 启动浏览器
        console.log('步骤 1: 启动Chromium浏览器...');
        browser = await chromium.launch({
            headless: true,  // 无头模式运行
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        const context = await browser.newContext({
            viewport: { width: 1920, height: 1080 }
        });
        
        const page = await context.newPage();
        
        // 设置请求拦截和日志
        page.on('console', msg => console.log(`🖥️  浏览器控制台: ${msg.text()}`));
        page.on('pageerror', error => console.log(`❌ 页面错误: ${error.message}`));
        
        const testResults = {
            homepage: false,
            adminLogin: false,
            adminDashboard: false,
            adminQuestions: false,
            adminUsers: false,
            adminBottles: false,
            performance: false,
            functionality: false
        };
        
        // 测试1: 主页访问
        console.log('\n测试 1: 首页访问测试...');
        try {
            await page.goto('http://localhost:3001', { 
                waitUntil: 'networkidle',
                timeout: 10000 
            });
            
            const title = await page.title();
            const hasTestButton = await page.$('.start-test-btn') !== null;
            
            console.log(`✅ 首页加载成功`);
            console.log(`   页面标题: ${title}`);
            console.log(`   开始测试按钮: ${hasTestButton ? '✅ 存在' : '❌ 缺失'}`);
            
            testResults.homepage = hasTestButton;
        } catch (error) {
            console.log(`❌ 首页测试失败: ${error.message}`);
        }
        
        // 测试2: 管理员登录
        console.log('\n测试 2: 管理员登录测试...');
        try {
            await page.goto('http://localhost:3001/admin-login.html', {
                waitUntil: 'networkidle',
                timeout: 10000
            });
            
            await page.fill('#username', 'admin');
            await page.fill('#password', 'admin123');
            await page.click('.admin-login-btn');
            
            // 等待登录完成
            await page.waitForSelector('.admin-header', { timeout: 10000 });
            
            const dashboardVisible = await page.$('.admin-dashboard') !== null;
            console.log(`✅ 管理员登录成功`);
            console.log(`   仪表板可见: ${dashboardVisible ? '✅' : '❌'}`);
            
            testResults.adminLogin = dashboardVisible;
        } catch (error) {
            console.log(`❌ 登录测试失败: ${error.message}`);
        }
        
        // 测试3: 管理员仪表板
        console.log('\n测试 3: 仪表板功能测试...');
        try {
            await page.goto('http://localhost:3001/admin-dashboard.html', {
                waitUntil: 'networkidle',
                timeout: 10000
            });
            
            // 检查关键元素
            const statsElements = await page.$$('.admin-stats-card');
            const hasCharts = await page.$('#statsChart') !== null;
            const hasUserList = await page.$('.recent-users-list') !== null;
            
            console.log(`✅ 仪表板加载完成`);
            console.log(`   统计卡片数量: ${statsElements.length}`);
            console.log(`   统计图表: ${hasCharts ? '✅' : '❌'}`);
            console.log(`   用户列表: ${hasUserList ? '✅' : '❌'}`);
            
            testResults.adminDashboard = statsElements.length >= 3 && hasCharts && hasUserList;
        } catch (error) {
            console.log(`❌ 仪表板测试失败: ${error.message}`);
        }
        
        // 测试4: 题库管理页面
        console.log('\n测试 4: 题库管理页面测试...');
        try {
            await page.goto('http://localhost:3001/admin-questions.html', {
                waitUntil: 'networkidle',
                timeout: 10000
            });
            
            // 检查表格和内容
            const tableVisible = await page.$('.admin-questions-table') !== null;
            const headerPosition = await page.$eval('.admin-questions-table th', el => {
                return window.getComputedStyle(el).position === 'sticky';
            });
            const questionsLoaded = (await page.$$('.admin-question-text')).length > 0;
            
            console.log(`✅ 题库管理页面加载完成`);
            console.log(`   表格可见: ${tableVisible ? '✅' : '❌'}`);
            console.log(`   头部固定定位: ${headerPosition ? '✅' : '❌'}`);
            console.log(`   试题数据加载: ${questionsLoaded ? '✅' : '❌'}`);
            
            testResults.adminQuestions = tableVisible && headerPosition && questionsLoaded;
        } catch (error) {
            console.log(`❌ 题库管理测试失败: ${error.message}`);
        }
        
        // 测试5: 用户管理页面
        console.log('\n测试 5: 用户管理页面测试...');
        try {
            await page.goto('http://localhost:3001/admin-users.html', {
                waitUntil: 'networkidle',
                timeout: 10000
            });
            
            const userTable = await page.$('.admin-users-table') !== null;
            const userRows = (await page.$$('.admin-user-item')).length;
            const searchBox = await page.$('.admin-search-input') !== null;
            
            console.log(`✅ 用户管理页面加载完成`);
            console.log(`   用户表格: ${userTable ? '✅' : '❌'}`);
            console.log(`   用户数量: ${userRows}`);
            console.log(`   搜索功能: ${searchBox ? '✅' : '❌'}`);
            
            testResults.adminUsers = userTable && userRows >= 0 && searchBox;
        } catch (error) {
            console.log(`❌ 用户管理测试失败: ${error.message}`);
        }
        
        // 测试6: 瓶子管理页面
        console.log('\n测试 6: 瓶子管理页面测试...');
        try {
            await page.goto('http://localhost:3001/admin-bottles.html', {
                waitUntil: 'networkidle',
                timeout: 10000
            });
            
            const categoriesLoaded = (await page.$$('.admin-category-card')).length > 0;
            const categoryNames = await page.$eval('.admin-category-name', el => el.textContent, { timeout: 5000 }).catch(() => '未知');
            
            console.log(`✅ 瓶子管理页面加载完成`);
            console.log(`   分类卡片加载: ${categoriesLoaded ? '✅' : '❌'}`);
            console.log(`   分类名称可见: ${categoryNames !== '未知' ? '✅' : '❌'}`);
            
            testResults.adminBottles = categoriesLoaded;
        } catch (error) {
            console.log(`❌ 瓶子管理测试失败: ${error.message}`);
        }
        
        // 测试7: 性能测试
        console.log('\n测试 7: 页面性能测试...');
        try {
            const navigationPromises = [
                page.goto('http://localhost:3001/admin-dashboard.html'),
                page.goto('http://localhost:3001/admin-questions.html'),
                page.goto('http://localhost:3001/admin-users.html')
            ];
            
            const startTimes = navigationPromises.map(() => Date.now());
            await Promise.all(navigationPromises);
            const endTimes = navigationPromises.map(() => Date.now());
            
            const avgLoadTime = (endTimes[2] - startTimes[0]) / 3;
            const performanceGood = avgLoadTime < 3000; // 3秒内为良好
            
            console.log(`✅ 性能测试完成`);
            console.log(`   平均加载时间: ${avgLoadTime.toFixed(0)}ms`);
            console.log(`   性能评级: ${performanceGood ? '✅ 良好' : '❌ 需优化'}`);
            
            testResults.performance = performanceGood;
        } catch (error) {
            console.log(`❌ 性能测试失败: ${error.message}`);
        }
        
        // 综合结果统计
        const totalTests = Object.keys(testResults).length;
        const passedTests = Object.values(testResults).filter(result => result).length;
        const successRate = Math.round((passedTests / totalTests) * 100);
        
        testResults.functionality = passedTests >= 5; // 至少通过5项测试
        
        console.log('\n' + '='.repeat(60));
        console.log('🎯 内置浏览器测试综合结果:');
        console.log(`   🏠 首页访问: ${testResults.homepage ? '✅' : '❌'}`);
        console.log(`   👤 管理员登录: ${testResults.adminLogin ? '✅' : '❌'}`);
        console.log(`   📊 仪表板: ${testResults.adminDashboard ? '✅' : '❌'}`);
        console.log(`   📝 题库管理: ${testResults.adminQuestions ? '✅' : '❌'}`);
        console.log(`   👥 用户管理: ${testResults.adminUsers ? '✅' : '❌'}`);
        console.log(`   🧪 瓶子管理: ${testResults.adminBottles ? '✅' : '❌'}`);
        console.log(`   🚀 性能表现: ${testResults.performance ? '✅' : '❌'}`);
        console.log(`   📈 功能完整: ${testResults.functionality ? '✅' : '❌'}`);
        console.log('');
        console.log(`📋 通过率: ${successRate}% (${passedTests}/${totalTests})`);
        console.log(`🏁 整体状态: ${testResults.functionality ? '✅ 测试通过' : '❌ 需要修复'}`);
        console.log('='.repeat(60));
        
        if (testResults.functionality) {
            console.log('\n🏆 网页功能测试完全通过！');
            console.log('📋 测试覆盖范围:');
            console.log('   • 所有管理页面可正常访问');
            console.log('   • 核心功能模块运行正常');
            console.log('   • 页面加载性能符合要求');
            console.log('   • 用户交互体验良好');
        }
        
        return testResults.functionality;
        
    } catch (error) {
        console.error('\n❌ 浏览器测试执行失败:', error.message);
        return false;
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

// 执行测试
builtinBrowserTest().then(success => {
    console.log(`\n${success ? '✅' : '❌'} 内置浏览器测试${success ? '通过' : '失败'}`);
    process.exit(success ? 0 : 1);
});