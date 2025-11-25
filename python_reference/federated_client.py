import requests
import joblib
import pandas as pd
import os

# ---------------------------
# CONFIG
# ---------------------------
NGROK_URL = "https://corrigible-semifunctional-ammie.ngrok-free.dev"  # your ngrok URL


# ---------------------------
# 1. Ask server to create temporary backend model copy
# ---------------------------
def download_temp_model():
    url = f"{NGROK_URL}/backend_download"
    res = requests.post(url)

    if res.status_code != 200:
        raise Exception("Failed to download model")

    data = res.json()
    temp_path = data["path"]
    print(f"✔ Backend model copy created at: {temp_path}")

    return temp_path


# ---------------------------
# 2. Download model file to local system
# ---------------------------
def fetch_model_file():
    url = f"{NGROK_URL}/download_model"

    response = requests.get(url)

    if response.status_code != 200:
        raise Exception("Download failed")

    local_path = "local_model.pkl"
    with open(local_path, "wb") as file:
        file.write(response.content)

    print(f"✔ Model saved locally as: {local_path}")
    return local_path


# ---------------------------
# 3. Load model and predict locally + extract feature importance
# ---------------------------
def run_prediction(model_path):
    model = joblib.load(model_path)
    print("✔ Model loaded successfully!")

    df = pd.DataFrame([{
        "State_Name": "Andhra Pradesh",
        "District_Name": "Guntur",
        "Season": "Kharif",
        "Crop": "Rice",
        "Area": 1200
    }])

    prediction = model.predict(df)[0]
    print("✔ Prediction:", prediction)

    # -----------------------------------------
    # UNIVERSAL FEATURE IMPORTANCE EXTRACTOR
    # -----------------------------------------
    print("\n📌 Extracting Feature Importances...")

    try:
        # CASE 1: Model is a pipeline
        if hasattr(model, "named_steps"):
            final_estimator = list(model.named_steps.values())[-1]

            if hasattr(final_estimator, "feature_importances_"):
                importances = final_estimator.feature_importances_
                feature_names = model[:-1].get_feature_names_out()

            else:
                raise Exception("Final estimator has no feature_importances_")

        # CASE 2: Model directly supports feature importances
        elif hasattr(model, "feature_importances_"):
            importances = model.feature_importances_
            feature_names = df.columns

        else:
            raise Exception("Model does not support feature_importances_")

        # Save feature importances
        importance_df = pd.DataFrame({
            "Feature": feature_names,
            "Importance": importances
        }).sort_values("Importance", ascending=False)

        importance_df.to_csv("feature_importance.csv", index=False)

        print("✔ feature_importance.csv saved successfully!")
        print(importance_df)

    except Exception as e:
        print(f"❌ Could not extract feature importance: {e}")

    return prediction


# ---------------------------
# 4. Delete temporary file on server
# ---------------------------
def delete_temp_on_server(temp_path):
    url = f"{NGROK_URL}/delete_temp"
    res = requests.post(url, json={"path": temp_path})

    print("✔ Server temp file deletion response:", res.json())


# ---------------------------
# 5. Delete local model
# ---------------------------
def delete_local_model(local_path):
    if os.path.exists(local_path):
        os.remove(local_path)
        print("✔ Local model deleted")
    else:
        print("✘ Local file not found")


# ---------------------------
# MAIN PROCESS
# ---------------------------
if _name_ == "_main_":

    # Step 1: Ask server to create a temp copy
    server_temp_path = download_temp_model()

    # Step 2: Download file locally
    local_model_path = fetch_model_file()

    # Step 3: Run prediction + extract feature importance
    run_prediction(local_model_path)

    # Step 4: Delete server temp file
    delete_temp_on_server(server_temp_path)

    # Step 5: Delete local file
    delete_local_model(local_model_path)

    print("\n🎉 Done! Model used and feature importance extracted successfully.")