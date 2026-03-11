const db = require('./server/config/database');

async function diagnoseQuestionIssue() {
    try {
        await db.connect();
        
        console.log('🔍 题库问题诊断');
        console.log('==================');
        
        // 1. 检查具体题目详情
        const question = await db.get('SELECT * FROM question_bank WHERE is_active = 1 LIMIT 1');
        console.log('\n📄 当前题目详情:');
        console.log(JSON.stringify(question, null, 2));
        
        // 2. 检查所有类别
        console.log('\n📋 所有活跃类别:');
        const categories = await db.query('SELECT * FROM bottle_categories WHERE is_active = 1 ORDER BY sort_order');
        categories.forEach((cat, index) => {
            console.log(`${index + 1}. ID: ${cat.id}`);
            console.log(`   名称: ${cat.name}`);
            console.log(`   描述: ${cat.description}`);
            console.log(`   排序: ${cat.sort_order}`);
            console.log('   ---');
        });
        
        // 3. 检查题目与类别的关联
        console.log('\n🔗 关联检查:');
        if (question && question.category_id) {
            const category = await db.get('SELECT * FROM bottle_categories WHERE id = ?', [question.category_id]);
            if (category) {
                console.log(`✅ 找到关联类别: ${category.name}`);
            } else {
                console.log(`❌ 未找到ID为 ${question.category_id} 的类别`);
                
                // 尝试查找最接近的类别
                console.log('\n🔍 尝试匹配类别:');
                for (const cat of categories) {
                    console.log(`- 类别: ${cat.name} (ID: ${cat.id})`);
                }
            }
        }
        
        // 4. 检查题目的创建时间和创建者
        console.log('\n👤 题目元数据:');
        if (question) {
            console.log(`创建时间: ${question.created_at}`);
            console.log(`创建者ID: ${question.created_by || '未设置'}`);
            
            if (question.created_by) {
                const admin = await db.get('SELECT username FROM admins WHERE id = ?', [question.created_by]);
                console.log(`创建者用户名: ${admin ? admin.username : '未找到'}`);
            }
        }
        
        await db.close();
        
    } catch (error) {
        console.error('❌ 诊断过程中出现错误:', error.message);
        console.error(error.stack);
    }
}

diagnoseQuestionIssue();