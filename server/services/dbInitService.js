/**
 * 数据库初始化服务
 * 处理表结构创建、索引优化及默认数据初始化
 */

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const dbConfig = require('../config/database');
const logger = require('../middleware/logger');

class DbInitService {
    /**
     * 初始化数据库
     */
    async initialize() {
        try {
            await this.createTables();
            await this.ensureAuditColumns();
            await this.createIndexes();
            await this.initializeDefaultData();
            logger.info('数据库初始化完成');
        } catch (error) {
            logger.error('数据库初始化失败:', error);
            throw error;
        }
    }

    /**
     * 创建数据库表
     */
    async createTables() {
        const tables = [
            // 测试结果表
            `CREATE TABLE IF NOT EXISTS test_results (
                id TEXT PRIMARY KEY,
                user_ip TEXT,
                results TEXT NOT NULL,
                test_type TEXT DEFAULT 'standard',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // 联系方式表
            `CREATE TABLE IF NOT EXISTS contacts (
                id TEXT PRIMARY KEY,
                test_result_id TEXT,
                contact_method TEXT NOT NULL,
                contact_info TEXT NOT NULL,
                contact_note TEXT,
                user_ip TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (test_result_id) REFERENCES test_results (id)
            )`,
            
            // 自定义测试表
            `CREATE TABLE IF NOT EXISTS custom_tests (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT NOT NULL,
                questions TEXT NOT NULL,
                creator_ip TEXT,
                is_public BOOLEAN DEFAULT 0,
                audit_status TEXT DEFAULT 'pending',
                review_code TEXT UNIQUE,
                review_last_submit_at DATETIME,
                review_submit_count INTEGER DEFAULT 0,
                review_last_editor_ip TEXT,
                auditor_id TEXT,
                audited_at DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // 分享记录表
            `CREATE TABLE IF NOT EXISTS share_records (
                id TEXT PRIMARY KEY,
                test_result_id TEXT,
                share_url TEXT NOT NULL,
                access_count INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (test_result_id) REFERENCES test_results (id)
            )`,
            
            // 访问日志表
            `CREATE TABLE IF NOT EXISTS access_logs (
                id TEXT PRIMARY KEY,
                user_ip TEXT,
                user_agent TEXT,
                request_path TEXT,
                request_method TEXT,
                response_status INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // 管理员表
            `CREATE TABLE IF NOT EXISTS admins (
                id TEXT PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                email TEXT,
                role TEXT DEFAULT 'admin',
                is_active BOOLEAN DEFAULT 1,
                last_login DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // 瓶子类别表
            `CREATE TABLE IF NOT EXISTS bottle_categories (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT,
                color TEXT DEFAULT '#8B5CF6',
                icon TEXT,
                sort_order INTEGER DEFAULT 0,
                is_active BOOLEAN DEFAULT 1,
                created_by TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (created_by) REFERENCES admins (id)
            )`,
            
            // 瓶子子项表
            `CREATE TABLE IF NOT EXISTS bottle_sub_items (
                id TEXT PRIMARY KEY,
                category_id TEXT NOT NULL,
                name TEXT NOT NULL,
                description TEXT,
                sort_order INTEGER DEFAULT 0,
                is_active BOOLEAN DEFAULT 1,
                created_by TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (category_id) REFERENCES bottle_categories (id) ON DELETE CASCADE,
                FOREIGN KEY (created_by) REFERENCES admins (id)
            )`,
            
            // 题库表
            `CREATE TABLE IF NOT EXISTS question_bank (
                id TEXT PRIMARY KEY,
                category_id TEXT,
                question_text TEXT NOT NULL,
                question_type TEXT DEFAULT 'rating',
                options TEXT,
                correct_answer TEXT,
                difficulty_level INTEGER DEFAULT 1,
                tags TEXT,
                is_active BOOLEAN DEFAULT 1,
                created_by TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (category_id) REFERENCES bottle_categories (id),
                FOREIGN KEY (created_by) REFERENCES admins (id)
            )`,
            
            // 用户子项评分表
            `CREATE TABLE IF NOT EXISTS user_sub_item_ratings (
                id TEXT PRIMARY KEY,
                test_result_id TEXT,
                category_id TEXT NOT NULL,
                sub_item_id TEXT NOT NULL,
                rating_value INTEGER NOT NULL,
                user_ip TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (test_result_id) REFERENCES test_results (id),
                FOREIGN KEY (category_id) REFERENCES bottle_categories (id),
                FOREIGN KEY (sub_item_id) REFERENCES bottle_sub_items (id)
            )`,

            // 分享自定义测试表
            `CREATE TABLE IF NOT EXISTS shared_custom_tests (
                id TEXT PRIMARY KEY,
                custom_test_id TEXT NOT NULL,
                share_code TEXT UNIQUE NOT NULL,
                share_url TEXT NOT NULL,
                creator_name TEXT,
                creator_contact TEXT,
                watermark_enabled BOOLEAN DEFAULT 1,
                watermark_text TEXT,
                max_responses INTEGER DEFAULT 0,
                current_responses INTEGER DEFAULT 0,
                expires_at DATETIME,
                is_active BOOLEAN DEFAULT 1,
                audit_status TEXT DEFAULT 'pending',
                auditor_id TEXT,
                audited_at DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (custom_test_id) REFERENCES custom_tests (id)
            )`,

            // 自定义测试回答表
            `CREATE TABLE IF NOT EXISTS custom_test_responses (
                id TEXT PRIMARY KEY,
                shared_test_id TEXT NOT NULL,
                answers TEXT NOT NULL,
                respondent_ip TEXT,
                respondent_user_agent TEXT,
                completion_time INTEGER,
                audit_status TEXT DEFAULT 'pending',
                auditor_id TEXT,
                audited_at DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (shared_test_id) REFERENCES shared_custom_tests (id)
            )`,

            // 回答者联系方式表
            `CREATE TABLE IF NOT EXISTS responder_contacts (
                id TEXT PRIMARY KEY,
                response_id TEXT NOT NULL,
                contact_method TEXT NOT NULL,
                contact_info TEXT NOT NULL,
                nickname TEXT,
                note TEXT,
                ip_address TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (response_id) REFERENCES custom_test_responses (id) ON DELETE CASCADE
            )`,

            // API访问频率限制表（防爆破）
            `CREATE TABLE IF NOT EXISTS rate_limit_records (
                id TEXT PRIMARY KEY,
                user_ip TEXT NOT NULL,
                request_path TEXT NOT NULL,
                request_method TEXT,
                request_count INTEGER DEFAULT 1,
                window_start DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_request_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                is_blocked BOOLEAN DEFAULT 0,
                block_expires_at DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,

            // 验证码记录表
            `CREATE TABLE IF NOT EXISTS verification_codes (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL,
                code TEXT NOT NULL,
                code_type TEXT DEFAULT 'share',
                usage_count INTEGER DEFAULT 0,
                max_usage INTEGER DEFAULT 1,
                expires_at DATETIME NOT NULL,
                is_used BOOLEAN DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,

            // 管理员审计日志表
            `CREATE TABLE IF NOT EXISTS admin_audit_logs (
                id TEXT PRIMARY KEY,
                admin_id TEXT,
                admin_username TEXT NOT NULL,
                action TEXT NOT NULL,
                resource_type TEXT,
                resource_id TEXT,
                details TEXT,
                ip_address TEXT,
                user_agent TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (admin_id) REFERENCES admins (id)
            )`,

            // 管理员登录日志表
            `CREATE TABLE IF NOT EXISTS admin_login_logs (
                id TEXT PRIMARY KEY,
                admin_id TEXT,
                admin_username TEXT NOT NULL,
                success BOOLEAN DEFAULT 0,
                ip_address TEXT,
                user_agent TEXT,
                reason TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (admin_id) REFERENCES admins (id)
            )`
        ];

        for (const sql of tables) {
            await dbConfig.run(sql);
        }
    }

    async ensureAuditColumns() {
        const tableColumnMap = {
            custom_tests: [
                { name: 'audit_status', ddl: `ALTER TABLE custom_tests ADD COLUMN audit_status TEXT DEFAULT 'pending'` },
                { name: 'review_code', ddl: 'ALTER TABLE custom_tests ADD COLUMN review_code TEXT' },
                { name: 'review_last_submit_at', ddl: 'ALTER TABLE custom_tests ADD COLUMN review_last_submit_at DATETIME' },
                { name: 'review_submit_count', ddl: 'ALTER TABLE custom_tests ADD COLUMN review_submit_count INTEGER DEFAULT 0' },
                { name: 'review_last_editor_ip', ddl: 'ALTER TABLE custom_tests ADD COLUMN review_last_editor_ip TEXT' },
                { name: 'auditor_id', ddl: 'ALTER TABLE custom_tests ADD COLUMN auditor_id TEXT' },
                { name: 'audited_at', ddl: 'ALTER TABLE custom_tests ADD COLUMN audited_at DATETIME' }
            ],
            shared_custom_tests: [
                { name: 'audit_status', ddl: `ALTER TABLE shared_custom_tests ADD COLUMN audit_status TEXT DEFAULT 'pending'` },
                { name: 'auditor_id', ddl: 'ALTER TABLE shared_custom_tests ADD COLUMN auditor_id TEXT' },
                { name: 'audited_at', ddl: 'ALTER TABLE shared_custom_tests ADD COLUMN audited_at DATETIME' }
            ],
            custom_test_responses: [
                { name: 'audit_status', ddl: `ALTER TABLE custom_test_responses ADD COLUMN audit_status TEXT DEFAULT 'pending'` },
                { name: 'auditor_id', ddl: 'ALTER TABLE custom_test_responses ADD COLUMN auditor_id TEXT' },
                { name: 'audited_at', ddl: 'ALTER TABLE custom_test_responses ADD COLUMN audited_at DATETIME' }
            ]
        };

        for (const [tableName, columns] of Object.entries(tableColumnMap)) {
            const existing = await dbConfig.query(`PRAGMA table_info(${tableName})`);
            const existingColumnNames = new Set(existing.map((item) => item.name));
            for (const column of columns) {
                if (existingColumnNames.has(column.name)) {
                    continue;
                }
                await dbConfig.run(column.ddl);
            }
        }
    }

    /**
     * 创建索引
     */
    async createIndexes() {
        const indexes = [
            // 测试结果表索引
            `CREATE INDEX IF NOT EXISTS idx_test_results_user_ip ON test_results(user_ip)`,
            `CREATE INDEX IF NOT EXISTS idx_test_results_created_at ON test_results(created_at)`,
            `CREATE INDEX IF NOT EXISTS idx_test_results_test_type ON test_results(test_type)`,

            // 联系方式表索引
            `CREATE INDEX IF NOT EXISTS idx_contacts_test_result_id ON contacts(test_result_id)`,
            `CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts(created_at)`,
            `CREATE INDEX IF NOT EXISTS idx_contacts_contact_info ON contacts(contact_info)`,

            // 自定义测试表索引
            `CREATE INDEX IF NOT EXISTS idx_custom_tests_name ON custom_tests(name)`,
            `CREATE INDEX IF NOT EXISTS idx_custom_tests_is_public ON custom_tests(is_public)`,
            `CREATE INDEX IF NOT EXISTS idx_custom_tests_audit_status ON custom_tests(audit_status)`,
            `CREATE INDEX IF NOT EXISTS idx_custom_tests_review_code ON custom_tests(review_code)`,
            `CREATE INDEX IF NOT EXISTS idx_custom_tests_created_at ON custom_tests(created_at)`,

            // 访问日志表索引
            `CREATE INDEX IF NOT EXISTS idx_access_logs_user_ip ON access_logs(user_ip)`,
            `CREATE INDEX IF NOT EXISTS idx_access_logs_created_at ON access_logs(created_at)`,
            `CREATE INDEX IF NOT EXISTS idx_access_logs_request_path ON access_logs(request_path)`,

            // 管理员表索引
            `CREATE INDEX IF NOT EXISTS idx_admins_username ON admins(username)`,
            `CREATE INDEX IF NOT EXISTS idx_admins_role ON admins(role)`,

            // 瓶子类别表索引
            `CREATE INDEX IF NOT EXISTS idx_bottle_categories_sort_order ON bottle_categories(sort_order)`,
            `CREATE INDEX IF NOT EXISTS idx_bottle_categories_is_active ON bottle_categories(is_active)`,

            // 瓶子子项表索引
            `CREATE INDEX IF NOT EXISTS idx_bottle_sub_items_category_id ON bottle_sub_items(category_id)`,
            `CREATE INDEX IF NOT EXISTS idx_bottle_sub_items_is_active ON bottle_sub_items(is_active)`,

            // 题库表索引
            `CREATE INDEX IF NOT EXISTS idx_question_bank_category_id ON question_bank(category_id)`,
            `CREATE INDEX IF NOT EXISTS idx_question_bank_is_active ON question_bank(is_active)`,
            `CREATE INDEX IF NOT EXISTS idx_question_bank_difficulty ON question_bank(difficulty_level)`,

            // 用户子项评分表索引
            `CREATE INDEX IF NOT EXISTS idx_user_sub_item_ratings_test_result_id ON user_sub_item_ratings(test_result_id)`,
            `CREATE INDEX IF NOT EXISTS idx_user_sub_item_ratings_category_id ON user_sub_item_ratings(category_id)`,
            `CREATE INDEX IF NOT EXISTS idx_user_sub_item_ratings_sub_item_id ON user_sub_item_ratings(sub_item_id)`,

            // 分享自定义测试表索引
            `CREATE INDEX IF NOT EXISTS idx_shared_custom_tests_share_code ON shared_custom_tests(share_code)`,
            `CREATE INDEX IF NOT EXISTS idx_shared_custom_tests_custom_test_id ON shared_custom_tests(custom_test_id)`,
            `CREATE INDEX IF NOT EXISTS idx_shared_custom_tests_is_active ON shared_custom_tests(is_active)`,
            `CREATE INDEX IF NOT EXISTS idx_shared_custom_tests_audit_status ON shared_custom_tests(audit_status)`,

            // 自定义测试回答表索引
            `CREATE INDEX IF NOT EXISTS idx_custom_test_responses_shared_test_id ON custom_test_responses(shared_test_id)`,
            `CREATE INDEX IF NOT EXISTS idx_custom_test_responses_audit_status ON custom_test_responses(audit_status)`,
            `CREATE INDEX IF NOT EXISTS idx_custom_test_responses_created_at ON custom_test_responses(created_at)`,

            // 回答者联系方式表索引
            `CREATE INDEX IF NOT EXISTS idx_responder_contacts_response_id ON responder_contacts(response_id)`,

            // API访问频率限制表索引
            `CREATE INDEX IF NOT EXISTS idx_rate_limit_records_user_ip ON rate_limit_records(user_ip)`,
            `CREATE INDEX IF NOT EXISTS idx_rate_limit_records_window_start ON rate_limit_records(window_start)`,

            // 验证码记录表索引
            `CREATE INDEX IF NOT EXISTS idx_verification_codes_email ON verification_codes(email)`,
            `CREATE INDEX IF NOT EXISTS idx_verification_codes_code ON verification_codes(code)`,
            `CREATE INDEX IF NOT EXISTS idx_verification_codes_expires_at ON verification_codes(expires_at)`,

            // 审计日志表索引
            `CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_admin_id ON admin_audit_logs(admin_id)`,
            `CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_action ON admin_audit_logs(action)`,
            `CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_resource_type ON admin_audit_logs(resource_type)`,
            `CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created_at ON admin_audit_logs(created_at)`,

            // 登录日志表索引
            `CREATE INDEX IF NOT EXISTS idx_admin_login_logs_admin_id ON admin_login_logs(admin_id)`,
            `CREATE INDEX IF NOT EXISTS idx_admin_login_logs_success ON admin_login_logs(success)`,
            `CREATE INDEX IF NOT EXISTS idx_admin_login_logs_created_at ON admin_login_logs(created_at)`
        ];

        for (const sql of indexes) {
            try {
                await dbConfig.run(sql);
            } catch (error) {
                logger.warn(`索引创建失败: ${sql}`, error.message);
            }
        }
    }

    /**
     * 初始化默认数据
     */
    async initializeDefaultData() {
        // 1. 初始化默认管理员
        const adminCount = await dbConfig.get('SELECT COUNT(*) as count FROM admins');
        if (adminCount.count === 0) {
            const crypto = require('crypto');
            const defaultPassword = 'admin123';  // 默认密码，请在生产环境中修改
            const hashedPassword = await bcrypt.hash(defaultPassword, 10);
            const adminId = uuidv4();
            
            await dbConfig.run(
                'INSERT INTO admins (id, username, password_hash, email, role) VALUES (?, ?, ?, ?, ?)',
                [adminId, 'admin', hashedPassword, 'admin@bdsm-test.com', 'super_admin']
            );
            
            console.log('\n' + '='.repeat(60));
            console.log('✅ 默认管理员账户创建成功');
            console.log(`   用户名: admin`);
            console.log(`   密码: ${defaultPassword}`);
            console.log('⚠️  请保存以上信息，首次登录后请立即修改密码！');
            console.log('='.repeat(60) + '\n');
        }

        // 2. 初始化默认瓶子类别
        const categoryCount = await dbConfig.get('SELECT COUNT(*) as count FROM bottle_categories');
        if (categoryCount.count === 0) {
            const defaultCategories = [
                { name: '束缚', description: '各种束缚相关的性癖', color: '#8B5CF6', icon: '🔗' },
                { name: '调教', description: '调教相关的性癖', color: '#EF4444', icon: '🎯' },
                { name: '支配', description: '支配与被支配相关的性癖', color: '#F59E0B', icon: '👑' },
                { name: '服从', description: '服从相关的性癖', color: '#10B981', icon: '🙇' },
                { name: '疼痛', description: '疼痛相关的性癖', color: '#DC2626', icon: '⚡' },
                { name: '羞辱', description: '羞辱相关的性癖', color: '#7C3AED', icon: '😳' },
                { name: '物恋', description: '物品恋物相关的性癖', color: '#059669', icon: '🎀' },
                { name: '角色扮演', description: '角色扮演相关的性癖', color: '#DB2777', icon: '🎭' }
            ];

            const defaultSubItems = {
                '束缚': ['手铐', '绳索', '束缚带', '拘束衣', '脚镣', '眼罩', '口球', '项圈'],
                '调教': ['训练', '惩罚', '奖励', '规则', '仪式', '服务', '表演', '展示'],
                '支配': ['命令', '控制', '决定', '指导', '监督', '管理', '统治', '领导'],
                '服从': ['听话', '顺从', '配合', '服务', '献身', '忠诚', '依赖', '崇拜'],
                '疼痛': ['轻微疼痛', '中度疼痛', '强烈疼痛', '针刺', '鞭打', '夹子', '蜡烛', '电击'],
                '羞辱': ['言语羞辱', '身体羞辱', '公开羞辱', '私密羞辱', '轻度羞辱', '重度羞辱', '心理羞辱', '物理羞辱'],
                '物恋': ['丝袜', '高跟鞋', '内衣', '制服', '皮革', '橡胶', '金属', '布料'],
                '角色扮演': ['主仆', '师生', '医患', '警匪', '动物', '幻想角色', '职业角色', '年龄角色']
            };

            for (let i = 0; i < defaultCategories.length; i++) {
                const cat = defaultCategories[i];
                const categoryId = uuidv4();
                
                await dbConfig.run(
                    'INSERT INTO bottle_categories (id, name, description, color, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
                    [categoryId, cat.name, cat.description, cat.color, cat.icon, i]
                );

                const subItems = defaultSubItems[cat.name];
                for (let j = 0; j < subItems.length; j++) {
                    await dbConfig.run(
                        'INSERT INTO bottle_sub_items (id, category_id, name, sort_order) VALUES (?, ?, ?, ?)',
                        [uuidv4(), categoryId, subItems[j], j]
                    );
                }
            }
            logger.info('默认类别和子项初始化完成');
        }
    }
}

module.exports = new DbInitService();
