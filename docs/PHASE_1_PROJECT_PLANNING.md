# Employee Leave Management System (MVP) — Phase 1: Project Planning

**Document Version:** 1.0.0  
**Status:** Completed  
**Author:** Senior Full Stack Software Engineering Team  
**Architecture Style:** Model-View-Controller (MVC) & Modular Clean Architecture  

---

## Executive Summary

The **Employee Leave Management System (ELMS)** is designed to transition a growing company from manual, error-prone spreadsheet and email-based leave tracking to a secure, automated, and centralized digital platform. 

This document outlines **Phase 1: Project Planning**, establishing the architectural foundation, database schema, authentication security principles, API lifecycle, and role-based access control (RBAC) mechanisms required to build a scalable, maintainable, and production-ready MERN stack application.

---

## 1. Software Architecture

The application adopts a **Decoupled Client-Server Architecture** using a RESTful API communication pattern between a React 19 Single Page Application (SPA) and a Node.js/Express backend. Internally, the backend strictly adheres to a **Layered MVC (Model-View-Controller) / Service-Oriented Architecture** to ensure clean separation of concerns, testability, and enterprise-grade maintainability.

### 1.1 Architectural Layers & Responsibilities

1. **Presentation Layer (Frontend - React 19 / Vite / Tailwind)**:
   - Handles UI rendering, client-side routing, form validation (React Hook Form + Zod), and global server state management via TanStack Query.
   - Communicates with the backend exclusively via HTTPS REST APIs using Axios with automated token injection and interceptors.
2. **API / Routing Layer (`/routes`)**:
   - Defines HTTP endpoints, HTTP verbs, and URI structures following RESTful naming conventions.
   - Acts as the entry point that delegates requests through middleware chains before reaching controllers.
3. **Middleware Layer (`/middlewares`)**:
   - Handles cross-cutting concerns: JWT authentication verification, role-based authorization, Zod schema request body/query validation, rate limiting, CORS, security headers (Helmet), and centralized error handling.
4. **Controller Layer (`/controllers`)**:
   - Responsible for HTTP request and response management. Extracts parameters, queries, and bodies from request objects, invokes the appropriate service methods, and formats HTTP responses.
   - Contains **zero** core business logic or direct database queries.
5. **Service Layer (`/services`)**:
   - The core business logic engine. Implements complex rules such as working-day calculations (excluding weekends/company holidays), leave balance deduction logic, status transition rules, and audit logging.
6. **Data Access Layer / Model Layer (`/models`)**:
   - Mongoose schemas representing MongoDB documents. Handles data type definitions, schema-level validation, compound indexing for query optimization, and virtual properties (e.g., dynamic calculation of available leave balance).

### 1.2 System Architecture Diagram

```mermaid
graph TD
    subgraph Client [Frontend Layer - Vercel Deployment]
        UI[React 19 SPA / Vite]
        State[TanStack Query State & Cache]
        Form[React Hook Form + Zod]
        UI <--> State
        UI <--> Form
    end

    subgraph CDN [Security & Routing]
        HTTPS[HTTPS REST API Requests]
    end

    subgraph Server [Backend Layer - Render Deployment]
        Express[Express.js App Server]
        Sec[Security Middleware: Helmet / CORS / Rate Limit]
        Auth[Auth & RBAC Middleware: JWT / Roles]
        Val[Request Validator: Zod Schemas]
        
        subgraph MVC [Layered Architecture]
            Routes[Routes Layer]
            Controllers[Controllers Layer]
            Services[Services Layer - Core Business Logic]
            Models[Mongoose ODM / Models Layer]
        end
        
        Express --> Sec
        Sec --> Auth
        Auth --> Val
        Val --> Routes
        Routes --> Controllers
        Controllers --> Services
        Services --> Models
    end

    subgraph Data [Data Layer - MongoDB Atlas]
        DB[(MongoDB Cloud Cluster)]
    end

    UI === HTTPS ===> Express
    Models <=== Encrypted TCP/TLS ===> DB
```

---

## 2. Folder Structure Explanation

To support long-term scalability and prevent codebase clutter, the project uses a feature-oriented and layered folder hierarchy tailored for production teams.

### 2.1 Backend Folder Structure (`backend/`)

