"""
federated_server.py

Flask server that:
- Serves /run_prediction : run prediction using current global model and accept user updates (X,y)
- Serves /aggregate_updates: fetches updates from Firebase RTDB, aggregates them, updates model, writes back

Requirements:
    pip install flask firebase-admin joblib pandas scikit-learn xgboost
"""

import os
import io
import time
import base64
import pickle
import threading
from datetime import datetime
from typing import List, Dict, Any

from flask import Flask, request, jsonify
import joblib
import pandas as pd

# Firebase admin
import firebase_admin
from firebase_admin import credentials, db

# Machine learning utils
from sklearn.pipeline import Pipeline
import xgboost as xgb

# -------------------------
# CONFIG — EDIT THESE
# -------------------------
SERVICE_ACCOUNT = "path/to/your/serviceAccountKey.json"   # <-- change
DATABASE_URL = "https://your-project-id-default-rtdb.firebaseio.com/"  # <-- change
GLOBAL_MODEL_DB_KEY = "/global_model"   # DB path where model is stored
UPDATES_DB_KEY = "/updates"             # DB path where user updates are enqueued
LOCK_PATH = "aggregate.lock"            # local lock file to avoid concurrent aggregation
LOCAL_MODEL_CACHE = "global_model_cache.pkl"  # optional local cache copy

# -------------------------
# INIT FIREBASE
# -------------------------
if not os.path.exists(SERVICE_ACCOUNT):
    raise FileNotFoundError(f"Firebase service account JSON not found at {SERVICE_ACCOUNT}")

cred = credentials.Certificate(SERVICE_ACCOUNT)
firebase_admin.initialize_app(cred, {
    "databaseURL": DATABASE_URL
})

# DB refs
global_model_ref = db.reference(GLOBAL_MODEL_DB_KEY)
updates_ref = db.reference(UPDATES_DB_KEY)

# -------------------------
# FLASK APP
# -------------------------
app = Flask(_name_)

# Thread lock to prevent concurrent aggregate
agg_lock = threading.Lock()

# Helper: read/write model to/from Firebase (base64-encoded pickle)
def upload_model_to_firebase(pipeline_obj: Any):
    """
    Serialize pipeline_obj with pickle, base64-encode and store in RTDB under GLOBAL_MODEL_DB_KEY.
    Also store metadata (timestamp, model_type).
    """
    pickled = pickle.dumps(pipeline_obj)
    b64 = base64.b64encode(pickled).decode("utf-8")
    payload = {
        "model_b64": b64,
        "updated_at": int(time.time())
    }
    global_model_ref.set(payload)
    # Also write local cache
    with open(LOCAL_MODEL_CACHE, "wb") as f:
        f.write(pickled)

def fetch_model_from_firebase() -> Any:
    """
    Fetches model payload from RTDB and returns unpickled object.
    If not present, raises an Exception.
    """
    payload = global_model_ref.get()
    if not payload or "model_b64" not in payload:
        raise RuntimeError("No global model found in Firebase.")
    b64 = payload["model_b64"]
    pickled = base64.b64decode(b64.encode("utf-8"))
    obj = pickle.loads(pickled)
    # update local cache
    with open(LOCAL_MODEL_CACHE, "wb") as f:
        f.write(pickled)
    return obj

def load_local_cached_model() -> Any:
    if os.path.exists(LOCAL_MODEL_CACHE):
        with open(LOCAL_MODEL_CACHE, "rb") as f:
            return pickle.load(f)
    # fallback to firebase
    return fetch_model_from_firebase()

# Utility to detect XGBoost regressor inside pipeline
def get_final_estimator(model):
    if isinstance(model, Pipeline):
        # last step
        name, est = list(model.named_steps.items())[-1]
        return est
    return model

