# 安装和运行指南

## 🚀 快速开始

### 第一步：安装 Node.js

由于您的系统尚未安装 Node.js，请按以下步骤安装：

#### Windows 系统安装 Node.js

1. **下载 Node.js**
   - 访问官网：https://nodejs.org/
   - 下载 LTS 版本（推荐）
   - 选择 Windows Installer (.msi) 64-bit

2. **安装 Node.js**
   - 双击下载的 .msi 文件
   - 按照安装向导完成安装
   - 确保勾选 "Add to PATH" 选项

3. **验证安装**
   - 打开新的命令提示符或 PowerShell
   - 运行以下命令验证：
   ```bash
   node --version
   npm --version
   ```

### 第二步：安装项目依赖

1. **打开命令行**
   - 按 Win + R，输入 `cmd` 或 `powershell`
   - 或在文件夹中按住 Shift + 右键，选择"在此处打开 PowerShell"

2. **进入项目目录**
   ```bash
   cd d:\BDSM
   ```

3. **安装依赖包**
   ```bash
   npm install
   ```

### 第三步：启动服务器

1. **开发模式启动（推荐）**
   ```bash
   npm run dev
   ```

2. **生产模式启动**
   ```bash
   npm start
   ```

### 第四步：访问网站

- 打开浏览器
- 访问：http://localhost:3000
- 开始使用 BDSM 喜好测试网站

## 🔧 替代方案：使用 Live Server（仅前端）

如果您只想测试前端功能（不包含后端数据保存），可以使用以下方法：

### 方法一：VS Code Live Server 扩展

1. 安装 VS Code
2. 安装 Live Server 扩展
3. 打开 `public` 文件夹
4. 右键 `index.html` → "Open with Live Server"

### 方法二：Python 简单服务器

如果您安装了 Python：

```bash
# Python 3
cd d:\BDSM\public
python -m http.server 8000

# 然后访问 http://localhost:8000
```

### 方法三：直接打开文件

- 直接双击 `d:\BDSM\public\index.html`
- 注意：某些功能可能无法正常工作（如分享、数据保存等）

## 📱 功能测试清单

启动成功后，请测试以下功能：

### ✅ 基础功能
- [ ] 页面正常加载，显示5个喜好瓶子
- [ ] 瓶子动画效果正常
- [ ] 导航菜单可以正常切换

### ✅ 测试功能
- [ ] 点击"开始标准测试"进入问卷
- [ ] 滑块可以正常拖动，显示数值
- [ ] 可以使用"上一题"/"下一题"按钮
- [ ] 完成测试后显示结果页面
- [ ] 瓶子水位根据测试结果正确填充

### ✅ 高级功能
- [ ] 可以创建自定义测试
- [ ] 分享功能生成正确链接
- [ ] 联系方式提交功能
- [ ] 响应式设计在手机上正常显示

## 🛠️ 常见问题解决

### 问题1：npm 命令不存在
**解决方案**：重新安装 Node.js，确保勾选 "Add to PATH"

### 问题2：端口 3000 被占用
**解决方案**：
```bash
# 查找占用端口的进程
netstat -ano | findstr :3000

# 或者修改端口
set PORT=3001 && npm start
```

### 问题3：依赖安装失败
**解决方案**：
```bash
# 清除缓存
npm cache clean --force

# 删除 node_modules 重新安装
rmdir /s node_modules
npm install
```

### 问题4：数据库错误
**解决方案**：
- 确保有写入权限
- 删除 `bdsm_test.db` 文件重新启动

## 🌐 网络访问设置

如果需要让其他设备访问（如手机测试）：

1. **查看本机IP地址**
   ```bash
   ipconfig
   ```

2. **启动服务器时绑定所有接口**
   - 修改 `server.js` 中的监听地址
   - 或设置环境变量：`set HOST=0.0.0.0 && npm start`

3. **防火墙设置**
   - 确保防火墙允许 3000 端口访问
   - Windows 防火墙 → 高级设置 → 入站规则 → 新建规则

4. **访问地址**
   - 其他设备访问：http://你的IP地址:3000

## 📞 技术支持

如果遇到问题，请检查：

1. **Node.js 版本**：确保使用 16.0.0 或更高版本
2. **网络连接**：确保可以访问 npm 仓库
3. **权限问题**：确保有文件读写权限
4. **端口冲突**：确保 3000 端口未被占用

更多问题请参考 README.md 文档或联系技术支持。