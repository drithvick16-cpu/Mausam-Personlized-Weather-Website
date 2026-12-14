# 🌦️ MAUSAM – Weather Intelligence & Smart Agriculture

> Weather intelligence that works with your day.

MAUSAM is a dynamic and responsive weather intelligence website
designed to provide location-based weather forecasts, interactive
radar maps, weather advisories, and smart agricultural decision
support through a unified platform.

The project aims to bridge the gap between weather information
and practical decision-making for farmers and everyday users.

---

## 📌 Project Overview

Traditional weather websites primarily provide weather forecasts.
MAUSAM extends this functionality by converting weather data into
practical guidance for daily activities and agricultural planning.

This project was developed as part of the Software Development
Practices (SDP) course.

---

## ✨ Key Features

### 🌤️ Live Weather Dashboard
- Location-based weather information
- Current temperature and feels-like temperature
- Humidity and wind speed
- Rainfall probability
- UV index and Air Quality Index (AQI)
- Hourly weather forecast
- Five-day weather forecast
- Automatic weather refresh

### 📍 Location-Based Services
- City search using Geocoding API
- Automatic device location detection
- Latitude and longitude-based weather retrieval
- Saved location preferences

### 🗺️ Interactive Weather Radar
- Interactive maps using Leaflet.js
- OpenStreetMap integration
- Recent precipitation radar using RainViewer
- Radar animation
- Map zoom and navigation

### 🔔 Weather Alert System
- Rainfall advisories
- Thunderstorm advisories
- Strong wind advisories
- High-temperature advisories
- Browser notifications while the website is open
- Rule-based weather analysis

### 🤖 MAUSAM Weather Assistant
- Interactive weather-related conversations
- Keyword-based response generation
- Weather information retrieval
- Rule-based conversational logic

### 🌱 Smart Agriculture
- Crop selection and growth-stage configuration
- Irrigation guidance
- Crop protection guidance
- Fieldwork planning
- Modelled soil moisture analysis
- Weather-based agricultural recommendations
- Farm task management

### 📝 Field Observation Log
- Record agricultural observations
- Store rainfall and waterlogging reports
- Maintain field records
- Persistent browser-based storage

### 👤 User Authentication and Profile
- Guest access
- Google sign-in integration
- Optional email authentication using Supabase
- Personalized user profiles
- Language preference selection
- Adjustable reading size

### 📱 Responsive Website and PWA Features
- Mobile-friendly interface
- Responsive layouts
- Installable website configuration
- Service worker-based caching
- Limited offline interface access

---

## 🛠️ Technologies Used

| Technology | Purpose |
|------------|---------|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Core functionality and data processing |
| Open-Meteo API | Weather forecasts |
| Geocoding API | City search |
| Geolocation API | Device location detection |
| Leaflet.js | Interactive maps |
| OpenStreetMap | Geographical map data |
| RainViewer API | Precipitation radar |
| JSON | Data exchange |
| LocalStorage | Browser-based data persistence |
| Supabase | Optional backend and authentication |
| PostgreSQL | Cloud database integration |
| Service Worker | Offline interface caching |
| Netlify | Deployment configuration |

---

## 🏗️ Technical Architecture

    User
      |
      v
    MAUSAM Website
    (HTML + CSS)
      |
      v
    JavaScript Processing Layer
      |
      +----------------+----------------+
      |                |                |
      v                v                v
    Weather API      Map Services     LocalStorage
    Open-Meteo       RainViewer       User Preferences
                    Leaflet          Field Records
      |                |                |
      +----------------+----------------+
                       |
                       v
              Dynamic Weather Dashboard

Optional cloud services are supported through Supabase
authentication and PostgreSQL database integration.

---

## ⚙️ How It Works

1. The user searches for a city or enables location access.
2. The website obtains latitude and longitude.
3. JavaScript sends requests to external weather APIs.
4. Weather information is received in JSON format.
5. JavaScript processes the received information.
6. DOM manipulation dynamically updates the dashboard.
7. Rule-based algorithms generate weather advisories and
   agricultural guidance.
8. User preferences and field records are saved locally.

---

## 🧠 Algorithms Implemented

- Weather data retrieval algorithm
- Location detection algorithm
- Rule-based decision-making algorithm
- Keyword-matching algorithm
- Agricultural recommendation algorithm
- Weather advisory generation algorithm
- Data persistence logic

