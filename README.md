# Payment Integration App 🛡️💳

A robust e-commerce application with payment gateway integration. Designed with Clean Architecture principles, high test coverage, and security best practices.

## 🚀 Key Features

- **Complete Payment Flow**: End-to-end checkout (Details -> Shipping -> Payment).
- **Hexagonal Architecture**: Decoupled backend using Ports & Adapters pattern.
- **Railway Oriented Programming (ROP)**: Consistent error handling using `Result` class.
- **High Test Coverage**: >85% combined coverage.
- **Premium Design**: Modern, responsive interface with micro-animations using TailwindCSS.
- **Security**: Hardened HTTP headers and OWASP compliance.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Redux Toolkit, TailwindCSS, Vitest.
- **Backend**: NestJS, TypeORM, PostgreSQL, Swagger, Jest.
- **Infrastructure**: Docker, Docker Compose.

## 📦 Installation & Setup

### Prerequisites
- Docker & Docker Compose
- Node.js v18+

### 1. Environment Setup

Create a `.env` file in both `backend/` and `frontend/` directories. Use `.env.example` as a reference for the required variables and fill them with your specific configuration.

```bash
# Example structure (do not copy blindly)
# Check .env.example for the list of required keys
```

**Note:** Ensure `DATABASE_URL` matches your local or Docker database credentials.

### 2. Generate Encryption Keys

The project uses RSA encryption for card data. You must generate the keys locally:

```bash
chmod +x scripts/generate-keys.sh
./scripts/generate-keys.sh
```

This will:
- Create a `keys/` directory.
- Generate private/public key pair.
- Automatically inject the **Public Key** into `frontend/.env`.
- Automatically inject the **Private Key** into `backend/.env`.

### 3. Install Dependencies

Install the necessary packages for both Backend and Frontend. This is required for local development and seeding.

```bash
# Backend
cd backend
npm install
cd ..

# Frontend
cd frontend
npm install
cd ..
```

### 4. Run with Docker (Recommended for Production/Demo)

To build and run the entire application (Front + Back + DB) in containers:

```bash
docker-compose up --build
```

**Database Seeding (Docker Mode):**
Once containers are running, open a new terminal and run:
```bash
docker-compose exec backend npm run seed:docker
```

Access:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`

### 5. Local Development (Hybrid Mode)

For a better development experience (Hot Reload), running apps locally with a containerized DB:

**Step A: Start Database Only**
```bash
docker-compose up -d db
```

**Step B: Seed Database**
```bash
cd backend
npm run seed:local
```

**Step C: Run Applications**
```bash
# Terminal 1: Backend
cd backend
npm run start:dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

## 🗄️ Database Schema

```mermaid
erDiagram
    CUSTOMER ||--o{ TRANSACTION : places
    CUSTOMER ||--o{ DELIVERY : receives
    TRANSACTION ||--|{ TRANSACTION_ITEM : contains
    TRANSACTION ||--|| DELIVERY : requires
    PRODUCT ||--o{ TRANSACTION_ITEM : includes

    CUSTOMER {
        uuid id PK
        string fullName
        string email
        string phoneNumber
    }

    TRANSACTION {
        uuid id PK
        string reference
        int amount
        string status
        uuid customerId FK
    }

    TRANSACTION_ITEM {
        uuid id PK
        uuid transactionId FK
        uuid productId FK
        int quantity
    }

    PRODUCT {
        uuid id PK
        string name
        int price
        int stock
    }

    DELIVERY {
        uuid id PK
        uuid transactionId FK
        string address
        string status
    }
```

## 🧪 Tests & Coverage

### Backend
```bash
cd backend
npm run test:cov
```
**Current Status**: 
- **Statements**: >90%
- **Lines**: >90%

### Frontend
```bash
cd frontend
npm run test:coverage
```
**Current Status**: 
- **Statements**: >85%
- **Lines**: >85%

## ☁️ Cloud Architecture & Deployment

The application is deployed on AWS using a serverless and scalable architecture:

**Backend:**
- **Runtime**: AWS Lambda (Node.js) via Serverless Framework.
- **API Management**: AWS API Gateway.
- **Database**: AWS RDS (PostgreSQL).

**Frontend:**
- **Hosting**: AWS S3 (Static Website Hosting).
- **CDN**: AWS CloudFront (Global Content Delivery Network).
- **Live URL**: `https://d3uydvg5bthezz.cloudfront.net/`

## 📚 API Documentation

### Swagger UI
The API is fully documented using Swagger/OpenAPI. You can access the interactive documentation at:
- **URL**: `https://m336tsw7f4.execute-api.us-east-2.amazonaws.com/production/api`

### Postman
To use the API with Postman:
1. Open Postman.
2. Click **Import**.
3. Enter the Swagger JSON URL: `https://m336tsw7f4.execute-api.us-east-2.amazonaws.com/production/api-json`.
4. This will automatically import all endpoints, request bodies, and examples.

## 🛡️ Security

- **RSA-OAEP Encryption**: Sensitive card data is encrypted in the frontend and only decrypted in the backend.
- **Helmet**: Secure HTTP headers.
- **Validation**: Strict DTO validation.

