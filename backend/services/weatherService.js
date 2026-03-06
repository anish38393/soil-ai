import https from 'https';

/**
 * Fetches 7-day weather forecast from Open-Meteo for a given latitude and longitude.
 * 
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<Object>} Weather forecast combining temperature, rainfall, humidity, and condition.
 */
export const getForecast = (lat, lon) => {
    return new Promise((resolve, reject) => {
        // Open-Meteo free API - no auth required
        // We fetch 7 days of daily precipitation, max/min temp, and hourly relative humidity to calculate average
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&hourly=relative_humidity_2m&timezone=auto`;

        https.get(url, (res) => {
            let data = '';

            // A chunk of data has been received.
            res.on('data', (chunk) => {
                data += chunk;
            });

            // The whole response has been received.
            res.on('end', () => {
                try {
                    const parsedData = JSON.parse(data);

                    if (parsedData.error) {
                        return reject(new Error(parsedData.reason || 'Weather API error'));
                    }

                    // Averages over the 7 days prediction
                    const daily = parsedData.daily;
                    const hourly = parsedData.hourly;

                    if (!daily || !daily.temperature_2m_max) {
                        return reject(new Error('Invalid weather data structure'));
                    }

                    // 1. Average Temperature (using max + min / 2 over 7 days)
                    let totalTemp = 0;
                    for (let i = 0; i < daily.temperature_2m_max.length; i++) {
                        totalTemp += (daily.temperature_2m_max[i] + daily.temperature_2m_min[i]) / 2;
                    }
                    const avgTemp = totalTemp / daily.temperature_2m_max.length;

                    // 2. Total Rainfall over 7 days (Open-meteo tracks precipitation in mm)
                    let totalRainfall = 0;
                    for (let i = 0; i < daily.precipitation_sum.length; i++) {
                        totalRainfall += daily.precipitation_sum[i];
                    }

                    // Note: User prompt has "rainfall forecast", representing total or average for the crop's lifecycle. We will scale up the 7-day forecast to a monthly sum depending on use-case, or just use the immediate sum.
                    const rainfall_forecast_mm = totalRainfall;

                    // 3. Average Humidity
                    let totalHumidity = 0;
                    for (let i = 0; i < hourly.relative_humidity_2m.length; i++) {
                        totalHumidity += hourly.relative_humidity_2m[i];
                    }
                    const avgHumidity = totalHumidity / hourly.relative_humidity_2m.length;

                    // 4. General Weather Condition based on most frequent weather code in 7 days
                    // Open-Meteo WMO weather interpretation:
                    // 0 = clear, 1-3 = partly cloudy, 45-48 = fog, 51-67 = rain, 71-77 = snow, 95-99 = thunderstorm
                    let conditionCode = daily.weathercode[0]; // simplistic approach, use most immediate day
                    let conditionStr = "Clear";
                    if (conditionCode >= 1 && conditionCode <= 3) conditionStr = "Cloudy";
                    if (conditionCode >= 51 && conditionCode <= 67) conditionStr = "Rainy";
                    if (conditionCode >= 71 && conditionCode <= 77) conditionStr = "Snowy";
                    if (conditionCode >= 80 && conditionCode <= 99) conditionStr = "Stormy";

                    const weatherData = {
                        temperature_avg: Math.round(avgTemp),
                        rainfall_forecast: Math.round(rainfall_forecast_mm * 4), // * 4 for an approximate monthly projection needed by standard crop models
                        humidity_avg: Math.round(avgHumidity),
                        condition: conditionStr
                    };

                    resolve(weatherData);

                } catch (e) {
                    reject(e);
                }
            });

        }).on("error", (err) => {
            reject(err);
        });
    });
};
