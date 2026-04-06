# Lendsqr Demo Credit Wallet MVP

A production-ready wallet service API built with **Node.js**, **TypeScript**, **KnexJS**, and **MySQL**, developed as part of the Lendsqr Backend Engineer Assessment.

---

## Features

- **User onboarding** with Lendsqr Adjutor Karma blacklist integration
- **Faux JWT-based authentication** (register → receive token, login → receive token)
- **Wallet funding** with row-level locking
- **Peer-to-peer transfers** with deadlock-safe ordering
- **Wallet withdrawals** with balance validation
- **Balance enquiry** endpoint
- Full **unit test coverage** across all services

---

## E-R Diagram

```mermaid
erDiagram
    USERS ||--o{ WALLETS : "has"
    USERS {
        int id PK
        string email UK
        string password_hash
        string first_name
        string last_name
        datetime created_at
        datetime updated_at
    }

    WALLETS ||--o{ TRANSACTIONS : "contains"
    WALLETS {
        int id PK
        int user_id FK
        decimal balance
        string currency
        datetime created_at
        datetime updated_at
    }

    TRANSACTIONS {
        int id PK
        int wallet_id FK
        enum type "FUND | TRANSFER | WITHDRAW"
        decimal amount
        string reference UK
        enum status "PENDING | SUCCESS | FAILED"
        json metadata
        datetime created_at
        datetime updated_at
    }
```

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/users/register` | None | Create account (Karma check runs here) |
| `POST` | `/api/users/login` | None | Login and receive JWT |
| `GET` | `/api/wallets/balance` | Bearer token | Get wallet balance |
| `POST` | `/api/wallets/fund` | Bearer token | Fund wallet |
| `POST` | `/api/wallets/transfer` | Bearer token | Transfer to another user |
| `POST` | `/api/wallets/withdraw` | Bearer token | Withdraw funds |
| `GET` | `/health` | None | Health check |

### Request / Response Examples

**Register**
```json
POST /api/users/register
{
  "email": "john@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Fund Wallet**
```json
POST /api/wallets/fund
Authorization: Bearer <token>
{ "amount": 5000 }
```

**Transfer**
```json
POST /api/wallets/transfer
Authorization: Bearer <token>
{ "amount": 1000, "recipientUserId": 2 }
```

**Withdraw**
```json
POST /api/wallets/withdraw
Authorization: Bearer <token>
{ "amount": 500 }
```

---

## Architecture

The project follows a clean **3-tier architecture**:

```
src/
├── config/          # Environment config with production guards
├── controllers/     # HTTP layer — parses request, calls service, returns response
├── db/
│   ├── index.ts     # Knex instance singleton
│   ├── knexfile.ts  # Connection config (dev + test environments)
│   └── migrations/  # Schema definitions with indexes
├── middlewares/
│   ├── auth.middleware.ts   # JWT verification, typed req.user
│   └── error.middleware.ts  # Centralised error → HTTP response mapping
├── services/
│   ├── adjutor.service.ts   # Lendsqr Karma API integration
│   ├── user.service.ts      # Registration + blacklist logic
│   └── wallet.service.ts    # Fund / transfer / withdraw with TX scoping
├── types/
│   └── express.d.ts         # Extends Express Request with typed user payload
├── validators/
│   ├── user.validator.ts    # Joi schemas for user endpoints
│   └── wallet.validator.ts  # Joi schemas for wallet endpoints
├── __tests__/
│   ├── wallet.service.test.ts   # 10 test cases (positive + negative)
│   ├── user.service.test.ts     # 3 test cases
│   └── adjutor.service.test.ts  # 4 test cases
├── app.ts           # Express app configuration
├── routes.ts        # All API route definitions
└── server.ts        # Entry point — DB health check before listen
```

---

## Key Design Decisions

### 1. Transaction Scoping & Race Condition Prevention
Every wallet mutation (`fund`, `transfer`, `withdraw`) is wrapped in a `db.transaction()` block. `forUpdate()` row-level locks are acquired before any read-then-write operation, ensuring concurrent requests cannot interleave.

### 2. Deadlock Prevention
During transfers, **two wallets are locked simultaneously**. To prevent classic AB-BA deadlocks, locks are always acquired in ascending `user_id` order — regardless of who is the sender or recipient.

### 3. Adjutor Karma Integration
The `AdjutorService` wraps the Karma API with a **fail-open** fallback. If the API is unreachable (network error), users are allowed through rather than all registrations being blocked. A `404` response means "not found in blacklist" (clean user). A `200` means "blacklisted — deny onboarding".

### 4. Error Handling
A centralised `errorHandler` middleware maps known business error strings to their correct HTTP codes via a lookup table. This is more scalable than a chain of `if` statements.

### 5. Type Safety
A custom Express `Request` type extension (`src/types/express.d.ts`) ensures `req.user` is fully typed throughout the codebase — no `any` casts.

---

## Setup Instructions

1. **Clone and install**
   ```bash
   npm install
   ```

2. **Configure `.env`**
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=yourpassword
   DB_NAME=lendsqr_wallet
   JWT_SECRET=your_jwt_secret
   ADJUTOR_API_KEY=your_adjutor_key
   ADJUTOR_BASE_URL=https://adjutor.lendsqr.com/v2
   ```

3. **Build TypeScript**
   ```bash
   npx tsc
   ```

4. **Run migrations**
   ```bash
   npx knex migrate:latest --knexfile dist/db/knexfile.js
   ```

5. **Start server**
   ```bash
   npm start
   ```

---

## Tests

Covers positive and negative scenarios across all three services:

```bash
npm test
```

Test files:
- `wallet.service.test.ts` — 10 cases (fund, transfer, withdraw)
- `user.service.test.ts` — 3 cases (blacklist, duplicate email, success)
- `adjutor.service.test.ts` — 4 cases (blacklisted, clean, API down, request format)
