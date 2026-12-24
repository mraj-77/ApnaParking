# 🚗 ApnaParking
### Every Empty Spot, Just a Click Away.

ApnaParking is a smart parking discovery and management platform designed to help drivers find available parking spaces and enable parking providers to manage their parking locations digitally.

The MVP focuses on making side-lane parking more accessible and discoverable across **Sitabuldi, Dharampeth, and Sadar in Nagpur, Maharashtra.**

---

## 📌 Project Overview

Finding reliable parking in busy areas can be difficult and time-consuming. ApnaParking aims to simplify this experience by connecting drivers with parking providers through a single platform.

Drivers can discover parking locations, check availability, book slots, and manage their bookings. Providers can register parking locations, manage parking slots, track bookings, and handle vehicle exits.

Administrators can review parking locations, manage users, and monitor platform activity.

---

## ✨ Features

### 🚘 Driver Features
- User registration and login.
- Email OTP verification.
- Password reset functionality.
- Discover nearby parking locations.
- Interactive map using Leaflet.
- View parking details, prices, and available slots.
- Book parking slots.
- Secure Razorpay payment integration.
- Driver dashboard and booking history.
- Booking and parking notifications.
- Report parking-related issues.

### 🅿️ Parking Provider Features
- Provider registration and authentication.
- Submit parking locations for admin approval.
- Manage parking location details.
- Upload and manage parking photos.
- Manage parking slots.
- View parking bookings.
- Monitor parking availability.
- Handle vehicle exit requests.
- Track parking activity.

### 🛡️ Admin Features
- Admin authentication and role-based access.
- Manage users and providers.
- Review submitted parking locations.
- Approve or reject parking locations.
- Manage parking verification and status.
- Manage parking reports.
- Monitor platform activity.

### ⚙️ Additional Features
- Help chatbot.
- Support tickets.
- User guide at `/guide`.
- Cloudinary image storage.
- Demo parking data when the API is unavailable.
- PostgreSQL-based booking and availability management.

---

## 🧰 Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Validation | Zod |
| Maps | Leaflet |
| Payments | Razorpay |
| Image Storage | Cloudinary |
| Email Services | Resend |
| API Communication | REST API |

---

## 📂 Project Structure

```text
ApnaParking/
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── constraints.sql
│   │
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   └── ...
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   │
│   ├── .env.example
│   └── package.json
│
├── package.json
└── README.md
```

---

## 📋 Requirements

Before running the project, install:

- Node.js 20 or later.
- npm.
- PostgreSQL 14 or later.
- Git.
- VS Code (recommended).

---

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd ApnaParking
```

### 2. Install Dependencies

Install root dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
npm --prefix backend install
```

Install frontend dependencies:

```bash
npm --prefix frontend install
```

### 3. Configure Environment Variables

Create backend environment file:

```powershell
Copy-Item backend/.env.example backend/.env
```

Create frontend environment file:

```powershell
Copy-Item frontend/.env.example frontend/.env
```

Configure the required environment variables in the respective files.

**Backend configuration may include:**

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/findmyspot"
JWT_SECRET="YOUR_LONG_RANDOM_SECRET"

ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="YOUR_ADMIN_PASSWORD"

RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""
RAZORPAY_WEBHOOK_SECRET=""

RESEND_API_KEY=""

CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

Use the actual variable names defined in `backend/.env.example`.

**Frontend configuration:**

Check `frontend/.env.example` and configure the required API URL and other frontend variables.

Never commit `.env` files or expose private API credentials.

### 4. Configure PostgreSQL

Create a PostgreSQL database named:

```sql
CREATE DATABASE findmyspot;
```

Update `DATABASE_URL` in `backend/.env` with your PostgreSQL credentials.

### 5. Configure Prisma

Generate the Prisma client:

```bash
npm --prefix backend run prisma:generate
```

Apply database migrations:

```bash
npm --prefix backend run prisma:migrate
```

Apply the optional PostgreSQL booking constraint:

