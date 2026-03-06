// Node 22 comes with built-in fetch.

async function testVoice() {
    console.log("Testing voice endpoint...");
    const transcript = "I think my soil ph is 6.5, nitrogen is around 40, and the moisture is super low, like 15 percent. Oh, and phosphorus is 25.";

    console.log("Transcript:", transcript);

    try {
        const response = await fetch('http://localhost:5000/api/voice-parse', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ transcript })
        });

        if (!response.ok) {
            console.error("Endpoint responded with error status:", response.status);
            const text = await response.text();
            console.error(text);
            return;
        }

        const data = await response.json();
        console.log("Received data from Gemini:", data);
    } catch (error) {
        console.error("Fetch error:", error);
    }
}

testVoice();
