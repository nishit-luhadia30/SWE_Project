# helper_upload.py
import pickle, base64
from firebase_admin import credentials, initialize_app, db
cred = credentials.Certificate("path/to/serviceAccount.json")
initialize_app(cred, {"databaseURL": "https://your-project-id-default-rtdb.firebaseio.com/"})
ref = db.reference("/global_model")
with open("model.pkl","rb") as f:
    b = f.read()
b64 = base64.b64encode(b).decode("utf-8")
ref.set({"model_b64": b64, "updated_at": int(time.time())})
print("uploaded")