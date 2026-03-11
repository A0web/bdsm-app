const fs = require('fs');
try {
    const content = fs.readFileSync('./server/data/bdsm_questions_multilang.json', 'utf8');
    const data = JSON.parse(content);
    console.log('Total questions in JSON:', data.length);
    // Log first few to verify structure
    console.log(JSON.stringify(data.slice(0, 2), null, 2));
} catch (e) {
    console.error('Error reading JSON:', e);
}
