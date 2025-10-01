import tensorflow as tf
import numpy as np
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense
from tensorflow.keras.metrics import Precision, Recall, BinaryAccuracy
from tensorflow.keras.models import load_model
from PIL import Image
from ..services.process_data import ProcessData


class CNNClassificationChartService:
    """Class for the CNN Classification model."""
    def __init__(self, epochs : int = 20):
        self.epochs = epochs
        self.data = ProcessData().process_data_cnn()
        self.model = Sequential()

    def __split_data(self):
        train_size = int(len(self.data) * .7)
        val_size = int(len(self.data) * .2) + 1
        test_size = int(len(self.data) * .1)
        return train_size, val_size, test_size

    def __prepare_data(self):
        train_size, val_size, test_size = self.__split_data()
        train = self.data.take(train_size)
        val = self.data.skip(train_size).take(val_size)
        test = self.data.skip(train_size + val_size).take(test_size)
        return train, val, test

    def __create_model(self):
        self.model.add(Conv2D(16, (3, 3), 1, activation='relu', input_shape=(256, 256, 3)))
        self.model.add(MaxPooling2D())

        self.model.add(Conv2D(32, (3, 3), 1, activation='relu'))
        self.model.add(MaxPooling2D())

        self.model.add(Conv2D(16, (3, 3), 1, activation='relu'))
        self.model.add(MaxPooling2D())
        self.model.add(Flatten())

        self.model.add(Dense(256, activation='relu'))
        self.model.add(Dense(1, activation='sigmoid'))
        return self.model

    def __compile_model(self):
        self.model.compile(
            optimizer='adam',
            loss=tf.keras.losses.BinaryCrossentropy(),
            metrics=['accuracy']
        )

    def __train_model(self):
        train, val, _ = self.__prepare_data()
        logdir = 'logs'
        tensorflow_callback = tf.keras.callbacks.TensorBoard(log_dir=logdir)
        history = self.model.fit(
            train,
            epochs=self.epochs,
            validation_data=val,
            callbacks=[tensorflow_callback]
        )
        return history

    def __evaluate_model(self):
        _, _, test = self.__prepare_data()
        pre = Precision()
        re = Recall()
        acc = BinaryAccuracy()
        for batch in test.as_numpy_iterator():
            X, y = batch
            yhat = self.model.predict(X)
            pre.update_state(y, yhat)
            re.update_state(y, yhat)
            acc.update_state(y, yhat)

        return pre.result().numpy(), re.result().numpy(), acc.result().numpy()

    def __resize_user_input_image(self, user_input_image):
        img = tf.image.resize(user_input_image, size=(256, 256))
        yhat = self.model.predict(np.expand_dims(img / 255.0, 0))
        return yhat

    def __predict(self, user_input_image):
        yhat = self.__resize_user_input_image(user_input_image)
        label = int(yhat >= 0.5)
        class_names = ["spadek", "wzrost"]
        return {
            "prediction": class_names[label],
            "confidence": float(yhat[0][0])
        }



