# Employee Leave Management System (MVP) — Phase 4: RESTful API Endpoints, Swagger Docs & Postman Testing

**Document Version:** 1.0.0  
**Status:** Completed  
**Author:** Senior Full Stack Software Engineering Team  

---

## Executive Summary

In **Phase 4**, we exposed the entire domain business logic through a clean, RESTful API layer. Every endpoint is protected by standardized security middleware, validated using strict Zod schemas, and documented using OpenAPI 3.0 JSDoc annotations.

Furthermore, to guarantee quality and developer ergonomics, we generated a **Turnkey Postman v2.1.0 Collection & Environment** equipped with automated JavaScript testing hooks that dynamically capture authentication tokens, along with an automated **Jest + Supertest API Integration Suite** verifying HTTP status codes and RBAC enforcement.

---

## 1. RESTful API Endpoint Inventory

The API is structured around three primary resource domains: `/api/v1/auth`, `/api/v1/leaves`, and `/api/v1/users`.

### 1.1 Leave Management Endpoints (`/api/v1/leaves`)

| Verb | Route | Description | Required Role(s) |
| :---: | :--- | :--- | :---: |
| `GET` | `/api/v1/leaves/types` | Retrieve active leave policies (`AL`, `SL`, `CL`, `UL`) | 🌐 Authenticated |
| `POST` | `/api/v1/leaves` | Submit a new leave application & lock pending balance | 🌐 Authenticated |
| `GET` | `/api/v1/leaves/my-requests` | Fetch paginated leave request history for current user | 🌐 Authenticated |
| `GET` | `/api/v1/leaves/my-balances` | Fetch annual leave balances & computed `available` days | 🌐 Authenticated |
| `PATCH`| `/api/v1/leaves/{id}/cancel` | Cancel own pending request & restore locked balance | 🌐 Authenticated |
| `GET` | `/api/v1/leaves/team-requests` | Retrieve pending & historical requests for direct reports | 👔 `manager`, `admin` |
| `PATCH`| `/api/v1/leaves/{id}/approve` | Approve subordinate's request & deduct quota | 👔 `manager`, `admin` |
| `PATCH`| `/api/v1/leaves/{id}/reject` | Reject subordinate's request with mandatory comment | 👔 `manager`, `admin` |
| `GET` | `/api/v1/leaves/all-requests` | Admin oversight: fetch all organization leave requests | 🔒 `admin` |

### 1.2 User Directory Endpoints (`/api/v1/users`)

| Verb | Route | Description | Required Role(s) |
| :---: | :--- | :--- | :---: |
| `GET` | `/api/v1/users` | List employees (filtered by role/department for managers) | 👔 `manager`, `admin` |
| `GET` | `/api/v1/users/{id}` | Get detailed profile & reporting structure by ID | 🌐 Self, Manager, Admin |
| `PATCH`| `/api/v1/users/{id}/status`| Activate or deactivate employee account | 🔒 `admin` |

---

## 2. Zod Payload Validation Architecture (`validators/leaveValidator.js`)

To prevent malformed data from reaching our business services or database, all incoming bodies, queries, and parameters are verified against strict Zod schemas by the `validateRequest` middleware:
1. **Date Order Integrity:** `applyLeaveSchema` utilizes a Zod `.refine()` rule verifying that `endDate >= startDate`, returning a `422 Unprocessable Entity` error before any database lookup occurs.
2. **Mandatory Rejection Reasons:** `rejectLeaveSchema` enforces that `managerComment` must be provided and contain at least 3 characters when rejecting an application.
3. **Pagination & ID Format:** Enforces regex verification on MongoDB ObjectIds (`/^[0-9a-fA-F]{24}$/`) and positive integer validation on query pagination params (`page`, `limit`).

---

## 3. OpenAPI 3.0 / Swagger Live Documentation

Interactive OpenAPI 3.0 specifications are automatically generated at server startup from inline JSDoc annotations across all route files:
- **Interactive Portal:** Available at `http://localhost:5000/api-docs` when running the server locally.
- **Features:** Supports JWT Bearer token authorization authorization testing directly inside the browser UI, displaying request bodies, validation schemas, and example JSON error responses.

---

## 4. Turnkey Postman API Collection & Environment

We exported a complete testing package located in `/backend/docs`:
- **Collection (`postman_collection.json`):** Contains organized folders for System Diagnostics, Authentication, Leave Workflows, and User Administration.
- **Environment (`postman_environment.json`):** Pre-loaded with local server URL and demo login credentials for Admin (`admin@company.com`), Manager (`sarah.jenkins@company.com`), and Employee (`alex.rivera@company.com`).
- **Automated Test Scripts:** The login endpoints feature inline Postman JavaScript test scripts (`pm.environment.set('accessToken', res.data.accessToken)`) that automatically intercept and save JWT access tokens into environment variables upon successful authentication.

---

## 5. Verification & Automated API Integration Tests

We built and executed an automated Jest integration suite (`tests/api.test.js`) using `supertest` to test Express route handlers, middleware pipelines, and HTTP response formatting:
- ✅ `GET /api/v1/health` confirms `200 OK` operational status.
- ✅ `GET /api/v1/leaves/types` confirms `401 Unauthorized` interception when missing Bearer tokens.
- ✅ `POST /api/v1/auth/login` confirms `422 Unprocessable Entity` format validation on malformed email inputs.
- ✅ `POST /api/v1/leaves` confirms `422 Unprocessable Entity` when submitting an end date earlier than start date.
- ✅ `GET /api/v1/leaves/team-requests` confirms `403 Forbidden` RBAC rejection when an employee role attempts to access manager endpoints.

---

## 6. Next Steps & Phase 5 Roadmap

With Phase 4 (RESTful API Endpoints, Swagger Docs & Postman Testing) completed and verified, the entire backend API server is feature-complete, secure, tested, and documented.

We are now ready to advance to **Phase 5: Frontend Foundation, State Management & Auth UI**.

**Phase 5 Preview:**
1. Initialize React 19 SPA with Vite (`create-vite-app`) and configure Tailwind CSS design system with custom HSL premium tokens.
2. Build responsive layout templates (Navbar, Sidebar, Toast notifications, Glassmorphism cards).
3. Configure TanStack Query v5 API client with automated refresh token interceptors.
4. Develop Authentication UI (Login page with animated transitions, error feedback, and protected route wrappers).

---
*End of Phase 4 Document.*
