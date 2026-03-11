@echo off
chcp 65001 >nul
echo ========================================
echo    BDSM 喜好测试网站启动脚本
echo ========================================
echo.

REM 检查 Node.js 是否安装
echo [信息] 正在检查 Node.js 安装状态...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js 安装
    echo.
    echo 请按以下步骤安装 Node.js：
    echo.
    echo 方法1 - 官方安装包（推荐）：
    echo 1. 访问 https://nodejs.org/
    echo 2. 点击绿色的 "LTS" 按钮下载
    echo 3. 双击 .msi 文件安装
    echo 4. 确保勾选 "Add to PATH" 选项
    echo 5. 重启计算机后重新运行此脚本
    echo.
    echo 方法2 - 使用 Winget（Windows 10/11）：
    echo 1. 以管理员身份打开 PowerShell
    echo 2. 运行：winget install OpenJS.NodeJS
    echo 3. 重启计算机后重新运行此脚本
    echo.
    echo 详细安装指南请查看：NODE_INSTALL_GUIDE.md
    echo.
    echo 按任意键打开安装指南...
    pause >nul
    start NODE_INSTALL_GUIDE.md
    exit /b 1
)

echo [信息] Node.js 已安装
node --version

REM 检查是否已安装依赖
if not exist "node_modules" (
    echo.
    echo [信息] 首次运行，正在安装依赖包...
    echo 这可能需要几分钟时间，请耐心等待...
    echo.
    npm install
    if %errorlevel% neq 0 (
        echo [错误] 依赖安装失败
        pause
        exit /b 1
    )
    echo [成功] 依赖安装完成
)

echo.
echo [信息] 正在启动服务器...
echo.
echo 启动成功后请访问: http://localhost:3000
echo 按 Ctrl+C 可停止服务器
echo.

REM 启动服务器
npm start

pause