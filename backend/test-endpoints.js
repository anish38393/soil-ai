import fetch from 'node-fetch';

async function testApi() {
    console.log('Testing /api/fertilizer-advice...');
    const fRes = await fetch('http://localhost:5000/api/fertilizer-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ph: 6.5, nitrogen: 10, phosphorus: 10, potassium: 10, soilType: 'loamy' })
    });
    console.log(JSON.stringify(await fRes.json(), null, 2));

    console.log('Testing /api/sustainability-tips...');
    const tRes = await fetch('http://localhost:5000/api/sustainability-tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ph: 6.5, moisture: 45, nitrogen: 10, potassium: 10, soil_condition: 'loamy' })
    });
    console.log(JSON.stringify(await tRes.json(), null, 2));
}

testApi();
