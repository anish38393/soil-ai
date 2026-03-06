import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { ph, moisture, nitrogen, potassium, soil_condition } = req.body;

        let tips = [];

        if (process.env.GEMINI_API_KEY) {
            try {
                const ai = new GoogleGenAI({});
                const prompt = `You are an expert agronomist. A farmer's soil has pH: ${ph}, Moisture: ${moisture}%, Nitrogen: ${nitrogen}, Potassium: ${potassium}. The overall condition is ${soil_condition || 'unknown'}.
Give exactly 4 unique, highly actionable sustainable farming tips tailored specifically to these metrics. Do not use generic answers.
Return ONLY a JSON array of strings. Do not include \`\`\`json or markdown formatting in your response.`;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                });

                let responseText = response.text.trim();
                if (responseText.startsWith('\`\`\`json')) {
                    responseText = responseText.replace(/^\`\`\`json\s*/, '').replace(/\s*\`\`\`$/, '');
                } else if (responseText.startsWith('\`\`\`')) {
                    responseText = responseText.replace(/^\`\`\`\s*/, '').replace(/\s*\`\`\`$/, '');
                }

                tips = JSON.parse(responseText);

            } catch (aiError) {
                console.warn("AI Generation for tips failed, using rule-based fallback.", aiError);
            }
        }

        // Rule-based fallback if AI is unavailable or fails
        if (tips.length === 0) {
            tips.push("🔄 Practice crop rotation to prevent nutrient depletion and break pest cycles");

            if (soil_condition?.toLowerCase() === 'poor') {
                tips.push("♻️ Apply organic compost immediately to start rejuvenating soil structure and microbial activity");
            }

            // Moisture based
            if (moisture < 20) {
                tips.push("💧 Use drip irrigation and mulching to conserve water (Low Moisture)");
            } else if (moisture > 60) {
                tips.push("🏗️ Install drainage systems or raised beds to prevent waterlogging");
            }

            // Nutrient / pH based
            if (nitrogen < 20) {
                tips.push("🌿 Use cover crops like clover or legumes to fix nitrogen naturally");
            }
            if (ph < 5.5) {
                tips.push("🛑 Treat with lime to correct acidic soil");
            } else if (ph > 8.0) {
                tips.push("🛑 Add sulfur to balance alkaline soil");
            }

            if (tips.length < 4) {
                tips.push("🌱 Minimize tillage to preserve soil structure and earthworm populations");
            }
        }

        res.json({ tips });

    } catch (error) {
        console.error("Error in sustainability-tips:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

export default router;
