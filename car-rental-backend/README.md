# 🚗 Online Car Rental System – Backend

A production-ready REST API for an Online Car Rental platform built with **Node.js**, **Express.js (v5)**, and **MongoDB (Mongoose)**. Includes a full **Admin Panel** (server-side rendered with EJS), **Swagger API Docs**, and a complete **Jest test suite**.

---

## 📁 Project Structure

```
car-rental-backend/
├── app.js                        # Main entry point
├── .env                          # Environment variables
├── .env.example                  # Env template
├── package.json
│
├── app/
│   ├── config/
│   │   ├── dbConfig.js           # MongoDB connection
│   │   ├── cloudinary.js         # Cloudinary setup
│   │   ├── emailConfig.js        # Nodemailer transporter
│   │   └── swaggerConfig.js      # Swagger/OpenAPI spec
│   │
│   ├── controller/
│   │   ├── userController.js     # Customer auth + bookings
│   │   ├── adminController.js    # Admin REST API
│   │   └── adminPanelController.js # SSR panel controller
│   │
│   ├── middleware/
│   │   ├── userAuthCheck.js      # JWT auth (customer)
│   │   ├── adminAuthCheck.js     # JWT auth (admin)
│   │   └── adminPanelAuth.js     # Session auth (panel)
│   │
│   ├── models/
│   │   ├── users.js              # Customer schema
│   │   ├── admin.js              # Admin schema
│   │   ├── vehicles.js           # Vehicle schema
│   │   ├── bookings.js           # Booking schema
│   │   ├── availability.js       # Date availability schema
│   │   ├── maintenance.js        # Maintenance log schema
│   │   ├── pricingRule.js        # Seasonal pricing schema
│   │   └── otpModel.js           # OTP schema (TTL-indexed)
│   │
│   ├── routes/
│   │   ├── index.js              # API route aggregator
│   │   ├── userRoutes.js         # /api/v1/user/*
│   │   ├── adminRoutes.js        # /api/v1/admin/*
│   │   └── adminPanelRoutes.js   # /admin-panel/*
│   │
│   └── utils/
│       ├── CloudinaryStorage.js  # Multer + Cloudinary storage
│       ├── corsOrigin.js         # CORS config
│       ├── generateOtp.js        # Crypto OTP generator
│       ├── joiSchemaValidation.js # Joi schemas + middleware
│       └── sendEmail.js          # Email helpers (OTP, booking)
│
├── views/
│   └── admin/
│       ├── login.ejs
│       ├── dashboard.ejs
│       ├── vehicles.ejs
│       ├── users.ejs
│       ├── bookings.ejs
│       ├── maintenance.ejs
│       ├── pricing.ejs
│       ├── error.ejs
│       └── partials/
│           ├── header.ejs        # Sidebar + header
│           └── footer.ejs        # Bootstrap JS
│
├── public/                       # Static assets
│
└── tests/
    ├── setup.js                  # Per-suite DB setup/teardown
    ├── globalSetup.js            # One-time test DB init
    ├── globalTeardown.js         # One-time test DB cleanup
    ├── user.auth.test.js         # Register, OTP, login tests
    ├── admin.auth.test.js        # Admin auth tests
    ├── admin.vehicles.test.js    # Vehicle CRUD tests
    ├── admin.users.test.js       # User management tests
    ├── bookings.test.js          # Booking lifecycle tests
    ├── maintenance.pricing.test.js # Maintenance + pricing tests
    └── user.profile.vehicles.test.js # Profile + browse tests
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account
- Gmail account with App Password enabled

### 1. Clone & Install
```bash
git clone <repo-url>
cd car-rental-backend
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

```env
MONGODB_URL=mongodb+srv://<user>:<pass>@cluster.mongodb.net/Car_Rental

PORT=4009

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# JWT
JWT_SECRET_KEY=your_jwt_secret
JWT_REFRESH_SECRET_KEY=your_refresh_secret

# Gmail SMTP (use App Password, not your real password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx
EMAIL_FROM=your@gmail.com

# Session
SESSION_SECRET=any_strong_random_string

# OTP expiry in minutes
OTP_EXPIRY_MINUTES=10
```

### 3. Run the Server
```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

The server starts at **http://localhost:4009**

---

## 🌐 Access Points

| URL | Description |
|-----|-------------|
| `http://localhost:4009` | Redirects to Admin Panel login |
| `http://localhost:4009/admin-panel/login` | 🛡️ Admin Panel (UI) |
| `http://localhost:4009/api-docs` | 📚 Swagger API Documentation |
| `http://localhost:4009/api/v1/user/...` | 👤 Customer API |
| `http://localhost:4009/api/v1/admin/...` | 🔑 Admin REST API |