```text
backend/
├── config/              # Configuration files (DB connection, CORS setup, environment variables, Swagger rules)
├── controllers/         # HTTP request handlers (authController, leaveController, userController)
├── middlewares/         # Custom Express middlewares (authMiddleware, roleMiddleware, errorHandler, rateLimiter)
├── models/              # Mongoose database schemas and indexing definitions (User, LeaveRequest, LeaveType, LeaveBalance)
├── routes/              # RESTful API route definitions mapping URLs to middlewares and controllers
├── services/            # Pure business logic and calculation engines (leaveCalculationService, notificationService)
├── validators/          # Zod validation schemas for request bodies, query params, and URL parameters
├── utils/               # Helper utilities (date formatting, custom AppError classes, logger, response wrappers)
├── docs/                # OpenAPI / Swagger specification files and Postman collection exports
├── seed/                # Database seeding scripts for initial admin setup, leave types, and mock demo data
├── logs/                # System execution logs, error logs, and audit trails (managed by Winston/Morgan)
├── tests/               # Unit and integration tests for services and endpoints
├── server.js            # Express application bootstrapping, HTTP server instantiation, and graceful shutdown
└── package.json         # Project dependencies and npm scripts
```

**Why this Backend structure scales:**
- **Decoupling:** If switching from MongoDB to another DBMS in the future, only the `models/` and `services/` layers require adjustments; `controllers/` and `routes/` remain untouched.
- **Testability:** Business logic in `services/` is isolated from Express `req`/`res` objects, allowing pure unit testing without spinning up HTTP servers.

### 2.2 Frontend Folder Structure (`frontend/`)

```text
frontend/
├── src/
│   ├── assets/          # Static assets (company logos, icons, illustrations)
│   ├── components/      # Reusable UI components divided by scope
│   │   ├── common/      # Generic UI building blocks (Button, Modal, Table, Badge, Spinner, Input)
│   │   ├── layout/      # Structural components (Navbar, Sidebar, Footer, Breadcrumbs)
│   │   └── leave/       # Domain-specific components (LeaveForm, LeaveBalanceCard, RequestStatusBadge)
│   ├── context/         # React Context providers (AuthContext, ThemeContext) for global UI state
│   ├── hooks/           # Custom React hooks (useAuth, useLeaveRequests, useDebounce, usePermissions)
│   ├── layouts/         # Page layout wrappers (DashboardLayout, AuthLayout)
│   ├── pages/           # View pages corresponding to routes (Login, Dashboard, ApplyLeave, Approvals, Profile)
│   ├── routes/          # Route configuration, ProtectedRoute wrappers, and RBAC guard wrappers
│   ├── services/        # Axios HTTP client configuration and API endpoints (apiClient.js, leaveApi.js, authApi.js)
│   ├── styles/          # Tailwind CSS configuration, custom utilities, and CSS variables
│   ├── utils/           # Frontend utilities (date formatters, Zod form schemas, constants, error parsers)
│   ├── App.jsx          # Root React component with Provider tree (TanStack Query, Router, Context)
│   └── main.jsx         # Application entry point and DOM mounting
├── public/              # Public static files (favicon, manifest.json)
├── index.html           # HTML template
├── tailwind.config.js   # Tailwind design tokens, colors, custom fonts, and extensions
├── vite.config.js       # Vite bundler configuration and proxy setup
└── package.json         # Frontend dependencies and build scripts
```

**Why this Frontend structure scales:**
- **Component Reusability:** Separating generic UI blocks (`components/common/`) from business components (`components/leave/`) enforces DRY principles and UI consistency across dashboards.
- **Server State Isolation:** Encapsulating TanStack Query calls within custom hooks (`hooks/`) ensures component files remain clean and focused on presentation rather than data fetching syntax.

---

## 3. Database Design & Entity Relationship Diagram (ERD)

The database schema is normalized to prevent data duplication while leveraging MongoDB's document strengths for performance.

### 3.1 Core Collections & Schema Specifications

1. **`users` (Employees & Managers)**
   - Stores all organizational personnel. Hierarchy is established via a self-referencing `managerId` field.
   - **Key Fields:** `_id`, `employeeId` (Unique String, e.g., `EMP-1001`), `firstName`, `lastName`, `email` (Unique), `passwordHash`, `role` (`enum: ['employee', 'manager', 'admin']`), `department`, `managerId` (Ref: `User`, null for top-level admin), `isActive`, `createdAt`, `updatedAt`.
2. **`leavetypes`**
   - Configurable leave policies enforced by the company.
   - **Key Fields:** `_id`, `name` (e.g., "Annual Leave", "Sick Leave", "Casual Leave"), `code` (e.g., `AL`, `SL`, `CL`), `defaultDays` (Number per year), `isPaid` (Boolean), `requiresAttachment` (Boolean, e.g., medical certificate required for Sick Leave > 2 days), `description`, `isActive`.
