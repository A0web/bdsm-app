# BDSM 喜好测试网站

一个完整的BDSM喜好测试平台，包含前端界面和后端API，支持标准测试、自定义测试、结果分享等功能。

## 🌟 主要功能

### 核心功能
- **可视化喜好瓶系统**: 5个BDSM维度的动态瓶子展示（SM、SP、Bondage、Roleplay、Sensory Play）
- **标准问卷测试**: 15道科学设计的问题，滑块评分系统
- **自定义测试创建**: 用户可创建个性化测试问卷
- **结果分析展示**: 详细的测试结果解读和可视化展示
- **分享机制**: 生成分享链接，支持水印保护
- **联系方式收集**: 可选的用户联系信息收集功能

### 技术特性
- **前端**: 纯HTML5 + CSS3 + Vanilla JavaScript，无框架依赖
- **后端**: Node.js + Express + SQLite数据库
- **安全防护**: 请求限制、数据验证、SQL注入防护
- **响应式设计**: 完美适配手机和桌面设备
- **暗黑主题**: 符合BDSM氛围的视觉设计

## 🚀 快速开始

### 环境要求
- Node.js 16.0.0 或更高版本
- npm 或 yarn 包管理器

### 安装步骤

1. **克隆或下载项目**
   ```bash
   # 如果使用Git
   git clone <repository-url>
   cd bdsm-preference-test
   
   # 或直接下载解压到目录
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **启动开发服务器**
   ```bash
   # 开发模式（自动重启）
   npm run dev
   
   # 或生产模式
   npm start
   ```

4. **访问网站**
   - 本地访问: http://localhost:3000
   - 网络访问: http://你的IP:3000

## 📁 项目结构

```
bdsm-preference-test/
├── public/                 # 前端静态文件
│   ├── index.html         # 主页面
│   ├── style.css          # 样式文件
│   └── script.js          # JavaScript逻辑
├── server.js              # Node.js后端服务器
├── package.json           # 项目配置和依赖
├── README.md              # 项目说明文档
└── bdsm_test.db          # SQLite数据库（自动创建）
```

## 🎨 界面预览

### 主页面
- 欢迎界面展示5个BDSM喜好瓶子
- 每个瓶子显示不同的偏好维度
- 瓶内液体高度代表喜好程度（0-100%）
- 紫色渐变液体效果，带有动态波浪动画

### 测试页面
- 15道精心设计的问题
- 滑块式评分界面（1-10分）
- 实时进度条显示
- 支持键盘导航（左右箭头键）

### 结果页面
- 所有瓶子的最终水位展示
- 详细的结果分析和解释
- 可选的联系方式提交表单
- 分享和重新测试功能

## 🔧 配置说明

### 环境变量
创建 `.env` 文件（可选）：
```env
PORT=3000
JWT_SECRET=your-secret-key
NODE_ENV=development
```

### 数据库配置
- 使用SQLite数据库，无需额外配置
- 数据库文件自动创建在项目根目录
- 包含以下数据表：
  - `test_results`: 测试结果
  - `contacts`: 联系方式
  - `custom_tests`: 自定义测试
  - `share_records`: 分享记录
  - `access_logs`: 访问日志

## 🛡️ 安全特性

### 后端安全
- **Helmet**: HTTP安全头设置
- **CORS**: 跨域请求控制
- **Rate Limiting**: 请求频率限制
- **Input Validation**: 输入数据验证
- **SQL Injection Protection**: SQL注入防护

### 数据保护
- 敏感信息过滤和清理
- IP地址记录用于安全审计
- 访问日志记录
- 数据库连接安全

## 📊 API接口

### 测试结果相关
- `POST /api/results` - 保存测试结果
- `GET /api/share/:id` - 获取分享的结果

### 联系方式相关
- `POST /api/contact` - 提交联系方式

### 自定义测试相关
- `POST /api/custom-test` - 保存自定义测试
- `GET /api/custom-test/:id` - 获取自定义测试

### 分享功能相关
- `POST /api/share` - 创建分享链接

### 统计信息
- `GET /api/stats` - 获取网站统计信息

## 🎯 使用指南

### 进行标准测试
1. 点击"开始标准测试"按钮
2. 逐一回答15道问题
3. 使用滑块选择1-10的评分
4. 完成后查看结果分析
5. 可选择提交联系方式
6. 分享测试结果

### 创建自定义测试
1. 点击"创建自定义测试"
2. 填写瓶子名称和描述
3. 添加自定义问题
4. 保存测试并获得分享链接

### 分享测试结果
1. 完成测试后点击"分享结果"
2. 系统生成带水印的分享页面
3. 复制分享链接发送给他人
4. 他人可通过链接查看你的测试结果

## 🔧 开发说明

### 前端开发
- 使用原生JavaScript，无框架依赖
- CSS使用CSS变量实现主题系统
- 响应式设计适配多种设备
- 支持键盘导航和无障碍访问

### 后端开发
- Express.js框架构建RESTful API
- SQLite数据库存储数据
- 中间件实现安全防护
- 错误处理和日志记录

### 数据库设计
- 规范化的表结构设计
- 外键约束保证数据完整性
- 索引优化查询性能
- 自动时间戳记录

## 🚀 部署指南

### 本地部署
1. 确保Node.js环境已安装
2. 运行 `npm install` 安装依赖
3. 运行 `npm start` 启动服务器
4. 访问 http://localhost:3000

### 生产环境部署
1. 设置环境变量 `NODE_ENV=production`
2. 配置反向代理（如Nginx）
3. 使用PM2等进程管理器
4. 配置HTTPS证书
5. 设置防火墙规则

### Docker部署（可选）
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📝 注意事项

### 内容警告
- 本网站包含成人内容，仅供18岁以上用户使用
- 测试结果仅供参考，不构成专业建议
- 请理性对待测试结果

### 隐私保护
- 不收集个人身份信息
- 联系方式提交完全自愿
- 数据仅用于测试功能
- 支持数据删除请求

### 技术支持
- 确保浏览器支持现代JavaScript特性
- 建议使用Chrome、Firefox、Safari等现代浏览器
- 移动端建议使用最新版本浏览器

## 🤝 贡献指南

欢迎提交Issue和Pull Request来改进项目：

1. Fork项目
2. 创建功能分支
3. 提交更改
4. 发起Pull Request

## 📄 许可证

本项目采用MIT许可证，详见LICENSE文件。

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 微信: [扫描网站底部二维码]
- QQ: [扫描网站底部二维码]  
- Telegram: [扫描网站底部二维码]

---

**免责声明**: 本项目仅用于教育和研究目的，请遵守当地法律法规。