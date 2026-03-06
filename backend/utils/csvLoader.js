import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const datasets = {
    soilNutrient: [],
    weatherClimate: [],
    cropRequirement: [],
    soilType: []
};

const loadCsv = (filename, targetArray) => {
    return new Promise((resolve, reject) => {
        const filePath = path.join(__dirname, '..', 'datasets', filename);
        if (!fs.existsSync(filePath)) {
            console.warn(`Dataset file not found: ${filePath}`);
            resolve();
            return;
        }

        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => targetArray.push(data))
            .on('end', () => {
                console.log(`Loaded ${targetArray.length} records from ${filename}`);
                resolve();
            })
            .on('error', (err) => reject(err));
    });
};

export const loadAllDatasets = async () => {
    try {
        await Promise.all([
            loadCsv('soil_nutrient_dataset.csv', datasets.soilNutrient),
            loadCsv('weather_climate_dataset.csv', datasets.weatherClimate),
            loadCsv('crop_requirement_dataset.csv', datasets.cropRequirement),
            loadCsv('soil_type_dataset.csv', datasets.soilType)
        ]);
        console.log('All datasets loaded successfully.');
    } catch (err) {
        console.error('Error loading datasets:', err);
    }
};
