# API路由系统

<cite>
**本文档引用的文件**
- [server.js](file://server.js)
- [adminRoutes.js](file://server/routes/adminRoutes.js)
- [authRoutes.js](file://server/routes/authRoutes.js)
- [testRoutes.js](file://server/routes/testRoutes.js)
- [auth.js](file://server/middleware/auth.js)
- [rateLimit.js](file://server/middleware/rateLimit.js)
- [errorHandler.js](file://server/middleware/errorHandler.js)
- [performance.js](file://server/utils/performance.js)
- [database.js](file://server/config/database.js)
- [authController.js](file://server/controllers/authController.js)
- [testController.js](file://server/controllers/testController.js)
- [adminController.js](file://server/controllers/adminController.js)
- [package.json](file://package.json)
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

BDSM测试平台API路由系统是一个基于Node.js和Express构建的RESTful API架构，专为BDSM喜好测试网站设计。该系统采用模块化设计，实现了完整的用户认证、测试管理和管理员功能。系统支持多种路由模式，包括标准RESTful资源路由、参数化路由和静态资源路由，为用户提供完整的测试体验。

## 项目结构

BDSM测试平台采用分层架构设计，主要目录结构如下：

```mermaid
graph TB
subgraph "服务器入口"
A[server.js] --> B[路由挂载]
end
subgraph "路由层"
B --> C[authRoutes.js]
B --> D[testRoutes.js]
B --> E[adminRoutes.js]
end
subgraph "中间件层"
F[auth.js] --> G[认证中间件]
H[rateLimit.js] --> I[频率限制]
J[errorHandler.js] --> K[错误处理]
L[performance.js] --> M[性能监控]
end
subgraph "控制器层"
N[authController.js] --> O[认证逻辑]
P[testController.js] --> Q[测试逻辑]
R[adminController.js] --> S[管理逻辑]
end
subgraph "配置层"
T[database.js] --> U[数据库配置]
V[rateLimit.js] --> W[限流配置]
end
C --> N
D --> P
E --> R
N --> T
P --> T
R --> T
F --> T
H --> T
```

**图表来源**
- [server.js](file://server.js#L25-L89)
- [authRoutes.js](file://server/routes/authRoutes.js#L1-L28)
- [testRoutes.js](file://server/routes/testRoutes.js#L1-L143)
- [adminRoutes.js](file://server/routes/adminRoutes.js#L1-L97)

**章节来源**
- [server.js](file://server.js#L1-L164)
- [package.json](file://package.json#L1-L44)

## 核心组件

### 路由系统架构

系统采用Express框架的路由模块化设计，将不同功能域的路由分离到独立的文件中：

- **认证路由** (`/api/auth`)：处理管理员登录和用户信息获取
- **测试路由** (`/api`)：处理测试结果、分享链接和自定义测试
- **管理员路由** (`/api/admin`)：处理后台管理功能

### 中间件集成

系统集成了多层中间件来确保安全性、性能和可靠性：

- **安全中间件**：Helmet提供安全头部配置，CORS允许跨域请求
- **认证中间件**：JWT令牌验证和权限检查
- **频率限制中间件**：防止暴力破解和滥用
- **错误处理中间件**：统一错误响应格式
- **性能监控中间件**：缓存和性能指标收集

**章节来源**
- [server.js](file://server.js#L45-L118)
- [auth.js](file://server/middleware/auth.js#L1-L53)
- [rateLimit.js](file://server/middleware/rateLimit.js#L1-L247)

## 架构概览

```mermaid
sequenceDiagram
participant Client as 客户端
participant Server as 服务器
participant AuthMW as 认证中间件
participant RateMW as 频率限制
participant Controller as 控制器
participant DB as 数据库
Client->>Server : HTTP请求
Server->>RateMW : 检查频率限制
RateMW->>Server : 通过/拒绝
Server->>AuthMW : 验证JWT令牌
AuthMW->>Server : 通过/拒绝
Server->>Controller : 调用业务逻辑
Controller->>DB : 数据库操作
DB-->>Controller : 返回结果
Controller-->>Server : 响应数据
Server-->>Client : HTTP响应
```

**图表来源**
- [server.js](file://server.js#L85-L89)
- [auth.js](file://server/middleware/auth.js#L11-L32)
- [rateLimit.js](file://server/middleware/rateLimit.js#L166-L190)

## 详细组件分析

### 认证API路由

认证系统提供了管理员登录和用户信息获取功能，采用JWT令牌进行身份验证。

#### 路由定义

| 路径 | 方法 | 描述 | 中间件 |
|------|------|------|--------|
| `/api/auth/login` | POST | 管理员登录 | 敏感操作频率限制、输入验证 |
| `/api/auth/me` | GET | 获取当前管理员信息 | JWT认证 |

#### 认证流程

```mermaid
flowchart TD
Start([登录请求]) --> Validate["验证输入参数"]
Validate --> Valid{"参数有效?"}
Valid --> |否| ReturnError["返回验证错误"]
Valid --> |是| CheckRate["检查登录频率限制"]
CheckRate --> RateAllowed{"频率允许?"}
RateAllowed --> |否| RateLimitError["返回频率限制错误"]
RateAllowed --> |是| FindAdmin["查找管理员账户"]
FindAdmin --> AdminExists{"管理员存在?"}
AdminExists --> |否| WrongCredentials["返回错误凭据"]
AdminExists --> |是| VerifyPassword["验证密码"]
VerifyPassword --> PasswordValid{"密码正确?"}
PasswordValid --> |否| WrongCredentials
PasswordValid --> |是| GenerateToken["生成JWT令牌"]
GenerateToken --> Success["返回成功响应"]
ReturnError --> End([结束])
RateLimitError --> End
WrongCredentials --> End
Success --> End
```

**图表来源**
- [authRoutes.js](file://server/routes/authRoutes.js#L16-L19)
- [authController.js](file://server/controllers/authController.js#L25-L130)

**章节来源**
- [authRoutes.js](file://server/routes/authRoutes.js#L1-L28)
- [authController.js](file://server/controllers/authController.js#L1-L153)

### 管理员API路由

管理员系统提供了完整的后台管理功能，包括内容管理和数据分析。

#### 路由组织

系统按功能域组织路由，每个功能域都有独立的路由文件：

```mermaid
graph TB
subgraph "管理员路由 (/api/admin)"
A[类别管理] --> A1[/categories]
A --> A2[/categories/:id]
B[子项管理] --> B1[/categories/:categoryId/sub-items]
B --> B2[/sub-items/:id]
C[题库管理] --> C1[/questions]
C --> C2[/questions/:id]
D[数据查询] --> D1[/test-results]
D --> D2[/contacts]
D --> D3[/sub-item-ratings]
E[自定义测试] --> E1[/custom-tests]
E --> E2[/custom-tests/:id]
F[系统监控] --> F1[/stats]
F --> F2[/metrics]
F --> F3[/cache/clear]
end
```

**图表来源**
- [adminRoutes.js](file://server/routes/adminRoutes.js#L17-L94)

#### 权限控制

管理员路由采用分层权限控制：

- **基础认证**：所有管理员路由都需要JWT认证
- **角色权限**：部分操作需要超级管理员权限
- **动态权限**：支持管理员角色数组配置

**章节来源**
- [adminRoutes.js](file://server/routes/adminRoutes.js#L1-L97)
- [auth.js](file://server/middleware/auth.js#L37-L47)

### 测试API路由

测试系统提供了完整的测试流程，从结果提交到分享管理。

#### 路由层次结构

```mermaid
graph TB
subgraph "测试路由 (/api)"
A[结果管理] --> A1[/results]
B[联系管理] --> B1[/contact]
C[自定义测试] --> C1[/custom-test]
C --> C2[/custom-test/:id]
D[分享功能] --> D1[/share]
D --> D2[/share/:id]
D --> D3[/share/custom-test]
D --> D4[/share/custom-test/:shareCode]
D --> D5[/share/custom-test/:shareCode/respond]
D --> D6[/share/custom-test/:shareCode/stats]
D --> D7[/share/custom-test/:shareCode/close]
E[其他功能] --> E1[/stats]
E --> E2[/qrcode]
end
```

**图表来源**
- [testRoutes.js](file://server/routes/testRoutes.js#L26-L140)

#### 分享机制

系统实现了多层次的分享功能：

1. **标准测试分享**：基于测试结果ID创建分享链接
2. **自定义测试分享**：支持水印、过期时间和回答数量限制
3. **分享统计**：跟踪分享链接的访问和回答情况

**章节来源**
- [testRoutes.js](file://server/routes/testRoutes.js#L1-L143)
- [testController.js](file://server/controllers/testController.js#L1-L603)

### 数据验证机制

系统使用express-validator库实现统一的数据验证：

#### 验证规则

| 字段 | 验证规则 | 描述 |
|------|----------|------|
| 用户名 | 长度1-50字符，必须为字符串 | 管理员登录 |
| 密码 | 长度6-100字符，必须为字符串 | 管理员登录 |
| 联系方式 | 长度1-50字符，必须为字符串 | 联系信息提交 |
| 测试结果 | 必须为对象格式 | 测试结果提交 |
| 分享码 | 必须为字符串 | 分享链接标识 |

**章节来源**
- [authRoutes.js](file://server/routes/authRoutes.js#L16-L19)
- [testRoutes.js](file://server/routes/testRoutes.js#L26-L122)

## 依赖关系分析

```mermaid
graph TB
subgraph "外部依赖"
A[express] --> B[路由处理]
C[express-validator] --> D[数据验证]
E[helmet] --> F[安全防护]
G[cors] --> H[跨域处理]
I[morgan] --> J[请求日志]
K[bcryptjs] --> L[密码加密]
M[jsonwebtoken] --> N[JWT令牌]
O[node-cache] --> P[缓存管理]
Q[sqlite3] --> R[数据库操作]
S[uuid] --> T[唯一标识符]
end
subgraph "内部模块"
U[server.js] --> V[路由挂载]
W[auth.js] --> X[认证逻辑]
Y[rateLimit.js] --> Z[限流算法]
AA[errorHandler.js] --> BB[错误处理]
CC[performance.js] --> DD[性能监控]
EE[database.js] --> FF[数据库配置]
end
V --> W
V --> Y
V --> AA
V --> CC
W --> EE
Y --> EE
AA --> EE
CC --> EE
```

**图表来源**
- [package.json](file://package.json#L21-L36)
- [server.js](file://server.js#L6-L23)

**章节来源**
- [package.json](file://package.json#L1-L44)
- [server.js](file://server.js#L1-L164)

## 性能考虑

### 缓存策略

系统实现了多层次的缓存机制：

1. **内存缓存**：使用node-cache库实现快速数据访问
2. **数据库缓存**：针对热点查询结果进行缓存
3. **响应缓存**：对GET请求的响应进行缓存

### 性能监控

```mermaid
flowchart TD
Request[请求到达] --> Monitor[性能监控]
Monitor --> CacheCheck{检查缓存}
CacheCheck --> |命中| ReturnCache[返回缓存数据]
CacheCheck --> |未命中| Process[处理请求]
Process --> DBQuery[数据库查询]
DBQuery --> CacheStore[缓存结果]
CacheStore --> Return[返回响应]
ReturnCache --> End[结束]
Return --> End
```

**图表来源**
- [performance.js](file://server/utils/performance.js#L114-L146)

**章节来源**
- [performance.js](file://server/utils/performance.js#L1-L191)

### 频率限制

系统实现了智能的频率限制机制：

- **默认API限制**：每分钟100次请求
- **敏感操作限制**：每15分钟10次请求
- **分享回答限制**：每小时10次回答
- **分布式限流**：使用数据库记录请求频率

**章节来源**
- [rateLimit.js](file://server/middleware/rateLimit.js#L14-L42)
- [rateLimit.js](file://server/middleware/rateLimit.js#L87-L161)

## 故障排除指南

### 常见错误类型

| 错误代码 | 错误类型 | 描述 | 解决方案 |
|----------|----------|------|----------|
| 400 | VALIDATION_ERROR | 输入验证失败 | 检查请求参数格式 |
| 401 | UNAUTHORIZED | 未授权访问 | 检查JWT令牌有效性 |
| 403 | FORBIDDEN | 权限不足 | 验证管理员角色 |
| 404 | NOT_FOUND | 资源不存在 | 检查URL路径正确性 |
| 429 | TOO_MANY_REQUESTS | 请求过于频繁 | 等待冷却时间后重试 |
| 500 | INTERNAL_ERROR | 服务器内部错误 | 查看服务器日志 |

### 调试建议

1. **启用开发模式**：设置NODE_ENV=development获取详细错误信息
2. **检查环境变量**：确保JWT_SECRET和DATA_ENCRYPTION_KEY已正确配置
3. **验证数据库连接**：确认SQLite数据库文件可访问
4. **监控性能指标**：使用性能监控工具识别瓶颈

**章节来源**
- [errorHandler.js](file://server/middleware/errorHandler.js#L58-L75)
- [server.js](file://server.js#L31-L38)

## 结论

BDSM测试平台API路由系统展现了现代Web应用的最佳实践，具有以下特点：

1. **模块化设计**：清晰的路由分离和职责划分
2. **安全性保障**：多层次的安全防护和权限控制
3. **性能优化**：智能缓存和性能监控机制
4. **可扩展性**：灵活的中间件架构和插件化设计
5. **可靠性**：完善的错误处理和监控体系

该系统为BDSM测试平台提供了稳定可靠的基础架构，支持从简单测试到复杂自定义测试的完整功能需求。

## 附录

### API版本管理

系统采用URL前缀进行版本管理：
- `/api/v1`：当前版本API
- `/api/v2`：未来版本预留

### 错误响应格式

```javascript
{
  "success": false,
  "error": {
    "message": "错误描述",
    "code": "错误代码",
    "statusCode": 404
  }
}
```

### 状态码规范

- **2xx**：成功响应
- **400**：客户端错误（参数验证失败）
- **401**：未授权访问
- **403**：权限不足
- **404**：资源不存在
- **429**：请求过于频繁
- **500**：服务器内部错误

### 最佳实践

1. **路由设计**：遵循RESTful原则，使用名词而非动词
2. **参数传递**：使用查询参数传递过滤条件，使用请求体传递数据
3. **错误处理**：提供清晰的错误信息和适当的HTTP状态码
4. **性能优化**：合理使用缓存，避免N+1查询问题
5. **安全性**：始终验证输入参数，使用HTTPS协议