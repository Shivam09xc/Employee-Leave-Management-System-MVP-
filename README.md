# Employee Leave Management System (MVP)

A production-grade, scalable Full-Stack MERN Application built for enterprise leave tracking, automated workflow approvals, and seamless role-based management.

---

## 🏛️ Project Architecture & Planning

This project follows **Domain-Driven Design (DDD)** principles layered within an **MVC (Model-View-Controller) / Service-Oriented Architecture** on the backend and a modular **Feature-Based Architecture** on the frontend.

### 📚 Documentation Index
- [**Phase 1: Project Planning & System Architecture**](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/docs/PHASE_1_PROJECT_PLANNING.md)
  - Detailed MVC Architecture & System Diagram
  - Enterprise Folder Structure Explanation
  - MongoDB Entity Relationship Diagram (ERD) & Schema Design
  - Stateless JWT Authentication & Token Refresh Flow
  - API Request Lifecycle & Standardized Response Format
  - Role-Based Access Control (RBAC) Matrix & Leave State Transitions
- [**Phase 2: Backend Core Setup & Authentication Engine**](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/docs/PHASE_2_BACKEND_FOUNDATION.md)
  - Node.js/Express Server Configuration & Security Middleware (Helmet, CORS, Rate Limit)
  - Mongoose MongoDB Connection Pool & Event Monitoring
  - User Schema, Bcrypt Pre-Save Hashing Hook & Hierarchy Modeling
  - Stateless JWT Access/Refresh Token Engine & HTTP-Only Secure Cookies
  - Automated Database Seeding (`seedAdmin.js`) & Jest Unit Test Suite
- [**Phase 3: Database Models, Seeders & Leave Management Services**](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/docs/PHASE_3_DATABASE_AND_SERVICES.md)
  - Mongoose Schemas (`LeaveType`, `LeaveBalance`, `LeaveRequest`, `AuditLog`) with Compound Indexing
  - Automated Organizational Seeder Suite (`seedAll.js`) with Annual Quotas
  - Working Days Calculation Engine Excluding Weekends & Holidays (`leaveCalculationService.js`)
  - Transactional Leave Workflow Engine (`leaveService.js`: Apply, Approve, Reject, Cancel)
  - Automated Jest Unit Test Suite for Calculation Engine & Token Rotation
- [**Phase 4: RESTful API Endpoints, Swagger Docs & Postman Testing**](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/docs/PHASE_4_API_AND_TESTING.md)
  - Express HTTP Controllers for Leaves (`leaveController.js`) & Users (`userController.js`)
  - Zod Request & Query Parameter Validation Schemas (`leaveValidator.js`, `userValidator.js`)
  - RESTful Route Definitions with Live OpenAPI 3.0 / Swagger Portal (`/api-docs`)
  - Turnkey Postman v2.1.0 Collection & Environment Export with Automated Token Scripts
  - Automated Supertest Integration Suite (`api.test.js`) Verifying Endpoints & RBAC Rules
- [**Phase 5: Frontend Foundation, State Management & Auth UI**](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/docs/PHASE_5_FRONTEND_FOUNDATION.md)
  - React 19 SPA Configuration via Vite with Optimized Hot Module Replacement (HMR)
  - Tailwind CSS HSL Design System, Glassmorphic UI Tokens & Typography (`Outfit`, `Inter`)
  - TanStack Query v5 Caching Engine & Axios Client with Automated 401 JWT Token Rotation
  - Protected & Role-Based Access Control (RBAC) Router Guards (`ProtectedRoute`, `RoleRoute`)
  - Premium Authentication Portal (`Login.jsx`) with One-Click Demo Suite & Zod Validation


---

## 🚀 Technology Stack

| Component | Technology / Library | Description |
| :--- | :--- | :--- |
| **Frontend Core** | React 19, Vite, Tailwind CSS | Ultra-fast SPA with modern responsive UI and micro-animations |
| **State & Routing** | TanStack Query v5, React Router DOM v7 | Server state caching, optimistic UI updates, and protected routing |
| **Forms & Validation** | React Hook Form, Zod | Type-safe schema validation across frontend and backend boundaries |
| **Backend Core** | Node.js, Express.js | High-performance RESTful API server with custom middleware chains |
| **Database & ODM** | MongoDB Atlas, Mongoose ODM | Document database with compound indexing and virtual schemas |
| **Security & Auth** | JWT (JSON Web Tokens), bcrypt, Helmet, CORS | Secure stateless authentication, password hashing, and DDoS rate limiting |
| **Documentation & QA** | Swagger / OpenAPI 3.0, Postman Collection | Auto-generated interactive API docs and QA automated testing scripts |
| **Deployment** | Vercel (Frontend), Render (Backend), Atlas (DB) | CI/CD cloud native production deployment topology |

---

## 🛠️ Development Lifecycle Phases

The project is developed systematically in phases following industry best practices:

- [x] **PHASE 1: Project Planning & Architectural Design** *(Completed)*
- [x] **PHASE 2: Backend Core Setup & Authentication Engine** *(Completed)*
- [x] **PHASE 3: Database Models, Seeders & Leave Management Services** *(Completed)*
- [x] **PHASE 4: RESTful API Endpoints, Swagger Docs & Postman Testing** *(Completed)*
- [x] **PHASE 5: Frontend Foundation, State Management & Auth UI** *(Completed)*
- [x] **PHASE 6: Employee & Manager Dashboards, Leave Applications & Approvals** *(Completed)*
- [x] **PHASE 7: Polish, UI/UX Animations, Audit Logs & Production Deployment** *(Completed)*

---
*Built with industry best practices by Senior Full Stack Software Engineering Team.*
