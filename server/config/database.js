const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

/**
 * 数据库配置类
 * 处理数据库连接、初始化和基础操作
 */
class DatabaseConfig {
    constructor() {
        this.dbPath = this.resolveDatabasePath();
        this.ensureDatabaseDirectory();
        this.db = null;
    }

    /**
     * 解析数据库路径，支持跨平台兼容
     * @returns {string} 数据库绝对路径
     */
    resolveDatabasePath() {
        const envPath = process.env.DB_NAME;
        // 如果是 Windows 环境且路径看起来像 Linux 绝对路径，则回退到本地路径
        if (process.platform === 'win32' && envPath && envPath.startsWith('/')) {
            console.log(`[数据库] 检测到 Linux 路径配置 "${envPath}"，在 Windows 上回退到本地数据库文件`);
            return path.join(__dirname, '../../bdsm_test.db');
        }
        return envPath || path.join(__dirname, '../../bdsm_test.db');
    }

    /**
     * 确保数据库目录存在
     */
    ensureDatabaseDirectory() {
        const dir = path.dirname(this.dbPath);
        if (!fs.existsSync(dir)) {
            console.log(`[数据库] 创建目录: ${dir}`);
            fs.mkdirSync(dir, { recursive: true });
        }
    }

    /**
     * 连接数据库
     */
    async connect() {
        if (this.db) return this.db;

        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    console.error('❌ 数据库连接失败:', err.message);
                    reject(err);
                } else {
                    console.log('✅ 数据库连接成功:', this.dbPath);
                    resolve(this.db);
                }
            });
        });
    }

    /**
     * 执行 SQL 查询（返回多行）
     */
    async query(sql, params = []) {
        await this.connect();
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    /**
     * 执行 SQL 查询（返回单行）
     */
    async get(sql, params = []) {
        await this.connect();
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    /**
     * 执行 SQL 命令（INSERT/UPDATE/DELETE）
     */
    async run(sql, params = []) {
        await this.connect();
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function(err) {
                if (err) reject(err);
                else resolve({ id: this.lastID, changes: this.changes });
            });
        });
    }

    /**
     * 关闭数据库连接
     */
    async close() {
        if (!this.db) return;
        return new Promise((resolve, reject) => {
            this.db.close((err) => {
                if (err) reject(err);
                else {
                    this.db = null;
                    resolve();
                }
            });
        });
    }
}

module.exports = new DatabaseConfig();
