import express from 'express';

const router = express.Router();

router.post('/', (req, res) => {
    try {
        const { ph, moisture, nitrogen, phosphorus, potassium } = req.body;

        let totalScore = 0;

        // pH Score (ideal 6.0 - 7.5)
        let phScore = 20;
        if (ph >= 6.0 && ph <= 7.5) phScore = 100;
        else if (ph >= 5.5 && ph <= 8.0) phScore = 60;
        totalScore += phScore;

        // Moisture Score (ideal 20 - 60)
        let moistScore = 15;
        if (moisture >= 20 && moisture <= 60) moistScore = 100;
        else if (moisture >= 10 && moisture <= 75) moistScore = 55;
        totalScore += moistScore;

        // Nitrogen Score (ideal 20 - 50)
        let nScore = 15;
        if (nitrogen >= 20 && nitrogen <= 50) nScore = 100;
        else if (nitrogen >= 10 && nitrogen <= 70) nScore = 55;
        totalScore += nScore;

        // Phosphorus Score (ideal 15 - 40)
        let pScore = 15;
        if (phosphorus >= 15 && phosphorus <= 40) pScore = 100;
        else if (phosphorus >= 8 && phosphorus <= 55) pScore = 55;
        totalScore += pScore;

        // Potassium Score (ideal 15 - 35)
        let kScore = 15;
        if (potassium >= 15 && potassium <= 35) kScore = 100;
        else if (potassium >= 8 && potassium <= 50) kScore = 55;
        totalScore += kScore;

        const avgScore = Math.round(totalScore / 5);

        let soil_condition = "Poor";
        if (avgScore >= 75) soil_condition = "Good";
        else if (avgScore >= 45) soil_condition = "Moderate";

        res.json({
            soil_health_score: avgScore,
            soil_condition: soil_condition,
            details: {
                ph: { value: ph, score: phScore },
                moisture: { value: moisture, score: moistScore },
                nitrogen: { value: nitrogen, score: nScore },
                phosphorus: { value: phosphorus, score: pScore },
                potassium: { value: potassium, score: kScore }
            }
        });

    } catch (error) {
        console.error("Error in soil-health:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

export default router;
