import { GoogleGenAI } from '@google/genai';

/**
 * Intelligent Reasoning service using Google Gemini AI.
 */
export const generateSustainabilityReasoning = async (mlResults, weatherData, soilData) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            console.warn("GEMINI_API_KEY is not set. Falling back to rule-based logic.");
            return getFallbackReasoning(mlResults, weatherData, soilData);
        }

        const ai = new GoogleGenAI({});

        const { crop, sustainability, estimated_days, risk } = mlResults;
        const { temperature_avg, rainfall_forecast, humidity_avg, condition } = weatherData;

        const prompt = `
        You are an expert AI Agronomist for "Smart Soil Advisor". 
        I have analyzed some soil and weather data for a farmer, and our ML model has made a recommendation. 
        I need you to write a short, insightful, and practical 2-3 sentence explanation for the farmer on WHY this recommendation makes sense and what they should watch out for.

        Here is the data:
        - Target Crop: ${crop}
        - Sustainability Level predicted: ${sustainability}
        - Estimated Growth Days: ${estimated_days}
        - ML Risk Profile: ${risk}
        
        - Soil data: pH ${soilData.ph}, Nitrogen ${soilData.soil_N} kg/ha, Phosphorus ${soilData.soil_P} kg/ha, Potassium ${soilData.soil_K} kg/ha, Type: ${soilData.soil_type}.
        - 10-day Weather Forecast: Avg Temp ${temperature_avg}°C, Rainfall ${rainfall_forecast}mm, Humidity ${humidity_avg}%, Condition: ${condition}.

        Write a concise, professional explanation addressed to the user. Do not include markdown formatting or bullet points. Just return the text.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        if (response.text) {
            return response.text;
        } else {
            throw new Error("Empty response from GenAI");
        }

    } catch (error) {
        console.error("Error generating AI reasoning:", error);
        return getFallbackReasoning(mlResults, weatherData, soilData);
    }
};

const getFallbackReasoning = (mlResults, weatherData, soilData) => {
    // Generate a contextual but rule-based explanation
    const { crop, sustainability, estimated_days, risk } = mlResults;
    const { temperature_avg, rainfall_forecast, humidity_avg, condition } = weatherData;

    let conditionExplanation = "";
    if (temperature_avg > 35) {
        conditionExplanation = `The forecasted temperatures are quite high (avg ${temperature_avg}°C), so ensure adequate watering. `;
    } else if (temperature_avg < 15) {
        conditionExplanation = `The forecasted temperatures are quite low (avg ${temperature_avg}°C), which might slow down initial growth. `;
    } else {
        conditionExplanation = `The forecasted temperatures (avg ${temperature_avg}°C) are ideal. `;
    }

    if (rainfall_forecast > 1000) {
        conditionExplanation += `Expect heavy rainfall (${rainfall_forecast}mm projected); ensure strict drainage. `;
    } else if (rainfall_forecast < 100) {
        conditionExplanation += `Expect dry conditions (${rainfall_forecast}mm projected); irrigation will be necessary. `;
    }

    let reason = `${crop} is recommended with a **${sustainability}** sustainability level. ` +
        `The crop is expected to mature in approximately **${estimated_days} days** with a **${risk}** risk profile. ` +
        conditionExplanation + `Your soil's pH (${soilData.ph}) and Nitrogen (${soilData.soil_N}) levels are factored into this prediction. ` +
        ((sustainability === 'High' && risk === 'Low')
            ? `Overall, this crop is an excellent choice for these fused conditions.`
            : `Please monitor the crop closely against the identified risks.`);

    return reason;
};
