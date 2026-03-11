# 自定义测试API

<cite>
**本文档引用的文件**
- [server.js](file://server.js)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js)
- [server/controllers/testController.js](file://server/controllers/testController.js)
- [server/config/database.js](file://server/config/database.js)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js)
- [server/utils/encryption.js](file://server/utils/encryption.js)
- [server/services/dbInitService.js](file://server/services/dbInitService.js)
- [public/share.html](file://public/share.html)
- [test_share_flow.js](file://test_share_flow.js)
- [test_connectivity.js](file://test_connectivity.js)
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

BDSM测试平台是一个基于Node.js和Express的Web应用程序，专门为BDSM爱好者提供个性化的测试和调查工具。该平台的核心功能是自定义测试API，允许用户创建、分享和管理各种类型的测试问卷。

本API文档专注于自定义测试的完整生命周期管理，包括测试创建、获取、分享、回答收集、统计分析和分享关闭等功能。系统采用SQLite数据库存储，实现了完整的数据加密和安全机制。

## 项目结构

```mermaid
graph TB
subgraph "前端层"
FE[公共静态文件]
Share[分享页面]
end
subgraph "后端层"
Server[服务器入口]
Routes[路由层]
Controllers[控制器层]
Middleware[中间件层]
end
subgraph "数据层"
DB[(SQLite数据库)]
Encryption[数据加密]
end
FE --> Server
Share --> Server
Server --> Routes
Routes --> Controllers
Controllers --> Middleware
Controllers --> DB
Controllers --> Encryption
Middleware --> DB
```

**图表来源**
- [server.js](file://server.js#L40-L110)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L1-L143)

**章节来源**
- [server.js](file://server.js#L1-L164)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L1-L143)

## 核心组件

### API路由层

系统提供了完整的RESTful API接口，主要包含以下核心路由：

- **自定义测试管理**: `/api/custom-test` (POST, GET)
- **分享链接管理**: `/api/share/custom-test` (POST, GET, STATS, CLOSE)
- **回答提交**: `/api/share/custom-test/:shareCode/respond` (POST)
- **联系方式收集**: `/api/share/responder-contact` (POST)
- **统计查询**: `/api/share/custom-test/:shareCode/stats` (GET)

### 控制器层

TestController类负责处理所有业务逻辑，包括：
- 数据验证和清理
- 加密和解密操作
- 数据库交互
- 错误处理和日志记录

### 数据层

系统使用SQLite作为数据存储，主要表结构包括：
- `custom_tests`: 存储自定义测试模板
- `shared_custom_tests`: 存储分享配置
- `custom_test_responses`: 存储回答数据
- `responder_contacts`: 存储联系方式

**章节来源**
- [server/controllers/testController.js](file://server/controllers/testController.js#L17-L603)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L30-L265)

## 架构概览

```mermaid
sequenceDiagram
participant Client as 客户端
participant API as API网关
participant Controller as 控制器
participant DB as 数据库
participant Crypto as 加密模块
Client->>API : POST /api/custom-test
API->>Controller : saveCustomTest()
Controller->>Controller : 验证输入参数
Controller->>Crypto : 加密测试数据
Crypto-->>Controller : 返回加密数据
Controller->>DB : 插入自定义测试
DB-->>Controller : 确认插入
Controller-->>API : 返回测试ID和分享URL
API-->>Client : 成功响应
Note over Client,DB : 数据通过AES-256-GCM加密存储
```

**图表来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L42-L51)
- [server/controllers/testController.js](file://server/controllers/testController.js#L93-L118)

**章节来源**
- [server.js](file://server.js#L84-L110)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js#L166-L190)

## 详细组件分析

### 自定义测试创建API

#### 接口定义
- **方法**: POST
- **路径**: `/api/custom-test`
- **认证**: 需要管理员权限
- **用途**: 创建新的自定义测试模板

#### 请求参数

| 参数名 | 类型 | 必需 | 长度限制 | 描述 |
|--------|------|------|----------|------|
| name | string | 是 | 1-100字符 | 测试名称 |
| description | string | 是 | 1-500字符 | 测试描述 |
| questions | array | 是 | 1-50个问题 | 问题数组 |
| isPublic | boolean | 否 | - | 是否公开 |

#### 响应格式

```json
{
  "success": true,
  "message": "自定义测试保存成功",
  "testId": "uuid",
  "shareUrl": "http://localhost:3000/?custom=uuid"
}
```

#### 参数验证规则

系统使用express-validator进行严格的数据验证：

```mermaid
flowchart TD
Start([接收请求]) --> ValidateName["验证名称<br/>1-100字符"]
ValidateName --> NameValid{"名称有效?"}
NameValid --> |否| ErrorName["返回错误: 名称无效"]
NameValid --> |是| ValidateDesc["验证描述<br/>1-500字符"]
ValidateDesc --> DescValid{"描述有效?"}
DescValid --> |否| ErrorDesc["返回错误: 描述无效"]
DescValid --> |是| ValidateQuestions["验证问题数组<br/>1-50个问题"]
ValidateQuestions --> QuestionsValid{"问题数量有效?"}
QuestionsValid --> |否| ErrorQuestions["返回错误: 问题数量无效"]
QuestionsValid --> |是| ValidatePublic["验证公开状态"]
ValidatePublic --> Success["返回成功响应"]
ErrorName --> End([结束])
ErrorDesc --> End
ErrorQuestions --> End
Success --> End
```

**图表来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L46-L51)

**章节来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L42-L51)
- [server/controllers/testController.js](file://server/controllers/testController.js#L93-L118)

### 获取自定义测试API

#### 接口定义
- **方法**: GET
- **路径**: `/api/custom-test/:id`
- **用途**: 获取指定的自定义测试详情

#### 访问控制

系统实现了基于IP地址的访问控制：
- 私有测试：只有创建者IP可以访问
- 公开测试：任何人都可以访问

#### 响应数据结构

```json
{
  "success": true,
  "test": {
    "id": "uuid",
    "name": "测试名称",
    "description": "测试描述",
    "questions": [...],
    "isPublic": true,
    "createdAt": "timestamp"
  }
}
```

**章节来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L53-L57)
- [server/controllers/testController.js](file://server/controllers/testController.js#L123-L150)

### 分享链接创建API

#### 接口定义
- **方法**: POST
- **路径**: `/api/share/custom-test`
- **认证**: 需要管理员权限
- **用途**: 为自定义测试创建分享链接

#### 请求参数

| 参数名 | 类型 | 必需 | 数值范围 | 描述 |
|--------|------|------|----------|------|
| customTestId | string | 是 | - | 自定义测试ID |
| creatorName | string | 否 | 最多100字符 | 创建者姓名 |
| creatorContact | string | 否 | 最多200字符 | 创建者联系方式 |
| watermarkEnabled | boolean | 否 | - | 是否启用水印 |
| watermarkText | string | 否 | 最多50字符 | 水印文本 |
| maxResponses | integer | 否 | 0-10000 | 最大回答数 |
| expiresInDays | integer | 否 | 1-365 | 过期天数 |

#### 分享码生成机制

系统使用UUID生成12位十六进制字符串作为分享码：
- 基于UUIDv4生成唯一标识符
- 移除连字符并截取前12位
- 确保全球唯一性

#### 水印设置选项

虽然前端显示的水印文本固定为"Liam"，但后端支持自定义水印配置：
- `watermarkEnabled`: 布尔值，控制是否启用水印
- `watermarkText`: 字符串，自定义水印文本

**章节来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L82-L94)
- [server/controllers/testController.js](file://server/controllers/testController.js#L241-L313)

### 分享获取API

#### 接口定义
- **方法**: GET
- **路径**: `/api/share/custom-test/:shareCode`
- **用途**: 获取分享的自定义测试内容

#### 访问控制和限制

系统实施多重访问控制：
- **过期检查**: 验证分享链接是否过期
- **数量限制**: 检查是否达到最大回答数
- **激活状态**: 确保分享链接处于激活状态

#### 响应数据

```json
{
  "success": true,
  "share": {
    "shareId": "uuid",
    "shareCode": "分享码",
    "shareUrl": "分享URL",
    "creatorName": "创建者姓名",
    "creatorContact": "创建者联系方式",
    "watermarkEnabled": true,
    "watermarkText": "BDSM",
    "remainingResponses": 10,
    "expiresAt": "过期时间"
  },
  "test": {
    "id": "测试ID",
    "name": "测试名称",
    "description": "测试描述",
    "questions": [...]
  }
}
```

**章节来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L96-L100)
- [server/controllers/testController.js](file://server/controllers/testController.js#L318-L376)

### 回答提交API

#### 接口定义
- **方法**: POST
- **路径**: `/api/share/custom-test/:shareCode/respond`
- **用途**: 提交自定义测试回答

#### 请求参数

| 参数名 | 类型 | 必需 | 描述 |
|--------|------|------|------|
| shareCode | string | 是 | 分享码 |
| answers | object | 是 | 回答内容 |
| completionTime | integer | 否 | 完成时间(秒) |

#### 频率限制

系统对回答提交实施严格的频率限制：
- **时间窗口**: 1小时
- **最大次数**: 10次
- **封禁时长**: 24小时

#### 数据完整性保证

- **重复提交**: 允许同一IP多次回答，但受总数限制
- **数据验证**: 严格验证分享码和回答格式
- **实时更新**: 提交后立即更新回答计数

**章节来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L102-L109)
- [server/controllers/testController.js](file://server/controllers/testController.js#L381-L444)

### 联系方式收集API

#### 接口定义
- **方法**: POST
- **路径**: `/api/share/responder-contact`
- **用途**: 收集回答者的联系方式

#### 请求参数

| 参数名 | 类型 | 必需 | 长度限制 | 描述 |
|--------|------|------|----------|------|
| shareCode | string | 是 | - | 分享码 |
| responseId | string | 是 | - | 回答ID |
| contactMethod | string | 是 | 1-50字符 | 联系方式类型 |
| contactInfo | string | 是 | 1-200字符 | 联系信息 |
| nickname | string | 否 | 最多100字符 | 昵称 |
| note | string | 否 | 最多500字符 | 备注信息 |

#### 安全措施

- **输入过滤**: 移除潜在的恶意字符
- **数据加密**: 敏感信息使用AES-256-GCM加密
- **关联验证**: 确保回答ID与分享码匹配

**章节来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L112-L122)
- [server/controllers/testController.js](file://server/controllers/testController.js#L449-L499)

### 统计查询API

#### 接口定义
- **方法**: GET
- **路径**: `/api/share/custom-test/:shareCode/stats`
- **用途**: 获取分享统计信息

#### 响应数据

```json
{
  "success": true,
  "stats": {
    "totalResponses": 42,
    "maxResponses": 100,
    "currentResponses": 42,
    "views": 42,
    "createdAt": "创建时间",
    "expiresAt": "过期时间"
  },
  "recentResponses": [
    {
      "id": "responseId",
      "completionTime": 120,
      "createdAt": "时间戳"
    }
  ]
}
```

#### 缓存策略

系统使用性能监控中间件实现缓存：
- **缓存时间**: 5分钟
- **缓存键**: 基于请求路径和参数
- **自动失效**: 到期后自动重新计算

**章节来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L124-L128)
- [server/controllers/testController.js](file://server/controllers/testController.js#L504-L551)

### 分享关闭API

#### 接口定义
- **方法**: POST
- **路径**: `/api/share/custom-test/:shareCode/close`
- **用途**: 关闭分享链接

#### 功能说明

关闭分享后：
- 立即阻止新的回答提交
- 保留已收集的数据
- 不影响统计信息查询

**章节来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L131-L134)
- [server/controllers/testController.js](file://server/controllers/testController.js#L556-L568)

## 依赖关系分析

```mermaid
graph TD
subgraph "外部依赖"
Express[Express.js]
SQLite[SQLite3]
UUID[UUID]
Crypto[Crypto]
QRCode[QRCode]
end
subgraph "内部模块"
Server[server.js]
Routes[testRoutes.js]
Controller[testController.js]
DB[database.js]
RateLimit[rateLimit.js]
Encrypt[encryption.js]
end
Express --> Server
Server --> Routes
Routes --> Controller
Controller --> DB
Controller --> Encrypt
Controller --> RateLimit
Server --> SQLite
Controller --> UUID
Controller --> QRCode
Controller --> Crypto
```

**图表来源**
- [server.js](file://server.js#L6-L38)
- [package.json](file://package.json#L21-L35)

### 核心依赖

| 依赖包 | 版本 | 用途 |
|--------|------|------|
| express | ^4.18.2 | Web框架 |
| sqlite3 | ^5.1.6 | 数据库驱动 |
| uuid | ^9.0.1 | 唯一标识符生成 |
| qrcode | ^1.5.4 | 二维码生成 |
| express-validator | ^7.0.1 | 输入验证 |
| helmet | ^7.1.0 | 安全中间件 |

**章节来源**
- [package.json](file://package.json#L21-L35)

## 性能考虑

### 频率限制机制

系统实现了多层次的频率限制：
- **默认API限制**: 1分钟100次请求
- **敏感操作限制**: 15分钟10次请求  
- **分享回答限制**: 1小时10次请求
- **严格操作限制**: 15分钟10次请求

### 数据库优化

- **索引优化**: 为常用查询字段建立索引
- **连接池**: 使用SQLite连接池管理数据库连接
- **事务处理**: 关键操作使用事务确保数据一致性

### 缓存策略

- **统计信息缓存**: 5分钟缓存周期
- **性能监控**: 实时性能指标收集
- **内存优化**: 合理的内存使用策略

## 故障排除指南

### 常见错误类型

| 错误代码 | 错误类型 | 可能原因 | 解决方案 |
|----------|----------|----------|----------|
| 400 | VALIDATION_ERROR | 参数验证失败 | 检查请求格式和必填字段 |
| 404 | NOT_FOUND | 资源不存在 | 确认ID或分享码正确性 |
| 403 | FORBIDDEN | 权限不足 | 检查认证状态和访问权限 |
| 410 | GONE | 资源已过期 | 重新生成分享链接 |
| 429 | TOO_MANY_REQUESTS | 请求过于频繁 | 等待冷却时间后重试 |

### 调试建议

1. **检查环境变量**: 确保JWT_SECRET和DATA_ENCRYPTION_KEY已正确设置
2. **验证数据库连接**: 确认SQLite数据库文件可访问
3. **查看日志文件**: 检查服务器日志中的错误信息
4. **测试连通性**: 使用提供的测试脚本验证API功能

### 性能监控

系统提供了完整的性能监控：
- **请求计数**: 统计API调用次数
- **响应时间**: 监控各接口响应延迟
- **错误率**: 跟踪错误发生频率
- **资源使用**: 监控内存和CPU使用情况

**章节来源**
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js#L105-L145)
- [server.js](file://server.js#L112-L118)

## 结论

BDSM测试平台的自定义测试API提供了一个完整、安全且高效的解决方案，支持从测试创建到数据收集的全流程管理。系统的主要优势包括：

### 技术优势
- **安全性**: AES-256-GCM加密保护敏感数据
- **可靠性**: SQLite数据库提供数据持久化
- **可扩展性**: 模块化架构支持功能扩展
- **性能**: 多层次缓存和频率限制优化

### 功能特性
- **灵活的分享机制**: 支持多种分享配置选项
- **完善的统计功能**: 实时监控测试表现
- **严格的质量控制**: 多层验证确保数据质量
- **用户友好界面**: 简洁直观的操作体验

### 最佳实践建议
1. **合理设置分享限制**: 根据测试性质调整过期时间和回答数量
2. **定期清理过期数据**: 保持数据库性能和存储空间
3. **监控系统健康**: 定期检查API响应时间和错误率
4. **备份重要数据**: 定期备份测试结果和用户数据

该API为BDSM社区提供了一个专业级的测试和调查工具，满足了个性化需求和数据隐私保护的要求。