const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'bdsm_test.db');
const db = new sqlite3.Database(dbPath);

const idsToDelete = [
    '72402075-e5e4-4645-af5f-fc7a94e1e676',
    '85bf8480-9790-4055-b731-1cfe6fd1f611',
    '51c42fde-975d-472c-97af-7084a3037331'
];

db.run(`DELETE FROM question_bank WHERE id IN (${idsToDelete.map(() => '?').join(',')})`, idsToDelete, function(err) {
    if (err) {
        console.error(err);
    } else {
        console.log(`Deleted ${this.changes} junk questions.`);
    }
    db.close();
});
