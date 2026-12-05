# Explorer — Website Indexing System

**CMPT 315 — Web Design and Development**  
MacEwan University  
Group A6 — Jim Clelland and Nicholas Westly

## 1. Project Overview

Explorer is a full-stack website indexing application that allows users to discover, search, and submit websites to a curated directory. Authenticated curators can manage published websites, assign tags, review user submissions, and approve or reject submissions.

The application uses a React frontend, an Express REST API, and a PostgreSQL relational database. Wikipedia search results provide additional external resources alongside the curated website directory.

## 2. Features

### Public Users

- Browse published websites.
- Search websites by name and description.
- Filter websites by tags.
- View website details and visit external websites.
- Submit websites for curator review.
- Receive duplicate submission notifications.
- Discover related Wikipedia articles.

### Curators

- Log in and log out securely using session-based authentication.
- Access protected curator pages.
- Create, update, and delete published websites.
- Assign and remove website tags.
- Review pending, approved, and rejected submissions.
- Edit submissions before publication.
- Approve or reject submissions.
- Identify duplicate website submissions.

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Build Tool | Vite |
| Routing | React Router |
| Styling | Custom CSS |
| Backend | Node.js and Express |
| Database | PostgreSQL |
| Database Driver | node-postgres (pg) |
| Authentication | express-session |
| Password Hashing | bcrypt |
| Configuration | dotenv |
| External API | Wikipedia REST API |
| API Testing | Postman |
| Version Control | Git and GitHub |

## 4. Project Structure

```text
Explorer/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── utils/
│   ├── index.html
│   └── package.json
├── server/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.js
│   ├── .env.example
│   ├── db.js
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## 5. Prerequisites

Install the following software before running the application:

- Node.js and npm (Node.js 24 recommended).
- PostgreSQL (developed using PostgreSQL 18).
- pgAdmin 4 or another PostgreSQL administration tool.
- Git, if cloning the repository.

## 6. Installation

From the project root, install the frontend dependencies:

```bash
cd client
npm install
```

Install the backend dependencies:

```bash
cd ../server
npm install
```

## 7. Database Setup

PostgreSQL was selected to provide relational data storage, referential integrity, transaction support, and database-level constraints.

### 7.1 Create the Database

Open pgAdmin and connect to your local PostgreSQL server.

Create a new database named:

```text
explorer_db
```

Alternatively, execute the following SQL command while connected to an existing database:

```sql
CREATE DATABASE explorer_db;
```

### 7.2 Configure Environment Variables

Inside the `server` directory, create a `.env` file using `.env.example` as a template.

```dotenv
PORT=3003

PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=your_postgresql_password
PGDATABASE=explorer_db

CURATOR_USERNAME=admin
CURATOR_PASSWORD=your_curator_password

SESSION_SECRET=your_generated_session_secret
```

Replace the placeholder values with your own credentials.

A random session secret can be generated using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The `.env` file is excluded from version control because it contains sensitive information.

### 7.3 Initialize the Database Schema

In pgAdmin:

1. Select the `explorer_db` database.
2. Open the Query Tool.
3. Open the contents of `server/database/schema.sql`.
4. Execute the SQL script.

This creates the required tables, relationships, constraints, and unique indexes.

The schema script is intended to initialize a new database.

### 7.4 Database Tables

| Table | Purpose |
|---|---|
| curators | Stores curator accounts and hashed passwords. |
| websites | Stores published website information. |
| tags | Stores available website tags. |
| website_tags | Implements the many-to-many relationship between websites and tags. |
| submissions | Stores user submissions, review status, duplicate flags, and reviewer information. |

### 7.5 Initialize Sample Data

From the `server` directory, run:

```bash
node database/seed.js
```

The seed script creates the configured curator account and sample website records, including:

- MDN Web Docs
- freeCodeCamp
- Khan Academy
- Wikipedia

It also creates sample tags and their website associations.

The seed script is designed to avoid inserting identical sample records repeatedly. Existing curator passwords are not overwritten when the seed script is rerun.

## 8. Running the Application

Two terminal windows are required.

### Terminal 1 — Backend

From the project root:

```bash
cd server
node server.js
```

The Express server runs at:

http://localhost:3003

The database connection can be verified at:

http://localhost:3003/api/health

### Terminal 2 — Frontend

From the project root:

```bash
cd client
npm run dev
```

Open:

http://localhost:5173

The backend and PostgreSQL database must be running for the frontend to retrieve and modify application data.

### Curator Access

Log in using the curator username and password configured in the `.env` file before running the seed script.

There is no public curator registration feature.

## 9. REST API Endpoints

### System and Authentication

| Method | Endpoint | Authentication Required |
|---|---|---|
| GET | /api/health | No |
| POST | /api/login | No |
| GET | /api/session | Yes |
| POST | /api/logout | No |

### Website Management

| Method | Endpoint | Authentication Required |
|---|---|---|
| GET | /api/websites | No |
| GET | /api/websites/:id | No |
| POST | /api/websites | Yes |
| PUT | /api/websites/:id | Yes |
| DELETE | /api/websites/:id | Yes |

### Submission Management

| Method | Endpoint | Authentication Required |
|---|---|---|
| POST | /api/submissions | No |
| GET | /api/submissions | Yes |
| GET | /api/submissions/:id | Yes |
| PUT | /api/submissions/:id | Yes |
| POST | /api/submissions/:id/approve | Yes |
| POST | /api/submissions/:id/reject | Yes |

## 10. External API Integration

Explorer integrates the Wikipedia REST API to display related articles based on user search terms.

The endpoint used is:

```text
https://en.wikipedia.org/w/rest.php/v1/search/page
```

Wikipedia results are displayed separately from the curated website directory. Requests are debounced to reduce unnecessary network traffic.

The application handles loading states, empty results, and external API failures. Wikipedia availability does not prevent users from searching the local website directory.

No Wikipedia API key is required.

## 11. Application Architecture

```text
React Frontend
      |
      | HTTP / JSON
      v
