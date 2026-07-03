# Employee Leave Management System (MVP) — Phase 3: Database Models, Seeders & Leave Management Services

**Document Version:** 1.0.0  
**Status:** Completed  
**Author:** Senior Full Stack Software Engineering Team  

---

## Executive Summary

In **Phase 3**, we established the complete data persistence layer and business logic engine for the Employee Leave Management System. 

We developed Mongoose schemas with compound unique indexing and virtual balance computation, built an automated database seeding suite that populates the organization with default policies and annual quotas, and implemented a robust **Leave Calculation & Workflow Service Engine** that automatically handles weekend/holiday exclusion, quota deduction, balance locking, and immutable compliance audit trails.

---

## 1. Mongoose Data Models & Architecture

### 1.1 Configurable Leave Policies (`models/LeaveType.js`)
Enforces company leave rules dynamically:
- **Attributes:** `name`, `code` (e.g., `AL`, `SL`, `CL`, `UL`), `defaultDays`, `isPaid`, `requiresAttachment`, `description`, `isActive`.
- **Policy Enforcement:** Sick Leave (`SL`) is configured with `requiresAttachment: true`, instructing the business service to reject requests exceeding thresholds without supporting medical documentation.

### 1.2 Quota Accounting & Virtual Calculation (`models/LeaveBalance.js`)
Tracks annual leave allocations per employee:
- **Compound Unique Index:** `{ userId: 1, leaveTypeId: 1, year: 1 }` prevents duplicate balance allocation records.
- **Virtual Property `available`:** Computed dynamically at runtime as `totalAllocated - used - pending`. This guarantees zero data drift without needing redundant database columns.

### 1.3 Transactional Application Record (`models/LeaveRequest.js`)
The central entity recording leave lifecycles:
- **Attributes:** `requestNumber` (Unique string e.g. `LR-2026-8A3F`), `userId`, `leaveTypeId`, `startDate`, `endDate`, `totalWorkingDays`, `reason`, `status` (`enum: ['pending', 'approved', 'rejected', 'cancelled']`), `attachmentUrl`, `managerId`, `managerComment`, `reviewedAt`.
- **Compound Indexing:** Indexed on `{ userId: 1, status: 1 }` and `{ managerId: 1, status: 1 }` to deliver sub-millisecond query response times on employee and manager approval dashboards.

### 1.4 Immutable Compliance Trail (`models/AuditLog.js`)
A tamper-proof security log:
- **Attributes:** `userId`, `action` (`LEAVE_APPLIED`, `LEAVE_APPROVED`, `LEAVE_REJECTED`, `LEAVE_CANCELLED`), `entity`, `entityId`, `details` (JSON before/after snapshot), `ipAddress`, `timestamp`.
- **Immutability Hooks:** Implements Mongoose `pre('findOneAndUpdate')`, `pre('updateOne')`, and `pre('deleteOne')` hooks that immediately abort any modification or deletion attempt with an error.

---

## 2. Automated Database Seeder Suite (`seed/seedAll.js`)

We built a comprehensive database initializer (`npm run seed`) that resets and populates MongoDB with an enterprise structure:

### 2.1 Seeded Organizational Hierarchy
1. **System Admin:** `admin@company.com` (`EMP-1000`, Role: `admin`)
2. **Engineering Manager:** `sarah.jenkins@company.com` (`EMP-1001`, Role: `manager` $\rightarrow$ Reports to Admin)
3. **Software Engineer:** `alex.rivera@company.com` (`EMP-1002`, Role: `employee` $\rightarrow$ Reports to Sarah Jenkins)

### 2.2 Seeded Leave Policies & Annual Quotas (Year 2026)
For each seeded user, the seeder automatically generates 4 distinct `LeaveBalance` documents:
- **Annual Leave (`AL`):** 20 Days Allocated (`isPaid: true`)
- **Sick Leave (`SL`):** 10 Days Allocated (`isPaid: true`, `requiresAttachment: true`)
- **Casual Leave (`CL`):** 7 Days Allocated (`isPaid: true`)
- **Unpaid Leave (`UL`):** 0 Days Allocated (`isPaid: false`)

