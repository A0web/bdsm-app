/**
 * 数据库配置模块
 * 提供SQLite数据库连接和初始化功能
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class DatabaseConfig {
    constructor() {
        this.db = null;
        this.dbPath = process.env.DB_NAME || path.join(__dirname, '../../bdsm_test.db');
    }

    /**
     * 初始化数据库连接
     */
    async connect() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    console.error('❌ 数据库连接失败:', err.message);
                    reject(err);
                    return;
                }
                console.log('✅ SQLite数据库连接成功');
                
                // 启用外键约束
                this.db.run('PRAGMA foreign_keys = ON', (err) => {
                    if (err) {
                        console.error('⚠️  启用外键约束失败:', err.message);
                    }
                });
                
                resolve(this.db);
            });
        });
    }

    /**
     * 获取数据库实例
     */
    getDB() {
        if (!this.db) {
            throw new Error('数据库未初始化，请先调用 connect()');
        }
        return this.db;
    }

    /**
     * 关闭数据库连接
     */
    async close() {
        if (this.db) {
            return new Promise((resolve, reject) => {
                this.db.close((err) => {
                    if (err) {
                        console.error('❌ 关闭数据库连接失败:', err.message);
                        reject(err);
                        return;
                    }
                    console.log('✅ 数据库连接已关闭');
                    resolve();
                });
            });
        }
    }

    /**
     * 执行查询（带参数绑定）
     */
    async query(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(rows);
            });
        });
    }

    /**
     * 执行单行查询
     */
    async get(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(row);
            });
        });
    }

    /**
     * 执行写入操作
     */
    async run(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function(err) {
                if (err) {
                    reject(err);
                    return;
                }
                resolve({ 
                    lastID: this.lastID, 
                    changes: this.changes 
                });
            });
        });
    }

    /**
     * 开始事务
     */
    async beginTransaction() {
        return new Promise((resolve, reject) => {
            this.db.run('BEGIN TRANSACTION', (err) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve({
                    commit: () => new Promise((res, rej) => {
                        this.db.run('COMMIT', (e) => e ? rej(e) : res());
                    }),
                    rollback: () => new Promise((res, rej) => {
                        this.db.run('ROLLBACK', (e) => e ? rej(e) : res());
                    })
                });
            });
        });
    }

    /**
     * 执行原始SQL（用于索引创建等）
     */
    async exec(sql) {
        return new Promise((resolve, reject) => {
            this.db.exec(sql, (err) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve();
            });
        });
    }
}

// 导出单例
const dbConfig = new DatabaseConfig();
module.exports = dbConfig;
