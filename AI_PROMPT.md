# 🎯 BDSM 偏好测试平台 - AI 开发提示词

## 📋 项目概述

这是一个专业的 BDSM 偏好测试平台，采用现代化的全栈架构，提供多语言支持、高性能、高安全性的测试体验。项目已完成全面的代码审查和优化，具备企业级的代码质量和用户体验。

### 核心价值
- ✅ **科学测试体系**: 30道专业问题，覆盖8大BDSM维度
- ✅ **企业级安全**: 完整的前后端安全防护体系
- ✅ **多语言支持**: 简中/繁中/日语/英语四语言切换
- ✅ **高性能优化**: 完整的性能监控和缓存机制
- ✅ **现代化UI**: 暗黑主题+流畅动画+响应式布局

---

## 🏗️ 技术架构

### 技术栈版本
```json
{
  "运行环境": "Node.js >= 16.0.0",
  "框架": "Express 4.18.2",
  "数据库": "SQLite3 5.1.6",
  "前端": "原生 JavaScript (ES6+)",
  "样式": "CSS3 + CSS Variables",
  "安全": "Helmet + CORS + Rate Limiting",
  "认证": "JWT + bcryptjs",
  "日志": "自研结构化日志系统",
  "缓存": "node-cache 5.1.2"
}
```

### 项目结构
```
BDSM.3/
├── public/                          # 前端资源 (400+ KB)
│   ├── index.html                   # 主页面 (27.8KB)
│   ├── style.css                    # 样式文件 (48.9KB, 2528行)
│   ├── script.js                    # 核心逻辑 (104.8KB, 3200+行)
│   ├── i18n.js                      # 多语言配置 (93.4KB, 1283行)
│   ├── admin-*.html                 # 管理后台 (5个页面)
│   ├── js/utils/
│   │   ├── dom-security.js          # XSS防护 (257行)
│   │   └── performance-optimizer.js # 性能优化 (314行)
│   └── lib/
│       └── html2canvas.min.js       # 结果导出
├── server/                          # 后端模块
│   ├── config/
│   │   └── database.js              # 数据库配置 (121行)
│   ├── middleware/
│   │   ├── errorHandler.js          # 错误处理 (121行)
│   │   └── logger.js                # 日志系统 (154行)
│   └── utils/
│       └── performance.js           # 性能监控 (191行)
├── server.js                        # 主服务器 (86.9KB, 2600+行)
├── bdsm_test.db                     # SQLite数据库 (236KB)
├── logs/                            # 日志目录
├── .env                             # 环境配置
└── package.json                     # 依赖管理
```

---

## 🎨 功能模块详解

### 1. 核心测试系统

#### 测试维度 (8大类别)
```javascript
{
  "SM性癖": "疼痛接受度评估 (轻度/中度/强度)",
  "SP喜好": "打屁股偏好评估 (工具/强度/场景)",
  "束缚癖": "束缚控制度评估 (时长/工具/方式)",
  "角色扮演": "权力交换评估 (18种角色场景)",
  "感官刺激": "感官体验度评估 (冰火/电击/质感)",
  "心理控制": "精神支配评估 (规则/羞辱/训练)",
  "恋物癖": "特定物品偏好 (材质/服饰/配件)",
  "展示癖": "展示兴奋度评估 (公开/半公开/线上)"
}
```

#### 子项系统 (70+子分类)
- **SM相关**: 扇耳光、腹击、踢踹、踩踏、单鞭、板子等
- **束缚工具**: 绳索、手铐、锁链、胶带、拘束衣、悬吊等
- **角色扮演**: 主仆、师生、医患、警犯、Dom/Sub等18种
- **感官刺激**: 冰块、滴蜡、羽毛、电击、震动、滚轮针等
- **心理控制**: 羞辱、洗脑、训练、高潮控制、贞操等
- **恋物偏好**: 足控、丝袜、皮革、乳胶、靴子、面具等
- **展示方式**: 公共场所、露出、摄影、直播、社交媒体等

#### 问题设计 (30道)
- 科学的1-10分滑块评分
- 每题都有清晰的最小值/最大值标签
- 实时进度条显示
- 支持前后翻页
- 键盘快捷键支持

### 2. 多语言国际化系统

#### 支持语言
- **简体中文 (zh-CN)**: 默认语言
- **繁体中文 (zh-TW)**: 完整繁体翻译
- **日本語 (ja-JP)**: 日语本地化
- **English (en-US)**: 英文版本

