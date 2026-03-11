# 自定义测试表 (custom_tests)

<cite>
**本文档引用的文件**
- [django_site/main/models.py](file://django_site/main/models.py)
- [server/controllers/testController.js](file://server/controllers/testController.js)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js)
- [server/controllers/adminController.js](file://server/controllers/adminController.js)
- [server/services/dbInitService.js](file://server/services/dbInitService.js)
- [server/middleware/rateLimit.js](file://server/middleware/rateLimit.js)
- [server/utils/encryption.js](file://server/utils/encryption.js)
- [public/script.js](file://public/script.js)
- [public/share.html](file://public/share.html)
- [fix_db.js](file://fix_db.js)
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

自定义测试表(custom_tests)是BDSM测试系统中的核心功能模块，用于存储用户创建的自定义测试问卷。该模块实现了完整的测试问卷生命周期管理，包括创建、编辑、发布、分享和统计分析等功能。系统采用前后端分离架构，后端使用Node.js + SQLite数据库，前端提供直观的问卷设计界面。

## 项目结构

自定义测试功能涉及以下关键文件和目录：

```mermaid
graph TB
subgraph "后端架构"
A[server/controllers/testController.js] --> B[server/routes/testRoutes.js]
B --> C[server/services/dbInitService.js]
A --> D[server/utils/encryption.js]
A --> E[server/middleware/rateLimit.js]
end
subgraph "前端界面"
F[public/script.js] --> G[public/share.html]
end
subgraph "数据库"
H[custom_tests表] --> I[shared_custom_tests表]
H --> J[custom_test_responses表]
I --> K[responder_contacts表]
end
A --> H
F --> A
G --> A
```

**图表来源**
- [server/controllers/testController.js](file://server/controllers/testController.js#L1-L603)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L1-L143)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L54-L191)

**章节来源**
- [server/controllers/testController.js](file://server/controllers/testController.js#L1-L603)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L1-L143)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L1-L200)

## 核心组件

### 数据模型设计

自定义测试系统采用三层数据模型设计：

1. **基础测试表**: 存储原始的自定义测试数据
2. **分享测试表**: 管理测试的分享状态和访问控制
3. **回答测试表**: 记录用户的测试回答和元数据

### 数据表结构

```mermaid
erDiagram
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
SHARED_CUSTOM_TESTS {
TEXT id PK
TEXT custom_test_id FK
TEXT share_code UK
TEXT share_url
TEXT creator_name
TEXT creator_contact
BOOLEAN watermark_enabled
TEXT watermark_text
INTEGER max_responses
INTEGER current_responses
DATETIME expires_at
BOOLEAN is_active
DATETIME created_at
}
CUSTOM_TEST_RESPONSES {
TEXT id PK
TEXT shared_test_id FK
TEXT answers
TEXT respondent_ip
TEXT respondent_user_agent
INTEGER completion_time
DATETIME created_at
}
RESPONDER_CONTACTS {
TEXT id PK
TEXT response_id FK
TEXT contact_method
TEXT contact_info
TEXT nickname
TEXT note
TEXT ip_address
DATETIME created_at
}
CUSTOM_TESTS ||--o{ SHARED_CUSTOM_TESTS : "contains"
SHARED_CUSTOM_TESTS ||--o{ CUSTOM_TEST_RESPONSES : "receives"
CUSTOM_TEST_RESPONSES ||--|| RESPONDER_CONTACTS : "links_to"
```

**图表来源**
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L54-L191)

### 加密机制

系统采用双重加密策略保护敏感数据：
- **对称加密**: 使用UUID作为密钥对测试内容进行加密存储
- **输入验证**: 对用户输入进行严格的数据验证和清理

**章节来源**
- [server/controllers/testController.js](file://server/controllers/testController.js#L93-L118)
- [server/utils/encryption.js](file://server/utils/encryption.js)

## 架构概览

自定义测试系统的整体架构采用RESTful API设计模式：

```mermaid
sequenceDiagram
participant U as 用户界面
participant R as 路由层
participant C as 控制器
participant M as 加密中间件
participant DB as 数据库
U->>R : POST /api/custom-test
R->>C : saveCustomTest()
C->>M : 验证请求数据
M->>C : 数据验证通过
C->>DB : 插入加密的测试数据
DB-->>C : 操作成功
C-->>U : 返回测试ID和分享URL
Note over U,DB : 测试分享流程
U->>R : POST /api/share/custom-test
R->>C : createCustomTestShare()
C->>DB : 创建分享记录
DB-->>C : 分享链接生成
C-->>U : 返回分享码和URL
```

**图表来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L42-L94)
- [server/controllers/testController.js](file://server/controllers/testController.js#L93-L313)

## 详细组件分析

### 测试控制器(TestController)

TestController类是自定义测试功能的核心实现，负责处理所有与测试相关的业务逻辑：

#### 主要功能模块

1. **测试创建模块**: 处理自定义测试的保存和验证
2. **分享管理模块**: 管理测试的分享状态和访问控制
3. **回答处理模块**: 处理用户的测试回答和联系方式
4. **统计分析模块**: 提供测试的统计信息和访问记录

#### 数据验证规则

系统对输入数据实施严格验证：

```mermaid
flowchart TD
A[接收请求数据] --> B{验证必填字段}
B --> |缺失| C[返回400错误]
B --> |完整| D{验证数据类型}
D --> |错误| E[返回验证错误]
D --> |正确| F{检查范围限制}
F --> |超出范围| G[返回范围错误]
F --> |在范围内| H[执行业务逻辑]
C --> I[结束]
E --> I
G --> I
H --> J[返回成功响应]
J --> I
```

**图表来源**
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L46-L109)

#### 权限控制机制

系统实现多层权限控制：

1. **IP白名单**: 只有创建者IP可以访问私有测试
2. **分享状态**: 公开测试对所有人开放
3. **分享码验证**: 通过分享码访问受控测试
4. **管理员权限**: 后台管理系统提供额外的访问控制

**章节来源**
- [server/controllers/testController.js](file://server/controllers/testController.js#L123-L150)
- [server/controllers/testController.js](file://server/controllers/testController.js#L318-L376)

### 前端交互组件

前端提供了完整的自定义测试设计和分享功能：

#### 问卷设计器

问卷设计器支持多种问题类型：
- **滑块问题**: 数值范围选择(1-10)
- **是/否问题**: 二元选择
- **量表问题**: 1-5分量表
- **文本问题**: 开放式回答

#### 本地存储机制

系统采用localStorage实现离线数据持久化：
- 自定义测试保存到浏览器本地
- 支持测试的临时编辑和预览
- 数据在页面刷新后保持不变

**章节来源**
- [public/script.js](file://public/script.js#L1922-L2369)
- [public/script.js](file://public/script.js#L2200-L2233)

### 分享系统设计

分享系统采用独特的设计模式：

#### 分享码机制

每个分享链接生成唯一的12位分享码，提供：
- 唯一性保证
- 简洁的URL结构
- 容易记忆的格式

#### 访问控制

分享系统支持多种访问控制策略：
- **过期时间**: 设置分享链接的有效期
- **最大回答数**: 限制测试的参与人数
- **水印功能**: 在分享页面添加标识
- **活跃状态**: 实时控制分享链接的启用状态

**章节来源**
- [server/controllers/testController.js](file://server/controllers/testController.js#L241-L313)
- [server/controllers/testController.js](file://server/controllers/testController.js#L381-L444)

## 依赖关系分析

自定义测试系统的关键依赖关系如下：

```mermaid
graph LR
subgraph "外部依赖"
A[express-validator] --> B[数据验证]
C[uuid] --> D[唯一标识符生成]
E[qrcode] --> F[二维码生成]
end
subgraph "内部模块"
G[testController] --> H[路由处理]
G --> I[数据库操作]
G --> J[加密处理]
G --> K[速率限制]
end
subgraph "数据库表"
L[custom_tests] --> M[shared_custom_tests]
L --> N[custom_test_responses]
M --> O[responder_contacts]
end
H --> L
I --> L
J --> P[敏感数据保护]
K --> Q[API安全]
```

**图表来源**
- [server/controllers/testController.js](file://server/controllers/testController.js#L5-L11)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L54-L191)

### 数据流分析

自定义测试的数据流遵循以下模式：

```mermaid
flowchart TD
A[用户创建测试] --> B[前端表单验证]
B --> C[加密敏感数据]
C --> D[存储到数据库]
D --> E[生成分享链接]
E --> F[用户分享测试]
F --> G[访客访问测试]
G --> H[收集回答数据]
H --> I[统计分析]
I --> J[生成报告]
```

**图表来源**
- [server/controllers/testController.js](file://server/controllers/testController.js#L93-L118)
- [server/controllers/testController.js](file://server/controllers/testController.js#L381-L444)

**章节来源**
- [server/controllers/testController.js](file://server/controllers/testController.js#L1-L603)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L1-L200)

## 性能考虑

### 数据库优化

系统采用以下性能优化策略：

1. **索引设计**: 在常用查询字段上建立索引
2. **连接池管理**: 优化数据库连接的使用
3. **查询优化**: 使用参数化查询防止SQL注入
4. **缓存策略**: 对静态数据进行缓存

### API性能

- **速率限制**: 防止API滥用和DDoS攻击
- **异步处理**: 对非关键操作使用异步处理
- **错误处理**: 实现优雅的错误降级机制

## 故障排除指南

### 常见问题及解决方案

#### 数据验证错误

**问题**: 提交的测试数据格式不正确
**解决方案**: 
1. 检查必填字段是否完整
2. 验证数据类型和长度限制
3. 确认JSON格式正确

#### 分享链接失效

**问题**: 分享链接无法访问或显示过期
**解决方案**:
1. 检查分享链接是否正确
2. 验证分享状态是否激活
3. 确认过期时间设置
4. 检查最大回答数限制

#### 数据解密失败

**问题**: 无法正确显示加密的测试内容
**解决方案**:
1. 验证加密密钥是否正确
2. 检查数据完整性
3. 确认数据库连接正常

**章节来源**
- [server/controllers/testController.js](file://server/controllers/testController.js#L24-L27)
- [server/controllers/testController.js](file://server/controllers/testController.js#L392-L412)

## 结论

自定义测试表(custom_tests)模块展现了现代Web应用的优秀设计实践。系统通过合理的数据模型设计、严格的权限控制、完善的分享机制和高效的性能优化，为用户提供了一个功能完整、安全可靠的自定义测试平台。

### 设计优势

1. **安全性**: 采用双重加密机制保护敏感数据
2. **可扩展性**: 模块化的架构设计便于功能扩展
3. **用户体验**: 直观的前端界面和流畅的操作体验
4. **性能优化**: 多层次的性能优化策略确保系统稳定运行

### 技术亮点

- **前后端分离**: 清晰的职责划分和接口设计
- **数据驱动**: 基于JSON的灵活数据结构
- **实时统计**: 实时的访问和回答统计功能
- **国际化支持**: 多语言界面和内容支持

该模块为BDSM测试系统的自定义测试功能奠定了坚实的技术基础，为后续的功能扩展和性能优化提供了良好的架构支撑。