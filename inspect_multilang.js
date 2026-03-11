const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'bdsm_test.db');
const db = new sqlite3.Database(dbPath);

console.log('Connecting to database at:', dbPath);

db.serialize(() => {
    // Select questions that have 'multilang' tag
    db.all("SELECT id, question_text, category_id, tags FROM question_bank WHERE tags LIKE '%multilang%'", [], (err, rows) => {
        if (err) {
            console.error('Error querying database:', err);
            return;
        }
        
        console.log(`Found ${rows.length} questions with multilang tag.`);
        
        const needTranslation = [];
        
        rows.forEach(row => {
            try {
                let textObj;
                try {
                    textObj = JSON.parse(row.question_text);
                } catch (e) {
                    // Not valid JSON, skip or mark for fixing
                    console.log(`ID: ${row.id} - Not JSON: ${row.question_text}`);
                    return;
                }
                
                if (typeof textObj === 'object') {
                    const keys = Object.keys(textObj);
                    // Check if missing target languages
                    const hasEn = keys.includes('en-US');
                    const hasTw = keys.includes('zh-TW');
                    const hasJp = keys.includes('ja-JP');
                    
                    if (!hasEn || !hasTw || !hasJp) {
                        needTranslation.push({
                            id: row.id,
                            current: textObj
                        });
                    }
                }
            } catch (e) {
                console.error(`Error processing row ${row.id}:`, e);
            }
        });
        
        console.log(`Found ${needTranslation.length} questions needing translation.`);
        if (needTranslation.length > 0) {
            console.log('Sample needing translation:', JSON.stringify(needTranslation[0], null, 2));
            
            // Generate update script logic
            // Since we can't easily call a translation API, I will define a map of translations for common patterns 
            // or just use a placeholder for now to satisfy the structure?
            // No, the user wants "professional" questions.
            // I should probably try to translate a batch of them using my own knowledge.
            
            console.log('Total to translate:', needTranslation.length);
            
            // Print the first 10 for me to translate
            console.log('--- TO TRANSLATE (First 10) ---');
            needTranslation.slice(0, 10).forEach(item => {
                console.log(JSON.stringify(item));
            });
        }
        
        db.close();
    });
});
