import express from 'express';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { crop, location } = req.body;

        if (!crop) {
            return res.status(400).json({ error: "Crop is required to generate a calendar." });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: "GEMINI_API_KEY is not configured." });
        }

        const ai = new GoogleGenAI({});

        const locString = location ? `Latitude: ${location.lat}, Longitude: ${location.lng}` : 'an unknown location';

        const prompt = `
            You are an expert agricultural AI. Create a 12-week (3-month) smart farming calendar for a farmer growing ${crop} at ${locString}.
            
            Return the calendar STRICTLY as a JSON object with a single "weeks" array containing 12 objects. 
            Each object MUST have the following keys:
            - "week": Number (1 to 12)
            - "phase": String (e.g., "Sowing", "Vegetative Growth", "Flowering", "Harvesting", etc.)
            - "action": String (A very short, actionable tip for that week, e.g., "Prepare soil and add base fertilizer", "Check for pests", etc.)
            - "water_need": String (e.g., "Low", "Medium", "High", "Critical")
            
            Do NOT wrap the response in markdown blocks like \`\`\`json. Return ONLY standard JSON.
        `;

        const aiResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        let rawText = aiResponse.text.trim();

        // Strip markdown if Gemini ignores the strict instruction
        if (rawText.startsWith('```json')) {
            rawText = rawText.replace(/^```json\n/, '').replace(/\n```$/, '');
        } else if (rawText.startsWith('```')) {
            rawText = rawText.replace(/^```.*\n/, '').replace(/\n```$/, '');
        }

        const calendarData = JSON.parse(rawText);

        res.json(calendarData);
    } catch (error) {
        console.error("Error generating calendar:", error);
        try {
            fs.writeFileSync('calendar_error.log', error.stack || error.toString());
        } catch (e) { }

        // Fallback static calendar so the UI doesn't break if Gemini free tier hits a rate limit (429)
        const cropName = req.body.crop || "Crop";
        const fallbackCalendar = {
            weeks: Array.from({ length: 12 }, (_, i) => {
                const weekNum = i + 1;
                let phase = "Growing";
                let action = `Monitor ${cropName} for pests and ensure adequate sunlight.`;
                let water_need = "Medium";

                if (weekNum <= 2) { phase = "Sowing"; action = `Prepare soil and plant ${cropName} seeds.`; water_need = "High"; }
                else if (weekNum >= 3 && weekNum <= 6) { phase = "Vegetative Growth"; action = "Apply base fertilizers and clear weeds."; water_need = "Medium"; }
                else if (weekNum >= 7 && weekNum <= 10) { phase = "Flowering / Maturation"; action = "Ensure consistent watering, do not overwater."; water_need = "High"; }
                else if (weekNum >= 11) { phase = "Harvesting"; action = `Prepare for harvesting ${cropName}.`; water_need = "Low"; }

                return { week: weekNum, phase, action, water_need };
            })
        };

        // Send fallback instead of 500
        res.json(fallbackCalendar);
    }
});

export default router;
