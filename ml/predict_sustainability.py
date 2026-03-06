import os
import sys
import json
import pandas as pd
import joblib

def predict():
    try:
        if len(sys.argv) < 2:
            raise ValueError("No input JSON provided.")
            
        input_data = json.loads(sys.argv[1])
        
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        models_path = os.path.join(base_dir, 'models', 'sustainability_model.pkl')
        encoders_path = os.path.join(base_dir, 'models', 'sustainability_encoders.pkl')

        models = joblib.load(models_path)
        encoders = joblib.load(encoders_path)
        
        le_soil = encoders['soil']
        le_crop = encoders['crop']

        # Inputs
        N = float(input_data.get('soil_N', 0))
        P = float(input_data.get('soil_P', 0))
        K = float(input_data.get('soil_K', 0))
        ph = float(input_data.get('ph', 0))
        soil_type = input_data.get('soil_type', 'Alluvial')
        temp = float(input_data.get('temperature_avg', 0))
        rain = float(input_data.get('rainfall_forecast', 0))
        humidity = float(input_data.get('humidity_avg', 0))
        crop = input_data.get('crop', 'Rice')
        
        # Clean crop string (remove emojis mostly mapped from frontend)
        crop_clean = crop.split(' ')[0].capitalize()
        # Fallback if unknown
        if crop_clean not in le_crop.classes_:
            crop_clean = le_crop.classes_[0]

        soil_type_cap = soil_type.capitalize()
        if soil_type_cap not in le_soil.classes_:
             soil_type_cap = le_soil.classes_[0]

        soil_type_encoded = le_soil.transform([soil_type_cap])[0]
        crop_encoded = le_crop.transform([crop_clean])[0]

        features = [[
            N, P, K, ph, soil_type_encoded, temp, rain, humidity, crop_encoded
        ]]
        cols = ['N', 'P', 'K', 'ph', 'soil_type_encoded', 'temperature', 'rainfall', 'humidity', 'crop_encoded']
        df_features = pd.DataFrame(features, columns=cols)
        
        rf_sus = models['sustainability']
        rf_risk = models['risk']
        rf_days = models['days']

        pred_sus = rf_sus.predict(df_features)[0]
        pred_risk = rf_risk.predict(df_features)[0]
        pred_days = round(rf_days.predict(df_features)[0])
        
        # Determine confidence/prob
        sus_prob = rf_sus.predict_proba(df_features).max() * 100

        output = {
            "crop": crop_clean,
            "sustainability": pred_sus,
            "sustainability_confidence": round(sus_prob, 1),
            "estimated_days": pred_days,
            "risk": pred_risk
        }

        print(json.dumps(output))

    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    predict()
