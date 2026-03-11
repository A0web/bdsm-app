# 管理员API

<cite>
**本文档引用的文件**
- [server.js](file://server.js)
- [package.json](file://package.json)
- [server/controllers/adminController.js](file://server/controllers/adminController.js)
- [server/controllers/authController.js](file://server/controllers/authController.js)
- [server/routes/adminRoutes.js](file://server/routes/adminRoutes.js)
- [server/routes/authRoutes.js](file://server/routes/authRoutes.js)
- [server/middleware/auth.js](file://server/middleware/auth.js)
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js)
- [server/utils/auditLogger.js](file://server/utils/auditLogger.js)
- [server/utils/encryption.js](file://server/utils/encryption.js)
- [server/utils/cache.js](file://server/utils/cache.js)
- [server/utils/rateLimiter.js](file://server/utils/rateLimiter.js)
- [public/admin-login.html](file://public/admin-login.html)
- [public/admin-dashboard.html](file://public/admin-dashboard.html)
- [public/admin-users.html](file://public/admin-users.html)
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

## 简介
本文件为BDSM测试平台的管理员API完整技术文档。该平台提供基于Web的测试系统，管理员可通过专用API进行用户管理、内容审核、系统配置与监控统计。系统采用Node.js + Express后端，配合SQLite数据库，前端使用纯静态HTML/CSS/JS构建管理界面。

## 项目结构
后端采用分层架构，主要目录组织如下：
- server/controllers：业务控制器，处理具体API逻辑
- server/routes：路由定义，绑定URL到控制器
- server/middleware：中间件，包括认证、错误处理、限流等
- server/utils：工具模块，包括加密、审计日志、缓存等
- public：前端管理界面静态资源
- 根目录：服务器入口文件与配置

```mermaid
graph TB
A["server.js<br/>服务器入口"] --> B["路由层<br/>server/routes/*"]
A --> C["中间件层<br/>server/middleware/*"]
A --> D["工具层<br/>server/utils/*"]
B --> E["控制器层<br/>server/controllers/*"]
E --> F["数据库配置<br/>server/config/database.js"]
C --> G["错误处理<br/>errorHandler.js"]
C --> H["认证中间件<br/>auth.js"]
D --> I["审计日志<br/>auditLogger.js"]
D --> J["加密工具<br/>encryption.js"]
D --> K["缓存工具<br/>cache.js"]
L["public/<br/>前端管理界面"] --> A
```

**图表来源**
- [server.js](file://server.js#L25-L89)
- [server/routes/adminRoutes.js](file://server/routes/adminRoutes.js#L1-L97)
- [server/routes/authRoutes.js](file://server/routes/authRoutes.js#L1-L28)

**章节来源**
- [server.js](file://server.js#L1-L164)
- [package.json](file://package.json#L1-L44)

## 核心组件
管理员API围绕以下核心组件构建：

- **认证与授权中间件**：JWT令牌验证与角色权限检查
- **管理员控制器**：实现各类管理功能的业务逻辑
- **审计日志系统**：记录管理员操作与登录事件
- **数据加密工具**：敏感数据的加解密处理
- **缓存系统**：热点数据的内存缓存
- **统一错误处理**：标准化错误响应格式

**章节来源**
- [server/middleware/auth.js](file://server/middleware/auth.js#L1-L53)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L1-L1088)
- [server/utils/auditLogger.js](file://server/utils/auditLogger.js#L1-L159)
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L58)
- [server/utils/cache.js](file://server/utils/cache.js#L1-L108)
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L1-L121)

## 架构概览
系统采用RESTful API设计，所有管理员相关接口均需通过JWT认证，并根据角色分配不同的权限级别。

```mermaid
sequenceDiagram
participant Browser as "浏览器"
participant AuthRoute as "认证路由"
participant AuthCtrl as "认证控制器"
participant DB as "数据库"
participant JWT as "JWT服务"
participant Audit as "审计日志"
Browser->>AuthRoute : POST /api/auth/login
AuthRoute->>AuthCtrl : login()
AuthCtrl->>DB : 查询管理员账户
DB-->>AuthCtrl : 返回账户信息
AuthCtrl->>AuthCtrl : 验证密码
AuthCtrl->>JWT : 生成访问令牌
AuthCtrl->>Audit : 记录登录事件
AuthCtrl-->>Browser : 返回令牌和用户信息
```

**图表来源**
- [server/routes/authRoutes.js](file://server/routes/authRoutes.js#L16-L19)
- [server/controllers/authController.js](file://server/controllers/authController.js#L25-L130)
- [server/utils/auditLogger.js](file://server/utils/auditLogger.js#L62-L83)

## 详细组件分析

### 认证与授权机制

#### JWT认证流程
系统使用JSON Web Token进行无状态认证，管理员登录成功后获得有效期为24小时的访问令牌。

```mermaid
flowchart TD
Start(["登录请求"]) --> Validate["验证用户名密码"]
Validate --> Valid{"验证通过?"}
Valid --> |否| LoginFail["返回错误"]
Valid --> |是| GenToken["生成JWT令牌"]
GenToken --> SaveAudit["记录审计日志"]
SaveAudit --> Success["返回成功响应"]
LoginFail --> End(["结束"])
Success --> End
```

**图表来源**
- [server/controllers/authController.js](file://server/controllers/authController.js#L25-L130)
- [server/middleware/auth.js](file://server/middleware/auth.js#L11-L32)

#### 权限验证策略
- 基础认证：所有管理员接口均需携带Authorization头
- 角色权限：支持admin和super_admin两种角色
- 特殊权限：部分敏感操作仅super_admin可执行

**章节来源**
- [server/middleware/auth.js](file://server/middleware/auth.js#L37-L47)
- [server/routes/adminRoutes.js](file://server/routes/adminRoutes.js#L31-L31)

### 管理员专用接口

#### 用户管理API
提供用户测试结果、联系方式和自定义问答的查询与管理功能。

##### 接口定义
- GET /api/admin/test-results - 获取测试结果列表
- GET /api/admin/contacts - 获取联系信息列表  
- GET /api/admin/sub-item-ratings - 获取子项评分统计
- GET /api/admin/custom-tests - 获取自定义测试列表
- GET /api/admin/custom-tests/:id - 获取自定义测试详情
- GET /api/admin/custom-tests/:id/responses - 获取测试回答列表
- PUT /api/admin/custom-tests/:id - 更新自定义测试
- DELETE /api/admin/custom-tests/:id - 删除自定义测试
- DELETE /api/admin/custom-responses/:id - 删除测试回答

##### 请求参数
- 分页参数：page、limit
- 搜索参数：search
- 时间范围：dateFrom、dateTo
- 过滤参数：category、difficulty等

##### 响应格式
```javascript
{
  "success": true,
  "data": {
    // 具体数据内容
  }
}
```

**章节来源**
- [server/routes/adminRoutes.js](file://server/routes/adminRoutes.js#L69-L85)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L473-L800)

#### 内容审核API
管理瓶装类别、子项和题库内容。

##### 接口定义
- 瓶装类别管理
  - GET /api/admin/categories - 获取类别列表
  - POST /api/admin/categories - 创建新类别
  - PUT /api/admin/categories/:id - 更新类别
  - DELETE /api/admin/categories/:id - 删除类别

- 子项管理
  - GET /api/admin/categories/:categoryId/sub-items - 获取子项列表
  - POST /api/admin/categories/:categoryId/sub-items - 创建子项
  - PUT /api/admin/sub-items/:id - 更新子项
  - DELETE /api/admin/sub-items/:id - 删除子项

- 题库管理
  - GET /api/admin/questions - 获取题库列表
  - POST /api/admin/questions - 创建题目
  - PUT /api/admin/questions/:id - 更新题目
  - DELETE /api/admin/questions/:id - 删除题目

##### 数据模型
- 瓶装类别：包含名称、描述、颜色、图标、排序等字段
- 子项：关联到特定类别，包含名称和描述
- 题目：包含题目文本、类型、难度等级、标签等

**章节来源**
- [server/routes/adminRoutes.js](file://server/routes/adminRoutes.js#L17-L64)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L19-L472)

#### 系统配置API
提供系统监控、指标统计和缓存管理功能。

##### 接口定义
- GET /api/admin/stats - 获取系统统计概览
- GET /api/admin/metrics - 获取性能指标
- POST /api/admin/cache/clear - 清空缓存
- POST /api/admin/metrics/reset - 重置指标
- GET /api/admin/export/:type - 导出数据

##### 统计指标
- 总测试次数、用户联系方式数量
- 瓶装类别数量、题库题目数量
- 实时性能监控数据

**章节来源**
- [server/routes/adminRoutes.js](file://server/routes/adminRoutes.js#L90-L94)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L677-L800)

### 安全防护措施

#### 速率限制
系统实施多层次的速率限制策略：
- 登录接口：15分钟内最多5次尝试
- 敏感操作：更严格的访问频率控制
- 自动清理：定期清理过期的限制记录

#### 数据加密
- 敏感数据：使用AES-256-GCM算法加密存储
- 支持降级解密：解密失败时返回原始值
- 环境变量保护：加密密钥通过环境变量配置

#### 审计日志
- 记录所有管理员操作
- 跟踪登录成功/失败事件
- 提供查询和过滤功能

**章节来源**
- [server/controllers/authController.js](file://server/controllers/authController.js#L35-L51)
- [server/utils/rateLimiter.js](file://server/utils/rateLimiter.js#L19-L50)
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L58)
- [server/utils/auditLogger.js](file://server/utils/auditLogger.js#L14-L83)

## 依赖关系分析

```mermaid
graph TB
subgraph "认证层"
AuthCtrl["authController.js"]
AuthMW["auth.js"]
end
subgraph "管理功能层"
AdminCtrl["adminController.js"]
AdminRoutes["adminRoutes.js"]
end
subgraph "基础设施层"
ErrorHandler["errorHandler.js"]
AuditLogger["auditLogger.js"]
Encryption["encryption.js"]
Cache["cache.js"]
RateLimiter["rateLimiter.js"]
end
AuthCtrl --> AuthMW
AdminCtrl --> AuthMW
AdminCtrl --> ErrorHandler
AdminCtrl --> AuditLogger
AdminCtrl --> Encryption
AdminCtrl --> Cache
AuthCtrl --> RateLimiter
AuthCtrl --> AuditLogger
```

**图表来源**
- [server/controllers/authController.js](file://server/controllers/authController.js#L1-L153)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L1-L1088)
- [server/middleware/auth.js](file://server/middleware/auth.js#L1-L53)

**章节来源**
- [server.js](file://server.js#L14-L28)
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L1-L121)

## 性能考虑
- 缓存策略：热门数据缓存5分钟，减少数据库压力
- 压缩传输：启用Gzip压缩，降低带宽消耗
- 连接池：合理配置数据库连接数
- 监控指标：实时跟踪API响应时间和错误率

## 故障排除指南

### 常见错误及解决方案

#### 认证相关错误
- 401 未授权：检查Authorization头格式和令牌有效性
- 403 权限不足：确认管理员角色是否具备相应权限
- 429 请求过于频繁：等待限制时间结束后重试

#### 数据库相关错误
- SQLITE_CONSTRAINT：检查数据约束冲突
- SQLITE_BUSY：稍后重试数据库操作
- DB_ERROR：检查数据库连接状态

#### 环境配置错误
- JWT_SECRET缺失：设置JWT密钥环境变量
- DATA_ENCRYPTION_KEY缺失：配置数据加密密钥
- 数据库连接失败：检查数据库文件权限

**章节来源**
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L103-L111)
- [server.js](file://server.js#L31-L38)

## 结论
BDSM测试平台的管理员API提供了完整的后台管理能力，具有完善的认证授权机制、安全防护措施和监控统计功能。系统采用模块化的架构设计，便于维护和扩展。建议在生产环境中：
- 配置HTTPS和更强的JWT密钥
- 实施更严格的访问控制策略
- 建立完善的日志审计体系
- 定期备份数据库和配置文件