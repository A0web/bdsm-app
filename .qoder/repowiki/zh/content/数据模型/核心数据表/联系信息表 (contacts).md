# 联系信息表 (contacts)

<cite>
**本文引用的文件**
- [server/services/dbInitService.js](file://server/services/dbInitService.js)
- [server/controllers/testController.js](file://server/controllers/testController.js)
- [server/controllers/adminController.js](file://server/controllers/adminController.js)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js)
- [server/utils/encryption.js](file://server/utils/encryption.js)
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js)
- [public/index.html](file://public/index.html)
- [public/script.js](file://public/script.js)
- [public/share.html](file://public/share.html)
- [public/contacts/README.txt](file://public/contacts/README.txt)
- [test_share_flow.js](file://test_share_flow.js)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本文件系统性地文档化联系信息表 contacts 的设计与实现，覆盖以下方面：
- 存储结构与字段语义
- 数据验证规则与格式要求
- 隐私保护机制（加密与安全清洗）
- CRUD 操作流程与示例
- 重复联系信息处理与去重策略
- 与测试结果的关联关系与查询方法

## 项目结构
围绕 contacts 表的关键文件分布如下：
- 数据库初始化与表结构定义：server/services/dbInitService.js
- 联系信息业务逻辑与路由：server/controllers/testController.js、server/routes/testRoutes.js
- 管理端查询与导出：server/controllers/adminController.js
- 前端交互入口：public/index.html、public/script.js、public/share.html
- 隐私保护工具：server/utils/encryption.js
- 错误处理与统一响应：server/middleware/errorHandler.js
- 二维码资源说明：public/contacts/README.txt
- 端到端测试脚本：test_share_flow.js

```mermaid
graph TB
FE_Index["前端页面<br/>public/index.html"] --> API_Routes["路由层<br/>server/routes/testRoutes.js"]
FE_Share["前端页面<br/>public/share.html"] --> API_Routes
API_Routes --> C_Test["控制器<br/>server/controllers/testController.js"]
API_Routes --> C_Admin["控制器<br/>server/controllers/adminController.js"]
C_Test --> DB_Init["数据库初始化<br/>server/services/dbInitService.js"]
C_Admin --> DB_Init
C_Test --> Crypto["加密工具<br/>server/utils/encryption.js"]
C_Admin --> Crypto
FE_QR["二维码资源说明<br/>public/contacts/README.txt"] -.-> SharePage["分享页展示<br/>public/share.html"]
```

图表来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L31-L40)
- [server/controllers/testController.js](file://server/controllers/testController.js#L47-L88)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L545-L607)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L43-L52)
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L57)
- [public/index.html](file://public/index.html#L375-L393)
- [public/share.html](file://public/share.html#L348-L1210)
- [public/contacts/README.txt](file://public/contacts/README.txt#L1-L26)

章节来源
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L43-L52)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L31-L40)
- [server/controllers/testController.js](file://server/controllers/testController.js#L47-L88)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L545-L607)
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L57)
- [public/index.html](file://public/index.html#L375-L393)
- [public/share.html](file://public/share.html#L348-L1210)
- [public/contacts/README.txt](file://public/contacts/README.txt#L1-L26)

## 核心组件
- 数据库表 contacts
  - 字段：id、test_result_id、contact_method、contact_info、contact_note、user_ip、created_at
  - 约束：主键 id；外键 test_result_id 引用 test_results(id)，级联删除
  - 索引：对 test_result_id、created_at、contact_info 建有索引
- 控制器与路由
  - 提交联系方式：/api/contact（严格限流、参数校验）
  - 管理端查询与导出：/api/admin/contacts（分页、搜索、日期范围、统计）
- 加密与安全
  - 使用 AES-256-GCM 对 contact_info 与 contact_note 进行加密存储
  - 前端与后端均进行 HTML 特殊字符清洗，降低 XSS 风险
- 前端交互
  - 标准测试流程中提供联系方式表单
  - 分享流程中提供“提交回答者联系方式”入口

章节来源
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L43-L52)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L31-L40)
- [server/controllers/testController.js](file://server/controllers/testController.js#L47-L88)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L545-L607)
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L57)
- [public/index.html](file://public/index.html#L375-L393)
- [public/script.js](file://public/script.js#L1729-L1777)
- [public/share.html](file://public/share.html#L348-L1210)

## 架构总览
联系信息从用户侧提交到服务端，经过参数校验、敏感信息清洗、加密存储，同时可选地与测试结果建立关联。管理员可通过后台接口查询、分页、搜索与统计。

```mermaid
sequenceDiagram
participant U as "用户浏览器"
participant FE as "前端页面<br/>index.html/script.js"
participant RT as "路由<br/>testRoutes.js"
participant TC as "控制器<br/>testController.js"
participant DB as "数据库<br/>contacts 表"
participant ENC as "加密工具<br/>encryption.js"
U->>FE : 打开页面并填写联系方式
FE->>RT : POST /api/contact
RT->>TC : 参数校验与限流
TC->>ENC : 清洗并加密 contact_info/contact_note
TC->>DB : INSERT contacts (含可选 test_result_id)
DB-->>TC : 插入成功
TC-->>FE : 返回成功响应
FE-->>U : 显示提交成功
```

图表来源
- [public/index.html](file://public/index.html#L375-L393)
- [public/script.js](file://public/script.js#L1729-L1777)
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L31-L40)
- [server/controllers/testController.js](file://server/controllers/testController.js#L47-L88)
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L57)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L43-L52)

## 详细组件分析

### 数据模型与字段定义
- 字段说明
  - id：UUID 主键
  - test_result_id：可空，关联 test_results.id
  - contact_method：字符串，如 email、wechat、qq、telegram 等
  - contact_info：字符串，加密存储的联系方式
  - contact_note：可空，加密存储的备注
  - user_ip：提交者的 IP
  - created_at：记录创建时间，默认当前时间
- 约束与索引
  - 外键约束：test_result_id -> test_results(id)
  - 索引：test_result_id、created_at、contact_info

```mermaid
erDiagram
CONTACTS {
text id PK
text test_result_id FK
text contact_method
text contact_info
text contact_note
text user_ip
datetime created_at
}
TEST_RESULTS {
text id PK
}
CONTACTS }o--|| TEST_RESULTS : "关联"
```

图表来源
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L43-L52)

章节来源
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L43-L52)

### 验证规则与数据格式要求
- 路由层参数校验
  - method：字符串，长度 1~50
  - info：字符串，长度 1~200
  - note：可选，字符串，最大长度 500
  - testResults：可选，对象（仅在提交联系方式时附带新测试结果时使用）
- 严格限流
  - /api/contact 采用更严格的限流策略，防止滥用
- 前端校验
  - 必填字段校验（联系方式类型与联系信息）
  - 表单提交前进行本地提示

章节来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L31-L40)
- [public/script.js](file://public/script.js#L1729-L1777)
- [public/index.html](file://public/index.html#L375-L393)

### 隐私保护措施
- 加密存储
  - 使用 AES-256-GCM 对 contact_info 与 contact_note 进行加密
  - 解密采用安全解密函数，异常时回退原值
- 敏感信息清洗
  - 在控制器中对 info、note 等字段进行 HTML 特殊字符清洗，降低 XSS 风险
- 管理端展示
  - 管理端查询接口返回时对敏感字段进行解密展示

章节来源
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L57)
- [server/controllers/testController.js](file://server/controllers/testController.js#L60-L64)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L568-L582)

### CRUD 操作示例

#### 提交联系方式（标准测试）
- 请求路径：POST /api/contact
- 请求体字段
  - method：联系方式类型（必填）
  - info：联系信息（必填）
  - note：备注（可选）
  - testResults：测试结果对象（可选，若提供则会同时插入一条测试结果记录）
- 成功响应：返回 success 与 contactId
- 失败响应：根据错误类型返回相应错误码与消息

```mermaid
sequenceDiagram
participant FE as "前端<br/>script.js"
participant RT as "路由<br/>testRoutes.js"
participant TC as "控制器<br/>testController.js"
participant ENC as "加密工具<br/>encryption.js"
participant DB as "数据库<br/>contacts 表"
FE->>RT : POST /api/contact {method, info, note?, testResults?}
RT->>TC : 校验与限流
TC->>ENC : 清洗并加密 info/note
alt 提供 testResults
TC->>DB : INSERT test_results
end
TC->>DB : INSERT contacts (含可选 test_result_id)
DB-->>TC : OK
TC-->>FE : {success, contactId}
```

图表来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L31-L40)
- [server/controllers/testController.js](file://server/controllers/testController.js#L47-L88)
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L57)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L43-L52)

章节来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L31-L40)
- [server/controllers/testController.js](file://server/controllers/testController.js#L47-L88)
- [public/script.js](file://public/script.js#L1729-L1777)

#### 查询联系信息（管理端）
- 请求路径：GET /api/admin/contacts
- 查询参数
  - page：页码（默认 1）
  - limit：每页条数（默认 20）
  - search：关键词（按 contact_info 或 contact_method 模糊匹配）
  - dateFrom/dateTo：日期范围
- 响应字段
  - contacts：联系信息数组（包含 user_id、contact_method、contact_info、contact_note、ip_address、created_at）
  - pagination：分页信息
  - stats：总量、今日量、本周量、本月量

```mermaid
sequenceDiagram
participant Admin as "管理端页面"
participant RT as "路由<br/>testRoutes.js"
participant AC as "控制器<br/>adminController.js"
participant DB as "数据库<br/>contacts 表"
participant ENC as "加密工具<br/>encryption.js"
Admin->>RT : GET /api/admin/contacts?page&limit&search&dateFrom&dateTo
RT->>AC : 参数解析与校验
AC->>DB : 查询 contacts 并统计
DB-->>AC : 结果集
AC->>ENC : 解密 contact_info/contact_note
AC-->>Admin : {contacts, pagination, stats}
```

图表来源
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L545-L607)
- [server/utils/encryption.js](file://server/utils/encryption.js#L42-L51)

章节来源
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L545-L607)

### 重复联系信息与去重策略
- 当前实现
  - contacts 表未设置唯一约束，因此允许重复联系信息入库
  - 管理端查询支持按关键词与日期范围检索，便于人工识别与清理
- 建议的去重策略
  - 在业务层引入去重逻辑：基于 contact_method 与 contact_info 的组合进行去重判断
  - 可考虑在数据库层面增加唯一索引（需评估业务影响）
  - 导出时提供去重选项，或在导出前进行服务端聚合

章节来源
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L43-L52)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L545-L607)

### 与测试结果的关联关系与查询方法
- 关联关系
  - contacts.test_result_id 可为空，表示该联系信息与某次测试结果无直接关联
  - 若提交联系方式时附带 testResults，则会先插入一条测试结果记录，并将 contacts.test_result_id 指向该记录
- 查询方法
  - 管理端查询接口支持按 test_result_id 进行筛选（通过 where 条件拼接）
  - 可结合日期范围与关键词进行联合查询
- 端到端验证
  - 端到端测试脚本展示了提交测试结果、提交联系方式并校验数据库记录的流程

```mermaid
flowchart TD
Start(["开始"]) --> SubmitTest["提交测试结果"]
SubmitTest --> SubmitContact["提交联系方式可附带 testResults"]
SubmitContact --> InsertTestResult{"是否附带 testResults？"}
InsertTestResult --> |是| InsertTR["插入 test_results 记录"]
InsertTestResult --> |否| SkipTR["跳过插入"]
InsertTR --> InsertC["插入 contacts 记录<br/>并设置 test_result_id"]
SkipTR --> InsertC
InsertC --> Verify["数据库校验查询各表记录"]
Verify --> End(["结束"])
```

图表来源
- [server/controllers/testController.js](file://server/controllers/testController.js#L23-L88)
- [test_share_flow.js](file://test_share_flow.js#L51-L220)

章节来源
- [server/controllers/testController.js](file://server/controllers/testController.js#L23-L88)
- [test_share_flow.js](file://test_share_flow.js#L51-L220)

## 依赖关系分析
- 组件耦合
  - 路由层依赖控制器进行参数校验与业务处理
  - 控制器依赖数据库配置与加密工具
  - 管理端控制器依赖加密工具进行解密展示
- 外部依赖
  - SQLite 数据库（通过 sqlite3）
  - AES-256-GCM 加密算法
  - express-validator 参数校验

```mermaid
graph LR
Routes["testRoutes.js"] --> Controller["testController.js"]
Routes --> AdminController["adminController.js"]
Controller --> DBInit["dbInitService.js"]
AdminController --> DBInit
Controller --> Crypto["encryption.js"]
AdminController --> Crypto
Routes --> ErrorHandler["errorHandler.js"]
```

图表来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L1-L143)
- [server/controllers/testController.js](file://server/controllers/testController.js#L1-L603)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L1-L1088)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L43-L286)
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L57)
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L1-L121)

章节来源
- [server/routes/testRoutes.js](file://server/routes/testRoutes.js#L1-L143)
- [server/controllers/testController.js](file://server/controllers/testController.js#L1-L603)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L1-L1088)
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L43-L286)
- [server/utils/encryption.js](file://server/utils/encryption.js#L1-L57)
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L1-L121)

## 性能考量
- 索引优化
  - 已为 contacts.test_result_id、created_at、contact_info 建立索引，有利于分页、排序与模糊查询
- 查询优化建议
  - 管理端搜索建议限制关键词长度，避免全表扫描
  - 对高频查询可考虑缓存统计结果（如今日/本周/本月量）
- 加密成本
  - 加密与解密为 CPU 密集型操作，建议批量处理与合理缓存

章节来源
- [server/services/dbInitService.js](file://server/services/dbInitService.js#L277-L280)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L584-L606)

## 故障排查指南
- 常见错误与定位
  - 参数校验失败：检查请求体字段与长度限制
  - 限流触发：适当降低提交频率或调整限流策略
  - 加密密钥缺失：确认 DATA_ENCRYPTION_KEY 环境变量配置
  - 数据库约束冲突：检查唯一性与外键约束
- 日志与监控
  - 统一错误处理中间件会记录错误堆栈与请求上下文
  - 管理端接口支持统计信息输出，便于观察趋势

章节来源
- [server/middleware/errorHandler.js](file://server/middleware/errorHandler.js#L58-L121)
- [server/controllers/testController.js](file://server/controllers/testController.js#L50-L54)
- [server/controllers/adminController.js](file://server/controllers/adminController.js#L584-L606)

## 结论
contacts 表在本项目中承担了收集用户联系方式与可选测试结果关联的核心职责。通过参数校验、敏感信息清洗与 AES-256-GCM 加密，有效保障了数据安全与合规。管理端提供了完善的查询、分页与统计能力。建议在未来版本中引入去重策略与唯一约束，以进一步提升数据质量与查询效率。

## 附录
- 二维码资源说明
  - 用于分享页面展示对应平台的二维码，支持多种社交平台
  - 文件命名与格式规范详见说明文档

章节来源
- [public/contacts/README.txt](file://public/contacts/README.txt#L1-L26)