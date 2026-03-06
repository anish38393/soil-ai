import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { datasets } from '../utils/csvLoader.js';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { ph, nitrogen, phosphorus, potassium, soilType } = req.body;

        // Determine target nutrients based on Soil Type if provided, else general defaults
        let target_n = 40;
        let target_p = 20;
        let target_k = 20;

        if (soilType && datasets.soilType && datasets.soilType.length > 0) {
            const match = datasets.soilType.find(s => s.soil_type.toLowerCase() === soilType.toLowerCase());
            if (match) {
                target_n = Number(match.required_n);
                target_p = Number(match.required_p);
                target_k = Number(match.required_k);
            }
        }

        // Calculate Nutrient Gaps
        const nitrogen_needed = Math.max(0, target_n - nitrogen);
        const phosphorus_needed = Math.max(0, target_p - phosphorus);
        const potassium_needed = Math.max(0, target_k - potassium);

        let fertilizers = [];

        // Try AI generation first
        if (process.env.GEMINI_API_KEY) {
            try {
                const ai = new GoogleGenAI({});
                const prompt = `You are an expert agronomist for Smart Soil Advisor.
The farmer needs to add exactly ${nitrogen_needed} kg/ha of Nitrogen, ${phosphorus_needed} kg/ha of Phosphorus, and ${potassium_needed} kg/ha of Potassium to reach ideal levels for their soil type (${soilType}). Their current soil pH is ${ph}.

Provide exactly 3 specific, highly actionable fertilizer recommendations (mix of chemical and organic). 
Output ONLY a JSON array, where each element is an object like:
{"name": "Name of fertilizer", "type": "chemical or organic", "reason": "Why they should use it and specifically how it fixes their particular nutrient gaps"}
Do not include \`\`\`json or markdown formatting in your response. Just the raw array bracket string.`;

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

                fertilizers = JSON.parse(responseText);

            } catch (aiError) {
                console.warn("AI Generation for fertilizer failed, using rule-based fallback.", aiError);
            }
        }

        // Rule-based fallback if AI fails or is unavailable
        if (fertilizers.length === 0) {
            if (nitrogen_needed > 0) {
                fertilizers.push({ name: "Urea (46-0-0)", type: "chemical", reason: `Need to add ${nitrogen_needed} kg/ha of Nitrogen` });
                if (nitrogen_needed > 10) fertilizers.push({ name: "Vermicompost", type: "organic", reason: "Boosts nitrogen naturally" });
            }
            if (phosphorus_needed > 0) {
                fertilizers.push({ name: "DAP (18-46-0)", type: "chemical", reason: `Need to add ${phosphorus_needed} kg/ha of Phosphorus` });
                if (phosphorus_needed > 5) fertilizers.push({ name: "Bone Meal", type: "organic", reason: "Rich in phosphorus" });
            }
            if (potassium_needed > 0) {
                fertilizers.push({ name: "MOP (0-0-60)", type: "chemical", reason: `Need to add ${potassium_needed} kg/ha of Potassium` });
                if (potassium_needed > 5) fertilizers.push({ name: "Wood Ash", type: "organic", reason: "Natural potassium source" });
            }
            if (ph < 6.0) {
                fertilizers.push({ name: "Agricultural Lime", type: "chemical", reason: "Raises soil pH to combat acidity" });
            } else if (ph > 7.5) {
                fertilizers.push({ name: "Elemental Sulfur", type: "chemical", reason: "Lowers soil pH" });
            }
            if (fertilizers.length === 0) {
                fertilizers.push({ name: "Compost", type: "organic", reason: "Maintains overall soil health" });
            }
        }

        res.json({
            nitrogen_needed,
            phosphorus_needed,
            potassium_needed,
            recommendations: fertilizers
        });

    } catch (error) {
        console.error("Error in fertilizer-advice:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

export default router;