3. **`leavebalances`**
   - Tracks each employee's annual leave quota per leave type. Prevents over-requesting and maintains accurate accounting.
   - **Key Fields:** `_id`, `userId` (Ref: `User`), `leaveTypeId` (Ref: `LeaveType`), `year` (Number), `totalAllocated` (Number), `used` (Number), `pending` (Number — locked when request is applied), `available` (Virtual: `totalAllocated - used - pending`), `updatedAt`.
   - **Unique Compound Index:** `{ userId: 1, leaveTypeId: 1, year: 1 }`.
4. **`leaverequests`**
   - The central transactional entity recording application lifecycle and approvals.
   - **Key Fields:** `_id`, `requestNumber` (Unique, e.g., `LR-2026-0891`), `userId` (Ref: `User`), `leaveTypeId` (Ref: `LeaveType`), `startDate` (Date), `endDate` (Date), `totalWorkingDays` (Number, excluding weekends/holidays), `reason` (String), `status` (`enum: ['pending', 'approved', 'rejected', 'cancelled']`), `attachmentUrl` (String, optional), `managerId` (Ref: `User` who must review), `managerComment` (String), `reviewedAt` (Date), `createdAt`, `updatedAt`.
5. **`auditlogs`**
   - Immutable security trail for compliance and debugging.
   - **Key Fields:** `_id`, `userId` (Ref: `User`), `action` (String, e.g., `LEAVE_APPROVED`, `BALANCE_UPDATED`), `entity` (`enum: ['LeaveRequest', 'User', 'LeaveBalance']`), `entityId` (ObjectId), `details` (JSON object recording before/after values), `ipAddress`, `timestamp`.

### 3.2 Database ER Diagram

```mermaid
erDiagram
    USER ||--o{ USER : "reports to (managerId)"
    USER ||--o{ LEAVE_BALANCE : "has balances"
    USER ||--o{ LEAVE_REQUEST : "submits"
    USER ||--o{ LEAVE_REQUEST : "reviews (as manager)"
    USER ||--o{ AUDIT_LOG : "triggers"
    LEAVE_TYPE ||--o{ LEAVE_BALANCE : "defines"
    LEAVE_TYPE ||--o{ LEAVE_REQUEST : "categorizes"
    LEAVE_REQUEST ||--o{ AUDIT_LOG : "recorded in"

    USER {
        ObjectId _id PK
        string employeeId UK
        string firstName
        string lastName
        string email UK
        string passwordHash
        string role "employee | manager | admin"
        string department
        ObjectId managerId FK "Self-reference to User"
        boolean isActive
        datetime createdAt
    }

    LEAVE_TYPE {
        ObjectId _id PK
        string name UK "Annual, Sick, Casual"
        string code UK "AL, SL, CL"
        number defaultDays
        boolean isPaid
        boolean requiresAttachment
        boolean isActive
    }

    LEAVE_BALANCE {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId leaveTypeId FK
        number year
        number totalAllocated
        number used
        number pending
        number available "Virtual property"
    }

    LEAVE_REQUEST {
        ObjectId _id PK
        string requestNumber UK
        ObjectId userId FK
        ObjectId leaveTypeId FK
        date startDate
        date endDate
        number totalWorkingDays
        string reason
        string status "pending | approved | rejected | cancelled"
        string attachmentUrl
        ObjectId managerId FK "Assigned reviewer"
        string managerComment
        datetime reviewedAt
        datetime createdAt
    }

    AUDIT_LOG {
        ObjectId _id PK
        ObjectId userId FK
        string action
        string entity
        ObjectId entityId
        json details
        string ipAddress
        datetime timestamp
    }
```

---

## 4. Authentication & Authorization Flow

Security is implemented using **stateless JSON Web Tokens (JWT)** with role-based validation at the API boundary.

### 4.1 Authentication Architecture
1. **Password Security:** All passwords are hashed using `bcrypt` with a minimum salt round of 12. Plaintext passwords are never stored or logged.
2. **Token Strategy:**
   - **Access Token:** Short-lived JWT (e.g., 15 minutes to 1 hour) containing claims: `{ userId, role, employeeId }`. Signed using `RS256` or strong `HS256` secret.
   - **Refresh Token:** Long-lived token (e.g., 7 days) stored securely in an HTTP-only, SameSite=Strict, Secure cookie to prevent XSS attacks while allowing seamless session renewal.
3. **Stateless Verification:** Protected endpoints extract the Bearer token from the `Authorization` header, verify the signature, and attach the user payload to `req.user`.