---

## 🔑 First Admin Setup

Register your first admin via the REST API (use Swagger or curl):
```bash
curl -X POST http://localhost:4009/api/v1/admin/register \
  -H "Content-Type: application/json" \
  -d '{"adminName":"Super Admin","email":"admin@yoursite.com","password":"admin123","phone":"9876543210"}'
```

Then log in at `http://localhost:4009/admin-panel/login`.

---

## 👤 User Registration Flow

```
POST /api/v1/user/register  →  OTP sent to email
POST /api/v1/user/verify-otp  →  Email verified
POST /api/v1/user/login  →  Access + Refresh tokens
```
> ⚠️ Users **cannot login** until their email is verified via OTP.

---

## 📋 API Overview

### Customer APIs (`/api/v1/user`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | — | Register customer |
| POST | `/verify-otp` | — | Verify email OTP |
| POST | `/resend-otp` | — | Resend OTP |
| POST | `/login` | — | Login, get tokens |
| POST | `/refresh-token` | — | Refresh access token |
| GET | `/profile` | 🔒 | Get own profile |
| POST | `/upload-license` | 🔒 | Upload driving license |
| GET | `/vehicles` | 🔒 | Browse/filter vehicles |
| GET | `/vehicles/:id` | 🔒 | Get vehicle detail |
| POST | `/bookings` | 🔒 | Create booking |
| GET | `/bookings` | 🔒 | My booking history |
| PATCH | `/bookings/:id/cancel` | 🔒 | Cancel booking |

### Admin APIs (`/api/v1/admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register admin |
| POST | `/login` | Admin login |
| GET | `/dashboard` | System stats |
| GET | `/users` | All customers |
| PATCH | `/users/:id/verify-license` | Approve license |
| PATCH | `/users/:id/toggle-status` | Activate/deactivate |
| GET/POST | `/vehicles` | List / Add vehicle |
| PUT/DELETE | `/vehicles/:id` | Update / Delete vehicle |
| PATCH | `/vehicles/:id/toggle-availability` | Toggle availability |
| GET | `/bookings` | All bookings (filterable) |
| PATCH | `/bookings/:id/status` | Update booking status |
| GET/POST | `/maintenance` | Logs list / Add log |
| DELETE | `/maintenance/:id` | Delete log |
| GET/POST | `/pricing-rules` | Rules list / Add rule |
| PUT/DELETE | `/pricing-rules/:id` | Update / Delete rule |
| GET | `/analytics/revenue` | Revenue analytics |

---

## 🧪 Running Tests

Tests use a **separate test database** (`test_car_rental_jest`) on your Atlas cluster, keeping production data safe. The test DB is created before tests and dropped after.

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage
```

### Test files
| File | Coverage |
|------|----------|
| `user.auth.test.js` | Register, OTP verify/resend, login, refresh token |
| `admin.auth.test.js` | Admin register, login, refresh token |
| `admin.vehicles.test.js` | Vehicle CRUD, toggle availability |
| `admin.users.test.js` | User list, license verify, toggle status, dashboard |
| `bookings.test.js` | Create, cancel, double-booking prevention, admin update |
| `maintenance.pricing.test.js` | Maintenance logs CRUD + pricing rules CRUD |
| `user.profile.vehicles.test.js` | Profile, browse/filter vehicles |

---

## 🛡️ Admin Panel Features

Accessible at `/admin-panel/login` (session-based auth, separate from JWT):

- **Dashboard** – Total users, vehicles, bookings, revenue, recent bookings
- **Vehicles** – Add/delete vehicles with image upload, toggle availability
- **Customers** – View all customers, verify driving licenses, activate/deactivate
- **Bookings** – View all bookings (filter by status), mark as completed/cancelled
- **Maintenance** – Log maintenance work (auto-marks vehicle unavailable), delete logs
- **Pricing Rules** – Seasonal multiplier rules per vehicle type
- **Swagger Link** – Direct link to API docs from sidebar

---

## 🏗️ Architecture Notes

- **MVC Pattern** – Strict separation: Models → Controllers → Routes
- **Aggregation only** – No `.populate()` used anywhere; all joins use `$lookup`
- **JWT Auth** – Short-lived access tokens (15m) + long-lived refresh tokens (7d)
- **OTP TTL** – MongoDB TTL index auto-expires OTP documents
- **Availability tracking** – Per-date slot records prevent double bookings
- **Email** – OTP verification emails + booking confirmation emails via Nodemailer

---

## 📧 Email Setup (Gmail)

1. Go to Google Account → Security → 2-Step Verification (enable it)
2. Go to Security → App Passwords → Generate one for "Mail"
3. Use the 16-character app password as `EMAIL_PASS` in `.env`
