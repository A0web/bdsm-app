# Node.js 自动安装脚本 - PowerShell版本
# 适用于 Windows 10/11 系统

param(
    [switch]$Force,
    [switch]$Help
)

# 显示帮助信息
if ($Help) {
    Write-Host @"
Node.js 自动安装脚本

用法:
  .\install-nodejs.ps1          # 检查并安装 Node.js
  .\install-nodejs.ps1 -Force   # 强制重新安装
  .\install-nodejs.ps1 -Help    # 显示此帮助信息

功能:
- 自动检测 Node.js 安装状态
- 使用 Winget 自动安装 Node.js
- 验证安装结果
- 自动启动项目

"@
    exit 0
}

# 设置控制台编码
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    BDSM 喜好测试网站 - Node.js 安装器" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查是否以管理员身份运行
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")

if (-not $isAdmin) {
    Write-Host "[警告] 建议以管理员身份运行此脚本以获得最佳体验" -ForegroundColor Yellow
    Write-Host "正在尝试以普通用户权限继续..." -ForegroundColor Yellow
    Write-Host ""
}

# 检查当前 Node.js 安装状态
Write-Host "[信息] 正在检查 Node.js 安装状态..." -ForegroundColor Green

try {
    $nodeVersion = node --version 2>$null
    if ($nodeVersion -and -not $Force) {
        Write-Host "[成功] Node.js 已安装，版本: $nodeVersion" -ForegroundColor Green
        Write-Host "[信息] 如需重新安装，请使用 -Force 参数" -ForegroundColor Yellow
        
        # 直接启动项目
        Write-Host ""
        Write-Host "[信息] 正在启动项目..." -ForegroundColor Green
        & ".\start.bat"
        exit 0
    }
} catch {
    # Node.js 未安装，继续安装流程
}

Write-Host "[信息] Node.js 未安装或需要重新安装" -ForegroundColor Yellow
Write-Host ""

# 检查 Winget 可用性
Write-Host "[信息] 正在检查 Winget 包管理器..." -ForegroundColor Green

try {
    $wingetVersion = winget --version 2>$null
    if ($wingetVersion) {
        Write-Host "[成功] Winget 可用，版本: $wingetVersion" -ForegroundColor Green
        
        # 使用 Winget 安装 Node.js
        Write-Host ""
        Write-Host "[信息] 正在使用 Winget 安装 Node.js..." -ForegroundColor Green
        Write-Host "[提示] 这可能需要几分钟时间，请耐心等待..." -ForegroundColor Yellow
        
        try {
            winget install OpenJS.NodeJS --accept-package-agreements --accept-source-agreements
            
            Write-Host ""
            Write-Host "[成功] Node.js 安装完成！" -ForegroundColor Green
            Write-Host "[信息] 正在验证安装..." -ForegroundColor Green
            
            # 刷新环境变量
            $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
            
            # 验证安装
            Start-Sleep -Seconds 3
            try {
                $newNodeVersion = node --version 2>$null
                if ($newNodeVersion) {
                    Write-Host "[成功] Node.js 安装验证通过，版本: $newNodeVersion" -ForegroundColor Green
                    
                    # 启动项目
                    Write-Host ""
                    Write-Host "[信息] 正在启动项目..." -ForegroundColor Green
                    & ".\start.bat"
                } else {
                    Write-Host "[警告] 安装完成但验证失败，请重启计算机后重试" -ForegroundColor Yellow
                    Write-Host "[信息] 或者手动运行: start.bat" -ForegroundColor Yellow
                }
            } catch {
                Write-Host "[警告] 安装完成但验证失败，请重启计算机后重试" -ForegroundColor Yellow
            }
            
        } catch {
            Write-Host "[错误] Winget 安装失败: $($_.Exception.Message)" -ForegroundColor Red
            Write-Host "[信息] 请尝试手动安装方法" -ForegroundColor Yellow
        }
        
    } else {
        throw "Winget 不可用"
    }
    
} catch {
    Write-Host "[警告] Winget 不可用，请使用手动安装方法" -ForegroundColor Yellow
    Write-Host ""
    
    # 提供手动安装指导
    Write-Host "请按以下步骤手动安装 Node.js：" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "方法1 - 官方安装包（推荐）：" -ForegroundColor White
    Write-Host "1. 访问 https://nodejs.org/" -ForegroundColor Gray
    Write-Host "2. 点击绿色的 'LTS' 按钮下载" -ForegroundColor Gray
    Write-Host "3. 双击 .msi 文件安装" -ForegroundColor Gray
    Write-Host "4. 确保勾选 'Add to PATH' 选项" -ForegroundColor Gray
    Write-Host "5. 重启计算机后运行 start.bat" -ForegroundColor Gray
    Write-Host ""
    
    Write-Host "方法2 - 使用 Chocolatey：" -ForegroundColor White
    Write-Host "1. 以管理员身份打开 PowerShell" -ForegroundColor Gray
    Write-Host "2. 安装 Chocolatey（如果未安装）" -ForegroundColor Gray
    Write-Host "3. 运行：choco install nodejs" -ForegroundColor Gray
    Write-Host ""
    
    # 询问是否打开官网
    $openWebsite = Read-Host "是否现在打开 Node.js 官网下载页面？(y/N)"
    if ($openWebsite -eq 'y' -or $openWebsite -eq 'Y') {
        Start-Process "https://nodejs.org/"
    }
    
    # 打开安装指南
    Write-Host ""
    Write-Host "[信息] 正在打开详细安装指南..." -ForegroundColor Green
    Start-Process "NODE_INSTALL_GUIDE.md"
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "感谢使用 BDSM 喜好测试网站！" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "按任意键退出..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")