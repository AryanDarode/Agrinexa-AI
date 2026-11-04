<div align="center">

<<<<<<< HEAD
<img src="assets/banner.png" alt="Agrinexa AI — Smarter Farms. Better Futures." width="100%" />

<br />

**An AI-Powered Climate-Smart Farming Decision Support System for Sustainable Agriculture**

Agrinexa AI is an intelligent agriculture decision-support platform that helps farmers make better farming decisions by combining agricultural data, live weather, machine learning, and AI, turning scattered information into practical, understandable recommendations.
=======
# Agrinexa

### Smart Farming. Better Future.

An AI-powered farming decision support system for Indian farmers — combining machine learning, live weather data, a conversational AI assistant, multilingual support (English, Hindi, Marathi), and persistent crop journey tracking.
>>>>>>> 014b635 (Save Agrinexa deployment updates)

<br />

![React](https://img.shields.io/badge/React-19.x-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![XGBoost](https://img.shields.io/badge/XGBoost-Yield%20Model-EC6B23?style=for-the-badge)
![Gemini](https://img.shields.io/badge/Google%20Gemini-AI%20Assistant-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
![OpenWeather](https://img.shields.io/badge/OpenWeather-Live%20Data-EB6E4B?style=for-the-badge)
![Twilio](https://img.shields.io/badge/Twilio-OTP%20Auth-F22F46?style=for-the-badge&logo=twilio&logoColor=white)
![Languages](https://img.shields.io/badge/Language-EN%20%7C%20HI%20%7C%20MR-2E7D32?style=for-the-badge)

</div>

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Objectives & Key Features](#3-objectives--key-features)
4. [Technology Stack](#4-technology-stack)
5. [System Architecture & Workflow](#5-system-architecture--workflow)
6. [AI/ML Models](#6-aiml-models)
7. [Datasets](#7-datasets)
8. [Crop Recommendation & Fertilizer Advisory](#8-crop-recommendation--fertilizer-advisory)
9. [Weather, Irrigation, Crop-Stage & Pest Intelligence](#9-weather-irrigation-crop-stage--pest-intelligence)
10. [Multilingual Support](#10-multilingual-support)
11. [Authentication & Farmer Profile Management](#11-authentication--farmer-profile-management)
12. [Database Structure & Farmer Data Persistence](#12-database-structure--farmer-data-persistence)
13. [Farming History Module](#13-farming-history-module)
14. [AI Assistant & Voice Features](#14-ai-assistant--voice-features)
15. [API Endpoints Reference](#15-api-endpoints-reference)
16. [Project Folder Structure](#16-project-folder-structure)
17. [Installation & Local Setup](#17-installation--local-setup)
18. [Environment Variables & API Configuration](#18-environment-variables--api-configuration)
19. [Database Setup & Migrations](#19-database-setup--migrations)
20. [Running the Application](#20-running-the-application)
21. [Deployment](#21-deployment)
22. [Security & Privacy](#22-security--privacy)
23. [Model Evaluation & Limitations](#23-model-evaluation--limitations)
24. [Current Limitations & Future Enhancements](#24-current-limitations--future-enhancements)
25. [Contributors & Acknowledgements](#25-contributors--acknowledgements)
26. [License](#26-license)

---

## 1. Project Overview

**Agrinexa** is an AI-powered smart farming assistant built for Indian farmers, currently focused on Maharashtra. It combines machine learning, real-time weather data, a conversational AI assistant, and a multilingual interface to help farmers make data-driven decisions — from selecting a crop to tracking their farming history through harvest.

Agrinexa is a full-stack web application with:
- A **React + Vite** frontend (TypeScript-enabled)
- A **FastAPI (Python)** backend serving a REST API
- A **PostgreSQL** database for persistent farmer data
- **Twilio Verify** for secure mobile OTP authentication
- **Google Gemini** as the conversational AI engine (with function calling)
- **OpenWeatherMap** for live weather conditions

---

## 2. Problem Statement

Small and marginal farmers in India often lack access to:
- Expert guidance on which crops to grow for their specific district, season, and soil type
- Accurate, localised weather information to inform irrigation and pest management decisions
- Fertilizer recommendations tailored to their soil nutrient profile
- A digital record of their farming cycles across multiple seasons
- Agricultural information in their native language (Hindi, Marathi)

Agrinexa addresses these gaps through a mobile-friendly web interface that requires no agricultural expertise to use.

---

## 3. Objectives & Key Features

| Feature | Description | Method |
|---|---|---|
| Location-aware crop recommendations | Top-5 crops for a district and season | Data-driven frequency ranking |
| Fertilizer advisory | N-P-K and pH based fertilizer guidance | Rule-based heuristic |
| Live weather insights | Current conditions from OpenWeatherMap | Real-time API |
| Irrigation advisory | Water need from crop stage + weather | Rule-based heuristic |
| Pest & disease risk | Risk level from environment + crop stage | Rule-based heuristic |
| Yield prediction | XGBoost regressor for 4 crops | Trained ML model |
| Crop stage intelligence | Stage tracking from sowing date + growth duration | Computed timeline |
| Farming history | Full crop lifecycle with 10-stage task timeline | Database-backed |
| AI assistant | Conversational farming advice via Gemini | LLM + tool calling |
| Voice input/output | Speech recognition and synthesis | Browser Web Speech API |
| Multilingual UI | English, Hindi, and Marathi interface | Frontend i18n (translations.js) |
| Mobile OTP login | Phone verification via Twilio Verify | Server-side authentication |
| Account persistence | Returning farmers recovered by mobile number | Database lookup |
| District reverse geocoding | GPS coordinates to Maharashtra district | Built-in lookup table |

---

## 4. Technology Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | ^19.3.0 | UI framework |
| Vite | ^8.3.0 | Build tool and dev server |
| TypeScript | ~6.0.2 | Type safety |
| Vanilla CSS | — | Styling (CSS design tokens in `tokens.css`) |
| Web Speech API | Browser-native | Voice input (STT) and output (TTS) |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Python | 3.10+ | Runtime |
| FastAPI | >=0.110.0 | REST API framework |
| Uvicorn | >=0.28.0 | ASGI server |
| SQLAlchemy | >=2.0.0 | ORM and database abstraction |
| Pydantic | >=2.6.0 | Request and response validation |
| psycopg2-binary | >=2.9.0 | PostgreSQL driver |
| pandas | latest | Data processing for datasets |
| scikit-learn | latest | ML utilities |
| XGBoost | latest | Yield prediction model |
| joblib | latest | Model serialisation |
| google-genai | latest | Google Gemini AI SDK |
| Twilio | >=9.0.0 | Mobile OTP verification |
| requests | >=2.31.0 | HTTP calls (OpenWeatherMap) |
| python-dotenv | >=1.0.0 | Environment variable loading |

### Infrastructure

| Technology | Purpose |
|---|---|
| PostgreSQL | Primary relational database |
| `.env` | Server-side secret management |
| CORS middleware | Restricts requests to trusted frontend origins |

---

## 5. System Architecture & Workflow

```mermaid
flowchart TD
    A[Farmer opens Agrinexa] --> B{Mobile OTP Login}
    B -->|OTP verified| C{Existing account?}
    C -->|Yes - Returning farmer| D[Restore profile + crop history]
    C -->|No - New farmer| E[Onboarding: Name, Location, Farm details]
    D --> F[Dashboard]
    E --> F

    F --> G[Select Language: EN / HI / MR]
    F --> H[View Crop Recommendations]
    F --> I[Live Weather]
    F --> J[Crop Journey and Task Timeline]
    F --> K[Farming History]
    F --> L[AI Assistant Chat / Voice]

    H --> M[Backend: /api/recommend-crops]
    I --> N[OpenWeatherMap API]
    J --> O[Backend: /api/crop-journey/*]
    K --> P[Backend: /api/farming-history/*]
    L --> Q[Backend: /api/ai-assistant - Gemini]

    M --> R[(PostgreSQL: Farmers, CropJourneys, JourneyTasks, FarmRecords)]
    O --> R
    P --> R
    Q --> S[Gemini with Tool Calling: weather + crop recommendation + soil profile]
```

### Application Flow

1. **Login** — Farmer enters their 10-digit Indian mobile number. Twilio Verify sends an OTP. The OTP is verified server-side.
2. **Account Recovery** — The backend looks up an existing account by normalised mobile number (`+91XXXXXXXXXX`). If found, the full profile and history are returned without creating a duplicate.
3. **Onboarding** — New farmers complete a setup form: name, district selection (with GPS-assisted reverse geocoding), farm area, season, and crop.
4. **Dashboard** — Shows the active crop journey with task checklist, live weather, crop-stage progress, and smart advisories.
5. **Recommendations** — The backend ranks crops by historical production frequency for the district/season, adjusted with a soil compatibility heuristic.
6. **Crop Journey** — When a farmer confirms a crop, a `CropJourney` record is saved with a 10-stage task timeline and an estimated harvest date.
7. **AI Assistant** — The farmer asks questions in text or voice. Gemini calls backend tools (weather, crop recommendation, soil profile) to provide grounded answers.
8. **History** — Completed crop cycles are preserved in `Farming History` with harvest date, actual yield, and notes.

---

## 6. AI/ML Models

> All model claims in this section are based on the actual source code and model files present in the repository. No unverified accuracy claims are made.

### 6.1 Yield Prediction — XGBoost Regressor

| Property | Details |
|---|---|
| Model type | XGBoost Regressor |
| Supported crops | Rice, Maize, Chickpea, Cotton |
| Model file | `models/agrinexa_yield_model.joblib` |
| Inputs | Farm area (ha), year, temperature, humidity, soil pH, rainfall, wind speed + engineered interaction features |
| Output | Predicted yield in kg/ha (this is a regression output, not a classification) |
| Training dataset | `datasets/crop_weather_yield.csv` |
| MAE | ~372.81 kg/ha |
| RMSE | ~529.84 kg/ha |
| R-squared | ~0.56 |

> **Metric Note:** R-squared (R2) of 0.56 is a regression metric meaning the model explains approximately 56% of yield variance in the training data. It is **not** a classification accuracy. Predictions are estimates — treat them as rough planning guidance, not guaranteed outcomes.

### 6.2 Crop Recommendation — Historical Frequency Ranking

| Property | Details |
|---|---|
| Method | Statistical frequency scoring from historical production data (not a trained classifier) |
| Dataset | `datasets/crop_production_yield.csv` (27,427 Maharashtra district-season records) |
| Scoring | District + season production frequency combined with soil compatibility heuristic |
| Output | Top-5 ranked crops with a recommendation score (0-100) |

> This is **not a trained ML classification model**. Recommendations reflect historical agricultural patterns in Maharashtra adjusted by district-level soil colour estimates. Scores indicate relative historical suitability, not predicted profitability or guaranteed results.

### 6.3 AI Conversational Assistant — Google Gemini

| Property | Details |
|---|---|
| Model | Google Gemini (configured via `GEMINI_API_KEY`; defaults to `gemini-2.5-flash`) |
| SDK | `google-genai` Python SDK |
| Mode | Function calling / tool use |
| Available tools | `get_weather`, `final_crop_recommendation`, `get_soil_profile_by_color` |
| Language support | English, Hindi, Marathi (prompt-level instruction) |

The assistant uses function calling to fetch live data before responding. It does not have autonomous access to private farmer records beyond what is passed in the session context.

---

## 7. Datasets

| File | Description | Records |
|---|---|---|
| `datasets/crop_production_yield.csv` | Maharashtra district-wise historical crop production and yield | ~27,427 |
| `datasets/crop_fertilizer.csv` | Crop-level N-P-K and pH fertilizer reference data | — |
| `datasets/crop_knowledge.csv` | Crop growth duration, stages, and sowing window data | — |
| `datasets/crop_weather_yield.csv` | Crop-weather-yield combinations used for XGBoost training | — |

> Datasets contain historical Maharashtra agricultural data. They do **not** include real-time market prices. No market price prediction feature is implemented.

---

## 8. Crop Recommendation & Fertilizer Advisory

### Crop Recommendation

**Endpoint:** `GET /api/recommend-crops?district=Pune&season=Kharif`

The backend:
1. Filters `crop_production_yield.csv` by district and season.
2. Counts historical production frequency per crop.
3. Applies a soil compatibility adjustment based on the district's mapped soil colour profile.
4. Returns top-5 crops with a 0-100 recommendation score and the district's estimated soil profile.

**Important:** District soil profiles are estimated from an agricultural reference table, not from laboratory testing of the farmer's specific field. For precise soil data, consult a certified soil testing laboratory.

### Fertilizer Advisory

**Endpoint:** `GET /api/recommend-fertilizer?crop=Rice&nitrogen=40&phosphorus=20&potassium=30&ph=6.5`

Compares the farmer's N-P-K values against crop-specific requirements from `crop_fertilizer.csv` and returns guidance on which nutrients to supplement and in what quantity.

---

## 9. Weather, Irrigation, Crop-Stage & Pest Intelligence

### Live Weather

**Endpoint:** `GET /api/weather?city=Pune` or `GET /api/weather?lat=18.52&lon=73.86`

Fetches current conditions (temperature, humidity, rainfall, wind speed, description) from the OpenWeatherMap Current Weather API. Used by the dashboard, AI assistant, and advisory modules.

### Crop Stage Intelligence

**Endpoint:** `GET /api/crop-stage?crop=Rice&crop_age_days=45`

Computes the current growth stage based on elapsed days since sowing and the crop's known growth-stage timeline from `crop_knowledge.csv`. This is a **rule-based timeline calculation**, not a trained model.

### Irrigation Advisory

**Endpoint:** `GET /api/irrigation?crop=Rice&crop_stage=Tillering&rainfall=5.0&temperature=30.0&humidity=70.0`

Returns an irrigation recommendation (e.g., "Irrigate today", "Skip - recent rain sufficient") based on the crop's water requirements at the current stage combined with live weather conditions. This is a **rule-based heuristic**, not a trained ML model.

### Pest & Disease Risk

**Endpoint:** `GET /api/pest-risk?crop=Rice&crop_stage=Flowering&rainfall=80.0&temperature=28.0&humidity=85.0`

Assesses pest and disease risk using environmental thresholds (high humidity, temperature range, rain patterns) combined with the crop stage. Returns a risk level and common threats to monitor. This is a **rule-based heuristic**, not a trained ML model.

---

## 10. Multilingual Support

Agrinexa's UI supports three languages:

| Language | Code | Status |
|---|---|---|
| English | `en` | Fully implemented |
| Hindi | `hi` | Implemented via `translations.js` |
| Marathi | `mr` | Implemented via `translations.js` |

All UI strings are defined in `frontend/src/translations.js`. The farmer's preferred language is stored in the `preferred_language` column of the `Farmer` table and restored automatically on every login.

Language can be changed at any time from the Language Selection screen or the dashboard. The AI assistant is instructed at the prompt level to respond in the farmer's selected language.

---

## 11. Authentication & Farmer Profile Management

### Mobile OTP Authentication

1. Farmer enters their 10-digit Indian mobile number.
2. The backend normalises it to E.164 format (`+91XXXXXXXXXX`) using `twilio_service.normalize_indian_mobile()`.
3. Twilio Verify sends a one-time password to the farmer's phone.
4. The OTP is verified server-side through Twilio's verification check API. The raw OTP is **never** stored in Agrinexa's database.
5. On success, the backend looks up an existing account by normalised mobile number.

**Development fallback:** If Twilio credentials are not configured, `otp_service.py` falls back to the local test code `123456`. This fallback **must be disabled before any production deployment**.

### Returning Farmer Account Recovery

**Endpoint:** `GET /api/farmers/by-mobile/{mobile}`

After OTP verification, the frontend calls this endpoint with the verified mobile number. If a farmer account exists:
- All profile fields are returned (name, location, district, preferred language, avatar, etc.)
- The active crop journey is retrieved
- The full farming history is accessible

If no account exists, the farmer is directed to the onboarding flow.

### Profile Management Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/farmers` | POST | Create or update a farmer profile (no duplicates by mobile) |
| `/api/farmers/{id}` | GET | Get farmer by ID |
| `/api/farmers/{id}` | PUT | Update all farmer profile fields |
| `/api/farmers/{id}/language` | PATCH | Update preferred language only |
| `/api/farmers/{id}/avatar` | PATCH | Update profile avatar only |
| `/api/farmers/by-mobile/{mobile}` | GET | Look up farmer by verified mobile number |
| `/api/farmers/{id}/records` | POST | Add a farm record |
| `/api/farmers/{id}/records` | GET | Get farm records |

---

## 12. Database Structure & Farmer Data Persistence

**Database:** PostgreSQL  
**ORM:** SQLAlchemy  
**Default connection:** `postgresql://postgres:<POSTGRES_PASSWORD>@localhost:5433/agrinexa`

### Table: `farmers`

| Column | Type | Description |
|---|---|---|
| `id` | Integer PK | Auto-increment |
| `farmer_name` | String | Full name |
| `mobile` | String UNIQUE | E.164 normalised mobile (`+91XXXXXXXXXX`) |
| `location` | String | Human-readable location string |
| `area` | Float | Farm area in hectares |
| `farming_mode` | String | `already_sown` or `plan_before_sowing` |
| `season` | String | Kharif / Rabi / Summer |
| `crop` | String | Active crop name |
| `sowing_date` | Date | Active crop sowing date |
| `district` | String | Maharashtra district |
| `state` | String | State (default: Maharashtra) |
| `latitude` | Float | GPS latitude |
| `longitude` | Float | GPS longitude |
| `preferred_language` | String | `en`, `hi`, or `mr` |
| `avatar` | String | Avatar identifier |
| `is_profile_complete` | Boolean | Profile completion flag |

### Table: `crop_journeys`

| Column | Type | Description |
|---|---|---|
| `id` | Integer PK | Auto-increment |
| `farmer_id` | Integer FK | References `farmers.id` |
| `plot_name` | String | Plot label |
| `crop_name` | String | Crop name |
| `farming_mode` | String | `already_sown` or `plan_before_sowing` |
| `sowing_date` | Date | Actual sowing date |
| `sowing_window_start` | Date | Optimal sowing window start |
| `sowing_window_end` | Date | Optimal sowing window end |
| `growth_duration_days` | Integer | Total expected growth days |
| `current_stage` | String | Current growth stage name |
| `estimated_harvest_date` | Date | Calculated harvest date |
| `actual_harvest_date` | Date | Recorded harvest date (nullable) |
| `actual_yield_kg` | Float | Recorded actual yield in kg (nullable) |
| `status` | String | `Active`, `Completed`, or `Abandoned` |
| `is_active` | Boolean | Active journey flag |
| `notes` | Text | Farmer notes |
| `district` | String | Farm district |
| `season` | String | Season |
| `area` | Float | Plot area in hectares |
| `created_at` | DateTime | Record creation timestamp |

### Table: `journey_tasks`

| Column | Type | Description |
|---|---|---|
| `id` | Integer PK | Auto-increment |
| `journey_id` | Integer FK | References `crop_journeys.id` |
| `farmer_id` | Integer FK | References `farmers.id` |
| `task_key` | String | Unique task identifier |
| `task_name` | String | Human-readable task name |
| `stage` | String | Crop stage this task belongs to |
| `description` | String | What to do |
| `why_it_matters` | String | Why this task is important |
| `start_day` | Integer | Day from sowing when task starts |
| `end_day` | Integer | Day from sowing when task ends |
| `due_date` | Date | Calculated due date |
| `status` | String | `pending`, `completed`, or `overdue` |
| `completed` | Boolean | Completion flag |
| `completed_at` | DateTime | Completion timestamp (nullable) |
| `weather_warning` | String | Weather-based warning message (nullable) |

### Table: `farm_records`

| Column | Type | Description |
|---|---|---|
| `id` | Integer PK | Auto-increment |
| `farmer_id` | Integer FK | References `farmers.id` |
| `crop` | String | Crop name |
| `season` | String | Season |
| `area` | Float | Area in hectares |
| `sowing_date` | Date | Sowing date |
| `year` | Integer | Year of record |

---

## 13. Farming History Module

The Farming History module preserves the complete lifecycle of every crop cycle grown by a farmer.

### How it works

1. When the farmer confirms a crop, a new `CropJourney` record is created with status `Active`.
2. A 10-stage task timeline is saved as `JourneyTask` records with calculated due dates based on sowing date.
3. The farmer can mark tasks complete and update the sowing date at any time.
4. When a cycle ends, the farmer records the actual harvest date and yield (kg). Status changes to `Completed`.
5. All previous crop cycles remain in the database. Each new cycle creates a separate row — old records are never overwritten.

### Key Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/crop-journey/confirm` | POST | Start a new crop journey |
| `/api/crop-journey/active?farmer_id={id}` | GET | Get active journeys and task list |
| `/api/crop-journey/tasks/{task_id}/toggle` | PUT | Mark a task complete or incomplete |
| `/api/crop-journey/{journey_id}/update-sowing-date` | PUT | Update sowing date |
| `/api/farming-history/{farmer_id}` | GET | Get all farming history records |
| `/api/farming-history/{journey_id}/harvest` | PUT | Record harvest date and actual yield |
| `/api/farming-history/{journey_id}` | DELETE | Delete a history record (cascade deletes tasks) |

---

## 14. AI Assistant & Voice Features

### Implemented

| Feature | Implementation Details |
|---|---|
| Conversational farming assistant | Google Gemini via `google-genai` SDK with function calling |
| Grounded tool use | Gemini calls `get_weather`, `final_crop_recommendation`, `get_soil_profile_by_color` before answering |
| Multilingual responses | Language instruction passed in system prompt based on farmer's preference |
| Voice input (speech-to-text) | Browser-native Web Speech API (`webkitSpeechRecognition` / `SpeechRecognition`) |
| Voice output (text-to-speech) | Browser-native `SpeechSynthesis` API |
| Farming context injection | Farmer profile, crop, district, and season passed as context to the model |

### Not Yet Implemented

| Feature | Status |
|---|---|
| Persistent conversation history across sessions | Not implemented — each session is stateless |
| Offline voice support | Not implemented — Gemini requires internet |
| Image-based crop disease identification | Not implemented |
| Farmer-private memory between sessions | Not implemented |
| WhatsApp or SMS advisory integration | Not implemented |

> The AI assistant should not be relied on as a substitute for certified agronomist advice. Responses are generated by a large language model grounded in available data tools but are not guaranteed to be accurate for every situation.

---

## 15. API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check |
| POST | `/api/otp/send` | Send OTP to mobile number |
| POST | `/api/otp/verify` | Verify OTP |
| POST | `/api/farmers` | Create or update farmer profile |
| GET | `/api/farmers/{id}` | Get farmer by ID |
| PUT | `/api/farmers/{id}` | Update farmer profile |
| PATCH | `/api/farmers/{id}/language` | Update preferred language |
| PATCH | `/api/farmers/{id}/avatar` | Update avatar |
| GET | `/api/farmers/by-mobile/{mobile}` | Look up farmer by mobile |
| POST | `/api/farmers/{id}/records` | Add farm record |
| GET | `/api/farmers/{id}/records` | Get farm records |
| GET | `/api/weather` | Weather by city or coordinates |
| GET | `/api/districts/search` | Search Maharashtra districts |
| GET | `/api/districts/reverse-geocode` | Coordinates to district name |
| GET | `/api/recommend-crops` | Top-5 crop recommendations |
| GET | `/api/soil-profile` | District soil profile estimate |
| GET | `/api/recommend-fertilizer` | Fertilizer advisory |
| GET | `/api/crop-stage` | Current crop stage from age in days |
| GET | `/api/irrigation` | Irrigation advisory |
| GET | `/api/pest-risk` | Pest and disease risk assessment |
| GET | `/api/yield-prediction` | XGBoost yield estimate |
| POST | `/api/ai-assistant` | Gemini AI conversational assistant |
| GET | `/api/crop-journey/sowing-window` | Optimal sowing window |
| GET | `/api/crop-journey/active` | Active journeys and tasks |
| POST | `/api/crop-journey/confirm` | Confirm and save a crop journey |
| PUT | `/api/crop-journey/tasks/{task_id}/toggle` | Toggle task completion |
| PUT | `/api/crop-journey/{journey_id}/update-sowing-date` | Update sowing date |
| GET | `/api/farming-history/{farmer_id}` | Full farming history |
| PUT | `/api/farming-history/{journey_id}/harvest` | Record harvest |
| DELETE | `/api/farming-history/{journey_id}` | Delete history record |

Interactive API documentation (Swagger UI) is available at `http://127.0.0.1:8080/docs` when the backend is running.

---

## 16. Project Folder Structure

```
AgriNexa/
├── backend/                        # FastAPI backend
│   ├── main.py                     # App entry point, route registration, CORS config
│   ├── database.py                 # SQLAlchemy engine and session setup
│   ├── models.py                   # ORM models: Farmer, CropJourney, JourneyTask, FarmRecord
│   ├── farmer.py                   # Farmer CRUD and account recovery API
│   ├── otp_service.py              # OTP send/verify routes (Twilio Verify)
│   ├── twilio_service.py           # Twilio integration + mobile number normalisation
│   ├── crop_recommendation.py      # Crop ranking, soil profile, fertilizer advisory
│   ├── crop_journey.py             # Crop journey creation, task timelines, sowing window
│   ├── farming_history.py          # Farming history CRUD, harvest recording
│   ├── ai_assistant.py             # Gemini AI assistant with function calling
│   ├── weather.py                  # OpenWeatherMap API wrapper
│   ├── irrigation.py               # Irrigation advisory (rule-based)
│   ├── pest.py                     # Pest and disease risk (rule-based)
│   ├── yield_prediction.py         # XGBoost yield prediction
│   ├── districts.py                # Maharashtra district search + reverse geocoding
│   ├── migrate_farmer_accounts.py  # Database migration utility
│   ├── requirements.txt            # Python dependencies
│   ├── .env.example                # Safe environment variable template (safe to commit)
│   └── .env                        # Local secrets — NEVER commit this file
│
├── frontend/                       # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx                 # Root component and routing
│   │   ├── main.jsx                # React entry point
│   │   ├── MobileLogin.jsx         # OTP authentication flow
│   │   ├── LanguageSelection.jsx   # Language picker (EN / HI / MR)
│   │   ├── FarmerSetup.jsx         # Onboarding: profile and farm details
│   │   ├── Dashboard.jsx           # Main farmer dashboard
│   │   ├── AIAssistant.jsx         # Gemini chat + voice input/output
│   │   ├── FarmAction.jsx          # Farm action controls
│   │   ├── translations.js         # UI strings in EN, HI, and MR
│   │   ├── style.css               # Global application styles
│   │   ├── tokens.css              # CSS design tokens (colours, spacing, typography)
│   │   ├── components/             # Reusable dashboard UI components
│   │   └── utils/                  # Utility functions
│   ├── package.json
│   └── vite.config.*
│
├── datasets/                       # Training and reference datasets
│   ├── crop_production_yield.csv   # Maharashtra historical production data (~27,427 rows)
│   ├── crop_fertilizer.csv         # N-P-K fertilizer reference data
│   ├── crop_knowledge.csv          # Crop growth stages and sowing windows
│   └── crop_weather_yield.csv      # Weather-yield dataset for XGBoost training
│
├── models/                         # Serialised ML model files
│   ├── agrinexa_yield_model.joblib # XGBoost yield prediction model (active)
│   ├── crop_model.pkl              # Stored model file
│   ├── fertilizer_model.pkl        # Stored model file
│   └── yield_model.pkl             # Stored model file
│
├── notebooks/                      # Jupyter notebooks (training and EDA)
├── assets/                         # Static assets
├── .gitignore                      # Excludes .env, __pycache__, node_modules, dist, *.db
└── README.md                       # This file
```

---

## 17. Installation & Local Setup

### Prerequisites

Before you start, ensure you have:
- **Python 3.10 or higher** — [python.org/downloads](https://www.python.org/downloads/)
- **Node.js 18 or higher** — [nodejs.org](https://nodejs.org/)
- **PostgreSQL 14 or higher** — [postgresql.org/download](https://www.postgresql.org/download/)
- A **Twilio account** (free tier works) — [twilio.com](https://www.twilio.com/)
- A **Google Gemini API key** — [aistudio.google.com](https://aistudio.google.com/app/apikey)
- An **OpenWeatherMap API key** (free tier) — [openweathermap.org/api](https://openweathermap.org/api)

### Step 1 — Clone the Repository

```bash
git clone https://github.com/AryanDarode/Agrinexa-AI.git
cd Agrinexa-AI
```

### Step 2 — Backend Setup

```bash
cd backend

# Create a Python virtual environment
python -m venv .venv

# Activate on Windows:
.venv\Scripts\activate
# Activate on macOS/Linux:
# source .venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

### Step 3 — Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
```

---

## 18. Environment Variables & API Configuration

Create a `.env` file inside the `backend/` directory using the provided template:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and fill in your actual credentials:

```env
# OpenWeatherMap — https://openweathermap.org/api
OPENWEATHER_API_KEY=your_openweathermap_api_key_here

# Google Gemini — https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_google_gemini_api_key_here

# PostgreSQL
POSTGRES_PASSWORD=your_postgresql_password_here

# Twilio Verify — https://console.twilio.com/
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> **Never commit your `.env` file to Git.** It is listed in `.gitignore` and must stay server-side only. Never put real credentials in `README.md`, `.env.example`, or any file that is committed to version control.

The `.env.example` file (safe to commit) is already present in `backend/.env.example` and contains safe placeholder values only.

---

## 19. Database Setup & Migrations

### Create the Database

Open your PostgreSQL shell (`psql`) or pgAdmin and run:

```sql
CREATE DATABASE agrinexa;
```

The default connection in `database.py` uses:
- **Host:** `localhost`
- **Port:** `5433` (non-standard; change to `5432` if your PostgreSQL installation uses the default port)
- **Database:** `agrinexa`
- **User:** `postgres`

Update `backend/database.py` if your PostgreSQL configuration differs.

### Auto-Create Tables

Agrinexa creates all tables automatically on first startup using SQLAlchemy's `Base.metadata.create_all()`. No SQL scripts need to be run manually — just start the backend.

### Running the Migration Utility

If you are upgrading from an older Agrinexa version that is missing newer columns (e.g., `preferred_language`, `district`, `is_profile_complete`), run:

```bash
cd backend
python migrate_farmer_accounts.py
```

This script safely adds missing columns without dropping existing data.

---

## 20. Running the Application

### Start the Backend

```bash
cd backend

# Activate the virtual environment
.venv\Scripts\activate   # Windows
# source .venv/bin/activate   # macOS/Linux

uvicorn main:app --reload --host 127.0.0.1 --port 8080
```

Backend API: **http://127.0.0.1:8080**  
Swagger API docs: **http://127.0.0.1:8080/docs**

### Start the Frontend

In a separate terminal:

```bash
cd frontend
npm run dev
```

Frontend: **http://localhost:5173**

### Verify the Setup

1. Open http://localhost:5173 — you should see the Agrinexa login screen.
2. Visit http://127.0.0.1:8080/ — you should see `{"message": "Agrinexa Backend is running!"}`.

### Troubleshooting

| Problem | Likely Cause | Fix |
|---|---|---|
| `psycopg2.OperationalError` | Wrong PostgreSQL port or password | Check `database.py` port; verify `.env` password |
| `ModuleNotFoundError` | Virtual environment not active | Run `.venv\Scripts\activate` before `uvicorn` |
| `422 Unprocessable Entity` | Invalid request body | Check API docs at `/docs` for correct payload shape |
| OTP always fails | Twilio not configured | Confirm all 3 Twilio environment variables are set |
| Frontend blank page | Vite build error | Run `npm install`; check the browser console for errors |
| CORS error in browser | Frontend URL not in allowed origins | CORS in `main.py` allows `localhost:5173` by default |
| Cannot connect to database | PostgreSQL not running | Start PostgreSQL service; verify port matches `database.py` |

---

## 21. Deployment

> Agrinexa has not been publicly deployed at the time of this writing. The instructions below describe the intended deployment approach based on the project architecture.

### Backend — Render (or similar Python host)

1. Create a new **Web Service** on [Render](https://render.com/).
2. Connect your GitHub repository.
3. Set **Root Directory** to `backend`.
4. Set **Build Command**: `pip install -r requirements.txt`
5. Set **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add all environment variables in Render's **Environment** settings panel — never commit them to your repository.

### Frontend — Vercel

1. Import the repository on [Vercel](https://vercel.com/).
2. Set **Root Directory** to `frontend`.
3. Set **Build Command**: `npm run build`
4. Set **Output Directory**: `dist`
5. The frontend does not require secret environment variables. Update the backend base URL in the frontend if needed for production.

### Database — Managed PostgreSQL

- Use [Render Postgres](https://render.com/docs/databases), [Supabase](https://supabase.com/), or [Railway](https://railway.app/) for a managed PostgreSQL service.
- Set `POSTGRES_PASSWORD` and update `database.py` with the full `DATABASE_URL` from your provider.
- Ensure the database and backend are deployed in the same region for best performance.

---

## 22. Security & Privacy

> **Agrinexa does not claim to be completely secure or immune to cyberattacks.** Security is a continuous effort and the sections below honestly distinguish verified implemented safeguards from recommended future improvements.

### Verified Implemented Safeguards

| Safeguard | Implementation Details |
|---|---|
| **Server-side OTP verification** | OTPs are verified exclusively via Twilio's Verify API on the backend. Raw OTP codes are never generated, stored in, or sent through Agrinexa's database. |
| **E.164 mobile normalisation** | All mobile numbers are normalised to `+91XXXXXXXXXX` via `twilio_service.normalize_indian_mobile()` before lookup or storage. |
| **No duplicate farmer accounts** | `POST /api/farmers` checks for an existing row by normalised mobile before creating. If found, it updates the profile — it never creates a duplicate account. |
| **Unique database constraint** | The `mobile` column in `farmers` has a `UNIQUE` constraint (`uq_farmers_mobile`), enforcing deduplication at the database level. |
| **CORS restriction** | `main.py` CORS middleware restricts cross-origin requests to `http://localhost:5173` and `http://127.0.0.1:5173`. All other origins are blocked. |
| **Secrets in `.env` only** | All API keys and database credentials are loaded from `.env` using `python-dotenv`. They are never exposed to the frontend or committed to Git. |
| **`.env` excluded from Git** | `.gitignore` excludes `.env` and `.env.*` but preserves `.env.example`. |
| **Farmer-level ownership checks** | Crop journey mutations (confirm, harvest, delete) and task toggles are scoped by `farmer_id` to prevent cross-farmer data access. |
| **AI assistant tool restriction** | The Gemini assistant can only call pre-approved backend tools. It does not have autonomous access to raw farmer records. |

### Recommended — Not Yet Implemented

| Safeguard | Recommendation |
|---|---|
| **Signed session tokens (JWT)** | Currently `farmer_id` is passed directly in requests without a signed token. A JWT or signed session cookie should be issued after OTP verification so that endpoints can validate ownership independently. |
| **API rate limiting** | No rate limiting is currently implemented. `slowapi` (backed by Redis or in-memory counters) should be added to prevent OTP brute-force attempts and API abuse. |
| **Database automated backups** | No backup schedule is configured. Automated PostgreSQL backups should be enabled for any production deployment. |
| **Encryption at rest** | The database does not use column-level encryption for personally identifiable data (mobile numbers, names). |
| **HTTPS enforcement** | Development runs over HTTP. All production traffic must be served over HTTPS. |
| **Dependency security scanning** | Regular `pip audit` and `npm audit` scans are recommended to catch known CVEs in dependencies. |

### Important Notes

- **`robots.txt`, `noindex`, CORS headers, and hidden UI elements do not replace authentication and authorisation.** These are supplementary measures only.
- **Do not expose private farmer records** (crop history, mobile numbers, farm details) to unauthenticated endpoints, public search results, or the AI model without ownership validation.
- **The OTP development fallback (`123456`) must be removed or disabled before any production deployment.**
- Farmer data (name, mobile number, farm location, crop history) is stored in your PostgreSQL database. You are responsible for complying with applicable data protection laws when deploying this application.

---

## 23. Model Evaluation & Limitations

### Yield Prediction (XGBoost)

- **R-squared (~0.56)** is a regression metric. It means the model explains approximately 56% of yield variance in the training data. It is **not** a classification accuracy percentage.
- **MAE (~372.81 kg/ha)** means the model's predictions are off by roughly 373 kg per hectare on average.
- The model supports only **4 crops**: Rice, Maize, Chickpea, and Cotton. Other crops are not supported.
- **Output is an estimate, not a guarantee.** Actual yield depends on many factors not captured in the model: soil micronutrients, pest pressure, irrigation practices, and seed variety.

### Crop Recommendation

- Recommendations reflect what has historically been grown in a district and season, not what is necessarily best for an individual farm.
- **District soil profiles are estimates** from an agricultural reference lookup table. They are not a substitute for certified laboratory soil testing.
- Recommendation scores are for relative comparison only and should not be treated as profitability guarantees.

### AI Assistant

- The Gemini model may produce incorrect, outdated, or hallucinated information.
- Treat assistant responses as a starting point for further research, not as certified agronomic advice.
- Response quality depends on the accuracy of the tools the model calls (OpenWeatherMap data, crop dataset).

---

## 24. Current Limitations & Future Enhancements

### Current Limitations

- Crop recommendations and datasets are focused on **Maharashtra only**. Other states are not supported.
- Yield prediction supports only **4 crops**: Rice, Maize, Chickpea, and Cotton.
- No market price prediction feature is implemented.
- OTP verification requires active Twilio credentials; local development uses a hardcoded fallback test code.
- Voice input depends on browser support for the Web Speech API (best in Chrome and Chromium-based browsers).
- AI assistant conversations are **stateless** — chat history does not persist between sessions.
- No automated database backup or monitoring is configured.
- The backend does not yet implement JWT-based session authentication.

### Planned Future Enhancements

- Expand district and crop coverage beyond Maharashtra
- Add more crops to the yield prediction model
- Implement JWT-based session authentication and authorisation
- Add API rate limiting and request throttling
- Build a crop disease identification module using image analysis
- Enable WhatsApp or SMS-based advisory delivery
- Add persistent conversation history for the AI assistant
- Add support for offline-capable progressive web app (PWA) features
- Integrate government soil health card data

---

## 25. Contributors & Acknowledgements

| Contributor | Role |
|---|---|
| **Aryan Darode** | Project creator and lead developer |

**GitHub:** [https://github.com/AryanDarode](https://github.com/AryanDarode)  
**Repository:** [https://github.com/AryanDarode/Agrinexa-AI](https://github.com/AryanDarode/Agrinexa-AI)

### Data and API Acknowledgements

- **OpenWeatherMap** — Real-time weather data ([openweathermap.org](https://openweathermap.org/))
- **Google Gemini** — Conversational AI ([ai.google.dev](https://ai.google.dev/))
- **Twilio Verify** — Mobile OTP authentication ([twilio.com](https://www.twilio.com/))
- **Maharashtra Agricultural Department** — Historical crop production dataset used for recommendations
- **XGBoost** — Open-source gradient boosting framework ([xgboost.readthedocs.io](https://xgboost.readthedocs.io/))

---

## 26. License

No `LICENSE` file is present in this repository at the time of this writing.

If you wish to use, modify, or distribute Agrinexa, please contact the repository owner at [https://github.com/AryanDarode](https://github.com/AryanDarode) for permission.

---

<div align="center">
  <strong>Agrinexa — Smart Farming. Better Future.</strong><br>
  Built for Indian farmers.
</div>
