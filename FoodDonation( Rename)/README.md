# 🍽️ FoodBridge — Community Food Donation Platform

> **Connecting food donors with NGOs and volunteers to reduce food waste and feed communities.**

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)](https://mongodb.com/atlas)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Database Models (ER Diagram)](#database-models)
- [API Documentation](#api-documentation)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [Deployment Guide](#deployment-guide)
- [Test Accounts](#test-accounts)

---

## Overview

FoodBridge is a full-stack MERN application that bridges the gap between surplus food and those in need. The platform enables:

- **Donors** (restaurants, homes, events) to list surplus food in seconds
- **NGOs** to browse, accept, and track donations
- **Volunteers** to handle pickups and deliveries
- **Admins** to manage the platform, verify NGOs, and monitor activity

---

## Features

### 🔐 Authentication
- JWT-based authentication with role-based access control
- Signup / Login / Logout
- Forgot Password & Reset Password via email
- Password hashing with bcrypt

### 🍳 Donor Features
- Create food donation with image upload (Cloudinary)
- Edit / Delete pending donations
- Track donation status in real-time (Pending → Accepted → Picked Up → Delivered)
- Analytics dashboard with charts (Bar, Doughnut)
- Email notification on donation acceptance & delivery

### 🏢 NGO Features
- Browse available donations with filters (food type, city, search)
- Accept donations (verified NGOs only)
- Update delivery status
- Analytics dashboard with monthly trends
- Meals-served counter

### 👤 Admin Features
- Manage all users (view, block/unblock, delete)
- Verify / Approve / Reject NGO registrations with notes
- View & flag suspicious donations
- Platform-wide analytics dashboard
- Monthly donation trends chart

### 🚴 Volunteer Features
- Register pickup tasks
- Mark pickups as in-progress / completed

### 🌟 Advanced
- Dark Mode support
- Fully responsive (mobile-first)
- Pagination on all list views
- Toast notifications
- Loading states & skeletons
- Email notifications (Nodemailer)
- Cloud image upload (Cloudinary)
- Rate limiting & security headers (Helmet)
- Protected routes per role

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Charts | Chart.js + react-chartjs-2 |
| Icons | React Icons (Feather) |
| Notifications | React Hot Toast |
| Backend | Node.js, Express.js |
| Auth | JWT, bcryptjs |
| Database | MongoDB Atlas, Mongoose |
| Image Upload | Cloudinary, Multer |
| Email | Nodemailer (Gmail SMTP) |
| Security | Helmet, express-rate-limit |
| Deployment | Vercel (frontend), Render (backend) |

---

## Folder Structure

```
foodbridge/
├── backend/
│   ├── config/
│   │   ├── db.js                 # MongoDB connection
│   │   └── cloudinary.js         # Cloudinary + Multer config
│   ├── controllers/
│   │   ├── authController.js     # Register, login, forgot/reset password
│   │   ├── donationController.js # CRUD + accept + status + analytics
│   │   ├── userController.js     # Profile get/update
│   │   ├── ngoController.js      # NGO profile
│   │   └── adminController.js    # Admin user/donation/NGO management
│   ├── middleware/
│   │   ├── auth.js               # protect + authorize middleware
│   │   └── errorHandler.js       # Global error handler
│   ├── models/
│   │   ├── User.js               # User schema (all roles)
│   │   ├── Donation.js           # Donation schema
│   │   ├── NGO.js                # NGO profile schema
│   │   └── Pickup.js             # Volunteer pickup schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── donationRoutes.js
│   │   ├── userRoutes.js
│   │   ├── ngoRoutes.js
│   │   ├── adminRoutes.js
│   │   └── pickupRoutes.js
│   ├── utils/
│   │   ├── email.js              # Nodemailer + email templates
│   │   └── seeder.js             # Database seeder script
│   ├── server.js                 # Express app entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── common/
    │   │       ├── Navbar.jsx
    │   │       ├── Sidebar.jsx
    │   │       ├── DonationCard.jsx
    │   │       ├── StatsCard.jsx
    │   │       ├── Pagination.jsx
    │   │       └── LoadingSpinner.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx    # Auth state + JWT handling
    │   │   └── ThemeContext.jsx   # Dark/light mode
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx       # 3-step registration
    │   │   ├── ForgotPassword.jsx
    │   │   ├── ResetPassword.jsx
    │   │   ├── DonationDetails.jsx
    │   │   ├── Profile.jsx
    │   │   ├── Contact.jsx
    │   │   ├── donor/
    │   │   │   ├── DonorDashboard.jsx
    │   │   │   ├── CreateDonation.jsx
    │   │   │   └── EditDonation.jsx
    │   │   ├── ngo/
    │   │   │   ├── NGODashboard.jsx
    │   │   │   └── BrowseDonations.jsx
    │   │   └── admin/
    │   │       ├── AdminDashboard.jsx
    │   │       ├── AdminUsers.jsx
    │   │       ├── AdminNGOs.jsx
    │   │       └── AdminDonations.jsx
    │   ├── utils/
    │   │   └── api.js             # Axios instance + all API methods
    │   ├── App.jsx                # Router + protected routes
    │   ├── main.jsx
    │   └── index.css              # Tailwind + custom styles
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## Database Models

### ER Diagram (Text)

```
User (1) ──────────────── (many) Donation
  id                              id
  name                            donorId ──────► User._id
  email                           foodName
  phone                           foodType
  password                        quantity
  role [donor|ngo|volunteer|admin] servings
  address                         expiryTime
  isBlocked                       pickupAddress
  isVerified                      image
                                  status
NGO (1) ──────────────── (1) User  ngoId ─────────► User._id
  id                              volunteerId ────► User._id
  userId ────────────► User._id   createdAt
  ngoName
  registrationNumber          Pickup (1) ────── (1) Donation
  address                         id
  contactPerson                   donationId ─────► Donation._id
  verificationStatus              volunteerId ────► User._id
  totalMealsServed                ngoId ──────────► User._id
  totalDonationsCollected         pickupStatus
                                  scheduledTime
```

---

## API Documentation

### Base URL
```
Development: http://localhost:5000/api
Production:  https://your-backend.onrender.com/api
```

### Authentication Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Register new user |
| POST | `/auth/login` | No | Login and get JWT |
| GET | `/auth/me` | Yes | Get current user |
| POST | `/auth/forgot-password` | No | Send reset email |
| PUT | `/auth/reset-password/:token` | No | Reset password |
| PUT | `/auth/change-password` | Yes | Change password |

#### Register Request Body
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "Password@123",
  "role": "donor",
  "address": { "street": "123 Main St", "city": "Mumbai", "state": "Maharashtra" },
  "ngoDetails": { "ngoName": "...", "registrationNumber": "..." }
}
```

#### Login Response
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "_id": "...", "name": "John Doe", "role": "donor" }
}
```

---

### Donation Endpoints

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/donations` | Yes | All | Get donations (role-filtered) |
| POST | `/donations` | Yes | donor | Create new donation |
| GET | `/donations/:id` | Yes | All | Get single donation |
| PUT | `/donations/:id` | Yes | donor/admin | Update donation |
| DELETE | `/donations/:id` | Yes | donor/admin | Delete donation |
| PUT | `/donations/:id/accept` | Yes | ngo | Accept a donation |
| PUT | `/donations/:id/status` | Yes | ngo/volunteer | Update status |
| GET | `/donations/analytics/donor` | Yes | donor | Donor analytics |
| GET | `/donations/analytics/ngo` | Yes | ngo | NGO analytics |

#### Create Donation (multipart/form-data)
```
foodName: "Biryani"
foodType: "non-veg"
quantity: "10 kg"
servings: 50
expiryTime: "2024-12-25T18:00"
pickupAddress: {"street":"...","city":"Mumbai","state":"Maharashtra"}
description: "Freshly cooked chicken biryani"
image: [file]
```

#### Donation Query Params
```
GET /api/donations?page=1&limit=9&status=pending&foodType=veg&city=Mumbai&search=rice
```

---

### User Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/users/profile` | Yes | Get own profile |
| PUT | `/users/profile` | Yes | Update own profile |

---

### NGO Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/ngos` | No | List all approved NGOs |
| GET | `/ngos/profile` | Yes (ngo) | Get own NGO profile |
| PUT | `/ngos/profile` | Yes (ngo) | Update NGO profile |

---

### Admin Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/analytics` | Yes (admin) | Platform analytics |
| GET | `/admin/users` | Yes (admin) | List all users |
| PUT | `/admin/users/:id/block` | Yes (admin) | Block/unblock user |
| DELETE | `/admin/users/:id` | Yes (admin) | Delete user |
| GET | `/admin/ngos` | Yes (admin) | List NGOs by status |
| PUT | `/admin/ngos/:id/verify` | Yes (admin) | Approve/reject NGO |
| GET | `/admin/donations` | Yes (admin) | All donations |
| PUT | `/admin/donations/:id/flag` | Yes (admin) | Flag donation |

---

## Setup & Installation

### Prerequisites
- Node.js v18+
- npm or yarn
- MongoDB Atlas account
- Cloudinary account (free tier works)
- Gmail account with App Password enabled

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/foodbridge.git
cd foodbridge
```

### 2. Backend Setup
```bash
cd backend
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your actual values (see Environment Variables section)

# Seed sample data (optional but recommended)
npm run seed

# Start development server
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit VITE_API_URL if needed

# Start development server
npm run dev
```

### 4. Access the app
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api/health

---

## Environment Variables

### Backend `.env`
```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB Atlas
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/foodbridge

# JWT
JWT_SECRET=minimum_32_character_random_secret_key_here
JWT_EXPIRE=30d

# Email (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_16_char_app_password
FROM_EMAIL=noreply@foodbridge.com
FROM_NAME=FoodBridge

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=your_api_secret_here

# Frontend URL (for CORS & email links)
FRONTEND_URL=http://localhost:5173

# Admin seed credentials
ADMIN_EMAIL=admin@foodbridge.com
ADMIN_PASSWORD=Admin@123
```

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_MAPS_API_KEY=your_optional_maps_key
```

---

## Deployment Guide

### 🗄️ Step 1: MongoDB Atlas Setup
1. Go to [MongoDB Atlas](https://cloud.mongodb.com) → Create free cluster
2. Create a database user (username + password)
3. Add `0.0.0.0/0` to IP Access List (allow all)
4. Get the connection string: `mongodb+srv://user:pass@cluster0.xxx.mongodb.net/foodbridge`

### ☁️ Step 2: Cloudinary Setup
1. Sign up at [cloudinary.com](https://cloudinary.com) (free tier: 25GB)
2. Dashboard → Copy `Cloud Name`, `API Key`, `API Secret`

### 📧 Step 3: Gmail SMTP (App Password)
1. Go to Google Account → Security → 2-Step Verification (enable it)
2. Security → App Passwords → Generate for "Mail"
3. Copy the 16-character password as `SMTP_PASS`

### 🚀 Step 4: Deploy Backend to Render
1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo, select the `backend` folder
4. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Root Directory:** `backend`
5. Add all environment variables from `.env`
6. Deploy → Copy your Render URL (e.g., `https://foodbridge-api.onrender.com`)

### 🌐 Step 5: Deploy Frontend to Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import GitHub repo, select `frontend` folder
3. Set:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add environment variable:
   - `VITE_API_URL` = `https://foodbridge-api.onrender.com/api`
5. Deploy → Your app is live!

### 🔄 Step 6: Update CORS
Update `FRONTEND_URL` in Render environment variables to your Vercel URL:
```
FRONTEND_URL=https://foodbridge.vercel.app
```

---

## Test Accounts

After running `npm run seed` in the backend:

| Role | Email | Password |
|------|-------|----------|
| 👤 Admin | admin@foodbridge.com | Admin@123 |
| 🍳 Donor | donor@foodbridge.com | Donor@123 |
| 🏢 NGO | ngo@foodbridge.com | NGO@123 |
| 🚴 Volunteer | volunteer@foodbridge.com | Vol@123 |

---

## Resume-Ready Highlights

This project demonstrates:

- ✅ **JWT Authentication** with refresh and password reset flow
- ✅ **Role-Based Access Control** (4 roles: admin, donor, NGO, volunteer)
- ✅ **RESTful API Design** with 25+ endpoints
- ✅ **CRUD Operations** with Mongoose ODM
- ✅ **MongoDB Relationships** (referenced documents)
- ✅ **File Upload** to Cloudinary via Multer
- ✅ **Email Integration** with Nodemailer + HTML templates
- ✅ **Dashboard Analytics** with Chart.js (Bar, Doughnut)
- ✅ **Search, Filter & Pagination** on all list views
- ✅ **Responsive Design** with Tailwind CSS (mobile-first)
- ✅ **Dark Mode** with persistent preference
- ✅ **Protected Routes** + automatic role-based redirects
- ✅ **Security**: Helmet, rate limiting, input validation
- ✅ **Deployment**: Vercel + Render + MongoDB Atlas

---

## License

MIT © 2024 FoodBridge. Built to fight hunger, one meal at a time. 💚
