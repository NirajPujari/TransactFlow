# TransactFlow – Banking Transaction Management Application

TransactFlow is a full-stack simulated banking transaction management application built with **React**, **Spring Boot**, **Spring JDBC (`JdbcTemplate`)**, and **MySQL**. It demonstrates layered backend architecture, atomic balance updates with `@Transactional`, parameterized SQL via `PreparedStatement`, and a responsive banking dashboard.

---

## Technology Stack

**Frontend**
- React.js (Vite)
- JavaScript (ES Modules)
- CSS (Custom financial design system)
- Axios (REST API client)
- React Router (`react-router-dom`)
- Lucide React (Icons)

**Backend**
- Java 21+
- Spring Boot (`spring-boot-starter-webmvc`, `spring-boot-starter-jdbc`, `spring-boot-starter-validation`)
- Spring JDBC (`JdbcTemplate` + `PreparedStatement`)
- Maven

**Database**
- MySQL 8.0
- MySQL Connector/J

---

## Prerequisites

- **Java JDK 21+** (verified on JDK 27)
- **Maven** (or use the included `backend/mvnw` / `backend/mvnw.cmd`)
- **Node.js 20+** and **npm**
- **MySQL 8.0+** running locally on port `3306`

---

## Database Setup

1. Ensure your MySQL server is running on `localhost:3306`.
2. Run the initialization script [`database.sql`](database.sql) to create the `transactflow` database, tables (`accounts`, `transactions`), and sample records:

```bash
mysql -u root -p < database.sql
```

3. Verify or update database credentials in [`backend/src/main/resources/application.properties`](backend/src/main/resources/application.properties):

```properties
spring.application.name=backend
spring.datasource.url=jdbc:mysql://localhost:3306/transactflow
spring.datasource.username=root
spring.datasource.password=root
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
server.port=8080
```

---

## Running the Application

### 1. Start the Backend (`http://localhost:8080`)

```bash
cd backend
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

### 2. Start the Frontend (`http://localhost:5173`)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Authentication & Two POVs (Client vs. Bank Teller)

All `/api/accounts/**` endpoints require **HTTP Basic Authentication** (`Authorization: Basic <base64(username:password)>`). Deposits and withdrawals also require password confirmation in the transaction dialog.

- **Client POV (`CLIENT`)**: Accesses only their own bank account (`Dashboard`, `Deposit`, `Withdraw`, `Balance Enquiry`, `Transaction History`, `Account Info`).
- **Bank Teller POV (`TELLER`)**: Accesses all client accounts, switches between accounts, inspects balances/ledgers, and processes deposits or withdrawals on behalf of clients.

### Sample Login Credentials

| Role / POV | User ID | Password | Linked Account |
|---|---|---|---|
| Client | `niraj` | `client123` | `TF100001` (Niraj Pujari) |
| Client | `aarav` | `client123` | `TF100002` (Aarav Sharma) |
| Client | `priya` | `client123` | `TF100003` (Priya Nair) |
| Bank Teller | `teller1` | `teller123` | All Accounts |
| Bank Teller | `teller2` | `teller123` | All Accounts |

---

## REST API Documentation

Base URL: `http://localhost:8080/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | Basic Auth | Validate ID/password and optional `?role=CLIENT\|TELLER` |
| `POST` | `/api/auth/signup` | Public | Register a new `CLIENT` user and bank account (no teller signup) |
| `GET` | `/api/accounts` | Basic Auth | List accounts (own account for `CLIENT`, all for `TELLER`) |
| `GET` | `/api/accounts/{id}` | Basic Auth | Get account details, total deposits, and total withdrawals |
| `GET` | `/api/accounts/{id}/balance` | Basic Auth | Live balance enquiry |
| `POST` | `/api/accounts/{id}/deposit` | Basic Auth | Deposit funds (`{ "amount": 250.00, "description": "..." }`) |
| `POST` | `/api/accounts/{id}/withdraw` | Basic Auth | Withdraw funds (`{ "amount": 100.00, "description": "..." }`) |
| `GET` | `/api/accounts/{id}/transactions` | Basic Auth | Transaction history (optional `?type=DEPOSIT` or `?type=WITHDRAWAL`) |

---

## Sample Accounts for Testing

| Account ID | Account Holder | Account Number | Initial Balance |
|---|---|---|---|
| `1` | Niraj Pujari | `TF100001` | `$10,000.00` |
| `2` | Aarav Sharma | `TF100002` | `$24,500.50` |
| `3` | Priya Nair | `TF100003` | `$8,750.00` |