Express REST API
      |
      | Parameterized SQL
      v
PostgreSQL Database
```

The React frontend communicates with the Express backend through REST API requests. The backend performs authentication, validation, business logic, and database operations.

The frontend also communicates independently with the Wikipedia REST API.

PostgreSQL is the persistent source of truth for application data.

## 12. Security and Data Integrity

The application implements the following measures:

- bcrypt password hashing.
- Server-side session authentication.
- HTTP-only session cookies.
- Protected curator API endpoints.
- Protected frontend routes.
- Parameterized SQL queries.
- Server-side input validation.
- Database primary and foreign key constraints.
- Unique indexes for published website URLs and pending submissions.
- Transactions for website creation, updates, and submission approval.
- Row-level locking during submission approval.
- Environment variables for sensitive configuration.

Website publication and submission approval operations use transactions to prevent partially completed database changes.

## 13. Business Rules

- Only authenticated curators can manage published websites and review submissions.
- Website names, valid HTTP or HTTPS URLs, and descriptions are required.
- Users may submit existing websites for curator review, but those submissions are flagged as duplicates.
- Multiple pending submissions for the same normalized URL are prevented.
- Duplicate websites cannot be published.
- Pending submissions are not visible in the public website directory.
- Approved submissions become published websites.
- Rejected submissions remain recorded in the database.
- Finalized submissions cannot be approved or rejected again.
- Website deletion automatically removes associated website-tag relationships.

## 14. Testing

The application has been tested using Postman, browser-based testing, and direct PostgreSQL inspection through pgAdmin.

Testing has included:

- Successful and unsuccessful curator authentication.
- Unauthorized access to protected endpoints.
- Website creation, retrieval, updates, and deletion.
- Input validation and invalid request handling.
- Duplicate website and submission detection.
- Transaction rollback.
- Submission approval and rejection.
- Database persistence.
- External API integration and failure handling.
- Frontend navigation and responsive layouts.

## 15. Production Build

To generate a production frontend build, run the following from the `client` directory:

```bash
npm run build
```

The generated frontend files are placed in the `client/dist` directory.

The production build does not automatically deploy or configure the Express backend.

## 16. Known Limitations and Future Improvements

The application is currently configured for local development.

Potential future improvements include:

- Persistent session storage instead of the default in-memory session store.
- HTTPS and production-specific cookie configuration.
- A restricted PostgreSQL application account.
- Environment-based frontend API configuration.
- Automated integration and frontend tests.
- More granular URL normalization that preserves case-sensitive URL paths.
- Server-side search, filtering, and pagination for larger datasets.
- Dedicated tag management functionality.
- Improved reusable React components.
- Production deployment and monitoring.

Search and tag filtering are currently performed on the frontend using website data retrieved from the backend. Tags are managed through website creation and editing rather than separate tag administration endpoints.

## 17. References

- React: https://react.dev/
- Vite: https://vite.dev/
- React Router: https://reactrouter.com/
- Node.js: https://nodejs.org/
- Express: https://expressjs.com/
- PostgreSQL: https://www.postgresql.org/docs/
- node-postgres: https://node-postgres.com/
- Express Session: https://github.com/expressjs/session
- bcrypt: https://github.com/kelektiv/node.bcrypt.js
- Wikipedia REST API: https://www.mediawiki.org/wiki/API:REST_API

## 18. Contributors

Jim Clelland  
Nicholas Westly

Developed for CMPT 315 at MacEwan University.
