import os
import sys
import json
import pandas as pd
import joblib

def predict():
    try:
        # Read JSON string from command line argument
        if len(sys.argv) < 2:
            raise ValueError("No input JSON provided.")
            
        input_data = json.loads(sys.argv[1])
        
        # Paths
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        yield_model_path = os.path.join(base_dir, 'models', 'trained_yield_model.pkl')
        crop_model_path = os.path.join(base_dir, 'models', 'trained_crop_model.pkl')
        encoders_path = os.path.join(base_dir, 'models', 'label_encoders.pkl')

        # Load models and encoders
        yield_model = joblib.load(yield_model_path)
        crop_model = joblib.load(crop_model_path)
        encoders = joblib.load(encoders_path)
        
        soil_encoder = encoders['soil_encoder']
        crop_encoder = encoders['crop_encoder']

        # Inputs
        nitrogen = float(input_data.get('nitrogen', 0))
        phosphorus = float(input_data.get('phosphorus', 0))
        potassium = float(input_data.get('potassium', 0))
        ph = float(input_data.get('ph', 0))
        moisture = float(input_data.get('moisture', 0))
        rainfall = float(input_data.get('rainfall', 0))
        temperature = float(input_data.get('temperature', 0))
        soil_type = input_data.get('soil_type', 'Alluvial')

        # ==========================================
        # 1. Yield Prediction
        # ==========================================
        try:
            soil_type_encoded = soil_encoder.transform([soil_type])[0]
        except ValueError:
            soil_type_encoded = 0

        yield_features = [[
            nitrogen, phosphorus, potassium, ph, moisture, rainfall, temperature, soil_type_encoded
        ]]
        yield_cols = ['nitrogen', 'phosphorus', 'potassium', 'ph', 'moisture', 'rainfall', 'temperature', 'soil_type_encoded']
        df_yield = pd.DataFrame(yield_features, columns=yield_cols)
        predicted_yield = yield_model.predict(df_yield)[0]

        # ==========================================
        # 2. Crop Recommendation Prediction
        # ==========================================
        # The real dataset features are: N, P, K, temperature, humidity, ph, rainfall
        crop_features = [[
            nitrogen, phosphorus, potassium, temperature, moisture, ph, rainfall
        ]]
        crop_cols = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
        df_crop = pd.DataFrame(crop_features, columns=crop_cols)
        predicted_crop_encoded = crop_model.predict(df_crop)[0]
        predicted_crop_name = crop_encoder.inverse_transform([predicted_crop_encoded])[0]

        # Formatting Output to include proper visual string matching
        # Capitalize and add emoji if needed, or leave it as is if from dataset
        crop_name_formatted = predicted_crop_name.capitalize()

        output = {
            "predicted_yield_per_acre": round(predicted_yield, 2),
            "recommended_crop_ml": crop_name_formatted
        }

        print(json.dumps(output))

    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    predict()