### 4.2 Authentication & Token Refresh Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as Employee / Manager
    participant SPA as React Frontend
    participant API as Express Auth API
    participant DB as MongoDB Atlas

    User->>SPA: Enter email & password
    SPA->>API: POST /api/v1/auth/login {email, password}
    API->>DB: Find active user by email
    DB-->>API: Return User document (with passwordHash)
    API->>API: bcrypt.compare(password, passwordHash)
    
    alt Credentials Invalid
        API-->>SPA: 401 Unauthorized {message: "Invalid credentials"}
        SPA-->>User: Display error message
    else Credentials Valid
        API->>API: Generate Access Token (JWT - 15m)
        API->>API: Generate Refresh Token (JWT - 7d)
        API->>DB: Store Refresh Token hash & metadata
        API-->>SPA: 200 OK + Access Token (Body) + Refresh Token (HTTP-only Cookie)
        SPA->>SPA: Store Access Token in memory / TanStack Query
        SPA-->>User: Redirect to Role Dashboard
    end

    Note over User, SPA: Making Protected Request later...
    SPA->>API: GET /api/v1/leaves/my-requests (Header: Bearer <AccessToken>)
    API->>API: Verify Access Token Signature & Expiry
    
    alt Token Expired
        API-->>SPA: 401 Unauthorized (TokenExpiredError)
        SPA->>API: POST /api/v1/auth/refresh (Cookie: RefreshToken)
        API->>DB: Validate Refresh Token in database
        API-->>SPA: 200 OK + New Access Token
        SPA->>API: Retry original request GET /api/v1/leaves/my-requests
        API-->>SPA: 200 OK { data: [...] }
    else Token Valid
        API-->>SPA: 200 OK { data: [...] }
    end
```

---

## 5. API Flow & Request Lifecycle

Every API request follows a strict, standardized pipeline to guarantee security, validation integrity, and consistent error reporting.

### 5.1 Request Lifecycle Pipeline
1. **Security & CORS Headers (`helmet`, `cors`):** Protects against common HTTP headers vulnerabilities and enforces domain whitelisting (Vercel domain in production).
2. **Rate Limiting (`express-rate-limit`):** Prevents DDoS and brute-force login attempts (e.g., max 100 requests per 15 minutes per IP).
3. **Authentication Middleware (`authenticate`):** Verifies JWT. If invalid or missing, immediately halts with `401 Unauthorized`.
4. **Role Authorization Middleware (`authorize('manager', 'admin')`):** Checks if `req.user.role` is permitted. If not, halts with `403 Forbidden`.
5. **Request Validation Middleware (`validate(schema)`):** Validates body, query, and params against Zod schemas. If malformed, halts with `422 Unprocessable Entity` containing field-specific error messages.
6. **Controller Execution:** Orchestrates logic, calls service methods, and handles HTTP response structuring.
7. **Service Layer Execution:** Interfaces with Mongoose models, performs business transactions, and throws domain errors (e.g., `InsufficientLeaveBalanceError`).
8. **Global Error Handler Middleware (`errorHandler`):** Intercepts all unhandled errors, formats them consistently, and hides stack traces in production.

### 5.2 API Request Lifecycle Diagram

```mermaid
flowchart TD
    Req[Client HTTP Request] --> Sec[Security & CORS Middleware]
    Sec --> Rate[Rate Limiter Middleware]
    Rate --> RouteMatch{Route Found?}
    
    RouteMatch -- No --> Err404[404 Not Found Handler]
    RouteMatch -- Yes --> AuthCheck{Is Route Protected?}
    
    AuthCheck -- No --> ValCheck[Zod Validation Middleware]
    AuthCheck -- Yes --> JWT[Auth Middleware: Verify JWT]
    
    JWT --> JWTOk{JWT Valid?}
    JWTOk -- No --> Err401[401 Unauthorized Response]
    JWTOk -- Yes --> RoleCheck[RBAC Middleware: Check Role]
    
    RoleCheck --> RoleOk{Role Permitted?}
    RoleOk -- No --> Err403[403 Forbidden Response]
    RoleOk -- Yes --> ValCheck
    
    ValCheck --> ValOk{Schema Valid?}
    ValOk -- No --> Err422[422 Unprocessable Entity - Field Errors]
    ValOk -- Yes --> Ctrl[Controller Layer]
    
    Ctrl --> Serv[Service Layer Business Logic]
    Serv --> DB[(MongoDB Atlas Transaction)]
    DB --> Serv
    
    Serv --> ServOk{Business Rules Passed?}
    ServOk -- No (e.g. No Balance) --> Err400[400 Bad Request Domain Error]
    ServOk -- Yes --> Resp[Format Standard JSON Response]
    
    Resp --> Send[200/201 HTTP Response to Client]
    
    Err404 --> GlobalErr[Global Error Handling Middleware]
    Err401 --> GlobalErr
    Err403 --> GlobalErr
    Err422 --> GlobalErr
    Err400 --> GlobalErr
    
    GlobalErr --> SendErr[Standardized Error JSON Response]
