# API参考文档

<cite>
**本文档引用的文件**
- [server.js](file://server.js)
- [package.json](file://package.json)
- [testRoutes.js](file://server/routes/testRoutes.js)
- [testController.js](file://server/controllers/testController.js)
- [auth.js](file://server/middleware/auth.js)
- [rateLimit.js](file://server/middleware/rateLimit.js)
- [errorHandler.js](file://server/middleware/errorHandler.js)
- [.env](file://.env)
- [database.js](file://server/config/database.js)
- [dbInitService.js](file://server/services/dbInitService.js)
- [encryption.js](file://server/utils/encryption.js)
- [performance.js](file://server/utils/performance.js)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概览](#架构概览)
5. [详细API规范](#详细api规范)
6. [依赖关系分析](#依赖关系分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)

## 简介

BDSM测试平台是一个基于Node.js和Express框架构建的完整Web应用程序，专门为BDSM（绑缚、调教、支配/服从、疼痛与休辱）性偏好测试而设计。该平台提供了标准化测试、自定义测试、结果分享和统计分析等功能。

平台采用现代化的开发实践，包括：
- RESTful API设计
- 数据加密存储
- 分布式频率限制
- 完整的错误处理机制
- 性能监控和缓存
- 管理员权限控制

## 项目结构

```mermaid
graph TB
subgraph "服务器层"
A[server.js] --> B[路由层]
B --> C[控制器层]
C --> D[中间件层]
D --> E[工具层]
end
subgraph "配置层"
F[数据库配置]
G[环境配置]
H[服务配置]
end
subgraph "数据层"
I[(SQLite数据库)]
J[表结构]
K[索引优化]
end
A --> F
F --> I
I --> J
J --> K
```

**图表来源**
- [server.js](file://server.js#L1-L164)
- [database.js](file://server/config/database.js#L1-L158)

**章节来源**
- [server.js](file://server.js#L1-L164)
- [package.json](file://package.json#L1-L44)

## 核心组件

### 服务器架构

平台采用Express.js作为核心框架，实现了模块化的架构设计：

```mermaid
classDiagram
class Server {
+express app
+middleware配置
+路由挂载
+错误处理
+启动服务器
}
class TestController {
+submitResults()
+submitContact()
+saveCustomTest()
+getCustomTest()
+createShareLink()
+getShareResult()
+getStats()
}
class DatabaseConfig {
+connect()
+run(sql, params)
+get(sql, params)
+query(sql, params)
+close()
}
class RateLimitMiddleware {
+checkRateLimit()
+recordRequest()
+incrementRequestCount()
+cleanupRateLimitRecords()
}
Server --> TestController : "依赖"
TestController --> DatabaseConfig : "使用"
Server --> RateLimitMiddleware : "集成"
```

**图表来源**
- [server.js](file://server.js#L40-L164)
- [testController.js](file://server/controllers/testController.js#L17-L603)
- [database.js](file://server/config/database.js#L9-L158)
- [rateLimit.js](file://server/middleware/rateLimit.js#L1-L247)

### 数据模型

```mermaid
erDiagram
TEST_RESULTS {
TEXT id PK
TEXT user_ip
TEXT results
TEXT test_type
DATETIME created_at
DATETIME updated_at
}
CONTACTS {
TEXT id PK
TEXT test_result_id FK
TEXT contact_method
TEXT contact_info
TEXT contact_note
TEXT user_ip
DATETIME created_at
}
CUSTOM_TESTS {
TEXT id PK
TEXT name
TEXT description
TEXT questions
TEXT creator_ip
BOOLEAN is_public
DATETIME created_at
DATETIME updated_at
}
SHARE_RECORDS {
TEXT id PK
TEXT test_result_id FK
TEXT share_url
INTEGER access_count
DATETIME created_at
}
TEST_RESULTS ||--o{ CONTACTS : "包含"
TEST_RESULTS ||--o{ SHARE_RECORDS : "关联"
```

**图表来源**
- [dbInitService.js](file://server/services/dbInitService.js#L33-L74)
- [dbInitService.js](file://server/services/dbInitService.js#L163-L179)

**章节来源**
- [testController.js](file://server/controllers/testController.js#L17-L603)
- [dbInitService.js](file://server/services/dbInitService.js#L30-L429)

## 架构概览

```mermaid
graph TD
A[客户端浏览器] --> B[Express服务器]
B --> C[中间件层]
C --> D[路由层]
D --> E[控制器层]
E --> F[数据库层]
subgraph "中间件"
C1[安全中间件]
C2[日志中间件]
C3[频率限制]
C4[错误处理]
end
subgraph "核心功能"
D1[测试结果API]
D2[联系方式API]
D3[自定义测试API]
D4[统计信息API]
end
subgraph "数据存储"
F1[SQLite数据库]
F2[加密存储]
F3[缓存系统]
end
B --> C1
B --> C2
B --> C3
B --> C4
D --> D1
D --> D2
D --> D3
D --> D4
E --> F1
F1 --> F2
F1 --> F3
```

**图表来源**
- [server.js](file://server.js#L45-L118)
- [testRoutes.js](file://server/routes/testRoutes.js#L1-L143)
- [database.js](file://server/config/database.js#L1-L158)

## 详细API规范

### API版本管理

平台采用语义化版本控制，当前版本为1.0.0。所有API端点均通过统一的版本前缀进行管理。

**版本配置**
- 版本号：1.0.0
- 协议：HTTPS（生产环境）
- 根路径：/api

### 认证机制

平台采用JWT（JSON Web Token）进行管理员认证：

```mermaid
sequenceDiagram
participant Client as 客户端
participant Auth as 认证中间件
participant JWT as JWT服务
participant DB as 数据库
Client->>Auth : 发送认证请求
Auth->>JWT : 验证Token
JWT->>JWT : 解析Token
JWT->>DB : 验证用户
DB-->>JWT : 用户信息
JWT-->>Auth : 验证结果
Auth-->>Client : 认证状态
```

**图表来源**
- [auth.js](file://server/middleware/auth.js#L11-L32)

**认证要求**
- 所有管理员相关API需要有效的JWT令牌
- Token格式：`Bearer <token>`
- 支持的角色：admin、super_admin

**章节来源**
- [auth.js](file://server/middleware/auth.js#L1-L53)

### 速率限制

平台实现了多层频率限制机制：

```mermaid
flowchart TD
A[请求到达] --> B{检查IP地址}
B --> C[获取客户端IP]
C --> D[检查时间窗口]
D --> E{请求计数}
E --> F{达到限制?}
F --> |是| G[封锁IP]
F --> |否| H[更新计数]
G --> I[返回429错误]
H --> J[继续处理]
I --> K[记录封锁]
J --> L[执行业务逻辑]
L --> M[返回响应]
```

**图表来源**
- [rateLimit.js](file://server/middleware/rateLimit.js#L87-L161)

**限制配置**
- 默认API限制：每分钟100次请求
- 敏感操作限制：每15分钟10次请求
- 分享回答限制：每小时10次回答
- 封锁持续时间：5-24小时不等

**章节来源**
- [rateLimit.js](file://server/middleware/rateLimit.js#L14-L42)

### 测试结果API

#### 提交测试结果

**端点**：`POST /api/results`

**请求参数**：
```javascript
{
  "results": {
    "question_1": "偏好程度",
    "question_2": "体验次数",
    "question_3": "接受度"
  },
  "testType": "standard" // 可选，默认为standard
}
```

**响应格式**：
```javascript
{
  "success": true,
  "message": "测试结果保存成功",
  "resultId": "uuid-string"
}
```

**错误处理**：
- 400：输入数据格式错误
- 500：服务器内部错误

**章节来源**
- [testRoutes.js](file://server/routes/testRoutes.js#L22-L29)
- [testController.js](file://server/controllers/testController.js#L23-L45)

#### 获取分享结果

**端点**：`GET /api/share/:id`

**路径参数**：
- `id`: 分享记录ID

**响应格式**：
```javascript
{
  "success": true,
  "result": {
    "results": {
      "偏好程度": 5,
      "体验次数": 3,
      "接受度": 4
    },
    "testType": "standard",
    "createdAt": "2026-01-18T10:30:00Z",
    "accessCount": 1
  }
}
```

**错误处理**：
- 404：分享链接不存在或已过期
- 500：服务器内部错误

**章节来源**
- [testRoutes.js](file://server/routes/testRoutes.js#L67-L71)
- [testController.js](file://server/controllers/testController.js#L187-L218)

### 联系方式API

#### 提交联系方式

**端点**：`POST /api/contact`

**请求参数**：
```javascript
{
  "method": "微信", // 联系方式类型
  "info": "微信号123456", // 联系信息
  "note": "希望了解更多详情", // 备注信息（可选）
  "testResults": { // 关联的测试结果（可选）
    "偏好程度": 5,
    "体验次数": 3
  }
}
```

**响应格式**：
```javascript
{
  "success": true,
  "message": "联系方式提交成功",
  "contactId": "uuid-string"
}
```

**错误处理**：
- 400：输入数据格式错误
- 500：服务器内部错误

**章节来源**
- [testRoutes.js](file://server/routes/testRoutes.js#L31-L40)
- [testController.js](file://server/controllers/testController.js#L50-L88)

### 自定义测试API

#### 保存自定义测试

**端点**：`POST /api/custom-test`

**请求参数**：
```javascript
{
  "name": "BDSM偏好调查问卷",
  "description": "专门针对BDSM爱好的调查问卷",
  "questions": [
    {
      "question": "您对束缚的偏好程度如何？",
      "type": "rating",
      "options": ["完全不感兴趣", "一般", "比较感兴趣", "非常感兴趣"]
    }
  ],
  "isPublic": false // 是否公开
}
```

**响应格式**：
```javascript
{
  "success": true,
  "message": "自定义测试保存成功",
  "testId": "uuid-string",
  "shareUrl": "http://localhost:3001/?custom=uuid-string"
}
```

**错误处理**：
- 400：输入数据格式错误
- 500：服务器内部错误

**章节来源**
- [testRoutes.js](file://server/routes/testRoutes.js#L42-L51)
- [testController.js](file://server/controllers/testController.js#L93-L118)

#### 获取自定义测试

**端点**：`GET /api/custom-test/:id`

**路径参数**：
- `id`: 自定义测试ID

**响应格式**：
```javascript
{
  "success": true,
  "test": {
    "id": "uuid-string",
    "name": "BDSM偏好调查问卷",
    "description": "专门针对BDSM爱好的调查问卷",
    "questions": [
      {
        "question": "您对束缚的偏好程度如何？",
        "type": "rating",
        "options": ["完全不感兴趣", "一般", "比较感兴趣", "非常感兴趣"]
      }
    ],
    "isPublic": false,
    "createdAt": "2026-01-18T10:30:00Z"
  }
}
```

**错误处理**：
- 404：测试不存在或无权访问
- 500：服务器内部错误

**章节来源**
- [testRoutes.js](file://server/routes/testRoutes.js#L53-L57)
- [testController.js](file://server/controllers/testController.js#L123-L150)

### 统计信息API

#### 获取统计信息

**端点**：`GET /api/stats`

**请求参数**：无

**响应格式**：
```javascript
{
  "success": true,
  "stats": {
    "totalTests": 150,
    "totalContacts": 45,
    "totalCustomTests": 8
  }
}
```

**缓存机制**：
- TTL：5分钟
- 缓存命中率：自动统计
- 性能监控：实时跟踪

**错误处理**：
- 500：服务器内部错误

**章节来源**
- [testRoutes.js](file://server/routes/testRoutes.js#L73-L80)
- [testController.js](file://server/controllers/testController.js#L223-L236)

### 高级功能API

#### 创建分享链接

**端点**：`POST /api/share`

**请求参数**：
```javascript
{
  "resultId": "测试结果ID"
}
```

**响应格式**：
```javascript
{
  "success": true,
  "message": "分享链接创建成功",
  "shareUrl": "http://localhost:3001/?share=uuid-string",
  "shareId": "uuid-string"
}
```

**错误处理**：
- 404：测试结果不存在
- 500：服务器内部错误

**章节来源**
- [testRoutes.js](file://server/routes/testRoutes.js#L60-L65)
- [testController.js](file://server/controllers/testController.js#L155-L182)

#### 生成二维码

**端点**：`GET /api/qrcode`

**查询参数**：
- `text`: 二维码内容

**响应格式**：PNG图片流

**错误处理**：
- 400：缺少二维码内容
- 500：二维码生成失败

**章节来源**
- [testRoutes.js](file://server/routes/testRoutes.js#L137-L140)
- [testController.js](file://server/controllers/testController.js#L573-L599)

## 依赖关系分析

```mermaid
graph LR
A[server.js] --> B[testRoutes.js]
A --> C[auth.js]
A --> D[rateLimit.js]
A --> E[errorHandler.js]
B --> F[testController.js]
F --> G[database.js]
F --> H[encryption.js]
F --> I[performance.js]
G --> J[dbInitService.js]
K[package.json] --> L[依赖包]
L --> M[express]
L --> N[helmet]
L --> O[cors]
L --> P[bcryptjs]
L --> Q[jsonwebtoken]
```

**图表来源**
- [server.js](file://server.js#L25-L28)
- [testRoutes.js](file://server/routes/testRoutes.js#L1-L11)
- [package.json](file://package.json#L21-L36)

**章节来源**
- [package.json](file://package.json#L1-L44)
- [server.js](file://server.js#L1-L164)

## 性能考虑

### 缓存策略

平台实现了多层次的缓存机制：

```mermaid
flowchart TD
A[请求到达] --> B{检查缓存}
B --> |命中| C[返回缓存数据]
B --> |未命中| D[执行数据库查询]
D --> E[加密敏感数据]
E --> F[存储到缓存]
F --> G[返回响应]
C --> H[更新缓存统计]
G --> H
```

**图表来源**
- [performance.js](file://server/utils/performance.js#L114-L146)

### 性能监控

- 平均响应时间统计
- 缓存命中率监控
- 慢请求记录（超过1秒）
- 实时性能指标

### 数据库优化

- 多索引优化
- 连接池管理
- 外键约束启用
- 事务处理支持

**章节来源**
- [performance.js](file://server/utils/performance.js#L1-L191)
- [dbInitService.js](file://server/services/dbInitService.js#L270-L354)

## 故障排除指南

### 常见错误处理

```mermaid
flowchart TD
A[请求错误] --> B{错误类型}
B --> C{验证错误}
B --> D{数据库错误}
B --> E{速率限制}
B --> F{系统错误}
C --> G[返回400错误]
D --> H{根据错误码处理}
E --> I[返回429错误]
F --> J[记录日志并返回500]
H --> K[约束冲突: 400]
H --> L[数据库繁忙: 503]
H --> M[其他错误: 500]
```

**图表来源**
- [errorHandler.js](file://server/middleware/errorHandler.js#L58-L87)

### 环境配置检查

**必需环境变量**：
- `JWT_SECRET`: JWT密钥（至少64字符）
- `DATA_ENCRYPTION_KEY`: 数据加密密钥（64字符）
- `DB_NAME`: 数据库文件名
- `PORT`: 服务器端口（默认3001）

**启动检查**：
- 数据库连接状态
- 环境变量完整性
- 权限配置验证

**章节来源**
- [errorHandler.js](file://server/middleware/errorHandler.js#L1-L121)
- [.env](file://.env#L1-L12)

## 结论

BDSM测试平台提供了一个完整、安全、高性能的API解决方案，具有以下特点：

### 技术优势
- **安全性**：JWT认证、数据加密、输入验证
- **可靠性**：完善的错误处理、日志记录、监控告警
- **性能**：缓存机制、索引优化、连接池管理
- **可扩展性**：模块化设计、清晰的架构分层

### 功能特性
- 支持标准和自定义测试
- 完整的结果分享功能
- 详细的统计分析
- 管理员后台管理

### 最佳实践建议
- 生产环境部署时务必设置安全的JWT和加密密钥
- 定期监控性能指标和错误日志
- 根据实际需求调整频率限制参数
- 定期备份数据库和重要数据

该平台为BDSM测试领域提供了一个专业、可靠的数字化解决方案，能够满足现代Web应用的各种需求。