# CareerTrack – Job Search Activity Manager

CareerTrack is a clean, full-stack web application built to help students organize their job search in one place. Students can log job applications, save recruiter/employee contacts, track cold emails and LinkedIn outreach messages along with replies, and manage daily, overdue, and upcoming follow-up tasks.

> **Note:** CareerTrack is a personal tracking tool. It does not scrape or recommend jobs.

---

## Tech Stack

**Frontend**
- React 19 + TypeScript
- React Router
- CSS (responsive white-and-blue theme)
- Vite

**Backend**
- Java 17
- Spring Boot 4 (Web MVC, Data JPA / Hibernate, Spring Security, Bean Validation)
- JWT Authentication (`jjwt`)

**Database**
- MySQL (primary database)
- H2 (in-memory MySQL compatibility mode for automated integration tests and optional `local` demo profile)

---

## Project Structure

```text
CareerTrack/
├── backend/                  # Spring Boot REST API (Entity, Repository, Service, Controller, DTO, Security)
│   ├── src/main/java/com/careertrack/
│   │   ├── config/           # Spring Security & CORS configuration
│   │   ├── controller/       # REST controllers (/api/auth, /api/dashboard, /api/applications, etc.)
│   │   ├── dto/              # Request and response records
│   │   ├── entity/           # JPA entities & status enums
│   │   ├── exception/        # Global exception handler & custom exceptions
│   │   ├── repository/       # Spring Data JPA repositories
│   │   ├── security/         # JWT service, filter & UserDetailsService
│   │   ├── service/          # Business logic layer
│   │   └── util/             # Shared helpers
│   └── src/test/java/        # Spring Boot + MockMvc integration tests
├── frontend/                 # React + TypeScript + CSS SPA
│   └── src/
│       ├── components/       # Sidebar Layout, Modal, ProtectedRoute, StatusBadge
│       ├── context/          # AuthContext (JWT session management)
│       ├── pages/            # Login, Register, Dashboard, Applications, Contacts, Messages, Follow-ups
│       ├── services/         # Typed fetch client for backend REST APIs
│       ├── types/            # TypeScript interfaces matching backend DTOs
│       └── utils/            # Date and error formatting helpers
└── README.md
```

---

## Main Features

- **Authentication**: Register, Login, Logout, and session persistence with JWT (`BCrypt` password hashing).
- **Dashboard**: Summary cards for Total Applications, Interviews, Rejections, Messages Sent, Replies Received, and Follow-ups Due Today, plus a quick Today's Tasks & Overdue Follow-ups checklist.
- **Job Applications**: Add, edit, delete, search, filter by status (`Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`), and update application status.
- **Contacts**: Store recruiter/employee name, company, designation, contact details, and outreach channel (`Email` or `LinkedIn`).
- **Cold Email & LinkedIn Messages**: Link a saved contact or enter a recipient, record message date, purpose, notes, status (`Sent`, `Replied`, `No Reply`), and reply/conversation notes.
- **Follow-up Management**: Schedule follow-up dates, view Overdue, Today's, Upcoming, and Completed sections, and toggle completion with one click.

---

## Setup Instructions

### Prerequisites
- **Java 17** (or newer JDK targeting Java 17)
- **Node.js 18+** and **npm**
- **MySQL 8+**

### 1. Database Setup (MySQL)

1. Start your MySQL server.
2. Create the database (optional—`application.properties` also enables `createDatabaseIfNotExist=true`):
   ```sql
   CREATE DATABASE IF NOT EXISTS careertrack;
   ```
3. Configure credentials via environment variables (or update `backend/src/main/resources/application.properties`):
   - `DB_USERNAME` (default: `root`)
   - `DB_PASSWORD` (default: `root`)
   - `JWT_SECRET` (optional custom 32+ character signing key)

Hibernate automatically creates and updates the tables (`users`, `job_applications`, `contacts`, `outreach_messages`, `follow_ups`).

### 2. Run the Backend

From the `CareerTrack/backend` directory:

**Windows (PowerShell):**
```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
.\mvnw.cmd spring-boot:run
```

**macOS / Linux:**
```bash
DB_USERNAME=root DB_PASSWORD=your_mysql_password ./mvnw spring-boot:run
```

The backend API starts on `http://localhost:8080`.

> **Optional quick demo without local MySQL:** Run with the `local` profile (`.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"`) to use a local H2 file database in MySQL compatibility mode.

### 3. Run the Frontend

From the `CareerTrack/frontend` directory:

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to `http://localhost:8080`.

---

## Running Tests

**Backend Integration Tests** (from `CareerTrack/backend`):
```powershell
.\mvnw.cmd test
```

**Frontend Type-Check, Build, and Lint** (from `CareerTrack/frontend`):
```bash
npm run build
npm run lint
```

---

## API Endpoints Overview

| Area | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Dashboard** | `GET /api/dashboard` |
| **Applications** | `GET /api/applications`, `POST /api/applications`, `PUT /api/applications/{id}`, `PATCH /api/applications/{id}/status`, `DELETE /api/applications/{id}` |
| **Contacts** | `GET /api/contacts`, `POST /api/contacts`, `PUT /api/contacts/{id}`, `DELETE /api/contacts/{id}` |
| **Messages** | `GET /api/messages`, `POST /api/messages`, `PUT /api/messages/{id}`, `DELETE /api/messages/{id}` |
| **Follow-ups** | `GET /api/followups`, `POST /api/followups`, `PUT /api/followups/{id}`, `PATCH /api/followups/{id}/toggle`, `DELETE /api/followups/{id}` |

---

## Screenshots

Add screenshots of your running application in a `docs/screenshots/` folder and link them below:

- **Login & Registration** — Clean centered authentication cards (`docs/screenshots/login.png`)
- **Dashboard** — Metric summary cards and today's follow-up checklist (`docs/screenshots/dashboard.png`)
- **Job Applications** — Filterable application tracker table and modal form (`docs/screenshots/applications.png`)
- **Contacts & Outreach Messages** — Recruiter directory and cold email/LinkedIn reply tracking (`docs/screenshots/messages.png`)
- **Follow-ups** — Overdue, today's, upcoming, and completed follow-up lists (`docs/screenshots/followups.png`)
