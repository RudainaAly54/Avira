# Avira – Poultry Monitoring System

Avira is a web-based poultry monitoring system designed to help farm owners monitor poultry-house conditions, follow sensor readings, and observe potential signs of abnormal chicken behavior.

The system aims to provide farmers with a centralized dashboard for managing farms, houses, connected devices, and monitoring information.

> **Project Status: Under Development**
>
> Avira is not yet a fully completed or production-ready system. The current repository represents the project's development progress. Some features are still incomplete, use mock data, or require further backend and hardware integration.

## Table of Contents

- [Avira – Poultry Monitoring System](#avira--poultry-monitoring-system)
  - [Table of Contents](#table-of-contents)
  - [Project Overview](#project-overview)
  - [Current Features](#current-features)
    - [1. Authentication and Authorization](#1-authentication-and-authorization)
    - [2. Farmer Interface](#2-farmer-interface)
    - [3. Admin Interface](#3-admin-interface)
    - [4. Dashboard Data Status](#4-dashboard-data-status)
    - [5. User Interface and Experience](#5-user-interface-and-experience)
  - [Technology Stack](#technology-stack)
  - [Project Structure](#project-structure)
  - [Requirements](#requirements)
  - [Installation and Setup](#installation-and-setup)
    - [1. Clone the Repository](#1-clone-the-repository)
    - [2. Navigate to the Project Directory](#2-navigate-to-the-project-directory)
    - [3. Install Dependencies](#3-install-dependencies)
    - [4. Configure Environment Variables](#4-configure-environment-variables)
    - [5. Start the Development Server](#5-start-the-development-server)
  - [Environment Configuration](#environment-configuration)
  - [Available Scripts](#available-scripts)
  - [Backend Integration](#backend-integration)
  - [Development Status](#development-status)
  - [Notes](#notes)

## Project Overview

Avira provides two main interfaces based on user roles:

- **System Admin:** Manages registered farms, creates farmer accounts, configures poultry houses, and manages connected devices.
- **Farmer:** Accesses the farm dashboard, views monitoring information, and navigates through the available farm-management and monitoring pages.

The system is being developed to integrate frontend services with a backend API, IoT devices, environmental sensors, and camera-based monitoring.

## Current Features

### 1. Authentication and Authorization

- User login using backend authentication.
- JWT-based authentication.
- Protected routes.
- Role-based access for Admin and Farmer users.
- Session token handling.
- Automatic handling of unauthorized API responses.
- No public registration page: farmer accounts are created by the administrator.

### 2. Farmer Interface

The farmer interface currently includes:

- **Home Dashboard:** Displays farm monitoring information and dashboard statistics.
- **Barns Page:** Displays available farms, houses, and associated devices.
- **Alerts Page:** Interface for displaying alerts (under development).
- **History Page:** Interface for historical monitoring information (under development).
- **Change Password:** Page for changing the user's password.

### 3. Admin Interface

The administrator interface includes three main management pages:

**Admin Dashboard**
- Displays registered farms.
- Provides an overview of farm information and statistics.
- Allows the administrator to access individual farm details.

**Add Farm**
- Creates a new farm.
- Creates a farmer account associated with the farm.
- Sets an initial password for the farmer.
- Specifies the number of poultry houses.

**Farm Details**
- Displays and manages farm information.
- Adds and manages poultry houses.
- Adds cameras and other connected devices.
- Configures ESP32 devices and their associated sensors.
- Supports device API key regeneration.

Supported device categories in the current implementation include:
- ESP32
- RGB Camera
- Thermal Camera
- AI Node

### 4. Dashboard Data Status

The Home Dashboard currently uses a combination of live API data and mock data.

| Dashboard Information | Data Source | Current Status |
|---|---|---|
| Temperature | Backend API (`/iot/readings`) | API-integrated |
| Humidity | `homeMock.js` | Mock data |
| NH3 | `homeMock.js` | Mock data |
| CO2 | `homeMock.js` | Mock data |
| Chicken observations | `homeMock.js` | Mock data |
| Camera information | `homeMock.js` | Mock data |
| Other dashboard statistics | `homeMock.js` | Mock data |

**Important:** Temperature is currently retrieved from the backend API. The remaining dashboard values are mock data defined in `src/data/homeMock.js`. They are used for frontend development and UI demonstration and do not represent actual live sensor readings or farm conditions.

### 5. User Interface and Experience

- Arabic and English language support.
- Right-to-left (RTL) and left-to-right (LTR) layouts.
- Responsive interface.
- Animated navigation and UI transitions.
- Loading states and skeletons.
- Error handling and API request feedback.
- Consistent visual design across the application.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend library |
| Vite 8 | Development server and build tool |
| Tailwind CSS 4 | Styling |
| React Router 7 | Application routing |
| Axios | HTTP requests and API communication |
| Framer Motion | Animations and transitions |
| Lucide React | Icons |
| Cairo Variable | Arabic and English typography |
| Context API | Shared application state |
| ESLint | Code quality and linting |

## Project Structure

The frontend project follows a component-based structure:

```text
Avira/
│
├── public/
│
├── src/
│   ├── api/
│   │   ├── admin.js
│   │   └── clinet.js
│   │
│   ├── assets/
│   │
│   ├── components/
│   │
│   ├── context/
│   │
│   ├── data/
│   │   └── homeMock.js
│   │
│   ├── hooks/
│   │   └── useAsync.js
│   │
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── AddFarm.jsx
│   │   │   └── FarmDetails.jsx
│   │   │
│   │   ├── Home.jsx
│   │   └── Barns.jsx
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── .env
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

*Note: This is a simplified overview of the main project directories and files.*

## Requirements

Before running the project, make sure you have installed:

- [Node.js](https://nodejs.org/) (version 22.12 or later recommended).
- npm (included with Node.js).
- Git.
- A running instance of the Avira backend API for API-integrated features.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/RudainaAly54/Avira.git
```

### 2. Navigate to the Project Directory

```bash
cd Avira
```

### 3. Install Dependencies

```bash
npm install
```

Alternatively, if you want to install the exact dependency versions recorded in the lockfile:

```bash
npm ci
```

**You do not need to download or upload `node_modules` manually.** Running the installation command automatically creates it using the dependencies specified in `package.json` and `package-lock.json`.

### 4. Configure Environment Variables

Create a `.env` file in the root directory and add:

```env
VITE_API_URL=/api
```

### 5. Start the Development Server

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## Environment Configuration

The frontend uses environment variables to configure its API connection.

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL used by Axios for API requests | `/api` |

The Vite development server is configured to proxy API requests to the backend.

Current proxy configuration:

```javascript
server: {
  port: 5173,
  proxy: {
    "/api": {
      target: "https://localhost:7287",
      changeOrigin: true,
      secure: false,
      rewrite: (path) => path.replace(/^\/api/, ""),
    },
  },
},
```

If the backend runs on a different address or port, update the proxy target in `vite.config.js` accordingly.

**Important:** Variables prefixed with `VITE_` are exposed to the frontend bundle. Do not store passwords, private keys, or other secrets in frontend environment variables.

## Available Scripts

Run these commands from the project root:

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the application for production |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint to check the code |

## Backend Integration

Avira's frontend communicates with a separate backend application developed using ASP.NET Core.

The backend is responsible for:
- Authentication and authorization.
- Farm and farmer management.
- Poultry-house management.
- Device and sensor management.
- Providing monitoring readings through API endpoints.

The frontend uses Axios for HTTP communication. The API client handles authentication tokens and API responses.

The backend must be running and accessible through the configured Vite proxy for API-integrated features to work correctly.

**The backend is maintained separately from this repository.** Its setup, database configuration, and execution instructions should be followed from the backend repository.

## Development Status

Avira is an ongoing graduation project. The current implementation is not the final version.

Some parts of the system are implemented, while others are still being developed or integrated.

Current limitations include:

- Some dashboard values are still mock data.
- Only the temperature reading is currently retrieved from the backend API on the Home Dashboard.
- Alerts and historical monitoring features are not fully implemented.
- Full IoT device and sensor integration is still in progress.
- Further integration testing between the frontend, backend, and hardware is required.
- Additional testing is needed before the system can be considered production-ready.

The project will continue to evolve as the remaining components are implemented and integrated.

## Notes

- Do not commit your `.env` file to the repository.
- Do not upload the `node_modules` directory.
- The `dist` directory is generated automatically when building the project and does not need to be committed.
- Keep `package-lock.json` in the repository to ensure consistent dependency installation.
- Mock data should not be interpreted as real sensor readings.

---

**Avira – Poultry Monitoring System**

*Developed as a Graduation Project.*