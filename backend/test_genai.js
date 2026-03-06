import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import 'dotenv/config';

async function test() {
    try {
        const ai = new GoogleGenAI({});
        // Create a dummy base64 image (1x1 transparent PNG)
        const imageBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAZdEVYdFNvZnR3YXJlAHBhaW50Lm5ldCA0LjAuOWsZ3gMAAAANSURBVBhXY3j//z8DAAJoBhK88qHFAAAAAElFTkSuQmCC";
        const mimeType = "image/png";

        const prompt = "What do you see in this image?";

        console.log("Calling generateContent...");
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                prompt,
                {
                    inlineData: {
                        mimeType: mimeType,
                        data: imageBase64
                    }
                }
            ]
        });

        console.log("Success:", response.text);
    } catch (err) {
        console.error("FAILED:");
        console.error(err.message, err.status);
    }
}

test();