#### 翻译覆盖
```javascript
{
  "questions": "30道测试题目完整翻译",
  "categories": "8大类别名称",
  "category_descriptions": "类别描述",
  "subItems": "70+子项名称",
  "interpretations": "结果分析文案",
  "common": "通用UI文案 (80+条)",
  "ui_elements": "所有按钮、标签、提示文案"
}
```

### 3. 管理后台系统

#### 功能模块
- **用户管理**: CRUD操作、权限管理、状态控制
- **问题管理**: 题目编辑、分类管理、题库维护
- **瓶子管理**: 类别管理、子项管理、颜色配置
- **仪表盘**: 统计数据、性能指标、访问日志
- **登录认证**: JWT Token、权限验证

#### 管理API
```javascript
{
  "GET /api/admin/metrics": "性能指标监控",
  "POST /api/admin/cache/clear": "清空缓存",
  "POST /api/admin/metrics/reset": "重置指标",
  "GET /api/admin/bottles": "获取瓶子列表",
  "POST /api/admin/bottles": "创建瓶子",
  "PUT /api/admin/bottles/:id": "更新瓶子",
  "DELETE /api/admin/bottles/:id": "删除瓶子"
}
```

### 4. 数据库设计

#### 数据表结构
```sql
-- 测试结果表
CREATE TABLE test_results (
  id INTEGER PRIMARY KEY,
  test_id TEXT UNIQUE,
  sm_score INTEGER,
  sp_score INTEGER,
  bondage_score INTEGER,
  roleplay_score INTEGER,
  sensory_score INTEGER,
  psychological_score INTEGER,
  fetish_score INTEGER,
  exhibition_score INTEGER,
  answers TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 联系方式表
CREATE TABLE contacts (
  id INTEGER PRIMARY KEY,
  test_id TEXT,
  name TEXT,
  contact_method TEXT,
  contact_value TEXT,
  message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 自定义测试表
CREATE TABLE custom_tests (
  id INTEGER PRIMARY KEY,
  bottle_name TEXT,
  bottle_description TEXT,
  questions TEXT,
  creator_ip TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 分享记录表
CREATE TABLE share_records (
  id INTEGER PRIMARY KEY,
  share_id TEXT UNIQUE,
  test_id TEXT,
  views INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 访问日志表
CREATE TABLE access_logs (
  id INTEGER PRIMARY KEY,
  ip TEXT,
  path TEXT,
  method TEXT,
  user_agent TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 瓶子类别表
CREATE TABLE bottle_categories (
  id INTEGER PRIMARY KEY,
  key TEXT UNIQUE,
  name TEXT,
  description TEXT,
  color TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 子项表
CREATE TABLE sub_items (
  id INTEGER PRIMARY KEY,
  category_key TEXT,
  item_key TEXT UNIQUE,
  item_name TEXT,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔒 安全防护体系

### 后端安全措施

#### 1. HTTP安全头 (Helmet)
```javascript
{
  "contentSecurityPolicy": "CSP防护",
  "xssFilter": "XSS过滤",
  "noSniff": "MIME类型嗅探防护",
  "frameguard": "点击劫持防护",
  "hsts": "HTTPS强制",
  "hidePoweredBy": "隐藏服务器信息"
}
```

#### 2. 访问控制
- **CORS**: 跨域请求白名单
- **Rate Limiting**: 15分钟100次请求限制
- **JWT认证**: Token过期时间24小时
- **密码加密**: bcrypt + 10轮salt

#### 3. 输入验证
```javascript
{
  "SQL注入防护": "所有查询参数化绑定",
  "XSS防护": "输入过滤 + 输出转义",
  "类型验证": "express-validator严格校验",
  "长度限制": "所有输入字段限制最大长度"
}
```

### 前端安全措施

#### XSS防护工具 (dom-security.js)
```javascript
class DOMSecurity {
  // HTML转义
  escapeHTML(str)
  
  // 属性清理
  sanitizeAttribute(value)
  
  // URL清理
  sanitizeURL(url)
  
  // 安全DOM创建
  createSafeElement(tagName, attributes, textContent)
  
  // 安全innerHTML设置
  setInnerHTMLSafe(element, html)
  
  // 事件监听器清理
  cleanupEventListeners(element)
}
```

---

## ⚡ 性能优化体系

### 前端优化 (performance-optimizer.js)

#### 核心功能
```javascript
class PerformanceOptimizer {
  // 1. 防抖 (Debounce)
  debounce(func, delay = 300)
  
  // 2. 节流 (Throttle)
  throttle(func, limit = 100)
  
  // 3. 事件监听器管理
  addEventListener(element, event, handler, options)
  removeEventListener(element, event)
  removeAllListeners()
  
  // 4. 全局错误处理
  initGlobalErrorHandler()
  logError(error)
  getErrorLog()
  
