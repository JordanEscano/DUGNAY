<div align="center">

<h1><img src="frontend/src/assets/logo.png" alt="" width="60" align="center"> DUGNAY</h1>

**Connecting Communities, Bridging Lives.**

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)

</div>

DUGNAY is a community-based blood donation and request mapping web app for communities in the Philippines. It connects blood donors with individuals, families and authorized healthcare facilities that need blood.

> ⚠️ **Important:** DUGNAY is not a hospital, blood bank or emergency service. It does not decide donor eligibility or blood compatibility, and it cannot guarantee that a donor will respond. In an emergency, contact a hospital or blood bank right away.

## 📸 Screenshots

### Landing page

![DUGNAY landing page](screenshots/landing.png)

### Map of donors and requests

![Map showing blood requests and nearby donors](screenshots/map.png)

## Contents

[Screenshots](#-screenshots) · [The problem](#-the-problem) · [Objectives](#-objectives) · [Features](#-features) · [User roles](#-user-roles) · [Tech stack](#-tech-stack) · [Design](#-design) · [Getting started](#-getting-started) · [Reminders for donors](#-reminders-for-donors) · [Privacy](#-privacy) · [Limitations](#-limitations) · [Still in progress](#-still-in-progress) · [Team](#-team)

## 🔍 The problem

Families who urgently need blood often rely on scattered social media posts, personal contacts and separate groups. It is hard to know whether a donor is nearby and available, whether a request is still active or checked, and public posts can expose personal details.

## 🎯 Objectives

To develop a user-friendly, location-based Progressive Web App (PWA) that improves how donor searches and blood requests are organized.

- Show donors and verified requests on an interactive map, filtered by location and blood group.
- Let donors set their availability and chat without showing their phone numbers.
- Support request verification, status tracking, QR sharing and blood donation drives.

## ✨ Features

- 🗺️ **Interactive map** of donors and requests, using approximate locations only
- 🆘 **Blood requests** with facility review and status tracking
- 🙋 **Ask one donor directly** from the map
- 📅 **Donor availability** with contact days and hours
- 📍 **Location picker** using GPS or a map tap, with automatic area name
- 💬 **Private in-app chat**, with block and report
- 🔳 **QR request cards** and shareable links
- 🩸 **Donation drive calendar** with QR codes
- 📒 **Donation records** of past donations
- ⏰ **Donation reminder**: donors pick a date and see a pop-up in the app when it is due
- 🔔 **Notifications**
- 🔑 **Sign in** with email or Google, password reset and password change
- 🌙 **Dark mode** and larger text
- 🛠️ **Admin dashboard** for reviews, accounts, facilities, reports and drives

## 👥 User roles

| Role | What they can do |
| --- | --- |
| 🩸 Donor | Manage profile and availability, respond to requests, chat, record donations |
| 🙋 Requester | Submit and track requests, message donors, share a QR code or link |
| 🏥 Facility | Check requests, update statuses, post donation drives |
| 🛡️ Administrator | Review accounts and facilities, handle reports, view statistics |

## 🧰 Tech stack

| Area | Tools |
| --- | --- |
| Frontend | React, Vite, React Router, Tailwind CSS |
| Backend | Node.js, Express |
| Database and login | Supabase (database and authentication) |
| Maps | Leaflet, React Leaflet, OpenStreetMap |
| Area names | OpenStreetMap Nominatim |
| Validation and security | Zod, Helmet, CORS |
| Icons and QR codes | Lucide React, qrcode.react |
| Design | Figma |

## 🎨 Design

| Item | Value |
| --- | --- |
| Brand red | `#b3121f` |
| Soft red | `#fbecec` |
| Text | `#2b1518` |
| Muted text | `#6b5457` |
| Background | `#fffafa` |
| Heading font | Barlow Condensed |
| Body font | Figtree |

The layout is responsive for mobile and desktop, with rounded cards and buttons.

Figma prototype: [DUGNAY prototype](https://www.figma.com/design/NUdWiARrFDTWYqvgsiQfxj)

## 🚀 Getting started

### Requirements

- Node.js 20.19 or newer
- A Supabase project
- For Google sign in, the Google provider turned on in Supabase

### Database setup

In the Supabase SQL editor, run the files in `database/migrations` in this order:

1. `001_schema.sql`
2. `002_donation_appointments.sql`
3. `One chat for each pair of people.sql`

### Environment variables

Frontend `.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Backend `.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
SUPABASE_URL=your-supabase-url
SUPABASE_SECRET_KEY=your-secret-key
# Optional
GEOCODER_CONTACT=your-project-email
```

**Never commit `.env` files or the Supabase secret key.** Add `.env` to `.gitignore`.

### Run the app

Backend (in the backend folder):

```bash
npm install
node --env-file=.env src/server.js
```

Frontend (in the frontend folder):

```bash
npm install
npm run dev
```

Then open `http://localhost:5173`.

## 🔔 Reminders for donors

The hospital or blood center decides if you can donate.

**Basic requirements**

- 16 to 65 years old (ages 16 and 17 need written consent from a parent or guardian)
- At least 50 kg
- Healthy on the day
- About 3 months since your last whole blood donation

**Before you go**

- Sleep at least 6 hours.
- Eat a light meal and avoid fatty food.
- Drink plenty of water.
- No alcohol for 24 hours.

**After you donate**

- Rest for 10 to 15 minutes.
- Press on the needle site if it bleeds.
- Keep drinking fluids.
- Skip heavy lifting for the day.

## 🔒 Privacy

- Map pins show an approximate area (about 1 km), never an exact home address.
- Phone numbers are never shown publicly.
- There is no continuous GPS tracking.
- A donor's approximate location is sent to OpenStreetMap to find the area name.

## 🚧 Limitations

- Donor details are self-reported and may be outdated.
- Core features need an internet connection.
- There is no direct link to hospital, blood bank or government databases.
- Blood typing, screening and transfusion decisions belong to qualified healthcare professionals.

## 🔨 Still in progress

DUGNAY is not finished yet. These are still to be done:

- [ ] Send reminders while the app is closed (push notification or email)
- [ ] Make the app installable as a PWA
- [ ] Add spam limits for sign up, blood requests and chat

## 🤝 Team

| Name | Role |
| --- | --- |
| Jordan M. Escaño | Project Manager, Developer |
| N'Drew James F. Mondero | Developer |
| Ralph Laurence S. Adonis | UI/UX |
| Jerome Ralph C. Miras | QA Tester |
| May Ann R. Trinidad | Documentation |

## 🙏 Credits

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
