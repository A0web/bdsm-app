const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'bdsm_test.db');
const db = new sqlite3.Database(dbPath);

async function migrate() {
    return new Promise((resolve, reject) => {
        db.all("SELECT id, question_text, tags FROM question_bank", [], async (err, rows) => {
            if (err) return reject(err);

            const updates = [];
            const deletes = [];
            const processedTexts = new Set();

            // First pass: collect existing JSON texts to avoid duplicates
            rows.forEach(row => {
                if (row.question_text.trim().startsWith('{')) {
                    try {
                        const obj = JSON.parse(row.question_text);
                        Object.values(obj).forEach(val => processedTexts.add(val));
                    } catch (e) {}
                }
            });

            // Second pass: identify plain text questions to update
            for (const row of rows) {
                const text = row.question_text.trim();
                if (!text.startsWith('{')) {
                    // It's plain text
                    // Check if it's already covered by an existing JSON question
                    if (processedTexts.has(text)) {
                        console.log(`Duplicate plain text found (will delete): ${text.substring(0, 30)}...`);
                        deletes.push(row.id);
                        continue;
                    }

                    // Not covered, convert to JSON
                    const isChinese = /[\u4e00-\u9fa5]/.test(text);
                    const langKey = isChinese ? 'zh-CN' : 'en-US';
                    const newObj = { [langKey]: text };
                    const newJson = JSON.stringify(newObj);
                    
                    // Update tags if needed
                    let newTags = row.tags || '';
                    if (!newTags.includes('multilang')) {
                        newTags = newTags ? `${newTags},multilang` : 'multilang';
                    }

                    updates.push({
                        id: row.id,
                        text: newJson,
                        tags: newTags
                    });
                    
                    // Add to processed to prevent self-duplicates if list has dupes
                    processedTexts.add(text);
                }
            }

            console.log(`Found ${updates.length} questions to migrate to JSON.`);
            console.log(`Found ${deletes.length} duplicate questions to delete.`);

            // Execute updates
            const updatePromises = updates.map(upd => new Promise((res, rej) => {
                db.run("UPDATE question_bank SET question_text = ?, tags = ? WHERE id = ?", [upd.text, upd.tags, upd.id], (err) => {
                    if (err) rej(err);
                    else res();
                });
            }));

            // Execute deletes
            const deletePromises = deletes.map(id => new Promise((res, rej) => {
                db.run("DELETE FROM question_bank WHERE id = ?", [id], (err) => {
                    if (err) rej(err);
                    else res();
                });
            }));

            try {
                await Promise.all([...updatePromises, ...deletePromises]);
                console.log('Migration completed successfully.');
                resolve();
            } catch (e) {
                reject(e);
            }
        });
    });
}

migrate().then(() => {
    db.close();
}).catch(err => {
    console.error(err);
    db.close();
});
