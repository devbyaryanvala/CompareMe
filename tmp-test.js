import http from 'http';

async function testPost(path, body) {
    return new Promise((resolve) => {
        const payload = JSON.stringify(body);
        const req = http.request({
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': payload.length
            }
        }, (res) => {
            let data = '';
            res.on('data', d => data += d);
            res.on('end', () => resolve({ status: res.statusCode, data }));
        });
        req.on('error', (e) => resolve({ error: e.message }));
        req.write(payload);
        req.end();
    });
}

(async () => {
    console.log("Testing Login with object password (NoSQL Injection attempt)...");
    const resAuth = await testPost('/api/auth/login', { email: 'admin@user.com', password: { "$ne": null } });
    console.log("Status:", resAuth.status);
    console.log("Response:", resAuth.data);

    console.log("\nTesting Register with array username...");
    const resReg = await testPost('/api/auth/register', { username: ["admin"], email: "test@test.com", password: "123" });
    console.log("Status:", resReg.status);
    console.log("Response:", resReg.data);

    if (resAuth.status === 400 && resReg.status === 400) {
        console.log("\n✅ Security fixes are working correctly (rejected invalid types).");
    } else {
        console.log("\n❌ Security test failed. Server did not return 400 on invalid types.");
    }
})();
