import fetch from 'node-fetch';

async function testCalendar() {
    try {
        const response = await fetch('http://localhost:5000/api/calendar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ crop: 'Rice', location: { lat: 28.6139, lng: 77.2090 } })
        });
        const data = await response.json();
        console.log(JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("Error:", error);
    }
}
testCalendar();
