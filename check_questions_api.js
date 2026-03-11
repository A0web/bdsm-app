const http = require('http');

// 登录获取token
const loginData = JSON.stringify({
    username: 'admin',
    password: 'admin123'
});

const loginOpts = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/admin/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(loginData)
    }
};

const req = http.request(loginOpts, (res) => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
        const loginResult = JSON.parse(body);
        const token = loginResult.data.token;
        console.log('Token获取成功');
        
        // 获取试题
        http.get({
            hostname: 'localhost',
            port: 3001,
            path: '/api/admin/questions?page=1&limit=3',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        }, (r) => {
            let b = '';
            r.on('data', c => b += c);
            r.on('end', () => {
                console.log('试题API响应:');
                console.log(JSON.stringify(JSON.parse(b), null, 2));
            });
        });
    });
});

req.write(loginData);
req.end();