```bash
psql -d findmyspot -f backend/prisma/constraints.sql
```

This constraint requires PostgreSQL's `btree_gist` extension.

### 6. Seed the Database

Configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`, then run:

```bash
npm --prefix backend run prisma:seed
```

The seed script creates an administrator using the configured credentials.

---

## ▶️ Run the Application

Start the frontend and backend using:

```bash
npm run dev
```

Default local development addresses:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Backend Health Check | http://localhost:5000/api/health |

---

## 💳 Razorpay Payment Integration

ApnaParking integrates Razorpay for online parking payments.

To enable payment testing, configure:

- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`

Use Razorpay Test Mode credentials during development.

Payment verification is handled by the backend. The frontend alone cannot mark a payment as successful.

Never expose the Razorpay secret key in frontend code.

---

## 📧 Email & Image Services

### Email – Resend

Configure:

```env
RESEND_API_KEY=""
```

Used for email OTP verification and password reset functionality.

### Image Storage – Cloudinary

Configure:

```env
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

Used for parking location photos and image uploads.

---

## 🔐 Security & Data Integrity

ApnaParking includes several backend security and data integrity measures:

- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Request validation using Zod.
- Backend-side payment verification.
- PostgreSQL relational database.
- Prisma database operations.
- Booking overlap protection.
- Transaction-based booking creation.
- Provider ownership checks for parking management.

Parking locations submitted by providers remain pending until approved by an administrator.

Only approved parking locations are publicly listed.

---

## 🧪 Demo Mode

When the backend API is unavailable, the frontend can display clearly labelled demo parking locations.

Important:
- Demo locations are illustrative.
- Demo availability is not live.
- Demo locations are not verified.
- Demo locations cannot be booked or paid for.

Live parking information is loaded from PostgreSQL when the API is connected.

---

## 👤 Test Accounts

The project does not include publicly shared administrator credentials.

- **Admin:** Created using `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
- **Driver:** Register through the application.
- **Provider:** Register using the provider registration option.

Provider-submitted parking locations require administrator approval before public listing.

---

## 🏗️ Production Deployment

Before deploying:

1. Configure production PostgreSQL.
2. Set production environment variables.
3. Configure frontend API URL.
4. Run Prisma migrations.
5. Generate the Prisma client.
6. Configure Razorpay production credentials when enabling live payments.
7. Configure Cloudinary and Resend.
8. Deploy backend and frontend separately if required.
9. Configure HTTPS and CORS.
10. Verify authentication, booking, payment, and provider workflows.

For an existing production database, use:

```bash
npx prisma migrate deploy
npx prisma generate
```

Run these commands from the backend directory.

Never use development migration commands against a production database.

---

## ⚠️ Future Improvements & Production Hardening

Before a wider public launch, consider implementing:

- API rate limiting.
- Structured application logging.
- Automated backend and frontend tests.
- Email and SMS delivery monitoring.
- Razorpay webhook signature verification and payment reconciliation.
- Database backups.
- Application monitoring.
- Security review.
- Improved error tracking.
- Production booking and payment testing.

Demo parking coordinates are approximate Nagpur map points and should not be treated as surveyed parking entrances.

---

## 🛠️ Useful Commands

### Start Development

```bash
npm run dev
```

### Build Frontend

```bash
npm --prefix frontend run build
```

### Generate Prisma Client

```bash
npm --prefix backend run prisma:generate
```

### Apply Production Migrations

```bash
npm --prefix backend exec prisma migrate deploy
```

### Open Prisma Studio

```bash
npm --prefix backend run prisma:studio
```

---

## 📍 Project Focus

**Initial Target Areas:**
- Sitabuldi, Nagpur.
- Dharampeth, Nagpur.
- Sadar, Nagpur.

**Project Goal:**

To make parking discovery easier, improve parking space utilization, and connect drivers with parking providers through a reliable digital platform.

---

## 📄 License

Add your chosen open-source license before distributing this project publicly.