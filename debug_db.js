const db = require('./server/config/database');

async function check() {
    await db.connect();
    const categories = await db.query('SELECT id, name FROM bottle_categories');
    console.log('Categories:', categories);
    
    const count = await db.get('SELECT COUNT(*) as count FROM question_bank');
    console.log('Total Questions:', count.count);
    
    const sample = await db.query('SELECT id, category_id, question_text FROM question_bank ORDER BY created_at DESC LIMIT 5');
    console.log('Sample Questions:', sample);

    await db.close();
}

check();
