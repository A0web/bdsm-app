const http = require('http');

http.get('http://localhost:3002/api/tests/config', (res) => {
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            if (json.success && json.data && json.data.questions) {
                console.log('Total Questions:', json.data.questions.length);
                const lastQuestions = json.data.questions.slice(-5);
                console.log('Last 5 Questions:', JSON.stringify(lastQuestions, null, 2));
                
                // Check for multi-language object in text
                const multiLangCount = json.data.questions.filter(q => typeof q.text === 'object').length;
                console.log('Multi-language Questions Count:', multiLangCount);
            } else {
                console.log('Invalid response structure');
            }
        } catch (e) {
            console.error('Parse error:', e);
        }
    });
}).on('error', (e) => {
    console.error('Request error:', e);
});
