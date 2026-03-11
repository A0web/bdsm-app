const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'bdsm_test.db');
const db = new sqlite3.Database(dbPath);

const targetText = "在二人世界里，粗鲁或羞辱地对待伴侣非常吸引我。";

db.all("SELECT id, question_text FROM question_bank WHERE question_text LIKE ? OR question_text LIKE ?", [`%${targetText}%`, `%${targetText.substring(0, 10)}%`], (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log(JSON.stringify(rows, null, 2));
    }
    db.close();
});
