# 🚀 3.0 Agent Team 架构 - 快速启动指南

## ⚡ 5 分钟快速开始

### 1️⃣ 环境检查 (30 秒)

```bash
# 检查 Node.js 版本
node --version  # 需要 >= 16.0.0

# 检查 npm
npm --version
```

如果 Node.js 未安装，运行:
```powershell
.\install-nodejs-simple.ps1
```

### 2️⃣ 安装依赖 (1 分钟)

```bash
# 安装所有依赖（包括 Playwright）
npm install
```

### 3️⃣ 启动服务器 (10 秒)

```bash
# 开发模式（自动重启）
npm run dev

# 或生产模式
npm start
```

服务器将在 http://localhost:3000 启动

### 4️⃣ 运行测试 (可选)

```bash
# 运行 E2E 测试
npm test

# 或完整测试流程（自动启动服务器）
npm run test:run
```

---

## 🎯 核心功能使用

### API 响应工具使用

```javascript
// 在控制器中引入
const apiResponse = require('../utils/apiResponse');

// 成功响应
apiResponse.successResponse(res, {
  userId: 123
}, '用户创建成功');

// 错误响应
apiResponse.errorResponse(res, '用户名已存在', 'USER_EXISTS', null, 400);
```

### 加载管理器使用

```javascript
// 显示加载
loadingManager.showLoading('处理中...');

// 显示进度
loadingManager.showProgress(0, '开始上传...');
loadingManager.updateProgress(75, '上传中...');
loadingManager.hideProgress();

// 显示通知
loadingManager.showNotification('操作成功', 'success', 3000);

// 确认对话框
const confirmed = await loadingManager.showConfirm('确定删除？');
```

---

## 📝 常用命令

### 开发命令

```bash
# 启动开发服务器（热重载）
npm run dev

# 启动生产服务器
npm start

# 查看帮助
npm run
```

### 测试命令

```bash
# 运行所有测试
npm test

# 有头模式（显示浏览器）
npm run test:headed

# UI 模式（可视化调试）
npm run test:ui

# 查看测试报告
npm run test:report

# 完整测试流程
npm run test:run
```

### 快捷脚本

```bash
# Windows 快捷启动
start.bat
start-simple.bat
```

---

## 🔧 故障排查

### 端口被占用

```bash
# 修改 .env 文件中的 PORT
PORT=3001
```

### 依赖安装失败

```bash
# 清理并重新安装
rm -rf node_modules package-lock.json
npm install
```

### 测试失败

```bash
# 查看详细错误
npm run test:headed

# 调试特定测试
npx playwright test -g "测试名称"
```

### 加载状态不显示

1. 检查 `loading-manager.js` 是否正确引入
2. 打开浏览器控制台查看错误
3. 确认 CSS 样式已加载

---

## 📚 文档索引

### 核心文档

- [UPGRADE_REPORT.md](./UPGRADE_REPORT.md) - 3.0 升级报告
- [TESTING.md](./TESTING.md) - E2E 测试指南
- [AI_PROMPT.md](./AI_PROMPT.md) - 项目完整文档
- [README.md](./README.md) - 项目介绍

### API 文档

- 统一响应格式: `server/utils/apiResponse.js`
- 错误处理: `server/middleware/errorHandler.js`
- 加载管理: `public/js/utils/loading-manager.js`

---

## 🎯 下一步

### 新手入门

1. ✅ 阅读 [README.md](./README.md) 了解项目
2. ✅ 运行 `npm run dev` 启动服务器
3. ✅ 访问 http://localhost:3000 体验功能
4. ✅ 运行 `npm test` 查看测试

### 开发者路径

1. 📖 阅读 [AI_PROMPT.md](./AI_PROMPT.md) 了解架构
2. 🔧 参考示例修改代码
3. 🧪 编写测试验证功能
4. 📝 提交 PR

### 测试开发

1. 📚 阅读 [TESTING.md](./TESTING.md)
2. 📝 编写测试用例
3. ▶️ 运行 `npm test`
4. 🐛 调试修复
5. ✅ 确保所有测试通过

---

## 💡 提示与技巧

### VS Code 插件推荐

- ESLint - 代码检查
- Prettier - 代码格式化
- Playwright Test for JavaScript - 测试支持

### 调试技巧

```javascript
// 在关键位置添加日志
console.log('调试信息:', variable);

// 使用 loadingManager 的调试功能
loadingManager.showNotification('执行到此处', 'info');

// 浏览器断点
debugger;
```

### 性能优化

```javascript
// 使用防抖减少请求
const debouncedSearch = debounce((query) => {
  // 搜索逻辑
}, 300);

// 使用节流限制高频事件
const throttledScroll = throttle(() => {
  // 滚动处理
}, 100);
```

---

## 🆘 获取帮助

### 常见问题

**Q: 如何修改 API 响应格式？**  
A: 编辑 `server/utils/apiResponse.js`，然后更新控制器中的调用。

**Q: 如何自定义加载动画？**  
A: 修改 `public/style.css` 中的 `.global-loading-*` 相关样式。

**Q: 如何添加新的测试用例？**  
A: 在 `tests/` 目录创建 `.spec.js` 文件，参考现有测试示例。

### 联系方式

- GitHub Issues: 提交问题和建议
- 项目文档: 查看完整的 AI_PROMPT.md

---

## 🎉 开始编码

```bash
# 克隆项目后
cd BDSM.3Qoder+TraeCN
npm install
npm run dev

# 打开浏览器访问 http://localhost:3000
# Happy Coding! 🚀
```

---

**最后更新**: 2026-02-19  
**文档版本**: v3.0
