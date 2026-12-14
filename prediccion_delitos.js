const express = require('express');
const bodyParser = require('body-parser');
const tf = require('@tensorflow/tfjs');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser'); 
const { EventEmitter } = require('events');

const app = express();
app.use(bodyParser.json());
app.use(express.static(__dirname));

const eventEmitter = new EventEmitter();
const csvFilePath = path.join(__dirname, 'prediccion_loss.csv');  // Archivo para guardar la pérdida
fs.writeFileSync(csvFilePath, 'Epoch,Loss\n');

// Variables globales para los mapeos
let coloniaMapping = {}; 
let alcaldiaMapping = {}; 

// Leer datos del archivo CSV
async function readCSVData(filePath) {
    const data = { sexo: [], colonia: [], alcaldia: [], hora: [], delito: [] };
    return new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (row) => {
                data.sexo.push(row.sexo);
                data.colonia.push(row.colonia_hecho); 
                data.alcaldia.push(row.alcaldia_hecho);
                data.hora.push(parseFloat(row.hora));
                data.delito.push(row.delito);  // Puede ser un texto, necesita ser codificado
            })
            .on('end', () => {
                // Crear el mapeo para colonia y alcaldia
                data.colonia.forEach((colonia, index) => {
                    if (!coloniaMapping[colonia]) {
                        coloniaMapping[colonia] = Object.keys(coloniaMapping).length;
                    }
                });

                data.alcaldia.forEach((alcaldia, index) => {
                    if (!alcaldiaMapping[alcaldia]) {
                        alcaldiaMapping[alcaldia] = Object.keys(alcaldiaMapping).length;
                    }
                });

                resolve(data);
            })
            .on('error', reject);
    });
}

// Codificar variables categóricas
function encodeData(data) {
    const sexoMapping = { 'Masculino': 0, 'Femenino': 1 };

    // Codificación de datos
    const encodedData = {
        sexo: data.sexo.map(val => sexoMapping[val] || 2),  // Asumir '2' para otros casos
        colonia: data.colonia.map(val => coloniaMapping[val] || 0), 
        alcaldia: data.alcaldia.map(val => alcaldiaMapping[val] || 0),
        hora: data.hora,  // Ya es numérico
        delito: data.delito.map(val => val)  // Asumiendo que delito es numérico o categorizado
    };

    return encodedData;
}

// Definir el modelo de predicción
const model = tf.sequential();
model.add(tf.layers.dense({ units: 16, activation: 'relu', inputShape: [4] }));
model.add(tf.layers.dense({ units: 8, activation: 'relu' }));
model.add(tf.layers.dense({ units: 1, activation: 'sigmoid' }));

// Compilar el modelo
model.compile({
    optimizer: tf.train.adam(0.001), 
    loss: 'binaryCrossentropy',
    metrics: ['accuracy']
});

// Entrenar el modelo
async function trainModel() {
    const data = await readCSVData(path.join(__dirname, 'datos_delitos.csv'));  // Cambia al archivo que subiste
    const encodedData = encodeData(data);

    const features = tf.tensor2d([
        encodedData.sexo,
        encodedData.colonia,
        encodedData.alcaldia,
        encodedData.hora
    ]).transpose();  // Transponer para que se alineen las características

    const labels = tf.tensor2d(encodedData.delito, [encodedData.delito.length, 1]);

    await model.fit(features, labels, {
        epochs: 100,
        callbacks: {
            onEpochEnd: (epoch, logs) => {
                console.log(`Epoch ${epoch + 1}: loss = ${logs.loss}`);
                eventEmitter.emit('epochEnd', { epoch: epoch + 1, loss: logs.loss });
                fs.appendFileSync(csvFilePath, `${epoch + 1},${logs.loss}\n`);
            }
        }
    });

    console.log('Modelo entrenado.');
}

// Predecir incidentes con los datos del usuario
app.post('/predict', async (req, res) => {
    const { sexo, colonia, alcaldia, hora } = req.body;

    // Asegúrate de codificar colonia y alcaldia con los mapeos
    const coloniaCodificada = coloniaMapping[colonia] || 0;
    const alcaldiaCodificada = alcaldiaMapping[alcaldia] || 0;

    // Realizar la predicción
    const inputTensor = tf.tensor2d([[sexo, coloniaCodificada, alcaldiaCodificada, hora]]);
    const prediction = model.predict(inputTensor);

    const result = await prediction.data();
    prediction.dispose(); // Libera la memoria usada por el tensor

    res.json({ prediction: result[0] });
});

// Endpoint para SSE (para recibir los eventos de entrenamiento)
app.get('/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const sendEvent = (data) => {
        res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    eventEmitter.on('epochEnd', sendEvent);

    req.on('close', () => {
        eventEmitter.removeListener('epochEnd', sendEvent);
    });
});

// Servir la página HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'prediccion_delitos.html'));
});

trainModel().then(() => {
    app.listen(3000, () => {
        console.log('Servidor escuchando en http://localhost:3000');
    });
});
