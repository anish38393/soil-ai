import express from 'express';
import { execFile } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import twilio from 'twilio';
import { getForecast } from '../services/weatherService.js';
import { generateSustainabilityReasoning } from '../services/llmService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const inputData = req.body;

        // 1. Gather Soil Data
        const soil_N = inputData.nitrogen || 0;
        const soil_P = inputData.phosphorus || 0;
        const soil_K = inputData.potassium || 0;
        const ph = inputData.ph || 0;
        const soil_type = inputData.soil_type || 'Loamy';
        const crop = inputData.crop || 'Rice'; // Target crop to evaluate
        const lat = inputData.location?.lat || 28.6139; // default New Delhi
        const lng = inputData.location?.lng || 77.2090;

        // 2. Fetch Weather Data (Next 7-10 days forecast)
        let weatherData = null;
        try {
            weatherData = await getForecast(lat, lng);
        } catch (weatherErr) {
            console.error("Failed to fetch weather:", weatherErr);
            weatherData = {
                temperature_avg: 25,
                rainfall_forecast: 800,
                humidity_avg: 60,
                condition: "Clear"
            };
        }

        // 3. Fused Data object for ML script
        const fusedData = {
            soil_N,
            soil_P,
            soil_K,
            ph,
            soil_type,
            temperature_avg: weatherData.temperature_avg,
            rainfall_forecast: weatherData.rainfall_forecast,
            humidity_avg: weatherData.humidity_avg,
            crop
        };

        // 4. Hit Python ML script for Inference
        const pythonExecutable = path.resolve(__dirname, '../../venv/Scripts/python.exe');
        const scriptPath = path.resolve(__dirname, '../../ml/predict_sustainability.py');
        const args = [scriptPath, JSON.stringify(fusedData)];

        execFile(pythonExecutable, args, async (error, stdout, stderr) => {
            if (error) {
                console.error("Error executing Python ML script:", error);
                console.error("Stderr:", stderr);
                return res.status(500).json({ error: "ML Pipeline execution failed." });
            }

            try {
                const mlResult = JSON.parse(stdout.trim());

                if (mlResult.error) {
                    return res.status(500).json({ error: mlResult.error });
                }

                // 5. Reasoning Layer (LLM)
                const llmExplanation = await generateSustainabilityReasoning(mlResult, weatherData, fusedData);

                // Send Twilio SMS Notification
                try {
                    const accountSid = process.env.TWILIO_ACCOUNT_SID || 'your_twilio_account_sid_here';
                    const authToken = process.env.TWILIO_AUTH_TOKEN || '[AuthToken]';
                    const client = twilio(accountSid, authToken);
                    const messageBody = `AI Crop Sustainability Prediction\n${mlResult.sustainability_confidence}% Match\nData-fused recommendation for ${mlResult.crop} using 7-day weather forecast (Avg Temp: ${weatherData.temperature_avg}°C, Rain: ${weatherData.rainfall_forecast}mm), soil fertility (N:${fusedData.soil_N}, P:${fusedData.soil_P}, K:${fusedData.soil_K}), and ML analysis.`;

                    client.messages
                        .create({
                            body: messageBody,
                            from: '+17479662376',
                            to: '+916362341448'
                        })
                        .then(message => console.log('Twilio SMS sent, SID:', message.sid))
                        .catch(err => console.error('Twilio SMS sending error:', err));
                } catch (smsErr) {
                    console.error('Error with Twilio SMS setup:', smsErr);
                }

                // 6. Return standard structured response
                res.json({
                    recommended_crop: mlResult.crop,
                    sustainability_level: mlResult.sustainability,
                    confidence: mlResult.sustainability_confidence,
                    estimated_growth_duration_days: mlResult.estimated_days,
                    weather_risk: mlResult.risk,
                    weather_data: weatherData, // Return to show user the exact forecast used
                    ai_explanation: llmExplanation
                });

            } catch (parseErr) {
                console.error("Failed to parse ML output:", parseErr);
                console.error("Raw output was:", stdout);
                return res.status(500).json({ error: "Failed to parse ML output" });
            }
        });

    } catch (err) {
        console.error("Crop Sustainability Error:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

export default router;
