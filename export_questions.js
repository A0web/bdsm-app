const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'bdsm_test.db');
const db = new sqlite3.Database(dbPath);

console.log('Connecting to database at:', dbPath);

db.serialize(() => {
    db.all("SELECT id, question_text, category_id, tags FROM question_bank WHERE tags LIKE '%multilang%'", [], (err, rows) => {
        if (err) {
            console.error('Error querying database:', err);
            return;
        }
        
        const needTranslation = [];
        
        rows.forEach(row => {
            try {
                let textObj = JSON.parse(row.question_text);
                const keys = Object.keys(textObj);
                
                // If it only has zh-CN or is missing others
                if (!keys.includes('en-US') || !keys.includes('zh-TW') || !keys.includes('ja-JP')) {
                    needTranslation.push({
                        id: row.id,
                        zh: textObj['zh-CN'] || Object.values(textObj)[0]
                    });
                }
            } catch (e) {
                console.error(`Error processing row ${row.id}:`, e);
            }
        });
        
        console.log(`Found ${needTranslation.length} questions needing translation.`);
        fs.writeFileSync('questions_to_translate.json', JSON.stringify(needTranslation, null, 2));
        console.log('Saved to questions_to_translate.json');
        
        db.close();
    });
});