---

## 💻 Software Development Concepts

This project demonstrates the practical implementation of:

- Frontend development
- Backend service integration
- Client-server architecture
- REST API integration
- DOM manipulation
- Event handling
- Asynchronous JavaScript programming
- Conditional statements
- Arrays and objects
- Modular programming
- Input validation
- Exception handling
- Authentication
- Data persistence
- Responsive web design
- Testing and debugging

---

## 📁 Project Structure

    MAUSAM/
    |
    |-- index.html
    |-- Mausam-2.html
    |-- dashboard-theme.css
    |-- sign-in.css
    |-- mausam-cloud.js
    |-- supabase-config.js
    |-- service-worker.js
    |-- manifest.webmanifest
    |-- netlify.toml
    |-- package.json
    |-- DATABASE_SETUP.md
    |-- icons/
    |-- README.md

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser
- Internet connection for live weather services
- Visual Studio Code or any code editor
- Python or VS Code Live Server for local preview

### Installation

1. Clone or download this repository.

2. Open the project folder in Visual Studio Code.

3. Ensure the main dashboard file is named Mausam-2.html
   and all referenced assets are available.

4. Open index.html using the Live Server extension.

Alternatively, start a local server using Python:

    python -m http.server 8000

Open the following address in your browser:

    http://localhost:8000

5. Explore the MAUSAM website.

---

## 🗄️ Database and Storage

MAUSAM uses browser LocalStorage to maintain:

- User preferences
- Selected weather location
- Farm profiles
- Agricultural tasks
- Field observations

Optional Supabase integration supports the following
PostgreSQL database tables:

| Table | Purpose |
|-------|---------|
| profiles | User profile information |
| active_locations | Saved geographical location |
| farm_profiles | Crop and field information |
| farm_tasks | Agricultural task management |
| field_observations | Field observation records |

Cloud authentication and synchronization require additional
Supabase configuration and database setup.

Refer to DATABASE_SETUP.md for configuration instructions.

---

## 🔐 Security and Reliability

- User-controlled location permissions
- Input validation
- HTML escaping
- HTTP response validation
- API request timeout handling
- Exception handling
- Optional passwordless authentication
- Intended private cloud access using Row-Level Security
- Local data persistence

Privileged database keys and server-side secrets must never
be committed to the repository.

---

## 📸 Screenshots

Screenshots of the following modules can be added here:

- Landing Page
- Sign-in Page
- Weather Dashboard
- Interactive Radar Map
- Weather Alerts
- MAUSAM Assistant
- Smart Agriculture Dashboard
- Field Observation Log

---

## 🔮 Future Enhancements

- Generative AI-powered weather assistant
- Multilingual regional advisories
- Official weather warning integration
- Improved cloud synchronization
- Satellite-based agricultural analysis
- IoT-based soil monitoring
- Advanced crop recommendation system
- Dedicated mobile application
- Improved offline functionality

---

## 👨‍💻 Development Team

| Team Member | Contribution |
|-------------|-------------|
| Dharun Rithvick S | Weather API, backend integration and location services |
| S J Lakshan Rithicck | Frontend development and UI design |
| Hariharasudhan | Agriculture module, testing and debugging |
| Dheepeash V A | Radar integration, alerts and JavaScript |

---

## 🎓 Academic Information

- Course: Software Development Practices
- Course Code: 26CS101
- Department: Cyber Security
- Institution: Sri Krishna College of Engineering and Technology
- Project Type: End Semester Web Development Project

---

## ⚠️ Disclaimer

MAUSAM is an educational demonstration prototype.

Weather forecasts and agricultural recommendations depend
on external data services and predefined decision-making rules.

The website is not an official weather warning service and
should not replace professional agricultural advice or
official emergency guidance.

The current weather assistant is rule-based and does not
use a generative AI model.

Cloud synchronization and external authentication require
appropriate configuration.

---

## 🙏 Acknowledgements

- Open-Meteo
- OpenStreetMap Contributors
- Leaflet.js
- RainViewer
- Supabase
- Netlify

---

## ⭐ Support

If you find this project useful, consider giving the
repository a star on GitHub.

---

### MAUSAM

Weather Intelligence. Smarter Decisions. Better Tomorrow.

Developed with HTML, CSS, JavaScript and a passion for innovation.
