import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const inputData = req.body;

        if (!process.env.GEMINI_API_KEY) {
            console.warn("GEMINI_API_KEY is missing. Using fallback.");
            return res.json({
                recommended_crops: ["Wheat", "Sugarcane"],
                predicted_yield_per_acre: 3.0
            });
        }

        const ai = new GoogleGenAI({});
        const prompt = `You are an expert agronomist for Smart Soil Advisor.
The farmer has provided the following soil and environmental data:
${JSON.stringify(inputData, null, 2)}

Based on this data, analyze the farming viability and recommend the most suitable crops.
Provide exactly a JSON object in this exact format:
{
  "recommended_crops": ["Crop Name 1", "Crop Name 2", "Crop Name 3"],
  "predicted_yield_per_acre": 4.5
}
Do not include \`\`\`json or markdown formatting in your response. Just the raw JSON string.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        let responseText = response.text.trim();
        if (responseText.startsWith('```json')) {
            responseText = responseText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (responseText.startsWith('```')) {
            responseText = responseText.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }

        const result = JSON.parse(responseText);

        res.json({
            recommended_crops: result.recommended_crops || ["Wheat", "Sugarcane"],
            predicted_yield_per_acre: result.predicted_yield_per_acre || 3.0
        });

    } catch (error) {
        console.error("Error in AI crop-recommendation route:", error);
        // Fallback for rate limits (429) or other errors
        res.json({
            recommended_crops: ["Wheat", "Sugarcane"],
            predicted_yield_per_acre: 3.0
        });
    }
});

export default router;