# Endpoint: predict and optionally send user updates
@app.route("/run_prediction", methods=["POST"])
def run_prediction():
    """
    Expects JSON:
    {
      "input": { "State_Name":"Karnataka", "District_Name":"Bengaluru", "Season":"Kharif", "Crop":"Rice", "Area":100 },
      "label": 12345.0,        # OPTIONAL. If present, server will enqueue this update to Firebase
      "user_id": "user-123"    # OPTIONAL: who provided the update
    }
    """
    try:
        body = request.get_json(force=True)
        if "input" not in body:
            return jsonify({"error": "Missing 'input' field"}), 400

        inp = body["input"]
        # convert to DataFrame row for pipeline
        df = pd.DataFrame([inp])

        # Load model (local cached or firebase)
        try:
            model = load_local_cached_model()
        except Exception as e:
            # fallback: try fetch direct
            model = fetch_model_from_firebase()

        # Make prediction
        pred = model.predict(df)
        pred0 = float(pred[0]) if len(pred) else None

        # If user supplied a label => store as update in Firebase
        if "label" in body:
            label = float(body["label"])
            user_id = body.get("user_id", "anonymous")
            update_obj = {
                "user_id": user_id,
                "timestamp": int(time.time()),
                "input": inp,
                "label": label
            }
            # push creates unique child key
            updates_ref.push(update_obj)

        return jsonify({"prediction": pred0}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Endpoint: aggregate pending updates and update global model
@app.route("/aggregate_updates", methods=["POST"])
def aggregate_updates():
    """
    Trigger aggregation of all pending updates:
    - fetches updates under UPDATES_DB_KEY
    - builds dataset
    - loads current global model
    - tries to update (fine-tune) model using the aggregated data
    - saves updated model back to Firebase
    - deletes processed updates from DB
    """
    # simple lock to avoid race
    if not agg_lock.acquire(blocking=False):
        return jsonify({"status": "already_running"}), 409

    try:
        # Read all updates
        all_updates = updates_ref.get()
        if not all_updates:
            return jsonify({"status": "no_updates"}), 200

        # Build aggregated DataFrame
        records = []
        keys = []
        for k, v in all_updates.items():
            try:
                rec_input = v.get("input")
                rec_label = v.get("label")
                if rec_input is None or rec_label is None:
                    continue
                records.append({**rec_input, "_label_": rec_label})
                keys.append(k)
            except Exception:
                continue

        if len(records) == 0:
            return jsonify({"status": "no_valid_updates"}), 200

        agg_df = pd.DataFrame(records)
        X_agg = agg_df.drop(columns=["_label_"])
        y_agg = agg_df["_label_"]

        # Load current model
        try:
            model = load_local_cached_model()
        except Exception:
            model = fetch_model_from_firebase()

        # Determine update strategy:
        final_est = get_final_estimator(model)

        # CASE: XGBoost inside pipeline (XGBRegressor)
        if hasattr(final_est, "get_booster") or isinstance(final_est, xgb.XGBModel):
            # For XGBRegressor we can continue training by passing xgb_model argument
            # but pipeline expects raw dataframe — so we call pipeline.fit with xgb_model param
            try:
                # attempt to continue training for a few rounds
                # Convert y_agg to correct shape
                model.fit(X_agg, y_agg, regressor__xgb_model=getattr(final_est, 'get_booster')())
                # Note: Some versions of sklearn/XGBoost may require different arg names.
            except TypeError:
                # Try using xgb_model keyword for the regressor directly
                try:
                    model.named_steps[list(model.named_steps.keys())[-1]].fit(
                        X_agg, y_agg, xgb_model=final_est.get_booster()
                    )
                except Exception as ex:
                    # Fall back to full refit on combined data (dangerous if large)
                    # Refit on aggregated data only (or combine with existing training data if available).
                    model.fit(X_agg, y_agg)
        # CASE: scikit-learn estimator with partial_fit support (e.g., SGDRegressor)
        elif hasattr(final_est, "partial_fit"):
            try:
                # if wrapped in pipeline, call partial_fit on final estimator
                # get transformed X for final estimator
                if isinstance(model, Pipeline):
                    # get preprocessed features
                    preprocessor = model.named_steps[list(model.named_steps.keys())[:-1][ -1 ]] if False else model.named_steps["preprocessor"]
                    X_trans = preprocessor.transform(X_agg)
                    final_est.partial_fit(X_trans, y_agg)
                else:
                    final_est.partial_fit(X_agg, y_agg)
            except Exception:
                # fallback: retrain fully
                model.fit(X_agg, y_agg)
        else:
            # last resort: refit model on aggregated data (may overwrite previous knowledge)
            try:
                model.fit(X_agg, y_agg)
            except Exception as e:
                return jsonify({"status": "update_failed", "error": str(e)}), 500

        # Save updated model back to Firebase
        upload_model_to_firebase(model)

        # Delete processed updates
        # Remove only the keys we processed
        for k in keys:
            updates_ref.child(k).delete()

        return jsonify({"status": "aggregated", "processed": len(keys)}), 200

    except Exception as e:
        return jsonify({"status": "error", "error": str(e)}), 500

    finally:
        agg_lock.release()


# Endpoint: get model metadata (timestamp)
@app.route("/model_info", methods=["GET"])
def model_info():
    payload = global_model_ref.get()
    if not payload:
        return jsonify({"exists": False}), 200
    return jsonify({
        "exists": True,
        "updated_at": payload.get("updated_at")
    }), 200

if _name_ == "_main_":
    # start flask
    app.run(host="0.0.0.0", port=5000, debug=True)