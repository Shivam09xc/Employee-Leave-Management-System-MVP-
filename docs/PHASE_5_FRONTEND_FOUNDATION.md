# Phase 5: Frontend Foundation, State Management & Auth UI

**Status**: ✅ Completed  
**Completed Date**: 2026-07-03  
**Vite Build**: Verified Clean Production Bundling (0 Errors)

---

## 1. Architectural Overview & Design Decisions

Phase 5 establishes the modern Single Page Application (SPA) architecture for **LeaveFlow MVP**. Designed according to enterprise frontend engineering standards, the architecture decouples UI rendering from backend API complexity through a robust layer of server state caching, automated token rotation, and Role-Based Access Control (RBAC) routing guards.

### Core Technology Decisions:
1. **React 19 & Vite**: Selected for instantaneous Hot Module Replacement (HMR), optimized tree-shaking, and modern concurrent React rendering capabilities.
2. **TanStack Query v5 (React Query)**: Eliminates manual `useEffect` data fetching and redundant global client state. Server state is cached with a 5-minute `staleTime`, automated background refetching, and query deduplication.
3. **Axios API Client with Silent Token Rotation**: Encapsulates JWT security best practices. Short-lived Access Tokens (15m) are stored in memory/localStorage, while long-lived Refresh Tokens (7d) reside strictly in secure, HTTP-only cookies. When an API call returns `401 Unauthorized`, Axios automatically intercepts the response, queues concurrent failed requests, invokes `POST /auth/refresh`, updates credentials, and transparently retries the failed requests without disrupting user UX.
4. **Tailwind CSS v3 with HSL Design System**: Implements a curated, vibrant design system featuring deep slate dark modes, glassmorphic cards (`backdrop-blur-md`), micro-animations (floating badges, shimmer effects), and Google typography (**Outfit** and **Inter**).

---

## 2. Deliverables & Component Breakdown

### 2.1 Configuration & Token System
- [tailwind.config.js](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/tailwind.config.js): Configured custom HSL CSS variable references, glassmorphism shadows (`shadow-glass`, `shadow-glow-primary`), and custom keyframes (`animate-float`, `animate-pulse-subtle`).
- [src/index.css](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/index.css): Defines global design tokens for light and dark themes with smooth transitions and glassmorphism utility classes (`.glass-card`, `.glass-panel`).

### 2.2 Core Infrastructure & Security
- [src/lib/axios.js](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/lib/axios.js): Configured Axios instance with `withCredentials: true`, automated `Authorization: Bearer <token>` header injection, and a concurrency-safe 401 response interceptor queue for token refreshing.
- [src/context/AuthContext.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/context/AuthContext.jsx): Global React Context managing user session persistence, theme toggling (Dark/Light mode), and listening to `auth:unauthorized` window events for graceful session expiration handling.

### 2.3 Navigation & RBAC Guards
- [src/components/layout/Navbar.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/components/layout/Navbar.jsx): Sticky glassmorphic top header featuring brand identity, real-time role badges (**Admin**, **Manager**, **Employee**), theme switcher, and instant logout.
- [src/components/layout/Sidebar.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/components/layout/Sidebar.jsx): Dynamic navigation pane that automatically filters menu options based on the authenticated user's role.
- [src/components/guards/ProtectedRoute.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/components/guards/ProtectedRoute.jsx): Enforces authentication checks before rendering protected routes.
- [src/components/guards/RoleRoute.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/components/guards/RoleRoute.jsx): Enforces strict role authorization (e.g., restricting `/manager/*` to managers/admins and `/admin/*` to admins).

### 2.4 Authentication UI
- [src/pages/Login.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/pages/Login.jsx): A rich, premium authentication portal featuring:
  - Zod schema validation integrated with `react-hook-form`.
  - Dynamic glowing background gradient blobs.
  - **One-Click Demo Account Suite**: Allows instant testing of Admin (`admin@company.com`), Manager (`sarah.jenkins@company.com`), and Employee (`alex.rivera@company.com`) roles without typing credentials.

### 2.5 Workspace Routing Shell
- [src/App.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/App.jsx): Integrates `QueryClientProvider`, `AuthProvider`, and React Router DOM v7 routing hierarchy with custom-styled toast notifications via `react-hot-toast`.
- Initialized verified page shells for [Dashboard.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/pages/Dashboard.jsx), [ApplyLeave.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/pages/ApplyLeave.jsx), [MyLeaves.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/pages/MyLeaves.jsx), [LeaveBalances.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/pages/LeaveBalances.jsx), [ManagerApprovals.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/pages/ManagerApprovals.jsx), [ManagerTeam.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/pages/ManagerTeam.jsx), [AdminAllLeaves.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/pages/AdminAllLeaves.jsx), and [AdminUsers.jsx](file:///c:/Users/Shivam%20Soni/Downloads/MVP%20-%20Assesment/frontend/src/pages/AdminUsers.jsx).

---

## 3. Verification & Build Results

The Phase 5 frontend foundation was verified using Vite's production bundling pipeline (`npm run build`):
```bash
vite v8.1.3 building client environment for production...
✓ 1978 modules transformed.
dist/index.html                   0.45 kB │ gzip:   0.29 kB
dist/assets/index-DGV4zZQd.css   23.80 kB │ gzip:   5.38 kB
dist/assets/index-BUtuMgrO.js   440.94 kB │ gzip: 137.95 kB
✓ built in 7.53s (0 errors, 0 warnings)
```

---

## 4. Next Steps: Phase 6
With the frontend SPA foundation, state management, and authentication architecture complete, we are ready to transition to **Phase 6: Employee & Manager Dashboards, Leave Applications & Approvals**:
1. Implement the interactive **Leave Application Form** with real-time API integration for O(1) working day deduction.
2. Build the **Employee Leave Dashboard** featuring live quota progress bars and historical application tracking.
3. Build the **Manager Approval Center** with instant approval/rejection modal workflows and departmental filtering.
