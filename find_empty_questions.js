const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('bdsm_test.db');
db.all("SELECT id, question_text FROM question_bank WHERE question_text LIKE '%\"zh-CN\":\"\"%'", (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log(JSON.stringify(rows, null, 2));
    }
    db.close();
});
