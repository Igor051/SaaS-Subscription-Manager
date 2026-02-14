# SaaS Subscription Manager - Authentication System

This project implements a complete authentication system with user registration, login, and JWT-based authentication protection using NestJS, TypeORM, and PostgreSQL.

## Features

- **User Registration**: Create new user accounts with email and password
- **User Login**: Authenticate users with email and password
- **Password Hashing**: Secure password storage using bcrypt
- **JWT Authentication**: JSON Web Token-based authentication
- **Global Auth Guard**: Protects all routes by default, with public endpoints marked explicitly
- **Database Integration**: TypeORM with PostgreSQL support
- **Environment Configuration**: All secrets stored in `.env` file

## Tech Stack

- **Backend**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Validation**: Built-in NestJS validation

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set up Environment Variables**
   Copy the `.env.example` file to `.env` and configure your settings:
   ```bash
   cp .env.example .env
   ```

3. **Configure Database**
   Update the `.env` file with your PostgreSQL database credentials:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   DB_DATABASE=your_database_name
   ```

4. **Configure JWT**
   Set your JWT secret and expiration:
   ```
   JWT_SECRET=your_jwt_secret_key_here_change_in_production
   JWT_EXPIRES_IN=7d
   ```

## Database Setup

Ensure you have PostgreSQL running and create a database for the application. The application will automatically create the necessary tables when `DB_SYNCHRONIZE=true` is set in the environment.

**⚠️ Warning**: Set `DB_SYNCHRONIZE=false` in production to prevent automatic schema changes.

## API Endpoints

### Public Endpoints (No Authentication Required)

#### POST /auth/signup
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "your_password"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### POST /auth/signin
Authenticate an existing user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "your_password"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Protected Endpoints (Authentication Required)

All other endpoints require a valid JWT token in the Authorization header.

**Authorization Header:**
```
Authorization: Bearer your_jwt_token_here
```

#### POST /auth/me
Get current user information (example protected endpoint).

**Response:**
```json
{
  "message": "You are authenticated!"
}
```

## Usage Examples

### 1. User Registration
```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 2. User Login
```bash
curl -X POST http://localhost:3000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 3. Access Protected Route
```bash
curl -X POST http://localhost:3000/auth/me \
  -H "Authorization: Bearer your_jwt_token_here" \
  -H "Content-Type: application/json"
```

## Running the Application

### Development
```bash
npm run start:dev
```

### Production
```bash
npm run build
npm run start:prod
```

## Testing

A test script is provided to verify the authentication system:

```bash
./test-auth.sh
```

This script will:
1. Test user registration
2. Test user login
3. Test protected route access with valid token
4. Test protected route access without token (should fail)
5. Test duplicate email registration (should fail)
6. Test login with wrong password (should fail)

## Security Features

- **Password Hashing**: All passwords are hashed using bcrypt with salt rounds
- **JWT Expiration**: Tokens have configurable expiration times
- **Global Protection**: All routes are protected by default
- **Public Endpoints**: Only explicitly marked endpoints are public
- **Environment Secrets**: All sensitive data stored in environment variables

## Project Structure

```
src/
├── auth/
│   ├── auth.controller.ts      # Authentication endpoints
│   ├── auth.service.ts         # Authentication business logic
│   ├── auth.guard.ts           # Global authentication guard
│   ├── jwt.strategy.ts         # JWT strategy implementation
│   ├── jwt-auth.guard.ts       # JWT-specific guard
│   ├── dto/
│   │   └── auth-credentials.dto.ts  # DTO for auth credentials
│   └── auth.module.ts          # Auth module configuration
├── users/
│   └── entities/
│       └── user.entity.ts      # User entity with password hashing
├── app.module.ts               # Main application module
└── main.ts                     # Application entry point
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_USERNAME` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `password` |
| `DB_DATABASE` | Database name | `saas_subscription_manager` |
| `DB_SYNCHRONIZE` | Auto-sync database schema | `false` |
| `DB_LOGGING` | Enable database logging | `false` |
| `JWT_SECRET` | JWT secret key | `default_secret` |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` |
| `PORT` | Application port | `3000` |

## Error Handling

The system provides appropriate error responses for:
- Invalid credentials
- Missing email/password
- Duplicate email registration
- Expired or invalid JWT tokens
- Missing authorization headers

## Next Steps

To extend this authentication system, you could add:
- Email verification
- Password reset functionality
- Refresh tokens
- Role-based access control
- Rate limiting
- Input validation and sanitization