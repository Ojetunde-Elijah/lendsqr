# Lendsqr Backend Engineer Assessment — Implementation Document

## Overview

This document provides a review of my implementation for the **Lendsqr Demo Credit Wallet MVP**, explaining the architectural decisions, tools used, and how every requirement in the assessment specification was addressed.

---

## 1. Technology Choices and Rationale

| Technology | Why |
|---|---|
| **Node.js + TypeScript** | Strict typing prevents runtime errors, improves IDE support, and makes the codebase easier to reason about at scale. |
| **KnexJS** | Provides fine-grained SQL control (essential for `FOR UPDATE` row-level locks) plus a fluent migration system, without the overhead of a full ORM. |
| **MySQL** | ACID-compliant relational database — critical for financial ledger operations where consistency is non-negotiable. |
| **Jest** | First-class TypeScript support via `ts-jest`, clean mocking API for isolating DB calls without a live database. |
| **Joi** | Declarative schema-based request validation; schemas live in `src/validators/` as reusable constants (DRY). |
| **bcryptjs** | Industry-standard password hashing with configurable cost factor. |
| **jsonwebtoken** | Faux token-based auth: JWT issued on register and login, verified via `requireAuth` middleware. |

---

## 2. Architecture & Design Decisions

### Multi-tier Architecture

```
src/
├── controllers/   — HTTP I/O only; no business logic
├── services/      — Business logic, DB calls, external APIs
├── middlewares/   — Auth guard, centralised error handling
├── validators/    — Reusable Joi schemas (DRY)
├── types/         — Express Request type extension (typed req.user)
├── config/        — Env vars with production-time guards
└── db/
    ├── index.ts         — Knex singleton
    ├── knexfile.ts      — Multi-environment connection config
    └── migrations/      — Schema with FK constraints + indexes
```

### OOP via Static Service Classes

`UserService`, `WalletService`, and `AdjutorService` are encapsulated ES6 static classes. This keeps business logic cohesive, prevents global state leakage, and makes each service straightforwardly mockable in tests.

---

## 3. Race Condition & Deadlock Prevention

In a lending wallet, concurrent requests are the primary risk vector. Two users withdrawing simultaneously from the same account must not both succeed if only one has sufficient funds.

**Solution:**
- Every wallet mutation is wrapped in `db.transaction()` — all reads and writes are atomic.
- `forUpdate()` acquires a **row-level pessimistic lock** before reading the balance, blocking concurrent transactions from reading a stale value.
- During transfers (two wallets locked simultaneously), rows are always locked in **ascending `user_id` order**, eliminating the classic AB-BA deadlock scenario where TXN-A locks wallet 1 then waits for wallet 2, while TXN-B has wallet 2 and waits for wallet 1.

---

## 4. Adjutor Karma Blacklist Integration

`AdjutorService.isBlacklisted(email)` is called as the **first step** of `UserService.registerUser()` — before any DB write — ensuring no blacklisted user ever reaches the wallet provisioning step.

**Response handling:**
- `HTTP 200` → user is in the Karma list → registration denied (`403`)
- `HTTP 404` → user not found in Karma → clean, proceed
- Network/API error → **fail-open**: allow through with a logged warning. This choice prevents legitimate users from being blocked during Adjutor API downtime, which is the safer default for an MVP.

---

## 5. Assessment Deliverables Checklist

- [x] NodeJS + TypeScript implementation
- [x] KnexJS ORM with MySQL
- [x] Adjutor Karma Blacklist integration
- [x] User registration with wallet auto-provisioning
- [x] Wallet funding (with DB transaction + `forUpdate` lock)
- [x] Peer-to-peer transfer (with deadlock-safe ordering)
- [x] Wallet withdrawal (with balance guard)
- [x] Wallet balance enquiry endpoint
- [x] Faux JWT authentication (no full auth system built)
- [x] Unit tests: 21 cases across 3 test files (positive + negative)
- [x] E-R Diagram in README (Mermaid)
- [x] Proper DB indexes on `wallets.user_id` and `transactions.wallet_id`
- [x] Centralised error handling middleware
- [x] Input validation via Joi (extracted to `src/validators/`)
- [x] Typed `req.user` via Express type extension (no `any` casts)

---

## 6. Resources

**Hosted API Base URL:** `[Insert your live hosted Render/Railway link here]`

**GitHub Repository:** `[Insert your public GitHub repo URL here]`

**Loom Code Review Video:** `[Insert your Loom link here — max 3 mins, face visible]`
