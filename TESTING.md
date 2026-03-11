# 🧪 E2E 测试指南

## 📋 目录

- [快速开始](#快速开始)
- [测试框架](#测试框架)
- [运行测试](#运行测试)
- [测试用例](#测试用例)
- [编写测试](#编写测试)
- [最佳实践](#最佳实践)

---

## 🚀 快速开始

### 前置要求

1. **Node.js** >= 16.0.0
2. **Playwright** (已安装在 devDependencies)
3. **服务器运行** (自动启动)

### 安装

```bash
# 安装所有依赖（包括 Playwright）
npm install

# Playwright 浏览器已自动下载
# 如需重新下载：
npx playwright install --with-deps chromium
```

---

## 🎯 测试框架

本项目使用 **Playwright Test** 作为 E2E 测试框架。

### 特性

- ✅ 跨浏览器测试（Chromium, Firefox, WebKit）
- ✅ 自动等待和重试机制
- ✅ 网络拦截和 Mock
- ✅ 截图和视频录制
- ✅ 并行测试执行
- ✅ HTML 测试报告

### 项目结构

```
tests/
├── core-flow.spec.js       # 核心用户流程测试
├── admin-functions.spec.js # 管理员功能测试
└── api-tests.spec.js       # API 接口测试
```

---

## ▶️ 运行测试

### 基本命令

```bash
# 运行所有测试
npm test

# 运行特定测试文件
npx playwright test tests/core-flow.spec.js

# 运行匹配的测试（按名称）
npx playwright test -g "应该能够"

# 以有头模式运行（显示浏览器）
npm run test:headed

# 打开 UI 模式（可视化调试）
npm run test:ui

# 查看测试报告
npm run test:report
```

### 完整测试流程

```bash
# 自动启动服务器并运行测试
npm run test:run
```

这个命令会：
1. 在端口 3001 启动测试服务器
2. 等待服务器就绪
3. 运行所有 Playwright 测试
4. 测试完成后关闭服务器

### 环境变量

```bash
# 设置测试端口
TEST_PORT=3002 npm run test:run

# 设置测试超时时间（毫秒）
TEST_TIMEOUT=120000 npm test
```

---

## 📝 测试用例

### 1. 核心流程测试 (`core-flow.spec.js`)

测试用户完整的使用流程：

- ✅ 首页加载
- ✅ 开始测试
- ✅ 回答问题
- ✅ 提交结果
- ✅ 多语言切换
- ✅ 响应式布局

### 2. 管理员功能测试 (`admin-functions.spec.js`)

测试管理员后台功能：

- ✅ 登录页面访问
- ✅ 表单验证
- ⏳ 仪表盘统计（需要登录）

### 3. API 测试 (`api-tests.spec.js`)

测试后端 API 接口：

- ✅ 统计信息获取
- ✅ 测试结果提交
- ✅ 自定义测试创建
- ✅ 分享功能
- ✅ 联系方式提交
- ✅ 错误处理
- ✅ 限流保护

---

## ✍️ 编写测试

### 基本结构

```javascript
const { test, expect } = require('@playwright/test');

test.describe('功能模块', () => {
  test.beforeEach(async ({ page }) => {
    // 每个测试前的准备工作
    await page.goto('/');
  });

  test('应该完成某个操作', async ({ page }) => {
    // 测试步骤
    await page.click('#button');
    await expect(page.locator('.result')).toBeVisible();
  });
});
```

### 常用断言

```javascript
// 可见性
await expect(element).toBeVisible();
await expect(element).not.toBeVisible();

// 文本内容
await expect(element).toHaveText('成功');
await expect(element).toContainText('部分文本');

// 属性
await expect(element).toHaveAttribute('type', 'submit');
await expect(element).toHaveClass('active');

// 状态
await expect(element).toBeEnabled();
await expect(element).toBeDisabled();
await expect(element).toBeChecked();

// URL
await expect(page).toHaveURL(/.*dashboard/);
```

### API 测试

```javascript
test('应该返回正确的数据', async ({ request }) => {
  const response = await request.get('/api/stats');
  
  expect(response.ok()).toBeTruthy();
  
  const data = await response.json();
  expect(data.success).toBeTruthy();
  expect(data.data.stats).toBeDefined();
});
```

### 处理异步操作

```javascript
// 等待元素出现
await page.waitForSelector('.success-message', {
  state: 'visible',
  timeout: 5000
});

// 等待网络请求完成
await page.waitForResponse(response => 
  response.url().includes('/api/results') && 
  response.status() === 200
);

// 延迟等待
await page.waitForTimeout(1000);
```

---

## 🎯 最佳实践

### 1. 测试命名

```javascript
// ✅ 好的命名
test('应该能够提交测试结果并返回成功', async () => {});

// ❌ 差的命名
test('测试提交', async () => {});
```

### 2. 独立的测试

```javascript
// ✅ 每个测试都是独立的
test('测试 A', async ({ page }) => {
  await page.goto('/');
  // 完整的操作流程
});

test('测试 B', async ({ page }) => {
  await page.goto('/');
  // 不依赖测试 A 的状态
});
```

### 3. 使用 Page Object 模式

```javascript
// pages/TestPage.js
class TestPage {
  constructor(page) {
    this.page = page;
  }

  async goto() {
    return this.page.goto('/');
  }

  async answerQuestion(answer) {
    await this.page.fill('.answer-input', answer);
    await this.page.click('.next-btn');
  }

  async getResult() {
    return this.page.textContent('.result');
  }
}

// 测试中使用
const testPage = new TestPage(page);
await testPage.goto();
await testPage.answerQuestion('5');
```

### 4. 数据驱动测试

```javascript
const testCases = [
  { input: 'valid', expected: 'success' },
  { input: 'invalid', expected: 'error' }
];

for (const testCase of testCases) {
  test(`输入 ${testCase.input} 应该返回 ${testCase.expected}`, async () => {
    // 测试逻辑
  });
}
```

### 5. 清理资源

```javascript
test.afterEach(async ({ page }) => {
  // 清理工作
  await page.close();
});

// 或者使用 fixture
test.use({
  baseURL: 'http://localhost:3001',
});
```

---

## 🐛 调试技巧

### 1. 慢动作模式

```bash
# 每个操作之间添加延迟
PWDEBUG=1 npx playwright test
```

### 2. 截图调试

```javascript
// 在关键步骤截图
await page.screenshot({ path: 'debug-step-1.png' });
```

### 3. 控制台日志

```javascript
// 监听页面控制台
page.on('console', msg => {
  console.log(`[页面日志] ${msg.text()}`);
});
```

### 4. 追踪视图

```bash
# 运行测试并生成追踪文件
npx playwright test --trace on

# 查看追踪
npx playwright show-trace trace.zip
```

---

## 📊 测试报告

### HTML 报告

```bash
# 运行测试后查看报告
npx playwright show-report
```

报告会包含：
- ✅ 通过的测试
- ❌ 失败的测试
- 📸 失败截图
- 🎥 失败视频
- 📈 执行统计

### CI/CD 集成

```yaml
# GitHub Actions 示例
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm test
      - uses: actions/upload-artifact@v2
        if: failure()
        with:
          name: playwright-report
          path: test-results/
```

---

## 🔧 故障排除

### 问题：测试超时

```bash
# 增加超时时间
npx playwright test --timeout=120000

# 或单个测试
test('慢操作', async ({ page }) => {
  page.setDefaultTimeout(60000);
  // ...
});
```

### 问题：元素找不到

```javascript
// 等待元素出现
await page.waitForSelector('.element', {
  state: 'attached', // 或 'visible', 'hidden', 'detached'
  timeout: 10000
});

// 检查选择器是否正确
console.log(await page.content());
```

### 问题：网络请求失败

```javascript
// Mock 网络请求
await page.route('**/api/**', route => {
  route.fulfill({
    status: 200,
    body: JSON.stringify({ success: true })
  });
});
```

---

## 📚 参考资源

- [Playwright 官方文档](https://playwright.dev/)
- [Playwright Test API](https://playwright.dev/docs/api/class-test)
- [Assertions API](https://playwright.dev/docs/test-assertions)
- [Test Fixtures](https://playwright.dev/docs/test-fixtures)

---

**Happy Testing! 🎉**