```

### 5.3 Standardized API Response Format

All API responses enforce a strict wrapper format to simplify frontend parsing:

**Success Response (`200 OK` / `201 Created`):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Leave request submitted successfully.",
  "data": {
    "requestNumber": "LR-2026-0891",
    "status": "pending",
    "totalWorkingDays": 3
  },
  "timestamp": "2026-07-03T12:25:00.000Z"
}
```

**Error Response (`400` / `401` / `403` / `422` / `500`):**
```json
{
  "success": false,
  "statusCode": 422,
  "error": "ValidationError",
  "message": "Validation failed for request body.",
  "validationErrors": [
    {
      "field": "endDate",
      "message": "End date must be greater than or equal to start date."
    }
  ],
  "timestamp": "2026-07-03T12:25:00.000Z"
}
```

---

## 6. Role Flow & Access Control Matrix

The platform incorporates **Role-Based Access Control (RBAC)** across three distinct user tiers: **Employee**, **Manager**, and **Admin**.

### 6.1 Role Definitions & Core Capabilities
- **Employee:** The foundational tier. Can view their own profile, check individual leave balances, submit new leave applications, view their application history, and cancel pending requests. Cannot view other employees' records.
- **Manager:** Possesses all Employee capabilities for their own leave needs. Additionally, acts as an approver for subordinates directly reporting to them (`managerId`). Can view team leave schedules, review pending team requests, and approve or reject requests with mandatory reasoning.
- **Admin:** The organizational controller. Manages user onboarding/offboarding, defines company leave policies (`LeaveType`), allocates annual balances, overrides approvals if necessary, and accesses system-wide audit logs and analytics.

### 6.2 Permission Access Matrix

| Feature / Action | Employee | Manager (For Team) | Admin (System-Wide) |
| :--- | :---: | :---: | :---: |
| **Apply for Leave** | ✅ Yes | ✅ Yes (Own) | ✅ Yes (Own) |
| **View Own Leave Balance & History** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Cancel Own Request** | ✅ Yes (If Pending) | ✅ Yes (If Pending) | ✅ Yes (Anytime) |
| **View Team Leave Requests & Calendar** | ❌ No | ✅ Yes (Direct Reports) | ✅ Yes (All Departments) |
| **Approve / Reject Leave Requests** | ❌ No | ✅ Yes (Direct Reports) | ✅ Yes (All Requests) |
| **Add / Edit / Deactivate Employees** | ❌ No | ❌ No | ✅ Yes |
| **Configure Leave Types & Quotas** | ❌ No | ❌ No | ✅ Yes |
| **Manual Leave Balance Adjustment** | ❌ No | ❌ No | ✅ Yes |
| **View System Audit Logs** | ❌ No | ❌ No | ✅ Yes |

### 6.3 Leave Request State Transition Diagram

```mermaid
stateDiagram-v2
    [*] --> Submitted: Employee Applies (Balance Checked & Locked into 'Pending')
    
    state Submitted {
        [*] --> PendingReview
        PendingReview --> ManagerReviewing: Manager Opens Dashboard
    }
    
    Submitted --> Approved: Manager Approves (Deduct from Total, Unlock Pending)
    Submitted --> Rejected: Manager Rejects (Unlock Pending back to Available)
    Submitted --> Cancelled: Employee Cancels before Review (Unlock Pending)
    
    Approved --> [*]: Audit Log Recorded + Email Notified
    Rejected --> [*]: Audit Log Recorded + Email Notified
    Cancelled --> [*]: Balance Restored
```

---

## 7. Next Steps & Phase 2 Roadmap

With Phase 1 (Project Planning & Architecture) completed and documented, the engineering team is ready to transition to **Phase 2: Backend Foundation & Authentication Setup**.

**Phase 2 Preview:**
1. Initialize Node.js/Express repository with structured directories and configuration managers.
2. Connect to MongoDB Atlas using Mongoose with connection pooling and retry strategies.
3. Build Zod validation schemas and error-handling middleware.
4. Implement JWT authentication endpoints (`/api/v1/auth/login`, `/register`, `/me`, `/refresh`).
5. Set up OpenAPI/Swagger Swagger-UI autocompletion and Postman collection generation.

---
*End of Phase 1 Document.*