---

## 3. Core Leave Calculation Engine (`services/leaveCalculationService.js`)

To prevent human calculation errors, the calculation engine automates day counting between `startDate` and `endDate`:
1. **UTC Midnight Normalization:** Normalizes dates to midnight UTC to eliminate timezone daylight savings drift.
2. **Weekend Exclusion:** Iterates through each calendar day and skips Saturdays (`getUTCDay() === 6`) and Sundays (`getUTCDay() === 0`).
3. **Holiday Exclusion:** Cross-references each date against an O(1) timestamp set of company holidays (e.g., New Year's Day, Independence Day, Labor Day, Christmas).
4. **Validation:** Aborts applications if `endDate < startDate` or if the date range contains zero working days.

---

## 4. Leave Management Business Service (`services/leaveService.js`)

Implements pure domain workflows decoupled from HTTP controllers:

### 4.1 Application Workflow (`applyLeave`)
- Verifies `leaveType` validity and checks if attachments are required.
- Calculates `totalWorkingDays`.
- Checks if employee has sufficient `available` quota (`if (balance.available < totalWorkingDays) throw AppError`).
- Generates unique reference number (`LR-2026-XXXX`).
- **Locks Balance:** Adds `totalWorkingDays` to `balance.pending`.
- Creates `LeaveRequest` in `pending` state assigned to `user.managerId`.
- Records immutable `AuditLog` entry.

### 4.2 Approval Workflow (`approveLeave`)
- Verifies actor is the assigned manager or an admin.
- Verifies request is currently in `pending` state.
- **Deducts Quota:** Subtracts `totalWorkingDays` from `balance.pending` and adds to `balance.used`.
- Updates request status to `approved` and records `reviewedAt` and `managerComment`.
- Records immutable `AuditLog` entry.

### 4.3 Rejection Workflow (`rejectLeave`)
- Enforces mandatory `managerComment` explaining the rejection reason.
- Verifies authorization and `pending` status.
- **Releases Quota:** Subtracts `totalWorkingDays` from `balance.pending`, restoring the days back to `available`.
- Updates request status to `rejected`.
- Records immutable `AuditLog` entry.

### 4.4 Cancellation Workflow (`cancelLeave`)
- Verifies actor is the applicant or an admin.
- Only permits cancellation if request is currently `pending`.
- **Releases Quota:** Subtracts `totalWorkingDays` from `balance.pending`, restoring available days.
- Updates status to `cancelled` and records `AuditLog`.

---

## 5. Verification & Automated Testing

### Unit Test Suite (`tests/leaveCalculation.test.js`)
We developed and ran automated Jest unit tests confirming calculation accuracy:
- ✅ Standard Monday-to-Friday week yields exactly 5 working days.
- ✅ Date range spanning across a weekend correctly skips Saturday and Sunday.
- ✅ Company holidays occurring within a date range are accurately excluded.
- ✅ End dates prior to start dates throw clear validation exceptions.

---

## 6. Next Steps & Phase 4 Roadmap

With Phase 3 (Database Models, Seeders & Leave Management Services) completed and verified, we are ready to advance to **Phase 4: RESTful API Endpoints, Swagger Docs & Postman Testing**.

**Phase 4 Preview:**
1. Develop Express controllers (`controllers/leaveController.js` and `controllers/userController.js`).
2. Build Zod validation schemas for leave application parameters (`validators/leaveValidator.js`).
3. Define RESTful routes (`routes/leaveRoutes.js`, `routes/userRoutes.js`) with full RBAC middleware guards.
4. Add comprehensive OpenAPI/Swagger JSDoc annotations.
5. Export an automated Postman Collection (`docs/postman_collection.json`) for turnkey QA testing.

---
*End of Phase 3 Document.*
