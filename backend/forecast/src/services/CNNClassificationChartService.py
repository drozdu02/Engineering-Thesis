import tensorflow as tf
import numpy as np
from .process_data import ProcessData
from tensorflow.keras.models import load_model
from PIL import Image
import os


class CNNClassificationChartService:
    def __init__(self, model_path: str = None):
        if model_path is None:
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            model_path = os.path.join(base_dir, 'model', 'model.h5')
            model_path = os.path.abspath(model_path)

        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Nie znaleziono pliku modelu: {model_path}")

        self.model_path = model_path
        self.model = load_model(self.model_path, compile=False)

    def predict_with_saved_model(self, user_input_image):
        img = Image.open(user_input_image).convert("RGB")
        img = img.resize((256, 256))
        img_array = np.array(img) / 255.0
        img_array = np.expand_dims(img_array, 0)

        yhat = self.model.predict(img_array)
        label = int(yhat >= 0.5)
        class_names = ["spadek", "wzrost"]
        return {"prediction": class_names[label], "confidence": float(yhat[0][0])}