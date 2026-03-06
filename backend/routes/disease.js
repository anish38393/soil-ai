import express from 'express';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

// Configure multer to store files in memory
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', upload.single('image'), async (req, res) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
        }

        if (!req.file) {
            return res.status(400).json({ error: "No image file provided." });
        }

        const ai = new GoogleGenAI({});

        // Convert the buffer to base64
        const imageBase64 = req.file.buffer.toString('base64');
        const mimeType = req.file.mimetype;

        const prompt = `
        You are an expert agricultural AI, specialized in identifying plant pests and diseases.
        Analyze this image of a plant/leaf. 
        
        Respond ONLY with a valid JSON object in the following format. Ensure the keys are exactly as specified. Do NOT wrap the JSON in markdown blocks like \`\`\`json.
        {
            "diagnosis": "Name of the crop and the specific disease or pest identified. If healthy, state that it is healthy.",
            "confidence": "High, Medium, or Low",
            "treatment_steps": [
                "Step 1 for organic or primary treatment",
                "Step 2...",
                "Step 3..."
            ]
        }
        `;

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

        // Clean up the text in case Gemini wraps it in markdown despite our instructions
        let responseText = response.text.trim();
        if (responseText.startsWith('\`\`\`json')) {
            responseText = responseText.replace(/^\`\`\`json\s*/, '').replace(/\s*\`\`\`$/, '');
        } else if (responseText.startsWith('\`\`\`')) {
            responseText = responseText.replace(/^\`\`\`\s*/, '').replace(/\s*\`\`\`$/, '');
        }

        const jsonResult = JSON.parse(responseText);
        res.json(jsonResult);

    } catch (error) {
        console.error("Error identifying disease with Gemini:", error);

        let errorMessage = "Failed to analyze image.";
        let statusCode = 500;

        if (error.status === 429 || (error.message && error.message.includes('429'))) {
            errorMessage = "Gemini AI Rate Limit Exceeded. Please try again in a minute.";
            statusCode = 429;
        } else if (error.status === 400 || (error.message && error.message.includes('400'))) {
            errorMessage = "Invalid image format or request. Please try a different image.";
            statusCode = 400;
        }

        res.status(statusCode).json({
            error: errorMessage,
            details: error.message
        });
    }
});

export default router;
