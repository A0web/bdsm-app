const dbConfig = require('./server/config/database');
require('dotenv').config();

async function fix() {
    try {
        await dbConfig.connect();
        console.log('Connected to DB');
        
        try {
            await dbConfig.run('ALTER TABLE shared_custom_tests ADD COLUMN watermark_text TEXT');
            console.log('Added watermark_text column');
        } catch (e) {
            console.log('Error adding column (maybe exists):', e.message);
        }

        await dbConfig.close();
    } catch (e) {
        console.error(e);
    }
}

fix();
