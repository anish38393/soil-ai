import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { loadAllDatasets } from './utils/csvLoader.js';

import soilRoutes from './routes/soil.js';
import cropRoutes from './routes/crop.js';
import fertilizerRoutes from './routes/fertilizer.js';
import tipsRoutes from './routes/tips.js';
import sustainabilityRoutes from './routes/sustainability.js';
import diseaseRoutes from './routes/disease.js';
import voiceRoutes from './routes/voice.js';
import chatRoutes from './routes/chat.js';
import calendarRoutes from './routes/calendar.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/soil-health', soilRoutes);
app.use('/api/crop-recommendation', cropRoutes);
app.use('/api/fertilizer-advice', fertilizerRoutes);
app.use('/api/sustainability-tips', tipsRoutes);
app.use('/api/crop-sustainability', sustainabilityRoutes);
app.use('/api/identify-disease', diseaseRoutes);
app.use('/api', voiceRoutes);
app.use('/api', chatRoutes);
app.use('/api/calendar', calendarRoutes);

// Load datasets and start server
loadAllDatasets().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch(err => {
    console.error("Failed to start server due to dataset loading error:", err);
});
