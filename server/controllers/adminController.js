/**
 * 管理员控制器
 */

const { v4: uuidv4 } = require('uuid');
const { validationResult } = require('express-validator');
const dbConfig = require('../config/database');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const logger = require('../middleware/logger');
const performanceMonitor = require('../utils/performance');
const { decryptTextSafe, encryptText } = require('../utils/encryption');
const cache = require('../utils/cache');
const AuditLogger = require('../utils/auditLogger');
const apiResponse = require('../utils/apiResponse');
const { fetchQuestionsFromUrl, isValidQuestionContent, buildQuestionFingerprint } = require('../utils/questionFetcher');

const buildTags = (baseTags, host) => {
    const items = []
        .concat(baseTags ? baseTags.split(',') : [])
        .concat(['imported', host])
        .map((item) => item.trim())
        .filter(Boolean);
    return Array.from(new Set(items)).join(',').slice(0, 200);
};

const getOrCreateCategory = async (name, adminId) => {
    const trimmed = (name || '').trim();
    if (!trimmed) {
        throw new Error('缺少类别名称');
    }
    let category = await dbConfig.get(
        'SELECT id, name FROM bottle_categories WHERE name = ? AND is_active = 1',
        [trimmed]
    );
    if (category) {
        return category;
    }
    const maxSortRow = await dbConfig.get('SELECT MAX(sort_order) as max_order FROM bottle_categories');
    const maxSortOrder = maxSortRow?.max_order || 0;
    const categoryId = uuidv4();
    await dbConfig.run(
        'INSERT INTO bottle_categories (id, name, description, color, icon, sort_order, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [categoryId, trimmed, '自动导入题库类别', '#7C3AED', '🧩', maxSortOrder + 1, adminId]
    );
    category = { id: categoryId, name: trimmed };
    cache.delete('categories:all');
    return category;
};

class AdminController {
    /**
     * 获取瓶子类别
     */
    getCategories = asyncHandler(async (req, res) => {
        const cacheKey = 'categories:all';
        let categories = cache.get(cacheKey);

        if (!categories) {
            categories = await dbConfig.query(
                `SELECT bc.*, COUNT(bsi.id) as sub_items_count 
                 FROM bottle_categories bc 
                 LEFT JOIN bottle_sub_items bsi ON bc.id = bsi.category_id AND bsi.is_active = 1
                 WHERE bc.is_active = 1 
                 GROUP BY bc.id 
                 ORDER BY bc.sort_order ASC`
            );
            cache.set(cacheKey, categories, 300); // 缓存 5 分钟
        }
        
        apiResponse.successResponse(res, {
            categories
        }, '获取瓶子类别成功');
    });

