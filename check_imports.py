try:
    import pandas
    print("pandas: OK")
except ImportError:
    print("pandas: MISSING")

try:
    import sklearn
    print("sklearn: OK")
except ImportError:
    print("sklearn: MISSING")

try:
    import tensorflow
    print("tensorflow: OK")
except ImportError:
    print("tensorflow: MISSING")

try:
    import joblib
    print("joblib: OK")
except ImportError:
    print("joblib: MISSING")
