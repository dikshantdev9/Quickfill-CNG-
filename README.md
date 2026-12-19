# ⛽ QuickFill CNG

A responsive, real-time CNG Station Slot Booking & Management web application featuring three synchronized panels (**User Panel**, **Station Owner Panel**, and **Station Worker Panel**) backed by Cloud Firestore.

---

## 🛠️ Technologies Used

### 🎨 Frontend
![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=000000)
![React Router](https://img.shields.io/badge/React_Router_7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=000000)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

| Symbol | Technology | Version / Role |
| :---: | :--- | :--- |
| ⚛️ | **React & React DOM** | `^19.1.0` — Component-based UI across User, Owner, and Worker panels |
| 🧭 | **React Router DOM** | `^7.6.0` — Client-side SPA navigation (`/home`, `/owner/*`, `/worker/*`) |
| 💨 | **Tailwind CSS** | `^4.1.7` (`@tailwindcss/vite`) — Mobile/laptop responsive styling & Light/Dark/System theme |
| 🧩 | **Lucide React & Custom SVG** | `^0.511.0` — UI icons and interactive circular analytics charts |
| 🔤 | **Google Fonts (Poppins)** | Primary UI typography |

---

### 🔐 Backend (BaaS) & Authentication
![Firebase](https://img.shields.io/badge/Firebase_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=000000)
![Google](https://img.shields.io/badge/Google_Sign--In-4285F4?style=for-the-badge&logo=google&logoColor=white)

| Symbol | Technology | Role |
| :---: | :--- | :--- |
| 🔥 | **Firebase (`^13.5.1`)** | Serverless Backend-as-a-Service (`firebase/auth`) |
| 🔑 | **Google Sign-In (`GoogleAuthProvider`)** | 1-tap popup OAuth authentication for Users |
| 📱 | **Phone + Passcode Auth** | Instant PIN authentication for Users, Station Owners, and Workers |

---

### 🗄️ Database & Real-Time State
![Cloud Firestore](https://img.shields.io/badge/Cloud_Firestore-FFA611?style=for-the-badge&logo=firebase&logoColor=000000)

| Symbol | Technology | Role |
| :---: | :--- | :--- |
| ☁️ | **Cloud Firestore (`firebase/firestore`)** | Real-time NoSQL cloud database syncing `bookings`, `wallets`, `walletTransactions`, `stationConfig`, `workers`, `workerActivity`, `vehicles`, `users`, and `owners` via `onSnapshot` |
| 💾 | **Browser `localStorage` & DOM Events** | Instant client-side cache synchronized across browser tabs and devices |

---

### 🗺️ Maps, QR & Browser APIs
![Leaflet](https://img.shields.io/badge/Leaflet_Maps-199900?style=for-the-badge&logo=leaflet&logoColor=white)

| Symbol | Technology | Version / Role |
| :---: | :--- | :--- |
| 🗺️ | **Leaflet** | `^1.9.4` — Interactive CNG station map, custom pump markers, and route directions |
| 📲 | **`qrcode`** | `^1.5.4` — Generates unique downloadable booking QR codes |
| 📷 | **`jsqr`** | `^1.4.0` — Live camera & image-upload QR verification on the Worker Panel |
| 📍 | **Geolocation & MediaDevices APIs** | GPS coordinates on station signup & rear camera QR scanning |

---

### ⚙️ Build Tools, Version Control & Hosting
![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

| Symbol | Technology | Version / Role |
| :---: | :--- | :--- |
| ⚡ | **Vite** | `^6.3.5` — Fast dev server and production bundler |
| 🌿 | **Git & GitHub** | Source control and repository hosting |
| ▲ | **Vercel** | Production SPA hosting with `vercel.json` route rewrites |

---

## 🚀 Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Build for production
npm run build
```

## 🔗 App Panels
- **User Panel:** `/login`, `/signup`, `/home`, `/vehicles`, `/bookings`, `/wallet`, `/settings`
- **Station Owner Panel:** `/owner/login`, `/owner/signup`, `/owner/dashboard`, `/owner/analytics`, `/owner/orders`, `/owner/workers`
- **Worker Panel:** `/worker/login`, `/worker/dashboard`

---

## 📜 Legal Notice & Proprietary Rights

**Copyright © 2026 Dikshant Shrikant Gaikwad. All Rights Reserved.**

All source code, UI designs, branding, architecture, and documentation in the **QuickFill CNG** repository are the exclusive intellectual property of the author. Unauthorized copying, cloning, modification, redistribution, reverse engineering, or commercial use of this project or any of its components without prior written permission from the owner is strictly prohibited.

- **Owner:** Dikshant Shrikant Gaikwad
- **Email:** gaikwaddikshant55@gmail.com
- **Phone:** +91 8275238798