    /**
     * 创建瓶子类别
     */
    createCategory = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入验证失败', 400, 'VALIDATION_ERROR', errors.array());
        }

        const { name, description, color, icon } = req.body;
        const categoryId = uuidv4();

        const maxSortRow = await dbConfig.get('SELECT MAX(sort_order) as max_order FROM bottle_categories');
        const maxSortOrder = maxSortRow.max_order || 0;

        await dbConfig.run(
            'INSERT INTO bottle_categories (id, name, description, color, icon, sort_order, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [categoryId, name, description || '', color || '#8B5CF6', icon || '🔗', maxSortOrder + 1, req.admin.id]
        );

        const newCategory = await dbConfig.get('SELECT * FROM bottle_categories WHERE id = ?', [categoryId]);

        // 清除缓存
        cache.delete('categories:all');

        // 记录审计日志
        await AuditLogger.logAdminAction({
            adminId: req.admin.id,
            adminUsername: req.admin.username,
            action: 'CREATE',
            resourceType: 'category',
            resourceId: categoryId,
            details: { name, description, color, icon },
            ip: req.ip,
            userAgent: req.headers['user-agent']
        });

        apiResponse.successResponse(res, {
            category: newCategory
        }, '瓶子类别创建成功');
    });

    /**
     * 更新瓶子类别
     */
    updateCategory = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入验证失败', 400, 'VALIDATION_ERROR', errors.array());
        }

        const { id } = req.params;
        const updateFields = [];
        const updateValues = [];

        ['name', 'description', 'color', 'icon', 'sort_order'].forEach(field => {
            if (req.body[field] !== undefined) {
                updateFields.push(`${field} = ?`);
                updateValues.push(req.body[field]);
            }
        });

        if (updateFields.length === 0) {
            throw new AppError('没有提供要更新的字段', 400);
        }

        updateFields.push('updated_at = CURRENT_TIMESTAMP');
        updateValues.push(id);

        const result = await dbConfig.run(
            `UPDATE bottle_categories SET ${updateFields.join(', ')} WHERE id = ? AND is_active = 1`,
            updateValues
        );

        if (result.changes === 0) {
            throw new AppError('类别不存在', 404);
        }

        const updatedCategory = await dbConfig.get('SELECT * FROM bottle_categories WHERE id = ?', [id]);

        // 清除缓存
        cache.delete('categories:all');

        // 记录审计日志
        await AuditLogger.logAdminAction({
            adminId: req.admin.id,
            adminUsername: req.admin.username,
            action: 'UPDATE',
            resourceType: 'category',
            resourceId: id,
            details: req.body,
            ip: req.ip,
            userAgent: req.headers['user-agent']
        });

        apiResponse.successResponse(res, {
            category: updatedCategory
        }, '瓶子类别更新成功');
    });

    /**
     * 删除瓶子类别
     */
    deleteCategory = asyncHandler(async (req, res) => {
        const { id } = req.params;

        // 软删除类别
        const result = await dbConfig.run(
            'UPDATE bottle_categories SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND is_active = 1',
            [id]
        );

        if (result.changes === 0) {
            throw new AppError('类别不存在', 404);
        }

        // 同时软删除子项
        await dbConfig.run(
            'UPDATE bottle_sub_items SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE category_id = ? AND is_active = 1',
            [id]
        );

        // 清除缓存
        cache.delete('categories:all');

        // 记录审计日志
        await AuditLogger.logAdminAction({
            adminId: req.admin.id,
            adminUsername: req.admin.username,
            action: 'DELETE',
            resourceType: 'category',
            resourceId: id,
            details: { softDelete: true },
            ip: req.ip,
            userAgent: req.headers['user-agent']
        });

        apiResponse.successResponse(res, null, '类别删除成功');
    });

    /**
     * 获取子项
     */
    getSubItems = asyncHandler(async (req, res) => {
        const { categoryId } = req.params;
        const subItems = await dbConfig.query(
            'SELECT * FROM bottle_sub_items WHERE category_id = ? AND is_active = 1 ORDER BY sort_order ASC',
            [categoryId]
        );

        apiResponse.successResponse(res, {
            subItems
        }, '获取子项成功');
    });

    /**
     * 创建子项
     */
    createSubItem = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入验证失败', 400, 'VALIDATION_ERROR', errors.array());
        }

        const { categoryId } = req.params;
        const { name, description } = req.body;
        const subItemId = uuidv4();

        const category = await dbConfig.get('SELECT id FROM bottle_categories WHERE id = ? AND is_active = 1', [categoryId]);
        if (!category) {
            throw new AppError('类别不存在', 404);
        }

        const maxSortRow = await dbConfig.get('SELECT MAX(sort_order) as max_order FROM bottle_sub_items WHERE category_id = ?', [categoryId]);
        const maxSortOrder = maxSortRow.max_order || 0;

        await dbConfig.run(
            'INSERT INTO bottle_sub_items (id, category_id, name, description, sort_order, created_by) VALUES (?, ?, ?, ?, ?, ?)',
            [subItemId, categoryId, name, description || '', maxSortOrder + 1, req.admin.id]
        );

        const newSubItem = await dbConfig.get('SELECT * FROM bottle_sub_items WHERE id = ?', [subItemId]);

        apiResponse.successResponse(res, {
            subItem: newSubItem
        }, '子项创建成功');
    });

    /**
     * 更新子项
     */
    updateSubItem = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入验证失败', 400, 'VALIDATION_ERROR', errors.array());
        }

        const { id } = req.params;
        const updateFields = [];
        const updateValues = [];

        ['name', 'description', 'sort_order'].forEach(field => {
            if (req.body[field] !== undefined) {
                updateFields.push(`${field} = ?`);
                updateValues.push(req.body[field]);
            }
        });

        if (updateFields.length === 0) {
            throw new AppError('没有提供要更新的字段', 400);
        }

        updateFields.push('updated_at = CURRENT_TIMESTAMP');
        updateValues.push(id);

        const result = await dbConfig.run(
            `UPDATE bottle_sub_items SET ${updateFields.join(', ')} WHERE id = ? AND is_active = 1`,
            updateValues
        );

        if (result.changes === 0) {
            throw new AppError('子项不存在', 404);
        }

        const updatedSubItem = await dbConfig.get('SELECT * FROM bottle_sub_items WHERE id = ?', [id]);

        apiResponse.successResponse(res, {
            subItem: updatedSubItem
        }, '子项更新成功');
    });

    /**
     * 删除子项
     */
    deleteSubItem = asyncHandler(async (req, res) => {
        const { id } = req.params;
        const result = await dbConfig.run(
            'UPDATE bottle_sub_items SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND is_active = 1',
            [id]
        );

        if (result.changes === 0) {
            throw new AppError('子项不存在', 404);
        }

        apiResponse.successResponse(res, null, '子项删除成功');
    });

    /**
     * 获取题库
     */
    getQuestions = asyncHandler(async (req, res) => {
        const { page = 1, limit = 20, search = '', category, difficulty } = req.query;
        const offset = (page - 1) * limit;

        let whereClause = 'WHERE is_active = 1';
        let queryParams = [];

        if (search) {
            whereClause += ' AND (id LIKE ? OR question_text LIKE ? OR tags LIKE ?)';
            queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        if (category) {
            whereClause += ' AND category_id = ?';
            queryParams.push(category);
        }

        if (difficulty) {
            const difficultyMap = { easy: 1, medium: 2, hard: 3 };
            if (difficultyMap[difficulty]) {
                whereClause += ' AND difficulty_level = ?';
                queryParams.push(difficultyMap[difficulty]);
            }
        }

        const totalRow = await dbConfig.get(`SELECT COUNT(*) as count FROM question_bank ${whereClause}`, queryParams);
        const totalCount = totalRow.count;

        const rows = await dbConfig.query(
            `SELECT * FROM question_bank ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
            [...queryParams, parseInt(limit), parseInt(offset)]
        );

        const difficultyMap = { 1: 'easy', 2: 'medium', 3: 'hard' };
        const questions = rows.map(row => ({
            ...row,
            options: row.options ? JSON.parse(row.options) : [],
            difficulty: difficultyMap[row.difficulty_level] || 'medium',
            category: row.category_id
        }));

        apiResponse.paginatedResponse(res, questions, {
            page: parseInt(page),
            pageSize: parseInt(limit),
            total: totalCount
        }, '获取题库成功');
    });

    /**
     * 创建试题
     */
    createQuestion = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入验证失败', 400, 'VALIDATION_ERROR', errors.array());
        }

        const { question_text, category, difficulty, tags } = req.body;
        const questionId = uuidv4();

        if (!isValidQuestionContent(question_text)) {
            throw new AppError('题目内容不符合测试题规范', 400);
        }

        const difficultyMap = { 'easy': 1, 'medium': 2, 'hard': 3 };
        const difficultyLevel = difficultyMap[difficulty] || 2;

        await dbConfig.run(
            'INSERT INTO question_bank (id, question_text, question_type, category_id, difficulty_level, tags, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [questionId, question_text, 'rating', category, difficultyLevel, tags || '', req.admin.id]
        );

        const row = await dbConfig.get('SELECT * FROM question_bank WHERE id = ?', [questionId]);
        const newQuestion = {
            ...row,
            difficulty: difficultyMap[row.difficulty_level] || 'medium',
            category: row.category_id
        };

        apiResponse.successResponse(res, {
            question: newQuestion
        }, '试题创建成功');
    });

    /**
     * 更新试题
     */
    updateQuestion = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入验证失败', 400, 'VALIDATION_ERROR', errors.array());
        }

        const { id } = req.params;
        const { question_text, category, difficulty, tags } = req.body;
        const updateFields = [];
        const updateValues = [];

        if (question_text !== undefined) {
            if (!isValidQuestionContent(question_text)) {
                throw new AppError('题目内容不符合测试题规范', 400);
            }
            updateFields.push('question_text = ?');
            updateValues.push(question_text);
        }
        if (category !== undefined) {
            updateFields.push('category_id = ?');
            updateValues.push(category);
        }
        if (difficulty !== undefined) {
            const difficultyMap = { 'easy': 1, 'medium': 2, 'hard': 3 };
            updateFields.push('difficulty_level = ?');
            updateValues.push(difficultyMap[difficulty] || 2);
        }
        if (tags !== undefined) {
            updateFields.push('tags = ?');
            updateValues.push(tags);
        }

        if (updateFields.length === 0) {
            throw new AppError('没有提供要更新的字段', 400);
        }

        updateFields.push('updated_at = CURRENT_TIMESTAMP');
        updateValues.push(id);

        const result = await dbConfig.run(
            `UPDATE question_bank SET ${updateFields.join(', ')} WHERE id = ? AND is_active = 1`,
            updateValues
        );

        if (result.changes === 0) {
            throw new AppError('试题不存在', 404);
        }

        const row = await dbConfig.get('SELECT * FROM question_bank WHERE id = ?', [id]);
        const difficultyMap = { 1: 'easy', 2: 'medium', 3: 'hard' };
        const updatedQuestion = {
            ...row,
            difficulty: difficultyMap[row.difficulty_level] || 'medium',
            category: row.category_id
        };

        apiResponse.successResponse(res, {
            question: updatedQuestion
        }, '试题更新成功');
    });

    /**
     * 删除试题
     */
    deleteQuestion = asyncHandler(async (req, res) => {
        const { id } = req.params;
        const result = await dbConfig.run(
            'UPDATE question_bank SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND is_active = 1',
            [id]
        );

        if (result.changes === 0) {
            throw new AppError('试题不存在', 404);
        }

        apiResponse.successResponse(res, null, '试题删除成功');
    });

    importQuestions = asyncHandler(async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new AppError('输入验证失败', 400, 'VALIDATION_ERROR', errors.array());
        }

        const { sources = [], categoryId, categoryName, tags = '' } = req.body;
        if (!Array.isArray(sources) || sources.length === 0) {
            throw new AppError('缺少导入来源', 400);
        }

        const normalizedSources = sources
            .map((item) => typeof item === 'string' ? item.trim() : item?.url?.trim())
            .filter(Boolean);

        if (normalizedSources.length === 0) {
            throw new AppError('导入来源无效', 400);
        }

        let targetCategoryId = categoryId;
        if (!targetCategoryId && categoryName) {
            const category = await getOrCreateCategory(categoryName, req.admin.id);
            targetCategoryId = category.id;
        }
        if (!targetCategoryId) {
            throw new AppError('缺少类别选择', 400);
        }

        const existingRows = await dbConfig.query('SELECT question_text FROM question_bank WHERE is_active = 1');
        const existingSet = new Set(
            existingRows
                .map((row) => buildQuestionFingerprint(row.question_text))
                .filter(Boolean)
        );

        const importResults = [];
        let totalAdded = 0;

        for (const url of normalizedSources) {
            const host = new URL(url).hostname;
            let questions = [];
            try {
                questions = await fetchQuestionsFromUrl(url);
            } catch (error) {
                logger.warn('导入题库失败', { url, error: error.message });
            }

            let added = 0;
            const sourceTags = buildTags(tags, host);

            for (let i = 0; i < questions.length; i++) {
                const rawText = questions[i];
                if (!isValidQuestionContent(rawText)) {
                    continue;
                }
                const fingerprint = buildQuestionFingerprint(rawText);
                if (!fingerprint || existingSet.has(fingerprint)) {
                    continue;
                }
                const text = typeof rawText === 'string'
                    ? rawText.trim()
                    : JSON.stringify(rawText);
                const questionId = uuidv4();
                const difficultyLevel = i < 3 ? 1 : (i < 8 ? 2 : 3);
                await dbConfig.run(
                    'INSERT INTO question_bank (id, category_id, question_text, question_type, difficulty_level, tags, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [questionId, targetCategoryId, text, 'rating', difficultyLevel, sourceTags, req.admin.id]
                );
                existingSet.add(fingerprint);
                added++;
            }

            totalAdded += added;
            importResults.push({
                url,
                host,
                total: questions.length,
                added
            });
        }

        apiResponse.successResponse(res, {
            added: totalAdded,
            sources: importResults
        }, '导入完成');
    });

    getTestResults = asyncHandler(async (req, res) => {
        const { page = 1, limit = 20, search = '', dateFrom, dateTo, status = 'all' } = req.query;
        const offset = (page - 1) * limit;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (search) {
            whereClause += ' AND (id LIKE ? OR user_ip LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        if (dateFrom) {
            whereClause += ' AND datetime(created_at) >= datetime(?)';
            params.push(dateFrom);
        }
        if (dateTo) {
            whereClause += ' AND datetime(created_at) <= datetime(?)';
            params.push(`${dateTo} 23:59:59`);
        }
        if (status === 'with_result') {
            whereClause += ' AND test_result_id IS NOT NULL AND test_result_id <> ?';
            params.push('');
        } else if (status === 'without_result') {
            whereClause += ' AND (test_result_id IS NULL OR test_result_id = ?)';
            params.push('');
        }

        const totalRow = await dbConfig.get(`SELECT COUNT(*) as count FROM test_results ${whereClause}`, params);
        const totalCount = totalRow.count;

        const rows = await dbConfig.query(
            `SELECT id, user_ip, results, test_type, created_at 
             FROM test_results ${whereClause} 
             ORDER BY created_at DESC LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        const testResults = rows.map(row => {
            const decryptedResults = decryptTextSafe(row.results);
            let parsedResults = null;
            try {
                parsedResults = JSON.parse(decryptedResults);
            } catch (error) {
                parsedResults = decryptedResults;
            }
            return {
                id: row.id,
                user_id: row.id,
                ip_address: row.user_ip,
                test_results: parsedResults,
                test_type: row.test_type,
                created_at: row.created_at
            };
        });

        const totalStats = await dbConfig.get('SELECT COUNT(*) as count FROM test_results');
        const todayStats = await dbConfig.get("SELECT COUNT(*) as count FROM test_results WHERE date(created_at) = date('now','localtime')");
        const weekStats = await dbConfig.get("SELECT COUNT(*) as count FROM test_results WHERE datetime(created_at) >= datetime('now','-7 days')");
        const monthStats = await dbConfig.get("SELECT COUNT(*) as count FROM test_results WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now','localtime')");

        res.json({
            success: true,
            data: {
                testResults,
                pagination: {
                    currentPage: parseInt(page),
                    pageSize: parseInt(limit),
                    total: totalCount,
                    totalPages: Math.ceil(totalCount / limit)
                },
                stats: {
                    total: totalStats.count,
                    today: todayStats.count,
                    thisWeek: weekStats.count,
                    thisMonth: monthStats.count
                }
            }
        });
    });

    getContacts = asyncHandler(async (req, res) => {
        const { page = 1, limit = 20, search = '', dateFrom, dateTo } = req.query;
        const offset = (page - 1) * limit;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (search) {
            whereClause += ' AND (contact_info LIKE ? OR contact_method LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        if (dateFrom) {
            whereClause += ' AND datetime(created_at) >= datetime(?)';
            params.push(dateFrom);
        }
        if (dateTo) {
            whereClause += ' AND datetime(created_at) <= datetime(?)';
            params.push(`${dateTo} 23:59:59`);
        }

        const totalRow = await dbConfig.get(`SELECT COUNT(*) as count FROM contacts ${whereClause}`, params);
        const totalCount = totalRow.count;

        const rows = await dbConfig.query(
            `SELECT id, test_result_id, contact_method, contact_info, contact_note, user_ip, created_at 
             FROM contacts ${whereClause} 
             ORDER BY created_at DESC LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        const contacts = rows.map(row => ({
            id: row.id,
            user_id: row.id,
            contact_method: row.contact_method,
            contact_info: decryptTextSafe(row.contact_info),
            contact_note: decryptTextSafe(row.contact_note),
            status: row.test_result_id ? 'with_result' : 'without_result',
            ip_address: row.user_ip,
            created_at: row.created_at
        }));

        const totalStats = await dbConfig.get('SELECT COUNT(*) as count FROM contacts');
        const todayStats = await dbConfig.get("SELECT COUNT(*) as count FROM contacts WHERE date(created_at) = date('now','localtime')");
        const weekStats = await dbConfig.get("SELECT COUNT(*) as count FROM contacts WHERE datetime(created_at) >= datetime('now','-7 days')");
        const monthStats = await dbConfig.get("SELECT COUNT(*) as count FROM contacts WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now','localtime')");

        res.json({
            success: true,
            data: {
                contacts,
                pagination: {
                    currentPage: parseInt(page),
                    pageSize: parseInt(limit),
                    total: totalCount,
                    totalPages: Math.ceil(totalCount / limit)
                },
                stats: {
                    total: totalStats.count,
                    today: todayStats.count,
                    thisWeek: weekStats.count,
                    thisMonth: monthStats.count
                }
            }
        });
    });

    deleteTestResult = asyncHandler(async (req, res) => {
        const { id } = req.params;

        const existing = await dbConfig.get('SELECT id FROM test_results WHERE id = ?', [id]);
        if (!existing) {
            throw new AppError('测试结果不存在', 404);
        }

        await dbConfig.run('DELETE FROM contacts WHERE test_result_id = ?', [id]);
        await dbConfig.run('DELETE FROM share_records WHERE test_result_id = ?', [id]);
        await dbConfig.run('DELETE FROM user_sub_item_ratings WHERE test_result_id = ?', [id]);
        await dbConfig.run('DELETE FROM test_results WHERE id = ?', [id]);

        logger.info('测试结果已删除', { testResultId: id, admin: req.admin.username });

        apiResponse.successResponse(res, null, '测试结果删除成功');
    });

    deleteContact = asyncHandler(async (req, res) => {
        const { id } = req.params;

        const existing = await dbConfig.get('SELECT id FROM contacts WHERE id = ?', [id]);
        if (!existing) {
            throw new AppError('联系方式不存在', 404);
        }

        await dbConfig.run('DELETE FROM contacts WHERE id = ?', [id]);

        logger.info('联系方式已删除', { contactId: id, admin: req.admin.username });

        apiResponse.successResponse(res, null, '联系方式删除成功');
    });

    deleteSubItemRating = asyncHandler(async (req, res) => {
        const { id } = req.params;

        const existing = await dbConfig.get('SELECT id FROM user_sub_item_ratings WHERE id = ?', [id]);
        if (!existing) {
            throw new AppError('子项评分不存在', 404);
        }

        await dbConfig.run('DELETE FROM user_sub_item_ratings WHERE id = ?', [id]);

        logger.info('子项评分已删除', { subItemRatingId: id, admin: req.admin.username });

        apiResponse.successResponse(res, null, '子项评分删除成功');
    });

    getSubItemRatings = asyncHandler(async (req, res) => {
        const { page = 1, limit = 20, search = '', category } = req.query;
        const offset = (page - 1) * limit;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (search) {
            whereClause += ' AND (usr.test_result_id LIKE ? OR usr.user_ip LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        if (category) {
            whereClause += ' AND usr.category_id = ?';
            params.push(category);
        }

        const totalRow = await dbConfig.get(
            `SELECT COUNT(*) as count FROM user_sub_item_ratings usr ${whereClause}`,
            params
        );
        const totalCount = totalRow.count;

        const rows = await dbConfig.query(
            `SELECT usr.*, bc.name as category_name, bsi.name as sub_item_name
             FROM user_sub_item_ratings usr
             LEFT JOIN bottle_categories bc ON usr.category_id = bc.id
             LEFT JOIN bottle_sub_items bsi ON usr.sub_item_id = bsi.id
             ${whereClause}
             ORDER BY usr.updated_at DESC LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        const ratings = rows.map(row => ({
            id: row.id,
            user_id: row.test_result_id || row.id,
            category_name: row.category_name || '未分类',
            sub_item_name: row.sub_item_name || '未命名',
            rating: row.rating_value,
            updated_at: row.updated_at
        }));

        const statsRow = await dbConfig.get(
            `SELECT 
                COUNT(*) as total,
                COUNT(DISTINCT user_ip) as uniqueUsers,
                ROUND(AVG(rating_value), 2) as avgRating,
                COUNT(DISTINCT category_id) as categories
             FROM user_sub_item_ratings`
        );

        res.json({
            success: true,
            data: {
                ratings,
                pagination: {
                    currentPage: parseInt(page),
                    pageSize: parseInt(limit),
                    total: totalCount,
                    totalPages: Math.ceil(totalCount / limit)
                },
                stats: {
                    total: statsRow.total || 0,
                    uniqueUsers: statsRow.uniqueUsers || 0,
                    avgRating: statsRow.avgRating || 0,
                    categories: statsRow.categories || 0
                }
            }
        });
    });

    getCustomTests = asyncHandler(async (req, res) => {
        const { page = 1, limit = 20, search = '' } = req.query;
        const offset = (page - 1) * limit;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (search) {
            whereClause += ' AND (ct.name LIKE ? OR ct.description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        const totalRow = await dbConfig.get(
            `SELECT COUNT(*) as count FROM custom_tests ct ${whereClause}`,
            params
        );
        const totalCount = totalRow.count;

        const rows = await dbConfig.query(
            `SELECT 
                ct.id, ct.name, ct.description, ct.questions, ct.creator_ip, ct.is_public, ct.audit_status, ct.created_at,
                COUNT(DISTINCT sct.id) as share_count,
                COUNT(ctr.id) as response_count
             FROM custom_tests ct
             LEFT JOIN shared_custom_tests sct ON sct.custom_test_id = ct.id AND sct.is_active = 1
             LEFT JOIN custom_test_responses ctr ON ctr.shared_test_id = sct.id
             ${whereClause}
             GROUP BY ct.id
             ORDER BY ct.created_at DESC LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        const customTests = rows.map(row => {
            const decryptedQuestions = decryptTextSafe(row.questions);
            let parsedQuestions = [];
            try {
                parsedQuestions = JSON.parse(decryptedQuestions);
            } catch (error) {
                parsedQuestions = [];
            }
            return {
                id: row.id,
                name: decryptTextSafe(row.name),
                description: decryptTextSafe(row.description),
                questionCount: parsedQuestions.length,
                shareCount: row.share_count || 0,
                responseCount: row.response_count || 0,
                creatorIp: row.creator_ip,
                isPublic: row.is_public === 1,
                auditStatus: row.audit_status || 'pending',
                createdAt: row.created_at
            };
        });

        res.json({
            success: true,
            data: {
                customTests,
                pagination: {
                    currentPage: parseInt(page),
                    pageSize: parseInt(limit),
                    total: totalCount,
                    totalPages: Math.ceil(totalCount / limit)
                }
            }
        });
    });

    getCustomTestResponses = asyncHandler(async (req, res) => {
        const { id } = req.params;
        const { page = 1, limit = 20 } = req.query;
        const offset = (page - 1) * limit;

        const totalRow = await dbConfig.get(
            `SELECT COUNT(*) as count
             FROM custom_test_responses ctr
             JOIN shared_custom_tests sct ON ctr.shared_test_id = sct.id
             WHERE sct.custom_test_id = ?`,
            [id]
        );
        const totalCount = totalRow.count;

        const rows = await dbConfig.query(
            `SELECT 
                ctr.id, ctr.answers, ctr.respondent_ip, ctr.completion_time, ctr.audit_status, ctr.created_at,
                sct.share_code, sct.share_url
             FROM custom_test_responses ctr
             JOIN shared_custom_tests sct ON ctr.shared_test_id = sct.id
             WHERE sct.custom_test_id = ?
             ORDER BY ctr.created_at DESC LIMIT ? OFFSET ?`,
            [id, parseInt(limit), parseInt(offset)]
        );

        const responses = rows.map(row => {
            const decryptedAnswers = decryptTextSafe(row.answers);
            let parsedAnswers = {};
            try {
                parsedAnswers = JSON.parse(decryptedAnswers);
            } catch (error) {
                parsedAnswers = decryptedAnswers;
            }
            return {
                id: row.id,
                shareCode: row.share_code,
                shareUrl: row.share_url,
                answers: parsedAnswers,
                respondentIp: row.respondent_ip,
                completionTime: row.completion_time,
                auditStatus: row.audit_status || 'pending',
                createdAt: row.created_at
            };
        });

        res.json({
            success: true,
            data: {
                responses,
                pagination: {
                    currentPage: parseInt(page),
                    pageSize: parseInt(limit),
                    total: totalCount,
                    totalPages: Math.ceil(totalCount / limit)
                }
            }
        });
    });

    getCustomTestDetail = asyncHandler(async (req, res) => {
        const { id } = req.params;
        const row = await dbConfig.get(
            `SELECT id, name, description, questions, is_public, audit_status, created_at 
             FROM custom_tests WHERE id = ?`,
            [id]
        );

        if (!row) {
            throw new AppError('自定义测试不存在', 404);
        }

        const decryptedQuestions = decryptTextSafe(row.questions);
        let parsedQuestions = [];
        try {
            parsedQuestions = JSON.parse(decryptedQuestions);
        } catch (error) {
            parsedQuestions = [];
        }

        res.json({
            success: true,
            data: {
                id: row.id,
                name: decryptTextSafe(row.name),
                description: decryptTextSafe(row.description),
                questions: parsedQuestions,
                isPublic: row.is_public === 1,
                auditStatus: row.audit_status || 'pending',
                createdAt: row.created_at
            }
        });
    });

    /**
     * 删除自定义测试
     */
    deleteCustomTest = asyncHandler(async (req, res) => {
        const { id } = req.params;
        
        // 首先检查测试是否存在
        const test = await dbConfig.get('SELECT id FROM custom_tests WHERE id = ?', [id]);
        if (!test) {
            throw new AppError('自定义测试不存在', 404);
        }

        // 删除相关的回答记录
        await dbConfig.run(
            `DELETE FROM custom_test_responses WHERE shared_test_id IN 
             (SELECT id FROM shared_custom_tests WHERE custom_test_id = ?)`,
            [id]
        );

        // 删除分享记录
        await dbConfig.run('DELETE FROM shared_custom_tests WHERE custom_test_id = ?', [id]);

        // 删除测试本身
        await dbConfig.run('DELETE FROM custom_tests WHERE id = ?', [id]);

        logger.info('自定义测试已删除', { testId: id, admin: req.admin.username });

        res.json({
            success: true,
            message: '自定义测试删除成功'
        });
    });

    /**
     * 更新自定义测试
     */
    updateCustomTest = asyncHandler(async (req, res) => {
        const { id } = req.params;
        const { name, description, isPublic } = req.body;
        
        const test = await dbConfig.get('SELECT id FROM custom_tests WHERE id = ?', [id]);
        if (!test) {
            throw new AppError('自定义测试不存在', 404);
        }

        const updateFields = [];
        const updateValues = [];

        if (name !== undefined) {
            updateFields.push('name = ?');
            updateValues.push(encryptText(name));
        }
        if (description !== undefined) {
            updateFields.push('description = ?');
            updateValues.push(encryptText(description));
        }
        if (isPublic !== undefined) {
            updateFields.push('is_public = ?');
            updateValues.push(isPublic ? 1 : 0);
        }

        if (name !== undefined || description !== undefined) {
            updateFields.push(`audit_status = 'pending'`);
            updateFields.push('auditor_id = NULL');
            updateFields.push('audited_at = NULL');
        }

        if (updateFields.length === 0) {
            throw new AppError('没有提供要更新的字段', 400);
        }

        updateValues.push(id);

        await dbConfig.run(
            `UPDATE custom_tests SET ${updateFields.join(', ')} WHERE id = ?`,
            updateValues
        );

        const updatedRow = await dbConfig.get('SELECT * FROM custom_tests WHERE id = ?', [id]);

        res.json({
            success: true,
            data: {
                id: updatedRow.id,
                name: decryptTextSafe(updatedRow.name),
                description: decryptTextSafe(updatedRow.description),
                isPublic: updatedRow.is_public === 1,
                auditStatus: updatedRow.audit_status || 'pending'
            }
        });
    });

    updateCustomTestAuditStatus = asyncHandler(async (req, res) => {
        const { id } = req.params;
        const { auditStatus } = req.body;

        const allowedStatuses = ['pending', 'approved', 'rejected'];
        if (!allowedStatuses.includes(auditStatus)) {
            throw new AppError('审核状态无效', 400);
        }

        const test = await dbConfig.get('SELECT id, audit_status FROM custom_tests WHERE id = ?', [id]);
        if (!test) {
            throw new AppError('自定义测试不存在', 404);
        }

        await dbConfig.run(
            `UPDATE custom_tests 
             SET audit_status = ?, auditor_id = ?, audited_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [auditStatus, req.admin.id, id]
        );

        await dbConfig.run(
            `UPDATE shared_custom_tests 
             SET audit_status = ?, auditor_id = ?, audited_at = CURRENT_TIMESTAMP
             WHERE custom_test_id = ?`,
            [auditStatus, req.admin.id, id]
        );

        await AuditLogger.logAdminAction({
            adminId: req.admin.id,
            adminUsername: req.admin.username,
            action: 'AUDIT',
            resourceType: 'custom_test',
            resourceId: id,
            details: { from: test.audit_status || 'pending', to: auditStatus },
            ip: req.ip,
            userAgent: req.headers['user-agent']
        });

        res.json({
            success: true,
            message: '自定义测试审核状态更新成功'
        });
    });

    updateCustomTestResponseAuditStatus = asyncHandler(async (req, res) => {
        const { id } = req.params;
        const { auditStatus } = req.body;

        const allowedStatuses = ['pending', 'approved', 'rejected'];
        if (!allowedStatuses.includes(auditStatus)) {
            throw new AppError('审核状态无效', 400);
        }

        const responseRow = await dbConfig.get('SELECT id, audit_status FROM custom_test_responses WHERE id = ?', [id]);
        if (!responseRow) {
            throw new AppError('回答记录不存在', 404);
        }

        await dbConfig.run(
            `UPDATE custom_test_responses
             SET audit_status = ?, auditor_id = ?, audited_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [auditStatus, req.admin.id, id]
        );

        await AuditLogger.logAdminAction({
            adminId: req.admin.id,
            adminUsername: req.admin.username,
            action: 'AUDIT',
            resourceType: 'custom_test_response',
            resourceId: id,
            details: { from: responseRow.audit_status || 'pending', to: auditStatus },
            ip: req.ip,
            userAgent: req.headers['user-agent']
        });

        res.json({
            success: true,
            message: '回答审核状态更新成功'
        });
    });

    /**
     * 删除自定义测试回答
     */
    deleteCustomTestResponse = asyncHandler(async (req, res) => {
        const { id } = req.params;
        
        const response = await dbConfig.get('SELECT id FROM custom_test_responses WHERE id = ?', [id]);
        if (!response) {
            throw new AppError('回答记录不存在', 404);
        }

        await dbConfig.run('DELETE FROM custom_test_responses WHERE id = ?', [id]);

        logger.info('自定义测试回答已删除', { responseId: id, admin: req.admin.username });

        res.json({
            success: true,
            message: '回答删除成功'
        });
    });

    /**
     * 获取管理统计数据
     */
    getStats = asyncHandler(async (req, res) => {
        const totalTests = await dbConfig.get('SELECT COUNT(*) as count FROM test_results');
        const totalContacts = await dbConfig.get('SELECT COUNT(*) as count FROM contacts');
        const totalCategories = await dbConfig.get('SELECT COUNT(*) as count FROM bottle_categories WHERE is_active = 1');
        const totalQuestions = await dbConfig.get('SELECT COUNT(*) as count FROM question_bank WHERE is_active = 1');
        const totalCustomTests = await dbConfig.get('SELECT COUNT(*) as count FROM custom_tests');

        res.json({
            success: true,
            data: {
                overview: {
                    totalTests: totalTests.count,
                    totalContacts: totalContacts.count,
                    totalCategories: totalCategories.count,
                    totalQuestions: totalQuestions.count,
                    totalCustomTests: totalCustomTests.count
                }
            }
        });
    });

    /**
     * 获取性能指标
     */
    getMetrics = (req, res) => {
        const metrics = performanceMonitor.getMetrics();
        res.json({
            success: true,
            data: metrics
        });
    };

    /**
     * 清空缓存
     */
    clearCache = (req, res) => {
        performanceMonitor.clearCache();
        logger.info('缓存已清空', { admin: req.admin.username });
        res.json({
            success: true,
            message: '缓存已成功清空'
        });
    };

    /**
     * 重置性能指标
     */
    resetMetrics = (req, res) => {
        performanceMonitor.resetMetrics();
        logger.info('性能指标已重置', { admin: req.admin.username });
        res.json({
            success: true,
            message: '性能指标已重置'
        });
    };

    /**
     * 导出数据
     */
    exportData = asyncHandler(async (req, res) => {
        const { type } = req.params;
        const { format = 'json' } = req.query;
        let data = [];
        let filename = '';

        switch (type) {
            case 'results':
                data = await dbConfig.query('SELECT * FROM test_results ORDER BY created_at DESC');
                data = data.map(row => {
                    const decrypted = decryptTextSafe(row.results);
                    try {
                        row.results = JSON.parse(decrypted);
                    } catch (error) {
                        row.results = decrypted;
                    }
                    return row;
                });
                filename = `test_results_${new Date().toISOString().split('T')[0]}`;
                break;
            case 'contacts':
                data = await dbConfig.query('SELECT * FROM contacts ORDER BY created_at DESC');
                data = data.map(row => ({
                    ...row,
                    contact_info: decryptTextSafe(row.contact_info),
                    contact_note: decryptTextSafe(row.contact_note)
                }));
                filename = `contacts_${new Date().toISOString().split('T')[0]}`;
                break;
            case 'sub-item-ratings':
                data = await dbConfig.query(
                    `SELECT usr.id, usr.test_result_id, usr.category_id, usr.sub_item_id, usr.rating_value, usr.user_ip, usr.created_at, usr.updated_at,
                            bc.name as category_name, bsi.name as sub_item_name
                     FROM user_sub_item_ratings usr
                     LEFT JOIN bottle_categories bc ON usr.category_id = bc.id
                     LEFT JOIN bottle_sub_items bsi ON usr.sub_item_id = bsi.id
                     ORDER BY usr.updated_at DESC`
                );
                filename = `sub_item_ratings_${new Date().toISOString().split('T')[0]}`;
                break;
            case 'questions':
                data = await dbConfig.query('SELECT * FROM question_bank WHERE is_active = 1');
                filename = `question_bank_${new Date().toISOString().split('T')[0]}`;
                break;
            default:
                throw new AppError('不支持的导出类型', 400);
        }

        if (format === 'csv') {
            if (data.length === 0) {
                throw new AppError('没有数据可导出', 404);
            }

            const headers = Object.keys(data[0]);
            const csvContent = [
                headers.join(','),
                ...data.map(row => 
                    headers.map(header => {
                        const value = row[header];
                        if (typeof value === 'object') {
                            return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
                        }
                        return `"${String(value).replace(/"/g, '""')}"`;
                    }).join(',')
                )
            ].join('\n');

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
            res.send('\ufeff' + csvContent);
        } else {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}.json"`);
            res.json({
                success: true,
                data: data,
                exportTime: new Date().toISOString(),
                totalRecords: data.length
            });
        }
    });
}

module.exports = new AdminController();
