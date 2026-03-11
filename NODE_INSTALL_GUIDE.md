# Node.js 安装指南 - Windows系统

## 🚀 方法一：官方安装包（推荐）

### 步骤1：下载Node.js
1. 打开浏览器，访问 Node.js 官网：**https://nodejs.org/**
2. 点击绿色的 **"LTS"** 按钮下载长期支持版本
3. 选择 **Windows Installer (.msi)** 64-bit 版本

### 步骤2：安装Node.js
1. 双击下载的 `.msi` 文件
2. 点击 **"Next"** 继续
3. 接受许可协议，点击 **"Next"**
4. 选择安装路径（建议保持默认），点击 **"Next"**
5. **重要**：确保勾选 **"Add to PATH"** 选项
6. 点击 **"Install"** 开始安装
7. 安装完成后点击 **"Finish"**

### 步骤3：验证安装
1. 按 **Win + R**，输入 `cmd`，按回车
2. 在命令提示符中输入：
   ```bash
   node --version
   ```
3. 如果显示版本号（如 v18.17.0），说明安装成功
4. 再输入：
   ```bash
   npm --version
   ```
5. 如果也显示版本号，说明npm也安装成功

## 🔧 方法二：使用Chocolatey包管理器

### 步骤1：安装Chocolatey
1. 以管理员身份打开PowerShell
2. 执行以下命令：
   ```powershell
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   ```

### 步骤2：使用Chocolatey安装Node.js
```powershell
choco install nodejs
```

## 🛠️ 方法三：使用Winget（Windows 10/11）

如果您使用Windows 10/11，可以使用内置的winget：

```powershell
winget install OpenJS.NodeJS
```

## ❗ 常见问题解决

### 问题1：安装后仍提示"node不是内部或外部命令"

**解决方案**：
1. 重启计算机
2. 或者手动添加到PATH环境变量：
   - 右键"此电脑" → "属性" → "高级系统设置"
   - 点击"环境变量"
   - 在"系统变量"中找到"Path"，点击"编辑"
   - 添加Node.js安装路径（通常是 `C:\Program Files\nodejs\`）

### 问题2：权限问题

**解决方案**：
1. 以管理员身份运行命令提示符或PowerShell
2. 或者修改npm全局安装路径：
   ```bash
   npm config set prefix "C:\Users\%USERNAME%\AppData\Roaming\npm"
   ```

### 问题3：网络问题导致下载失败

**解决方案**：
1. 使用国内镜像源：
   ```bash
   npm config set registry https://registry.npmmirror.com
   ```
2. 或者使用代理（如果有）：
   ```bash
   npm config set proxy http://proxy-server:port
   ```

## 🎯 安装完成后的下一步

安装成功后，请按以下步骤启动项目：

### 1. 打开命令行
- 按 **Win + R**，输入 `cmd` 或 `powershell`
- 或者在项目文件夹中按住 **Shift + 右键**，选择"在此处打开PowerShell窗口"

### 2. 进入项目目录
```bash
cd d:\BDSM
```

### 3. 安装项目依赖
```bash
npm install
```

### 4. 启动服务器
```bash
# 开发模式（推荐，支持自动重启）
npm run dev

# 或者生产模式
npm start
```

### 5. 访问网站
- 打开浏览器
- 访问：**http://localhost:3000**
- 开始使用BDSM喜好测试网站

## 🚨 快速启动脚本

我已经为您创建了一个一键启动脚本 `start.bat`，双击即可自动检查Node.js并启动项目。

## 📞 需要帮助？

如果遇到任何问题，请：
1. 检查Windows版本是否支持
2. 确保有管理员权限
3. 临时关闭杀毒软件
4. 重启计算机后重试

安装完成后，您就可以享受完整的BDSM喜好测试网站了！