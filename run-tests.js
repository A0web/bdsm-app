#!/usr/bin/env node

/**
 * 自动化测试运行脚本
 * 启动服务器并运行 E2E 测试
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('\n🚀 BDSM 测试平台 - E2E 测试套件\n');

// 配置
const SERVER_PORT = process.env.TEST_PORT || '3001';
const TEST_TIMEOUT = parseInt(process.env.TEST_TIMEOUT) || 60000;

// 环境变量
const env = {
  ...process.env,
  NODE_ENV: 'test',
  PORT: SERVER_PORT
};

let serverProcess = null;
let testProcess = null;

// 启动服务器
function startServer() {
  return new Promise((resolve, reject) => {
    console.log(`📦 启动测试服务器 (端口 ${SERVER_PORT})...`);
    
    serverProcess = spawn('node', ['server.js'], {
      env,
      shell: true
    });

    serverProcess.stdout.on('data', (data) => {
      const output = data.toString();
      if (output.includes('服务器启动成功') || output.includes('listening')) {
        console.log('✅ 服务器已启动\n');
        resolve();
      }
    });

    serverProcess.stderr.on('data', (data) => {
      console.error(`[服务器错误] ${data}`);
    });

    serverProcess.on('error', (err) => {
      reject(new Error(`启动服务器失败：${err.message}`));
    });

    // 超时保护
    setTimeout(() => {
      reject(new Error('启动服务器超时'));
    }, 10000);
  });
}

// 运行测试
function runTests() {
  return new Promise((resolve, reject) => {
    console.log('🧪 运行 Playwright 测试...\n');
    
    testProcess = spawn('npx', ['playwright', 'test'], {
      env,
      shell: true,
      stdio: 'inherit'
    });

    testProcess.on('close', (code) => {
      if (code === 0) {
        resolve(code);
      } else {
        reject(new Error(`测试失败，退出码：${code}`));
      }
    });
  });
}

// 停止服务器
function stopServer() {
  return new Promise((resolve) => {
    console.log('\n🛑 停止测试服务器...');
    
    if (serverProcess) {
      serverProcess.kill('SIGTERM');
      
      serverProcess.on('close', () => {
        console.log('✅ 服务器已停止\n');
        resolve();
      });
    } else {
      resolve();
    }
  });
}

// 主流程
async function main() {
  try {
    // 启动服务器
    await startServer();
    
    // 运行测试
    await runTests();
    
    console.log('\n✨ 所有测试通过！\n');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    process.exit(1);
  } finally {
    // 清理
    await stopServer();
  }
}

// 优雅退出
process.on('SIGINT', async () => {
  console.log('\n⚠️  收到中断信号，正在清理...');
  await stopServer();
  process.exit(130);
});

process.on('SIGTERM', async () => {
  console.log('\n⚠️  收到终止信号，正在清理...');
  await stopServer();
  process.exit(143);
});

// 运行
main().catch((err) => {
  console.error('未捕获的错误:', err);
  process.exit(1);
});
