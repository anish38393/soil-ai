import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

router.post('/chat', async (req, res) => {
    try {
        const { transcript, context } = req.body;

        if (!transcript) {
            return res.status(400).json({ error: "Transcript is required" });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
        }

        const ai = new GoogleGenAI({});

        const prompt = `
        You are AgriSoil Voice Assistant, an AI built to help farmers with soil health, crop recommendations, fertilizer advice, and farming tips.
        You must communicate securely via JSON.

        The farmer has spoken the following transcript (which may be in English or a regional language like Kannada, Telugu, or Tamil):
        "${transcript}"

        Here is the current state (context) of the farmer's dashboard:
        ${JSON.stringify(context || {}, null, 2)}

        INSTRUCTIONS:
        1. Analyze the farmer's intent based on the transcript and the provided context.
        2. Give a helpful, natural-sounding response in 1-2 concise sentences. The response MUST be in the same language the farmer spoke in.
        3. If the farmer is dictating soil parameters (e.g. "My pH is 6.5 and moisture is 30%"), return an action payload to update the UI. Keep existing context values if they weren't mentioned and only send the updated/new values in the payload.
        4. If the farmer asks for a crop, check the context. If soil analysis results exist in the context, recommend based on that. If not, tell them they need to analyze their soil first.
        5. DO NOT provide markdown formatting (like \`\`\`json). Just return the raw JSON object.

        RETURN EXACTLY THIS JSON STRUCTURE:
        {
           "spoken_response": "The text you want to say back to the farmer. Must be in the language they used.",
           "action": {
               "type": "UPDATE_SOIL",
               "payload": {
                   "ph": 6.5,
                   "nitrogen": null,
                   "phosphorus": null,
                   "potassium": null,
                   "moisture": 30
               }
           } // ONLY include the "action" object if they are dictating soil data. Otherwise, omit it or set it to null.
        }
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
        console.error("Error in conversational route:", error);
        res.status(500).json({ error: "Failed to process chat." });
    }
});

export default router;
