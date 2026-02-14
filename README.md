# SaaS Subscription Manager

A backend API for a SaaS platform that sells software subscriptions. Built with **NestJS**, **PostgreSQL**, and **TypeORM**. Supports user authentication, multiple pricing plans, discount system (promo codes + annual subscription), and regional payment provider integration.

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- Docker & Docker Compose
- PostgreSQL (or use Docker)

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Copy the example environment file and configure it:

```bash
cp .env.example .env
```

Or create a `.env` file with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=saas_subscription_manager
DB_SYNCHRONIZE=false
DB_LOGGING=false

# JWT Configuration
JWT_SECRET=supersecretkeyforjwt123456
JWT_EXPIRES_IN=7d

# Application Configuration
PORT=3000
```

### 3. Start with Docker

The easiest way to start the project is using Docker Compose:

```bash
docker-compose up --build
```

This will:
- Start PostgreSQL database
- Build and run the NestJS application
- Expose the API at `http://localhost:3000`

### 4. Start Development Server (Without Docker)

If you prefer to run locally without Docker:

1. Make sure PostgreSQL is running
2. Create a database named `saas_subscription_manager`
3. Run the seed script to populate initial data:

```bash
npm run seed
```

4. Start the development server:

```bash
npm run start:dev
```

### 5. Access the API

- **API Base URL**: `http://localhost:3000`
- **Swagger Documentation**: `http://localhost:3000/api/docs`

---

## ✅ What Is Completed

### Core Features

- ✅ **User Authentication** - Registration/login with JWT tokens and bcrypt password hashing
- ✅ **Three Pricing Plans**:
  - Starter: $29.99/month (1,000 API calls)
  - Professional: $99.49/month + $15.75/user (10,000 API calls)
  - Enterprise: $299.90/month + $12.30/user (100,000 API calls)
- ✅ **Discount System**:
  - Promo codes (percentage or fixed amount)
  - Annual subscription discount (17%)
- ✅ **Regional Payment Providers** (Mock implementations):
  - `UA` → Monobank
  - `BR` → PIX
  - Other regions → Stripe
- ✅ **Subscription Checkout** - Complete flow with payment processing
- ✅ **CRUD Operations** - Retrieve plans, subscriptions, payments, promo codes
- ✅ **Seed Script** - Pre-populated test data with users and promo codes

### Technical Implementation

- ✅ **NestJS** - Modern Node.js framework
- ✅ **PostgreSQL** - Relational database
- ✅ **TypeORM** - ORM for database operations
- ✅ **REST Architecture** - Standard RESTful API design
- ✅ **Docker** - Complete Docker setup with `docker-compose.yml`
- ✅ **Swagger UI** - Interactive API documentation at `/api/docs`
- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **Input Validation** - DTOs with class-validator

---

## 📚 API Documentation

Once the application is running, visit **Swagger UI** at:
```
http://localhost:3000/api/docs
```

### Main Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/signin` | Login and get JWT token |
| GET | `/plans` | Get all available plans |
| POST | `/subscriptions` | Create a new subscription |
| GET | `/subscriptions` | Get user's subscriptions |
| POST | `/payments` | Process payment |
| GET | `/payments` | Get payment history |
| POST | `/promo-codes/validate` | Validate a promo code |
| GET | `/pricing/calculate` | Calculate subscription price |

---

## 🧪 Testing

### Seed Data

The seed script (`npm run seed`) creates:

**Test Users:**
- `test-ua@example.com` / `password123` (Region: UA)
- `test-br@example.com` / `password123` (Region: BR)
- `test-other@example.com` / `password123` (Region: Other)

**Promo Codes:**
- `WELCOME20` - 20% off
- `SAVE50` - $50 fixed discount
- `VIP30` - 30% off (with expiration)

**Pricing Plans:**
- Starter, Professional, Enterprise (all pre-configured)

### Running Tests

```bash
# Run unit tests
npm test

# Run e2e tests
npm run test:e2e
```

---

## 🏗️ Project Structure

```
src/
├── auth/                 # Authentication module (JWT, guards)
├── users/                # User entity and management
├── plans/               # Subscription plans
├── subscriptions/       # Subscription management
├── payments/            # Payment processing
├── payment-providers/   # Regional payment providers (mock)
│   ├── providers/       # Monobank, PIX, Stripe implementations
│   └── factory.ts       # Provider factory pattern
├── promo-codes/         # Promo code management
├── pricing/             # Price calculation with discounts
├── common/              # Shared enums and utilities
└── database/            # Database configuration
```

---

## 📦 Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT + bcrypt
- **API Docs**: Swagger (OpenAPI)
- **Containerization**: Docker + Docker Compose

---

## 🔧 Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_USERNAME` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `password` |
| `DB_DATABASE` | Database name | `saas_subscription_manager` |
| `DB_SYNCHRONIZE` | Auto-sync schema | `false` |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_EXPIRES_IN` | Token expiration | `7d` |
| `PORT` | Application port | `3000` |

---

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up --build

# Run in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and start
docker-compose up --build --force-recreate
```
