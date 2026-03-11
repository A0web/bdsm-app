const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const { fetchQuestionsFromUrl, isValidQuestionContent, parseQuestionText, buildQuestionFingerprint } = require('./server/utils/questionFetcher');
const db = require('./server/config/database');
const { BottleTypes } = require('./server/config/testData');

function parseSourceConfig() {
    const raw = process.env.IMPORT_SOURCES;
    
    // Check for config file first
    const configPath = path.join(__dirname, 'server/config/import_sources.json');
    if (!raw && fs.existsSync(configPath)) {
        try {
            const fileContent = fs.readFileSync(configPath, 'utf8');
            const parsed = JSON.parse(fileContent);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed;
            }
        } catch (error) {
            console.warn('⚠️  配置文件读取失败，将使用默认配置');
        }
    }

    if (!raw) {
        return [
            { url: 'https://test.48haotest.site/', categoryName: 'Eysenck倾向测试', tags: 'eysenck,imported' }
        ];
    }
    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            return parsed.map(item => ({
                url: item.url,
                categoryName: item.categoryName || '导入题库',
                tags: item.tags || 'imported'
            })).filter(item => item.url);
        }
    } catch (error) {
        const urls = raw.split(',').map(item => item.trim()).filter(Boolean);
        return urls.map(url => ({ url, categoryName: '导入题库', tags: 'imported' }));
    }
    return [];
}

async function fixAndPopulateQuestions() {
    try {
        await db.connect();
        console.log('🔧 开始修复和初始化题库...');
        const sources = parseSourceConfig();
        const adminRow = await db.get('SELECT id FROM admins ORDER BY created_at ASC LIMIT 1');
        const adminId = adminRow ? adminRow.id : null;
        const existingRows = await db.query('SELECT id, question_text FROM question_bank WHERE is_active = 1 ORDER BY created_at ASC');
        const existingSet = new Set();
        const invalidOrDuplicateIds = [];
        existingRows.forEach((row) => {
            if (!isValidQuestionContent(row.question_text)) {
                invalidOrDuplicateIds.push(row.id);
                return;
            }
            const fingerprint = buildQuestionFingerprint(row.question_text);
            if (!fingerprint || existingSet.has(fingerprint)) {
                invalidOrDuplicateIds.push(row.id);
                return;
            }
            existingSet.add(fingerprint);
        });
        for (const id of invalidOrDuplicateIds) {
            await db.run(
                'UPDATE question_bank SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [id]
            );
        }

        let totalAdded = 0;
        for (const source of sources) {
            const categoryName = source.categoryName || '导入题库';
            let category = await db.get(
                'SELECT id, name FROM bottle_categories WHERE name = ? AND is_active = 1',
                [categoryName]
            );
            if (!category) {
                const maxSortRow = await db.get('SELECT MAX(sort_order) as max_order FROM bottle_categories');
                const maxSortOrder = maxSortRow.max_order || 0;
                const categoryId = uuidv4();
                await db.run(
                    'INSERT INTO bottle_categories (id, name, description, color, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
                    [categoryId, categoryName, `${categoryName}题库`, '#7C3AED', '🧩', maxSortOrder + 1]
                );
                category = { id: categoryId, name: categoryName };
            }

            let questions = [];
            try {
                questions = await fetchQuestionsFromUrl(source.url);
            } catch (error) {
                console.log(`⚠️  远程读取失败: ${source.url} ${error.message}`);
                continue;
            }

            console.log(`\n📝 为 "${categoryName}" 准备添加 ${questions.length} 道题目`);
            let added = 0;
            for (let i = 0; i < questions.length; i++) {
                let questionData = questions[i];
                let questionText = '';
                let targetCategoryId = category.id;
                let tags = `${categoryName},${source.tags || 'imported'}`;

                if (typeof questionData === 'object' && questionData) {
                    const sourceText = questionData.text !== undefined
                        ? questionData.text
                        : (questionData.question_text !== undefined ? questionData.question_text : questionData);
                    if (!isValidQuestionContent(sourceText)) {
                        continue;
                    }
                    const parsedText = parseQuestionText(sourceText);
                    if (typeof parsedText === 'string') {
                        const cleanText = parsedText.trim();
                        const isChinese = /[\u4e00-\u9fa5]/.test(cleanText);
                        const langKey = isChinese ? 'zh-CN' : 'en-US';
                        questionText = JSON.stringify({ [langKey]: cleanText });
                    } else {
                        questionText = JSON.stringify(parsedText);
                    }
                    if (questionData.category && BottleTypes[questionData.category]) {
                        const typeInfo = BottleTypes[questionData.category];
                        const targetCatRow = await db.get(
                            'SELECT id FROM bottle_categories WHERE name = ? AND is_active = 1',
                            [typeInfo.name]
                        );
                        if (targetCatRow) {
                            targetCategoryId = targetCatRow.id;
                        } else {
                            const maxSortRow = await db.get('SELECT MAX(sort_order) as max_order FROM bottle_categories');
                            const maxSortOrder = maxSortRow.max_order || 0;
                            const newCatId = uuidv4();
                            await db.run(
                                'INSERT INTO bottle_categories (id, name, description, color, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
                                [newCatId, typeInfo.name, typeInfo.description, typeInfo.color || '#7C3AED', '🧩', maxSortOrder + 1]
                            );
                            targetCategoryId = newCatId;
                        }
                        tags = `${typeInfo.name},multilang,imported`;
                    }
                } else {
                    const text = String(questionData).trim();
                    if (!isValidQuestionContent(text)) {
                        continue;
                    }
                    const isChinese = /[\u4e00-\u9fa5]/.test(text);
                    const langKey = isChinese ? 'zh-CN' : 'en-US';
                    const textObj = { [langKey]: text };
                    questionText = JSON.stringify(textObj);
                    tags = `${tags},multilang`;
                }

                if (!questionText) continue;

                const fingerprint = buildQuestionFingerprint(questionText);
                let isDuplicate = !fingerprint || existingSet.has(fingerprint);

                if (isDuplicate) {
                    continue;
                }

                const questionId = uuidv4();
                const difficulty = i < 3 ? 1 : (i < 8 ? 2 : 3);
                await db.run(
                    'INSERT INTO question_bank (id, category_id, question_text, question_type, difficulty_level, tags, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [
                        questionId,
                        targetCategoryId,
                        questionText,
                        'rating',
                        difficulty,
                        tags,
                        adminId
                    ]
                );
                existingSet.add(fingerprint);
                totalAdded++;
                added++;
            }
            console.log(`✅ ${categoryName} 新增 ${added} 道题目`);
        }

        console.log(`\n✅ 本次新增 ${totalAdded} 道题目`);

        console.log('\n✅ 验证修复结果...');
        const finalCount = await db.get('SELECT COUNT(*) as count FROM question_bank WHERE is_active = 1');
        console.log(`题库现在包含 ${finalCount.count} 道题目`);
        
        await db.close();
        console.log('\n🎉 题库修复和初始化完成！');
        
    } catch (error) {
        console.error('❌ 修复过程中出现错误:', error.message);
        console.error(error.stack);
    }
}

fixAndPopulateQuestions();
