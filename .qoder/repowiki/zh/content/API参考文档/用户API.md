# 用户API

<cite>
**本文引用的文件**
- [server.js](file://server.js)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js)
- [server/controllers/testController.js](file://server/controllers/testController.js)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js)
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js)
- [server/config/database.js](file://server/config/database.js)
- [server/utils/encryption.js](file://server/utils/encryption.js)
- [server/utils/performance.js](file://server/utils/performance.js)
- [server/services/dbInitService.js](file://server/services/dbInitService.js)
- [package.json](file://package.json)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本文件为 BDSM 测试平台的用户 API 文档，聚焦面向普通用户的接口，包括：
- 测试结果提交：POST /api/results
- 联系方式提交：POST /api/contact
- 自定义测试保存：POST /api/custom-test
- 分享链接创建：POST /api/share
- 分享结果获取：GET /api/share/:id
- 统计信息获取：GET /api/stats

文档覆盖每个 API 的 HTTP 方法、URL 模式、请求参数验证规则、响应格式、错误处理、速率限制策略、性能优化建议，并提供请求/响应示例与常见错误代码说明。

## 项目结构
后端基于 Node.js + Express，采用分层架构：
- 入口与中间件：server.js
- 路由层：server/routes/testRoutes.js
- 控制器层：server/controllers/testController.js
- 中间件：速率限制、错误处理、性能监控
- 数据访问：server/config/database.js
- 加解密：server/utils/encryption.js
- 数据库初始化：server/services/dbInitService.js

```mermaid
graph TB
Client["客户端浏览器/应用"] --> Express["Express 应用<br/>server.js"]
Express --> Logger["日志中间件"]
Express --> Security["安全中间件<br/>Helmet/CORS/压缩"]
Express --> RateLimit["速率限制中间件<br/>apiRateLimit"]
Express --> Routes["路由层<br/>testRoutes.js"]
Routes --> Controller["控制器<br/>testController.js"]
Controller --> DB["数据库配置<br/>database.js"]
Controller --> Encrypt["加解密工具<br/>encryption.js"]
Controller --> Perf["性能监控缓存<br/>performance.js"]
Controller --> DBInit["数据库初始化<br/>dbInitService.js"]
```

图表来源
- [server.js](file://server.js#L40-L90)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L1-L143)
- [server/controllers/testController.js](file://server/controllers/testController.js#L1-L603)
- [server/config/database.js](file://server/config/database.js#L1-L158)
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L58)
- [server/utils/performance.js](file://server/utils/performance.js#L1-L191)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L1-L429)

章节来源
- [server.js](file://server.js#L40-L90)
- [package.json](file://package.json#L21-L36)

## 核心组件
- 速率限制中间件：提供默认、敏感操作、API、分享回答四档配置，支持数据库持久化记录与封禁。
- 错误处理中间件：统一格式化错误响应，区分业务错误与系统错误。
- 性能监控与缓存：对 GET /api/stats 使用缓存中间件，提升统计查询性能。
- 数据库配置：封装 SQLite 连接、事务、查询执行。
- 加密工具：使用 AES-256-GCM 对敏感数据进行加密存储。

章节来源
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js#L14-L42)
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L11-L53)
- [server/utils/performance.js](file://server/utils/performance.js#L114-L146)
- [server/config/database.js](file://server/config/database.js#L9-L158)
- [server/utils/encryption.js](file://server/utils/encryption.js#L3-L51)

## 架构总览
以下序列图展示典型请求流程（以“提交测试结果”为例），体现从路由到控制器、数据库与加解密的交互。

```mermaid
sequenceDiagram
participant C as "客户端"
participant R as "路由层<br/>testRoutes.js"
participant V as "验证中间件<br/>express-validator"
participant M as "速率限制<br/>rateLimit.js"
participant Ctrl as "控制器<br/>testController.js"
participant Enc as "加密工具<br/>encryption.js"
participant DB as "数据库配置<br/>database.js"
C->>R : "POST /api/results"
R->>V : "校验请求体"
V-->>R : "验证通过/失败"
R->>M : "检查速率限制"
M-->>R : "允许/拒绝"
R->>Ctrl : "submitResults()"
Ctrl->>Enc : "加密结果数据"
Enc-->>Ctrl : "密文"
Ctrl->>DB : "INSERT test_results"
DB-->>Ctrl : "插入成功"
Ctrl-->>C : "JSON 响应success, resultId"
```

图表来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L26-L29)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js#L166-L190)
- [server/controllers/testController.js](file://server/controllers/testController.js#L23-L45)
- [server/utils/encryption.js](file://server/utils/encryption.js#L11-L21)
- [server/config/database.js](file://server/config/database.js#L102-L115)

## 详细组件分析

### API：提交测试结果
- 方法与路径：POST /api/results
- 功能：提交测试结果并返回唯一结果 ID；结果数据会被加密后存储。
- 请求体参数
  - results（必填，对象）：测试结果数据
  - testType（可选，字符串）：测试类型，默认为 standard
- 响应
  - 成功：包含 success、message、resultId
  - 失败：错误响应（见“错误处理”）
- 验证规则
  - results 必须为对象
  - testType 可选，必须为字符串
- 速率限制：默认 API 限流
- 错误码
  - 400：输入数据格式错误（VALIDATION_ERROR）
  - 500：内部错误
- 示例
  - 请求示例（路径与方法见上）
  - 响应示例（成功时返回 resultId）

章节来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L26-L29)
- [server/controllers/testController.js](file://server/controllers/testController.js#L23-L45)
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L92-L98)

### API：提交联系方式
- 方法与路径：POST /api/contact
- 功能：提交联系方式，可选关联一个测试结果；联系方式与备注会进行敏感字符过滤并加密存储。
- 请求体参数
  - method（必填，字符串，长度 1-50）：联系方式类型（如微信、QQ、Telegram）
  - info（必填，字符串，长度 1-200）：联系信息
  - note（可选，字符串，最大长度 500）：备注
  - testResults（可选，对象）：关联的测试结果（提交后也会加密存储）
- 响应
  - 成功：包含 success、message、contactId
  - 失败：错误响应
- 验证规则
  - method、info 长度限制
  - note、testResults 格式限制
- 速率限制：更严格的敏感操作限流（15 分钟最多 10 次）
- 错误码
  - 400：输入数据格式错误（VALIDATION_ERROR）
  - 429：请求过于频繁（RATE_LIMITED）
  - 500：内部错误

章节来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L35-L40)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js#L22-L27)
- [server/controllers/testController.js](file://server/controllers/testController.js#L50-L88)

### API：保存自定义测试
- 方法与路径：POST /api/custom-test
- 功能：保存自定义测试（名称、描述、问题列表、公开状态），返回测试 ID 与分享 URL。
- 请求体参数
  - name（必填，字符串，1-100）：测试名称
  - description（必填，字符串，1-500）：测试描述
  - questions（必填，数组，1-50）：问题集合
  - isPublic（可选，布尔）：是否公开
- 响应
  - 成功：包含 success、message、testId、shareUrl
  - 失败：错误响应
- 验证规则
  - name/description 长度限制
  - questions 数量限制
  - isPublic 必须为布尔
- 速率限制：更严格的敏感操作限流
- 错误码
  - 400：输入数据格式错误（VALIDATION_ERROR）
  - 429：请求过于频繁（RATE_LIMITED）

章节来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L46-L51)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js#L22-L27)
- [server/controllers/testController.js](file://server/controllers/testController.js#L93-L118)

### API：创建分享链接
- 方法与路径：POST /api/share
- 功能：为指定测试结果创建分享链接，返回 shareId 与 shareUrl。
- 请求体参数
  - resultId（必填，字符串）：目标测试结果 ID
- 响应
  - 成功：包含 success、message、shareUrl、shareId
  - 失败：错误响应
- 验证规则
  - resultId 必须为字符串
- 速率限制：默认 API 限流
- 错误码
  - 400：输入数据格式错误（VALIDATION_ERROR）
  - 404：测试结果不存在
  - 500：内部错误

章节来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L63-L65)
- [server/controllers/testController.js](file://server/controllers/testController.js#L155-L182)

### API：获取分享结果
- 方法与路径：GET /api/share/:id
- 功能：根据分享 ID 获取加密的测试结果，同时异步增加访问计数。
- 路径参数
  - id（必填，字符串）：分享 ID
- 响应
  - 成功：包含 success、result（results、testType、createdAt、accessCount）
  - 失败：错误响应
- 速率限制：默认 API 限流
- 错误码
  - 404：分享链接不存在或已过期
  - 500：内部错误

章节来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L71-L71)
- [server/controllers/testController.js](file://server/controllers/testController.js#L187-L218)

### API：获取统计信息
- 方法与路径：GET /api/stats
- 功能：获取测试总数、联系总数、自定义测试总数。
- 响应
  - 成功：包含 success、stats（totalTests、totalContacts、totalCustomTests）
  - 失败：错误响应
- 速率限制：默认 API 限流
- 性能优化：使用缓存中间件（GET /api/stats 缓存 300 秒）
- 错误码
  - 500：内部错误

章节来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L77-L80)
- [server/utils/performance.js](file://server/utils/performance.js#L114-L146)
- [server/controllers/testController.js](file://server/controllers/testController.js#L223-L236)

### 参数验证规则汇总
- 字段类型与范围
  - 字符串长度：1-50、1-200、1-100、1-500 等
  - 数组长度：至少 1，最多 50
  - 整数范围：如 maxResponses（0-10000）、expiresInDays（1-365）
  - 布尔值：isPublic、is_active、watermarkEnabled 等
- 格式要求：对象、数组、布尔等
- 可选字段：均标注 optional，若提供需满足对应校验

章节来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L26-L94)

### 速率限制配置
- 默认 API 限流：1 分钟最多 100 次
- 敏感操作限流：15 分钟最多 10 次
- 分享回答限流：1 小时最多 10 次
- 封禁策略：超过阈值将临时封禁，封禁时长按配置设定
- 记录持久化：使用数据库表 rate_limit_records 存储请求计数与封禁状态

章节来源
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js#L14-L42)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js#L87-L161)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L206-L218)

### 错误处理与响应格式
- 统一错误响应结构：success=false，error={ message, code, statusCode }
- 开发环境附加字段：stack、path、method
- 常见错误码
  - 400：VALIDATION_ERROR（参数校验失败）
  - 404：NOT_FOUND（资源不存在）
  - 410：过期（分享链接过期）
  - 429：RATE_LIMITED（请求过于频繁）
  - 500：INTERNAL_ERROR（内部错误）
  - 503：DB_BUSY（数据库繁忙）

章节来源
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L33-L75)
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L103-L111)

### 数据模型与存储
- 表结构概览（节选）
  - test_results：存储加密后的测试结果
  - contacts：存储联系方式与备注
  - custom_tests：存储自定义测试元数据
  - share_records：存储分享链接与访问计数
  - shared_custom_tests：存储自定义测试分享配置
  - custom_test_responses：存储分享回答
  - rate_limit_records：存储速率限制记录
- 索引优化：针对高频查询字段建立索引，提升查询性能

章节来源
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L32-L204)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L270-L345)

## 依赖关系分析
- 路由依赖控制器：testRoutes.js 通过 require 引入 testController.js 并绑定验证与限流中间件。
- 控制器依赖工具：控制器使用数据库配置、加密工具、性能监控与错误处理。
- 速率限制与性能监控：在 server.js 中统一挂载，影响所有 /api 路由。

```mermaid
graph LR
Routes["testRoutes.js"] --> Controller["testController.js"]
Controller --> DB["database.js"]
Controller --> Encrypt["encryption.js"]
Controller --> Perf["performance.js"]
Routes --> RateLimit["rateLimit.js"]
Server["server.js"] --> Routes
Server --> RateLimit
Server --> Perf
```

图表来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L1-L143)
- [server/controllers/testController.js](file://server/controllers/testController.js#L1-L603)
- [server.js](file://server.js#L86-L89)

章节来源
- [server.js](file://server.js#L86-L89)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L1-L143)

## 性能考虑
- 缓存策略：对 GET /api/stats 使用缓存中间件，TTL 默认 300 秒，显著降低数据库压力。
- 压缩与安全：启用 gzip 压缩与 Helmet 安全头，减少传输体积与提升安全性。
- 数据库索引：为高频查询字段建立索引，避免全表扫描。
- 异步更新：分享访问计数采用异步更新，不阻塞主响应。
- 建议
  - 对频繁调用的统计接口可适当延长 TTL
  - 在高并发场景下可考虑引入 Redis 缓存
  - 对大对象请求体（>1MB）建议前端分片上传或服务端流式处理

章节来源
- [server/utils/performance.js](file://server/utils/performance.js#L114-L146)
- [server.js](file://server.js#L65-L67)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L270-L345)

## 故障排除指南
- 400 错误（VALIDATION_ERROR）
  - 检查请求体字段类型与长度是否符合要求
  - 参考各 API 的验证规则
- 404 错误（NOT_FOUND）
  - 分享链接不存在或已过期
  - 测试结果不存在
- 410 错误（过期）
  - 分享链接已过期（expires_at）
- 429 错误（RATE_LIMITED）
  - 触发速率限制，等待封禁结束或降低请求频率
  - 查看 X-RateLimit-* 响应头了解剩余配额
- 500/503 错误（内部错误/数据库繁忙）
  - 检查数据库连接与表结构
  - 查看日志定位具体异常

章节来源
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L58-L75)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js#L101-L146)

## 结论
本文档梳理了用户侧核心 API 的设计与实现要点，包括参数验证、速率限制、错误处理与性能优化。建议在生产环境中：
- 明确配置 DATA_ENCRYPTION_KEY 与 JWT_SECRET
- 合理设置速率限制阈值与封禁时长
- 利用缓存与索引提升查询性能
- 建立完善的日志与监控体系

## 附录
- 环境变量
  - DATA_ENCRYPTION_KEY：数据加密密钥（必需）
  - JWT_SECRET：JWT 密钥（必需）
  - DB_NAME：数据库文件路径（可选）
- 依赖包（节选）
  - express、express-validator、helmet、cors、compression、node-cache、qrcode、sqlite3、uuid

章节来源
- [server.js](file://server.js#L30-L39)
- [package.json](file://package.json#L21-L36)