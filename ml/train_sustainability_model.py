import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib
import os

def generate_synthetic_data(num_samples=2000):
    np.random.seed(42)
    
    crops = ['Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Potato', 'Soybean', 'Tomato', 'Sunflower', 'Groundnut', 'Mustard', 'Watermelon', 'Cucumber', 'Millet', 'Sorghum']
    soil_types = ['Alluvial', 'Black', 'Red', 'Laterite', 'Arid', 'Loamy', 'Sandy', 'Clayey']
    
    data = []
    
    for _ in range(num_samples):
        # Generate generic soil/weather params
        N = np.random.randint(0, 120)
        P = np.random.randint(5, 80)
        K = np.random.randint(5, 80)
        ph = round(np.random.uniform(4.5, 9.0), 1)
        soil = np.random.choice(soil_types)
        temp = round(np.random.uniform(10, 45), 1)
        rain = np.random.randint(0, 1500)
        humidity = np.random.randint(20, 100)
        crop = np.random.choice(crops)
        
        # Calculate heuristics for targets
        score = 0
        if 20 <= N <= 80: score += 1
        if 15 <= P <= 60: score += 1
        if 15 <= K <= 60: score += 1
        if 5.5 <= ph <= 7.5: score += 2
        if 20 <= temp <= 35: score += 2
        
        # Determine Sustainability
        if score >= 6: sustainability = 'High'
        elif score >= 4: sustainability = 'Moderate'
        else: sustainability = 'Low'
            
        # Determine Risk Level
        risk_score = 0
        if temp > 38 or temp < 12: risk_score += 2
        if rain > 1200 or rain < 100: risk_score += 2
        if humidity > 85: risk_score += 1
            
        if risk_score >= 3: risk = 'High'
        elif risk_score >= 1: risk = 'Moderate'
        else: risk = 'Low'
            
        # Determine Growth Duration (Days) roughly based on crop
        base_days = {
            'Rice': 120, 'Wheat': 110, 'Maize': 90, 'Cotton': 150, 'Sugarcane': 300,
            'Potato': 90, 'Soybean': 100, 'Tomato': 80, 'Sunflower': 100, 'Groundnut': 110,
            'Mustard': 100, 'Watermelon': 85, 'Cucumber': 60, 'Millet': 70, 'Sorghum': 100
        }
        
        # Perturb base days by weather conditions
        est_days = base_days[crop]
        if temp < 20: est_days += 10 # Colder takes longer
        if rain < 300: est_days += 5 # Drought stress
        
        # Add some random noise
        est_days += np.random.randint(-5, 6)
        
        data.append([N, P, K, ph, soil, temp, rain, humidity, crop, sustainability, est_days, risk])
        
    columns = ['N', 'P', 'K', 'ph', 'soil_type', 'temperature', 'rainfall', 'humidity', 'crop', 'sustainability', 'estimated_days', 'risk']
    df = pd.DataFrame(data, columns=columns)
    
    # We want a single target for RandomForestClassifier which predicts multiple things natively if we combine them?
    # Actually, scikit-learn RandomForestClassifier can do multi-output classification OR we just predict a compounded category.
    # Alternatively, we could train 3 different models or use a pipeline.
    # We will train 3 separate models (Very fast and simple)
    return df

def train_and_save():
    print("Generating synthetic sustainability data...")
    df = generate_synthetic_data(3000)
    
    # Encode categorical features
    le_soil = LabelEncoder()
    le_crop = LabelEncoder()
    
    df['soil_type_encoded'] = le_soil.fit_transform(df['soil_type'])
    df['crop_encoded'] = le_crop.fit_transform(df['crop'])
    
    # Features
    X = df[['N', 'P', 'K', 'ph', 'soil_type_encoded', 'temperature', 'rainfall', 'humidity', 'crop_encoded']]
    
    # Targets
    y_sus = df['sustainability']
    y_risk = df['risk']
    y_days = df['estimated_days'] # This is continuous, but we can treat as classification for ranges or use Regressor
    
    from sklearn.ensemble import RandomForestRegressor
    
    print("Training models...")
    rf_sus = RandomForestClassifier(n_estimators=50, random_state=42)
    rf_sus.fit(X, y_sus)
    
    rf_risk = RandomForestClassifier(n_estimators=50, random_state=42)
    rf_risk.fit(X, y_risk)
    
    # Use Regressor for estimated days
    rf_days = RandomForestRegressor(n_estimators=50, random_state=42)
    rf_days.fit(X, y_days)
    
    print("Saving models...")
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    models_dir = os.path.join(base_dir, 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    # Save the models as one dictionary dictionary
    models = {
        'sustainability': rf_sus,
        'risk': rf_risk,
        'days': rf_days
    }
    
    encoders = {
        'soil': le_soil,
        'crop': le_crop
    }
    
    joblib.dump(models, os.path.join(models_dir, 'sustainability_model.pkl'))
    joblib.dump(encoders, os.path.join(models_dir, 'sustainability_encoders.pkl'))
    
    print("Models and encoders saved successfully.")

if __name__ == "__main__":
    train_and_save()
