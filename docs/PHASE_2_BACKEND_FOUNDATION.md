# Employee Leave Management System (MVP) — Phase 2: Backend Core & Authentication Engine

**Document Version:** 1.0.0  
**Status:** Completed  
**Author:** Senior Full Stack Software Engineering Team  

---

## Executive Summary

In **Phase 2**, we established the core Node.js/Express backend repository, configured enterprise-grade middleware chains, connected Mongoose to MongoDB Atlas with retry pooling, and built a comprehensive **Stateless JWT Authentication & Session Rotation Engine**.

This layer serves as the secure, high-performance foundation for all future employee leave transactions and administrative workflows.

---

## 1. Accomplishments & Implemented Architecture

### 1.1 Server Foundation & Middleware Pipeline
- **Security First:** Implemented `Helmet` for HTTP header hardening and `cors` configured for domain whitelisting.
- **DDoS Mitigation:** Configured `express-rate-limit` to restrict IPs to 100 requests per 15 minutes across all API routes.
- **Request Logging:** Integrated `Morgan` streaming directly into a structured `Winston` logging engine that outputs daily-rotated error and combined logs into `/logs`.
- **Global Exception Interceptor:** Created `errorHandler.js` to intercept operational `AppError` instances, Mongoose duplicate key (`11000`) and CastErrors, Zod validation issues, and token expiration events, standardizing all output into predictable JSON wrappers.

### 1.2 Database & Data Modeling
- **Connection Manager:** Created `config/db.config.js` with socket timeout controls, pool sizing (`maxPoolSize: 10`), and real-time Mongoose connection event monitoring (`connected`, `error`, `disconnected`).
- **User Model:** Created `models/User.js` with strict schema validation, unique indexes on `employeeId` and `email`, and adjacency list self-referencing (`managerId`) to support instant organization hierarchy lookups.
- **Automated Password Hashing:** Implemented Mongoose `pre('save')` hooks utilizing `bcrypt` (salt rounds = 12) to automatically encrypt plaintext passwords whenever modified, while hiding `passwordHash` and `refreshTokenHash` from queries by default (`select: false`).

### 1.3 Authentication Engine & JWT Rotation
- **Stateless Tokens:** Created `utils/jwt.js` issuing short-lived Access Tokens (`15m`) and long-lived Refresh Tokens (`7d`).
- **HTTP-Only Cookie Storage:** Configured `/auth/login` and `/auth/refresh` to store refresh tokens exclusively in `httpOnly`, `SameSite=Strict`, `Secure` cookies to prevent Cross-Site Scripting (XSS) attacks.
- **Token Rotation & Revocation:** Implemented refresh token rotation where each session renewal issues a brand new refresh token and stores its bcrypt hash in MongoDB. If an old or compromised refresh token is reused, the session is instantly invalidated.

---

## 2. Implemented Endpoints & OpenAPI Documentation

All endpoints are annotated with JSDoc OpenAPI 3.0 tags and automatically rendered in an interactive Swagger UI at `http://localhost:5000/api-docs`.

| HTTP Verb | Endpoint | Description | Auth Required |
| :---: | :--- | :--- | :---: |
| `GET` | `/api/v1/health` | Server health check, uptime, and version metrics | 🌐 Public |
| `POST` | `/api/v1/auth/login` | Authenticate user credentials & issue tokens + cookies | 🌐 Public |
| `POST` | `/api/v1/auth/refresh` | Rotate access & refresh tokens via HTTP-Only cookie | 🌐 Public (Cookie) |
| `POST` | `/api/v1/auth/logout` | Clear refresh cookie & invalidate stored token hash | 🔒 Protected |
| `GET` | `/api/v1/auth/me` | Fetch authenticated user profile & reporting hierarchy | 🔒 Protected |
| `POST` | `/api/v1/auth/register` | Onboard new employee or manager with role assignment | 🔒 Admin / MVP Setup |

---

## 3. Verification & Automated Testing

### 3.1 Unit Test Suite
We implemented Jest unit tests (`tests/jwt.test.js`) verifying JWT token generation, signature validation, claim extraction, and tamper detection.

### 3.2 Automated Seeder (`seed/seedAdmin.js`)
To facilitate seamless MVP evaluation without manual database injection, we built an automated seeding script that populates MongoDB with an organizational hierarchy:
1. **System Admin:** `admin@company.com` (`EMP-1000`, Role: `admin`)
2. **Engineering Manager:** `sarah.jenkins@company.com` (`EMP-1001`, Role: `manager` $\rightarrow$ Reports to Admin)
3. **Software Engineer:** `alex.rivera@company.com` (`EMP-1002`, Role: `employee` $\rightarrow$ Reports to Sarah Jenkins)

---

## 4. Next Steps & Phase 3 Roadmap

With Phase 2 (Backend Foundation & Authentication Engine) completed, verified, and tested, we are ready to advance to **Phase 3: Database Models, Seeders & Leave Management Services**.

**Phase 3 Preview:**
1. Develop Mongoose models for `LeaveType`, `LeaveBalance`, `LeaveRequest`, and `AuditLog`.
2. Implement compound unique indexes on `LeaveBalance` (`{ userId: 1, leaveTypeId: 1, year: 1 }`).
3. Build the core calculation engine in `services/leaveCalculationService.js` to compute working days between dates (excluding weekends and configurable company holidays).
4. Create database transaction procedures for locking balances during `pending` requests and deducting quotas upon manager approval.

---
*End of Phase 2 Document.*
