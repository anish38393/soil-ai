import os
import pandas as pd
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import joblib

def train():
    # Paths
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    dummy_dataset_path = os.path.join(base_dir, 'models', 'training_dataset.csv')
    real_crop_dataset_path = os.path.join(base_dir, 'model', 'Crop_recommendation.csv')
    
    yield_model_path = os.path.join(base_dir, 'models', 'trained_yield_model.pkl')
    crop_model_path = os.path.join(base_dir, 'models', 'trained_crop_model.pkl')
    encoders_path = os.path.join(base_dir, 'models', 'label_encoders.pkl')

    # ==========================================
    # 1. Train Crop Recommendation Model (REAL DATA)
    # ==========================================
    print(f"Loading Real Crop dataset from {real_crop_dataset_path}...")
    df_crop = pd.read_csv(real_crop_dataset_path)
    
    # Feature columns in real dataset: N, P, K, temperature, humidity, ph, rainfall
    X_crop = df_crop[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]
    y_crop = df_crop['label']
    
    crop_encoder = LabelEncoder()
    y_crop_encoded = crop_encoder.fit_transform(y_crop)
    
    Xc_train, Xc_test, yc_train, yc_test = train_test_split(
        X_crop, y_crop_encoded, test_size=0.2, random_state=42
    )

    print("Training Crop Recommendation Model (RandomForestClassifier)...")
    crop_model = RandomForestClassifier(n_estimators=100, random_state=42)
    crop_model.fit(Xc_train, yc_train)
    crop_score = crop_model.score(Xc_test, yc_test)
    print(f"Crop Model Accuracy on Real Data: {crop_score:.2f}")


    # ==========================================
    # 2. Train Yield Model (DUMMY DATA)
    # ==========================================
    print(f"Loading Dummy Yield dataset from {dummy_dataset_path}...")
    df_yield = pd.read_csv(dummy_dataset_path)

    # Separate features and targets for yield
    X_yield = df_yield[['nitrogen', 'phosphorus', 'potassium', 'ph', 'moisture', 'rainfall', 'temperature', 'soil_type']]
    
    # Encode categorical feature 'soil_type'
    soil_encoder = LabelEncoder()
    X_yield['soil_type_encoded'] = soil_encoder.fit_transform(X_yield['soil_type'])
    X_yield = X_yield.drop('soil_type', axis=1)

    y_yield = df_yield['yield_per_acre']

    Xy_train, Xy_test, yy_train, yy_test = train_test_split(
        X_yield, y_yield, test_size=0.2, random_state=42
    )

    print("Training Crop Yield Model (RandomForestRegressor)...")
    yield_model = RandomForestRegressor(n_estimators=100, random_state=42)
    yield_model.fit(Xy_train, yy_train)
    yield_score = yield_model.score(Xy_test, yy_test)
    print(f"Yield Model R^2 Score on Dummy Data: {yield_score:.2f}")

    # ==========================================
    # Save models and encoders
    # ==========================================
    print("Saving models to models/ directory...")
    joblib.dump(yield_model, yield_model_path)
    joblib.dump(crop_model, crop_model_path)
    
    encoders = {
        'soil_encoder': soil_encoder,
        'crop_encoder': crop_encoder
    }
    joblib.dump(encoders, encoders_path)
    
    print("Training pipeline completed successfully.")

if __name__ == "__main__":
    train()
