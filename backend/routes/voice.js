import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

router.post('/voice-parse', async (req, res) => {
    try {
        const { transcript } = req.body;

        if (!transcript) {
            return res.status(400).json({ error: "Transcript is required" });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
        }

        const ai = new GoogleGenAI({});

        const prompt = `
        You are an AI assistant helping a farmer input soil data into an application.
        The farmer has spoken the following transcript (which may be in English, Kannada, Telugu, Tamil, or a mix of regional languages):
        "${transcript}"
        
        Extract the following soil parameters from this transcript: pH, Nitrogen, Phosphorus, Potassium, Moisture.
        (Note: the user might use regional translations for these terms, e.g. "rasasara" for pH, "sarajanaka"/"natrajani" for Nitrogen, "ranjaka"/"bhasvaram" for Phosphorus, "tevamsha"/"tema" for Moisture, etc. Be smart about understanding their intent).
        Return ONLY a JSON object with these keys (use exactly these lowercase keys: 'ph', 'nitrogen', 'phosphorus', 'potassium', 'moisture').
        Ensure the values are numbers.
        If a value is not mentioned in the transcript, set it to 0. 
        Do not include markdown formatting like \`\`\`json. Just return the raw JSON object.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        if (response.text) {
            let cleanText = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsedData = JSON.parse(cleanText);
            return res.json(parsedData);
        } else {
            throw new Error("Empty response from GenAI");
        }
    } catch (error) {
        console.error("Error parsing voice transcript:", error);
        res.status(500).json({ error: "Failed to parse transcript." });
    }
});

export default router;
