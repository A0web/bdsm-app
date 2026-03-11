const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'bdsm_test.db');
const db = new sqlite3.Database(dbPath);

async function cleanup() {
    return new Promise((resolve, reject) => {
        db.all("SELECT id, question_text FROM question_bank", [], async (err, rows) => {
            if (err) return reject(err);

            const jsonQuestions = [];
            const plainQuestions = [];

            rows.forEach(row => {
                try {
                    if (row.question_text.trim().startsWith('{')) {
                        const parsed = JSON.parse(row.question_text);
                        if (parsed['zh-CN']) {
                            jsonQuestions.push({
                                id: row.id,
                                text: parsed['zh-CN'],
                                full: row.question_text
                            });
                        }
                    } else {
                        plainQuestions.push({
                            id: row.id,
                            text: row.question_text
                        });
                    }
                } catch (e) {
                    plainQuestions.push({
                        id: row.id,
                        text: row.question_text
                    });
                }
            });

            console.log(`Found ${jsonQuestions.length} JSON questions and ${plainQuestions.length} plain text questions.`);

            let deletedCount = 0;
            const deletePromises = [];

            for (const plain of plainQuestions) {
                // Find matching JSON question
                const match = jsonQuestions.find(jq => jq.text === plain.text);
                if (match) {
                    console.log(`Duplicate found: "${plain.text}" (ID: ${plain.id}) matches JSON ID: ${match.id}`);
                    deletePromises.push(new Promise((res, rej) => {
                        db.run("DELETE FROM question_bank WHERE id = ?", [plain.id], (err) => {
                            if (err) rej(err);
                            else res();
                        });
                    }));
                    deletedCount++;
                }
            }

            try {
                await Promise.all(deletePromises);
                console.log(`Deleted ${deletedCount} duplicate plain text questions.`);
                resolve();
            } catch (e) {
                reject(e);
            }
        });
    });
}

cleanup().then(() => {
    db.close();
}).catch(err => {
    console.error(err);
    db.close();
});
