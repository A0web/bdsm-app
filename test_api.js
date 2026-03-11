const http = require('http');

http.get('http://localhost:3001/api/tests/config', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            console.log('Success:', json.success);
            console.log('Total Questions:', json.data.questions.length);
            // Check a few multi-lang questions
            const multiLang = json.data.questions.filter(q => typeof q.text === 'object');
            console.log('Multi-lang Questions:', multiLang.length);
            if (multiLang.length > 0) {
                console.log('Sample multi-lang:', JSON.stringify(multiLang[0], null, 2));
            }
        } catch (e) {
            console.error('Parse failed:', e.message);
            console.log('Raw body:', data.substring(0, 500));
        }
    });
}).on('error', (err) => {
    console.error('Error:', err.message);
});
