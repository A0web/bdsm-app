const https = require('http'); // zyuxian is http
const url = 'http://www.zyuxian.com/bdsmtest/';

const options = {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
};

const req = https.get(url, options, (res) => {
    console.log('Status:', res.statusCode);
    console.log('Headers:', res.headers);
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        console.log('Body length:', data.length);
        console.log('First 500 chars:', data.substring(0, 500));
    });
});

req.on('error', (e) => {
    console.error('Error:', e);
});