  // 5. 图片懒加载
  lazyLoadImages(selector = 'img[data-lazy]')
  
  // 6. LocalStorage优化
  batchSetLocalStorage(items)
  batchGetLocalStorage(keys)
  
  // 7. RequestAnimationFrame节流
  rafThrottle(func)
}
```

#### 应用场景
- **高频事件**: mousemove, touchmove (16ms节流)
- **搜索输入**: keyup (300ms防抖)
- **滚动事件**: scroll (100ms节流)
- **窗口调整**: resize (200ms防抖)

### 后端优化 (performance.js)

#### 性能监控
```javascript
class PerformanceMonitor {
  // 请求追踪
  trackRequest(req, res, next)
  
  // 缓存中间件
  cacheMiddleware(duration = 300)
  
  // 指标获取
  getMetrics()
  
  // 缓存管理
  clearCache()
  
  // 慢请求分析
  getSlowRequests()
}
```

#### 监控指标
- **请求统计**: 总请求数、平均响应时间
- **缓存统计**: 命中率、键数量、命中/未命中次数
- **慢请求**: 响应时间>100ms的请求记录
- **内存使用**: Node.js进程内存占用

---

## 🎨 UI/UX设计规范

### 设计系统

#### 颜色变量
```css
:root {
  /* 背景色 */
  --primary-bg: #0a0a0a;        /* 主背景 */
  --secondary-bg: #1a1a1a;      /* 次级背景 */
  --accent-bg: #2a2a2a;         /* 强调背景 */
  
  /* 主题色 */
  --primary-red: #dc2626;       /* 红色主题 */
  --primary-purple: #7c3aed;    /* 紫色主题 */
  --accent-purple: #a855f7;     /* 紫色强调 */
  
  /* 文字色 */
  --text-primary: #ffffff;      /* 主要文字 */
  --text-secondary: #d1d5db;    /* 次要文字 */
  --text-muted: #9ca3af;        /* 灰色文字 */
  
  /* 边框色 */
  --border-color: #374151;
  
  /* 渐变 */
  --gradient-purple: linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%);
  --gradient-red: linear-gradient(135deg, #dc2626 0%, #ef4444 50%, #f87171 100%);
  
  /* 阴影 */
  --shadow-dark: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
  --shadow-glow: 0 0 20px rgba(124, 58, 237, 0.3);
}
```

#### 动画效果
```css
/* 页面过渡 - 0.6s淡入缩放 */
@keyframes fadeInScale {
  0% { opacity: 0; transform: translateY(30px) scale(0.95); }
  50% { opacity: 0.8; }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

/* 加载动画 - 0.8s旋转 */
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 微光效果 - 2s滑动 */
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

/* 波浪动画 - 2s起伏 */
@keyframes wave {
  0%, 100% { transform: translateY(0) scaleX(1); }
  50% { transform: translateY(-2px) scaleX(1.1); }
}
```

### 响应式断点
```css
/* 平板设备 */
@media (max-width: 768px) {
  /* 调整字号、间距、布局 */
}

/* 手机设备 */
@media (max-width: 480px) {
  /* 移动端优化 */
}
```

### 瓶子可视化

#### 瓶子结构
```html
<div class="bottle-item">
  <div class="bottle-label-top">SM性癖</div>
  <div class="bottle">
    <div class="bottle-liquid" style="height: 75%"></div>
  </div>
  <div class="bottle-description">疼痛接受度</div>
  <div class="bottle-percentage">75%</div>
</div>
```

#### 瓶子样式特点
- **最小高度**: 280px (桌面) / 260px (平板) / 240px (手机)
- **瓶子尺寸**: 75x120px (桌面) / 65x100px (平板) / 55x85px (手机)
- **液体效果**: 渐变色 + 波浪动画 + 1.5s过渡
- **悬停效果**: 上浮12px + 放大1.02倍 + 紫色光晕

---

## 🚀 部署配置

### 环境变量 (.env)
```env
# 服务器配置
PORT=3000
NODE_ENV=development

# JWT密钥 (128字符随机字符串)
JWT_SECRET=<自动生成>

# 管理员账号 (首次启动自动生成)
# 用户名: admin
# 密码: <32字符随机密码，输出到控制台>
```

### 启动命令
```bash
# 生产环境
npm start

# 开发环境 (nodemon)
npm run dev

# Windows快捷启动
start-server.cmd
start.bat
start-simple.bat
```

### 依赖安装
```bash
# 安装所有依赖
npm install

# 核心依赖
npm install express sqlite3 dotenv helmet cors express-rate-limit
npm install jsonwebtoken bcryptjs express-validator
npm install morgan uuid node-cache compression

# 开发依赖
npm install --save-dev nodemon
```

---

## 📊 日志系统

### 日志级别
```javascript
{
  "SUCCESS": "成功操作 (绿色)",
  "INFO": "信息记录 (蓝色)",
  "WARN": "警告信息 (黄色)",
  "ERROR": "错误信息 (红色)"
}
```

### 日志格式
```javascript
{
  "timestamp": "2026-01-26 15:30:45",
  "level": "INFO",
  "message": "请求完成",
  "details": {
    "method": "GET",
    "path": "/api/stats",
    "statusCode": 200,
    "duration": "15ms",
    "ip": "::1",
    "userAgent": "Mozilla/5.0..."
  }
}
```

### 日志文件
```
logs/
├── error-2026-01-26.log      # 错误日志
├── warn-2026-01-26.log       # 警告日志
└── info-2026-01-26.log       # 信息日志 (可选)
```

---

## 🔧 API文档

### 公开API

#### 测试相关
```javascript
// 提交测试结果
POST /api/submit
{
  "answers": [1,2,3,...,30],  // 30个答案 (1-10)
  "testId": "uuid"
}
返回: { success: true, testId, scores }

// 获取测试结果
GET /api/results/:testId
返回: { success: true, results, analysis }

// 获取统计数据
GET /api/stats
返回: { totalTests, averageScores, topCategories }
缓存: 5分钟
```

#### 分享相关
```javascript
// 创建分享
POST /api/share
{ testId }
返回: { shareId, shareUrl }

// 获取分享结果
GET /api/share/:shareId
返回: { results, watermark }
```

#### 联系相关
```javascript
// 提交联系方式
POST /api/contact
{
  "testId": "uuid",
  "name": "string",
  "contact_method": "qq|wechat|email",
  "contact_value": "string",
  "message": "string"
}
```

### 管理API (需JWT认证)

```javascript
// 管理员登录
POST /api/admin/login
{ username, password }
返回: { token, expiresIn: "24h" }

// 性能指标
GET /api/admin/metrics
Headers: { Authorization: "Bearer <token>" }
返回: { totalRequests, averageResponseTime, cache, slowRequests }

// 清空缓存
POST /api/admin/cache/clear
Headers: { Authorization: "Bearer <token>" }

// 重置指标
POST /api/admin/metrics/reset
Headers: { Authorization: "Bearer <token>" }

// 瓶子管理
GET /api/admin/bottles
POST /api/admin/bottles
PUT /api/admin/bottles/:id
DELETE /api/admin/bottles/:id
```

---

## 🎯 AI开发指南

### 如果你是AI助手，处理此项目时应该:

#### 1. 理解项目特性
```
✅ 这是一个成熟的生产级项目，已完成全面优化
✅ 代码质量高，有完整的安全防护和性能优化
✅ 多语言支持完整，UI/UX设计专业
✅ 数据库结构稳定，API设计规范
```

#### 2. 代码修改原则
```
⚠️ 保持现有架构和设计模式
⚠️ 遵循项目的代码风格和命名规范
⚠️ 不要破坏现有的安全防护措施
⚠️ 修改CSS时注意响应式布局
⚠️ 修改i18n时同步更新所有语言
```

#### 3. 常见任务处理

##### 添加新功能
1. 检查现有模块是否可复用
2. 遵循RESTful API设计规范
3. 添加相应的错误处理和日志
4. 更新多语言翻译文件
5. 添加性能监控和缓存策略

##### 修复Bug
1. 使用logger记录详细错误信息
2. 检查是否影响其他模块
3. 验证安全性影响
4. 测试多语言环境
5. 检查响应式布局

##### 优化性能
1. 使用performanceOptimizer工具
2. 添加适当的防抖/节流
3. 使用缓存中间件
4. 优化数据库查询
5. 压缩前端资源

#### 4. 项目关键点

##### 安全红线
```javascript
❌ 禁止: 硬编码敏感信息
❌ 禁止: 使用eval或Function构造器
❌ 禁止: 未经验证直接使用用户输入
❌ 禁止: SQL查询字符串拼接
❌ 禁止: 绕过JWT认证
```

##### 性能要点
```javascript
✅ API响应时间 < 100ms
✅ 页面加载时间 < 2s
✅ 缓存命中率 > 80%
✅ 高频事件节流 16ms (60fps)
✅ 防抖延迟 300ms
```

##### 代码规范
```javascript
✅ 使用async/await，不用回调
✅ 错误统一通过errorHandler处理
✅ 日志使用logger模块
✅ 数据库查询使用参数化
✅ 前端使用domSecurity防XSS
```

---

## 📚 技术文档索引

### 已有文档
- `README.md`: 项目介绍和快速开始
- `INSTALL.md`: 详细安装指南
- `REFACTOR_SUMMARY.md`: 安全重构总结
- `REFACTOR_GUIDE.js`: 代码集成示例
- `OPTIMIZATION_REPORT.md`: 性能优化报告
- `NODE_INSTALL_GUIDE.md`: Node.js安装教程

### 代码注释
- `server.js`: 详细的路由和API注释
- `script.js`: 完整的函数功能注释
- `i18n.js`: 多语言配置说明
- `performance-optimizer.js`: 工具函数注释
- `dom-security.js`: 安全函数说明

---

## 🎓 开发建议

### 推荐工作流
1. **启动服务器**: `npm run dev`
2. **查看日志**: 实时监控 `logs/` 目录
3. **测试API**: 使用 Postman 或 curl
4. **检查性能**: 访问 `/api/admin/metrics`
5. **清理缓存**: 需要时调用清空API

### 调试技巧
```javascript
// 1. 启用详细日志
logger.info('调试信息', { 详细数据 })

// 2. 监控性能
console.time('操作名称')
// ... 代码 ...
console.timeEnd('操作名称')

// 3. 错误捕获
try {
  // 风险代码
} catch (error) {
  logger.error('错误描述', { error: error.message })
}

// 4. 前端错误
performanceOptimizer.getErrorLog()
```

---

## 🌟 项目亮点

### 技术亮点
1. **完整的安全体系**: JWT + bcrypt + Helmet + Rate Limiting + XSS防护
2. **高性能架构**: 缓存 + 节流防抖 + 懒加载 + 性能监控
3. **专业的日志系统**: 分级日志 + 结构化数据 + 文件持久化
4. **企业级错误处理**: 统一错误中间件 + 全局捕获 + 优雅降级
5. **模块化设计**: 清晰的目录结构 + 可复用组件 + 低耦合

### 用户体验亮点
1. **流畅的动画**: 60fps + 弹性缓动 + 微交互反馈
2. **响应式设计**: 完美适配桌面/平板/手机
3. **多语言无缝切换**: 实时更新 + 完整翻译
4. **直观的可视化**: 瓶子液体动画 + 实时进度条
5. **无障碍支持**: 键盘导航 + 语义化HTML

---

## 📈 项目统计

### 代码量统计
```
总行数: 8000+ 行
├── 前端: 5000+ 行
│   ├── script.js: 3200+ 行
│   ├── style.css: 2528 行
│   └── i18n.js: 1283 行
├── 后端: 3000+ 行
│   ├── server.js: 2600+ 行
│   └── 模块: 587 行
└── 工具: 571 行
    ├── performance-optimizer.js: 314 行
    └── dom-security.js: 257 行
```

### 文件统计
```
总文件数: 40+ 个
├── JavaScript: 15 个
├── HTML: 6 个
├── Markdown: 7 个
├── 配置文件: 5 个
└── 脚本: 4 个
```

---

## 🔮 未来规划

### 短期优化 (可选)
1. CSS优化 - 使用PurgeCSS移除未使用样式
2. 代码分割 - 实现路由级别懒加载
3. PWA支持 - 添加Service Worker
4. 数据可视化 - 添加图表展示

### 长期规划 (可选)
1. 移动端APP - React Native封装
2. 社区功能 - 用户交流平台
3. 专业版 - 更详细的心理分析
4. AI分析 - 智能匹配和建议

---

## 📞 技术支持

### 常见问题
1. **端口被占用**: 修改 `.env` 中的 `PORT`
2. **管理员密码丢失**: 删除数据库重新初始化
3. **JWT密钥错误**: 删除 `.env` 重新生成
4. **数据库锁定**: 关闭其他访问数据库的进程

### 错误排查流程
1. 查看 `logs/error-*.log` 错误日志
2. 检查 `console` 控制台输出
3. 验证环境变量配置
4. 确认Node.js版本 >= 16
5. 重新安装依赖 `npm install`

---

## 📄 许可证

MIT License - 自由使用、修改、分发

---

## 🎉 总结

这是一个经过全面优化的企业级BDSM偏好测试平台，具备:
- ✅ 完整的功能体系
- ✅ 企业级安全防护
- ✅ 高性能优化
- ✅ 专业的UI/UX
- ✅ 完善的多语言支持
- ✅ 详细的代码文档

**项目已准备好投入生产使用！**

---

*最后更新: 2026-01-26*
*文档版本: 1.0.0*
*项目版本: 1.0.0*
