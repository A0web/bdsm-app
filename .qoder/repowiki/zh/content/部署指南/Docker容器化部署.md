# Docker容器化部署

<cite>
**本文引用的文件**
- [package.json](file://package.json)
- [server.js](file://server.js)
- [.env](file://.env)
- [server/config/database.js](file://server/config/database.js)
- [server/services/dbInitService.js](file://server/services/dbInitService.js)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js)
- [server/middleware/logger.js](file://server/middleware/logger.js)
- [README.md](file://README.md)
- [INSTALL.md](file://INSTALL.md)
- [public/index.html](file://public/index.html)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概览](#架构概览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介

本项目是一个完整的BDSM喜好测试网站，包含前端界面和后端API，支持标准测试、自定义测试、结果分享等功能。该项目采用Node.js + Express + SQLite数据库的技术栈，提供了完整的Docker容器化部署方案。

项目的主要特点包括：
- 可视化喜好瓶系统：5个BDSM维度的动态瓶子展示
- 标准问卷测试：15道科学设计的问题，滑块评分系统
- 自定义测试创建：用户可创建个性化测试问卷
- 结果分析展示：详细的测试结果解读和可视化展示
- 分享机制：生成分享链接，支持水印保护
- 联系方式收集：可选的用户联系信息收集功能

## 项目结构

基于代码库分析，项目采用前后端分离的架构设计：

```mermaid
graph TB
subgraph "前端层"
Public[public/ - 静态资源]
Index[index.html - 主页面]
Style[style.css - 样式文件]
Script[script.js - JavaScript逻辑]
end
subgraph "后端层"
ServerJS[server.js - 服务器入口]
Config[config/ - 配置文件]
Controllers[controllers/ - 控制器]
Middleware[middleware/ - 中间件]
Routes[routes/ - 路由]
Services[services/ - 服务层]
Utils[utils/ - 工具类]
end
subgraph "数据库层"
SQLite[SQLite数据库]
DBInit[数据库初始化]
end
subgraph "配置层"
Env[.env - 环境变量]
Package[package.json - 依赖配置]
end
Public --> ServerJS
ServerJS --> Config
ServerJS --> Controllers
ServerJS --> Middleware
ServerJS --> Routes
ServerJS --> Services
ServerJS --> Utils
Services --> DBInit
DBInit --> SQLite
Env --> ServerJS
Package --> ServerJS
```

**图表来源**
- [server.js](file://server.js#L1-L164)
- [package.json](file://package.json#L1-L44)

**章节来源**
- [server.js](file://server.js#L1-L164)
- [package.json](file://package.json#L1-L44)

## 核心组件

### 服务器配置组件

项目的核心服务器配置位于`server.js`文件中，该文件负责：
- Express应用实例创建和配置
- 中间件链的建立和管理
- 路由系统的挂载
- 错误处理机制
- 数据库连接和初始化

### 数据库配置组件

数据库配置通过`server/config/database.js`实现，提供：
- SQLite数据库连接管理
- 数据库查询操作封装
- 事务处理支持
- 连接池管理

### 数据库初始化服务

`server/services/dbInitService.js`负责：
- 数据库表结构的自动创建
- 索引优化和性能提升
- 默认数据的初始化
- 数据库版本管理和迁移

### 安全和防护中间件

项目实现了多层次的安全防护：
- Helmet中间件提供HTTP头部安全
- CORS配置控制跨域访问
- 速率限制防止恶意请求
- 输入验证和SQL注入防护

**章节来源**
- [server.js](file://server.js#L1-L164)
- [server/config/database.js](file://server/config/database.js#L1-L158)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L1-L429)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js#L1-L247)

## 架构概览

项目采用经典的三层架构设计：

```mermaid
graph TB
subgraph "表现层"
Browser[Web浏览器]
Mobile[移动应用]
end
subgraph "应用层"
Express[Express.js服务器]
Router[路由处理器]
Controller[业务控制器]
end
subgraph "数据层"
SQLite[SQLite数据库]
FS[文件系统]
end
subgraph "基础设施"
Docker[Docker容器]
Network[Docker网络]
Volume[Docker卷]
end
Browser --> Express
Mobile --> Express
Express --> Router
Router --> Controller
Controller --> SQLite
Controller --> FS
Docker --> Express
Network --> Docker
Volume --> SQLite
```

**图表来源**
- [server.js](file://server.js#L40-L120)
- [server/config/database.js](file://server/config/database.js#L18-L38)

## 详细组件分析

### Dockerfile编写指南

基于项目当前的Node.js + Express架构，推荐以下Dockerfile配置：

#### 基础镜像选择
```dockerfile
# 使用官方Node.js LTS作为基础镜像
FROM node:16-alpine

# 设置工作目录
WORKDIR /app

# 复制package.json和package-lock.json
COPY package*.json ./

# 安装生产依赖
RUN npm ci --only=production && npm cache clean --force

# 复制应用代码
COPY . .

# 创建非root用户
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 && \
    chown -R nextjs:nodejs /app

# 更换用户
USER nextjs

# 暴露端口
EXPOSE 3001

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node healthcheck.js

# 启动命令
CMD ["npm", "start"]
```

#### 多阶段构建优化
```dockerfile
# 构建阶段
FROM node:16-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# 生产阶段
FROM node:16-alpine AS production
WORKDIR /app

# 复制依赖
COPY --from=builder /app/node_modules ./node_modules

# 复制应用代码
COPY . .

# 创建非root用户
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 && \
    chown -R nextjs:nodejs /app

# 更换用户
USER nextjs

# 暴露端口
EXPOSE 3001

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node healthcheck.js

CMD ["npm", "start"]
```

### docker-compose.yml配置方法

```yaml
version: '3.8'

services:
  app:
    build: .
    container_name: bdsm-test-app
    restart: unless-stopped
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - PORT=3001
      - JWT_SECRET=${JWT_SECRET}
      - DATA_ENCRYPTION_KEY=${DATA_ENCRYPTION_KEY}
      - DB_NAME=/data/bdsm_test.db
    volumes:
      - ./logs:/app/logs
      - ./data:/data
      - /app/node_modules
    networks:
      - bdsm-network
    depends_on:
      - db
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  db:
    image: sqlite:3.40.0
    container_name: bdsm-test-db
    restart: unless-stopped
    volumes:
      - ./data:/data
    networks:
      - bdsm-network
    command: ["sqlite3", "/data/bdsm_test.db"]

  nginx:
    image: nginx:alpine
    container_name: bdsm-test-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/ssl
    networks:
      - bdsm-network
    depends_on:
      - app

networks:
  bdsm-network:
    driver: bridge

volumes:
  bdsm-data:
  bdsm-logs:
```

### 容器网络配置

项目需要以下网络配置：
- **内部网络**: 使用Docker自定义网络隔离服务
- **端口映射**: 3001端口对外暴露
- **服务发现**: 通过服务名进行内部通信
- **负载均衡**: Nginx反向代理提供负载均衡

### 数据持久化策略

```yaml
volumes:
  # SQLite数据库文件
  bdsm-data:
    driver: local
    driver_opts:
      type: none
      o: bind
      device: /var/lib/bdsm-test/data
  
  # 日志文件
  bdsm-logs:
    driver: local
    driver_opts:
      type: none
      o: bind
      device: /var/lib/bdsm-test/logs
```

### 健康检查设置

```javascript
// healthcheck.js
const http = require('http');
const https = require('https');

const options = {
  host: 'localhost',
  port: 3001,
  path: '/health',
  timeout: 3000
};

const request = http.request(options, (res) => {
  console.log(`状态码: ${res.statusCode}`);
  if (res.statusCode === 200) {
    process.exit(0);
  } else {
    process.exit(1);
  }
});

request.on('error', (err) => {
  console.log('连接失败');
  process.exit(1);
});

request.setTimeout(options.timeout, () => {
  request.destroy();
  console.log('超时');
  process.exit(1);
});

request.end();
```

**章节来源**
- [server.js](file://server.js#L120-L164)
- [server/config/database.js](file://server/config/database.js#L18-L38)
- [README.md](file://README.md#L202-L211)

## 依赖关系分析

项目的核心依赖关系如下：

```mermaid
graph TB
subgraph "应用依赖"
Express[express ^4.18.2]
Dotenv[dotenv ^17.2.3]
Sqlite3[sqlite3 ^5.1.6]
Bcryptjs[bcryptjs ^2.4.3]
Helmet[helmet ^7.1.0]
end
subgraph "开发依赖"
Nodemon[nodemon ^3.0.2]
end
subgraph "运行时依赖"
Compression[compression ^1.7.4]
Cors[cors ^2.8.5]
RateLimit[express-rate-limit ^7.1.5]
Validator[express-validator ^7.0.1]
Morgan[morgan ^1.10.0]
Uuid[uuid ^9.0.1]
QrCode[qrcode ^1.5.4]
NodeCache[node-cache ^5.1.2]
Jsonwebtoken[jsonwebtoken ^9.0.2]
end
Express --> Dotenv
Express --> Sqlite3
Express --> Bcryptjs
Express --> Helmet
Express --> Compression
Express --> Cors
Express --> RateLimit
Express --> Validator
Express --> Morgan
Express --> Uuid
Express --> QrCode
Express --> NodeCache
Express --> Jsonwebtoken
```

**图表来源**
- [package.json](file://package.json#L21-L39)

**章节来源**
- [package.json](file://package.json#L1-L44)

## 性能考虑

### 内存优化
- 使用`node:16-alpine`基础镜像减少镜像大小
- 启用生产环境模式避免开发工具开销
- 合理设置Node.js内存限制

### 数据库性能
- SQLite数据库适合小到中型应用
- 使用索引优化查询性能
- 实现连接池管理

### 安全最佳实践
- 使用非root用户运行容器
- 启用只读文件系统
- 配置适当的资源限制
- 实施网络策略

## 故障排除指南

### 常见启动问题

**端口冲突**
```bash
# 检查端口占用
netstat -ano | findstr :3001

# 修改端口配置
export PORT=3002
npm start
```

**数据库连接失败**
```bash
# 检查数据库文件权限
ls -la bdsm_test.db

# 确保数据目录可写
chmod 755 ./data
```

**环境变量缺失**
```bash
# 设置必需的环境变量
export JWT_SECRET=$(openssl rand -hex 32)
export DATA_ENCRYPTION_KEY=$(openssl rand -hex 32)
export PORT=3001
```

### Docker相关问题

**镜像构建失败**
```bash
# 清理npm缓存
npm cache clean --force

# 重新构建镜像
docker build --no-cache -t bdsm-test .
```

**容器无法启动**
```bash
# 查看容器日志
docker logs bdsm-test-app

# 检查健康检查
docker inspect bdsm-test-app | grep -A 10 Health
```

**数据丢失问题**
```bash
# 备份数据库
docker exec bdsm-test-app cp /data/bdsm_test.db /backup/bdsm_test.db

# 恢复数据
docker exec bdsm-test-app cp /backup/bdsm_test.db /data/bdsm_test.db
```

**章节来源**
- [INSTALL.md](file://INSTALL.md#L113-L173)
- [server.js](file://server.js#L30-L38)

## 结论

本Docker容器化部署方案为BDSM喜好测试网站提供了完整的现代化部署解决方案。通过合理的镜像设计、网络配置和数据持久化策略，确保了应用的稳定性、安全性和可扩展性。

关键优势包括：
- **安全性**: 非root用户运行、只读文件系统、环境变量隔离
- **可维护性**: 多阶段构建、健康检查、日志管理
- **可扩展性**: 容器编排、负载均衡、自动扩缩容支持
- **可靠性**: 数据持久化、备份策略、故障恢复

建议在生产环境中进一步实施：
- HTTPS证书配置
- CDN加速
- 监控和告警系统
- 定期安全扫描
- 自动化部署流水线

## 附录

### 环境变量配置

| 变量名 | 必需 | 默认值 | 描述 |
|--------|------|--------|------|
| NODE_ENV | 否 | development | 运行环境 |
| PORT | 否 | 3001 | 服务器端口 |
| JWT_SECRET | 是 | - | JWT加密密钥 |
| DATA_ENCRYPTION_KEY | 是 | - | 数据加密密钥 |
| DB_NAME | 否 | bdsm_test.db | SQLite数据库文件名 |

### 端口和服务映射

| 服务 | 容器端口 | 主机端口 | 协议 | 描述 |
|------|----------|----------|------|------|
| 应用服务器 | 3001 | 3001 | TCP | 主要API服务 |
| Nginx反向代理 | 80 | 80 | TCP | HTTP服务 |
| Nginx反向代理 | 443 | 443 | TCP | HTTPS服务 |
| 数据库 | 3306 | 3306 | TCP | MySQL服务（如使用） |

### 数据卷挂载

| 容器路径 | 主机路径 | 权限 | 描述 |
|----------|----------|------|------|
| /app/logs | ./logs | rw | 应用日志 |
| /data | ./data | rw | 数据库文件 |
| /app/node_modules | ./node_modules | ro | 依赖包（仅开发） |