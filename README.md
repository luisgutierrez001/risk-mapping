# 🔮 Crime Prediction System

A full-stack web application for predicting high-risk crime areas in Mexico City, powered by **TensorFlow** and fueled by open government data.

---

## 📋 Overview

This project implements an end-to-end crime prediction pipeline. It analyzes historical criminal incident data to identify and predict high-risk zones, providing an intuitive web interface for users to query these predictions in real-time.

### Core Features

- **Express.js Backend:** Handles API requests and serves the application.
- **TensorFlow.js Model:** A machine learning model trained to analyze crime patterns and generate risk predictions.
- **HTML/CSS/JS Frontend:** A responsive user interface for submitting queries and visualizing predicted high-risk areas.
- **Training Loss Tracking:** A `loss.csv` file records the model's training loss over epochs to monitor convergence and model performance.

---

## 📊 Data Sources & Preprocessing

### Source

This project utilizes open data from the **Mexico City Open Data Portal** ([datos.cdmx.gob.mx](https://datos.cdmx.gob.mx/)), one of the largest and most innovative open data platforms in Latin America https://datos.cdmx.gob.mx/ https://www.jefaturadegobierno.cdmx.gob.mx/comunicacion/nota/presenta-marti-batres-portal-de-datos-abiertos-de-la-ciudad-de-mexico-el-mas-grande-e-innovador-de-latinoamerica. The portal provides granular, publicly accessible datasets on crime incidence, justice administration, and urban safety https://www.itu.int/net4/wsis/stocktaking/Prizes/2025/Details/16395253734878088.

### Preprocessing

Raw data retrieved from the portal was cleaned and structured using **Python** and **Pandas**. The preprocessing pipeline included:

- Removing incomplete or inconsistent records.
- Normalizing date formats, geographic coordinates (neighborhoods/alcaldías), and crime categories.
- Encoding categorical variables for model ingestion.
- Ensuring data integrity and compatibility with the TensorFlow training pipeline.

> **Note:** Following professional reporting standards, any missing or unavailable data points in reports or outputs are left blank with an explanatory note to ensure transparency and clarity.

---

## 🤖 Model Architecture

The prediction model was built using **TensorFlow** and trained on the preprocessed historical crime dataset. During training, the loss function was logged to `loss.csv`, enabling:

- Visualization of training progress and model convergence.
- Reproducibility and auditability of the training process.
- Identification of overfitting or underfitting trends.

---

## 📁 Project Structure

```text
crime-prediction/
├── server.js          # Express server entry point
├── model.js           # TensorFlow model loading and inference logic
├── public/
│   └── index.html     # Frontend interface
├── data/
│   └── loss.csv       # Training loss log (Epoch, Loss)
├── src/               # (Optional) Source code for model training in Python
└── README.md
```

---

## 🚀 Installation & Setup

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/crime-prediction.git
cd crime-prediction

# 2. Install dependencies
npm install

# 3. Start the server
node server.js
```

The application will be available at `http://localhost:3000`.

---

## 👥 Authorship & Credits

This project originated as a collaborative team effort for the **"Knowledge Extraction"** course, developed alongside:

- **Nayeli Gomez**
- **Julio Moguel**

After completing the academic assignment, I decided to continue, maintain, and enhance the project independently, expanding its functionality and refining the codebase.

---

## 🛠️ Technologies

| Technology       | Purpose                          |
|------------------|----------------------------------|
| **Node.js**      | Runtime environment              |
| **Express.js**   | Backend web framework            |
| **TensorFlow.js**| Machine learning model           |
| **Python**       | Data preprocessing environment   |
| **Pandas**       | Data cleaning and transformation |
| **HTML/CSS/JS**  | Frontend interface               |
| **Git**          | Version control                  |

---

## 📄 License

This project is licensed under the **MIT License**. Feel free to use, modify, and distribute it with appropriate attribution.

---

## 📚 References

1. Portal de Datos Abiertos de la CDMX — [datos.cdmx.gob.mx](https://datos.cdmx.gob.mx/)
2. WSIS Prizes 2022 Nominee — Open Data Portal Mexico City
3. Mexico City Government — Presentation of the Open Data Portal
