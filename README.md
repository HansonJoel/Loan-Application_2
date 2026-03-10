# LoanPro — Loan Application Web App

A full-stack loan application management system with user and admin portals, JWT authentication, and MongoDB storage.

---

## 📁 Project Structure

```
loan-app/
├── backend/
│   ├── controllers/
│   │   ├── authController.js     # Register, login, getMe
│   │   └── loanController.js     # Submit, view, admin CRUD
│   ├── middleware/
│   │   └── auth.js               # JWT protect + adminOnly
│   ├── models/
│   │   ├── User.js               # User schema (bcrypt password)
│   │   └── Loan.js               # Loan application schema
│   ├── routes/
│   │   ├── auth.js               # /api/auth/*
│   │   └── loans.js              # /api/loans/*
│   ├── .env.example              # Copy to .env and fill in
│   ├── package.json
│   └── server.js                 # Express app entry point
│
└── frontend/
    ├── css/
    │   └── style.css             # Full UI stylesheet
    ├── js/
    │   ├── app.js                # API helpers, router, utilities
    │   ├── auth.js               # Login / register logic
    │   ├── loans.js              # Apply form + my loans
    │   └── admin.js              # Admin dashboard logic
    └── index.html                # Single-page frontend
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v16+
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/loanapplication
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
ADMIN_REGISTRATION_CODE=your_admin_code
```

Start the server:

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

The server starts at **http://localhost:5000**
The frontend is served at the same URL.

---

## 🌐 API Endpoints

### Auth

| Method | Endpoint           | Description                  |
| ------ | ------------------ | ---------------------------- |
| POST   | /api/auth/register | Register a new user          |
| POST   | /api/auth/login    | Login, returns JWT           |
| GET    | /api/auth/me       | Get current user (protected) |

### Loans (User)

| Method | Endpoint          | Description                |
| ------ | ----------------- | -------------------------- |
| POST   | /api/loans        | Submit a loan application  |
| GET    | /api/loans/my     | Get own applications       |
| GET    | /api/loans/my/:id | Get single own application |

### Loans (Admin)

| Method | Endpoint              | Description                       |
| ------ | --------------------- | --------------------------------- |
| GET    | /api/loans            | Get all applications (filterable) |
| GET    | /api/loans/:id        | Get single application            |
| PATCH  | /api/loans/:id/status | Update status + add note          |

**Admin query params:** `?status=pending&startDate=2024-01-01&endDate=2024-12-31&page=1&limit=20`

---

## 👤 User Roles

### Applicant

- Register / Login
- Submit loan applications (multi-step form)
- View own application history and status

### Admin

- Register with the `ADMIN_REGISTRATION_CODE` from `.env`
- Full dashboard with all applications
- Filter by status (All / Pending / Approved / Rejected)
- Filter by date range
- Approve, Reject, or mark Pending with optional notes
- Click any row to view full application details

---

## 🔐 Security

- Passwords hashed with **bcryptjs** (12 rounds)
- **JWT tokens** expire in 7 days (configurable)
- All sensitive routes protected by `protect` middleware
- Admin routes additionally protected by `adminOnly` middleware
- CORS configured for cross-origin requests

---

## 🎨 Frontend Features

- Single-page app with page routing (no page reloads)
- Multi-step loan application form with validation
- Real-time toast notifications
- Responsive design (mobile-friendly)
- Premium financial aesthetic (navy + gold)
- Modal for detailed loan view
- Automatic pre-fill of user data in loan form

---

## 📝 Sample Admin Login (after creating admin account)

When registering as admin, use the admin registration code set in your `.env` file.
Default: `ADMIN2024`

---

## 🛠 Tech Stack

| Layer    | Technology                      |
| -------- | ------------------------------- |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend  | Node.js, Express.js             |
| Database | MongoDB with Mongoose ODM       |
| Auth     | JWT (jsonwebtoken) + bcryptjs   |
| Styling  | Custom CSS with Google Fonts    |
