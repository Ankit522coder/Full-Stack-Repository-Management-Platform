# Apna GitHub

![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=111111)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)

A full-stack, GitHub-inspired repository management platform for creating repositories, managing repository files and issues, and maintaining a developer profile.

**Live Demo:** [https://apna-github-frontend-0h8y.onrender.com](https://apna-github-frontend-0h8y.onrender.com)

## Problem It Solves

Project data is often split across different tools and interfaces. This project provides one web interface for account access, repository discovery and creation, repository details, file entries, issues, and profile updates.

It also includes a small command-line repository tool for adding, committing, reverting, pushing, and pulling local commit data.

## Key Features

- User signup and login with JWT and bcrypt password hashing
- Repository creation, editing, deletion, visibility toggling, and search
- Public repository discovery and per-user repository listings
- Repository file entries with name, path, content, and type
- Repository issue creation, status updates, and deletion
- Developer profile viewing and editing
- REST API hosted separately from the React frontend
- Local CLI commands for init, add, commit, revert, push, and pull

## Tech Stack

| Tool | Role |
| --- | --- |
| React 19 | Builds the user interface |
| Vite | Runs the frontend development server and production build |
| React Router | Handles frontend routes such as login, profile, and repository pages |
| Axios and Fetch | Send HTTP requests to the backend API |
| GitHub Primer React | Provides UI components and page header elements |
| Node.js and Express | Runs the REST API server and command-line entry point |
| MongoDB | Stores application data |
| Mongoose | Defines Repository, Issue, and User schemas |
| MongoDB Node Driver | Reads and writes the user collection used by authentication routes |
| bcryptjs | Hashes and verifies passwords |
| JSON Web Token | Creates login and signup tokens |
| Socket.IO | Initializes a Socket.IO server for joined user rooms |
| AWS SDK for JavaScript | Provides S3 operations for CLI push and pull commands |
| yargs and UUID | Parses CLI commands and creates commit IDs |

## Architecture

```text
Browser
  ├── React / Vite frontend
  │     ├── Routes and AuthContext
  │     ├── Axios / Fetch API requests
  │     └── localStorage for userId and token
  ↓ HTTP
Express REST API
  ├── User routes
  ├── Repository routes
  ├── Issue routes
  └── yargs CLI commands
       ├── MongoDB (Mongoose and MongoDB driver)
       └── Amazon S3 (CLI push/pull)
```

The frontend uses `VITE_API_BASE_URL` when set, localhost during local frontend development, or the configured production API URL otherwise.

### Folder Structure

```text
backend/
  config/             AWS and S3 configuration
  controllers/        REST and CLI command handlers
  middleware/         Authentication and authorization files
  models/             Mongoose schemas
  routes/             Express routers
  index.js            HTTP server and yargs command entry point
  package.json

frontend/
  src/
    components/
      auth/           Login and signup screens
      dashboard/      Repository dashboard
      repo/           Repository and issue management
      user/           Profile and contribution UI
    config/api.js     Frontend API base URL
    authContext.jsx   Frontend current-user state
    Routes.jsx        Frontend route definitions
  package.json

render.yaml           Render backend and frontend deployment configuration
```

## Database Models

### User

- `username`: unique, required string
- `email`: unique, required string
- `password`: string containing the bcrypt hash
- `repositories`: references to Repository documents
- `followedUsers`: references to User documents
- `starRepos`: references to Repository documents
- `createdAt` and `updatedAt`

### Repository

- `name`: unique, required string
- `description`: string
- `content`: array of strings
- `files`: array with `name`, `path`, `content`, `type`, and `updatedAt`
- `visibility`: boolean
- `owner`: required reference to User
- `issues`: array of Issue references
- `createdAt` and `updatedAt`

### Issue

- `title`: required string
- `description`: string
- `status`: `open` or `closed`, defaulting to `open`
- `repository`: required reference to Repository
- `createdAt` and `updatedAt`

## API Routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/` | API welcome message |
| GET | `/health` | Health check |
| GET | `/allUsers` | List users |
| POST | `/signup` | Create a user and return a JWT |
| POST | `/login` | Authenticate a user and return a JWT |
| GET | `/userProfile/:id` | Fetch a user profile |
| PUT | `/updateProfile/:id` | Update a user profile |
| DELETE | `/deleteProfile` | Delete a user profile |
| GET | `/repo/all` | List repositories with populated owner and issue data |
| POST | `/repo/create` | Create a repository |
| GET | `/repo/name/:name` | Find a repository by name |
| GET | `/repo/user/:userID` | List repositories owned by a user |
| GET | `/repo/:id` | Fetch a repository |
| PUT | `/repo/update/:id` | Update repository fields |
| DELETE | `/repo/delete/:id` | Delete a repository and its issues |
| PATCH | `/repo/toggle/:id` | Toggle repository visibility |
| GET | `/repo/:id/files` | List repository files |
| POST | `/repo/:id/files` | Add a repository file |
| GET | `/issues/all/:id` | List issues for a repository |
| POST | `/issues` | Create an issue |
| PUT | `/issues/:id` | Update or change an issue |
| DELETE | `/issues/:id` | Delete an issue |
| GET | `/issues/:id` | Fetch an issue |

**TODO:** The repository UI sends issue creation to `/issues/:repositoryId`, while the router currently exposes `POST /issues` and the controller also reads `req.params.id`. Align these routes and add any missing repository ID body or parameter handling.

## Authentication and Security

- Signup and login return a JWT that expires after one hour.
- Passwords are hashed with bcrypt and a salt round count of 10.
- The frontend stores the token and user ID in `localStorage`.
- Frontend routes redirect unauthenticated users based on the presence of `userId`.
- CORS restricts API origins to `FRONTEND_URL` plus the configured production frontend URL.
- Repository file paths reject names that start with `/` or contain `..`.
- Mongoose and MongoDB ObjectId values receive basic validation in several controllers.

**TODO:** The authentication and authorization middleware files currently contain no implementation. The routes do not apply JWT verification, so protected operations are not currently enforced by the backend. A production version should verify bearer tokens, enforce ownership, and avoid storing authorization credentials in localStorage without further XSS protections.

## Setup

### Prerequisites

- Node.js and npm
- A MongoDB database
- AWS credentials only for the CLI push/pull commands

### Backend

```bash
cd backend
npm install
npm start
```

The backend starts with `node index.js start` on `PORT` or port `3000` by default.

Create `backend/.env` with:

```env
MONGO_URL=
JWT_SECRET_KEY=
FRONTEND_URL=
PORT=

AWS_REGION=
AWS_DEFAULT_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_SESSION_TOKEN=
AWS_PROFILE=
S3_BUCKET=
```

Do not commit real values. `S3_BUCKET` is read by the CLI init command, but the current AWS configuration uses a hard-coded S3 bucket name for push and pull.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Create `frontend/.env.local` with:

```env
VITE_API_BASE_URL=
```

If it is omitted, local development uses `http://localhost:3000`, and non-local hosts fall back to the configured production API URL.

Useful frontend commands:

```bash
npm run build
npm run lint
npm run preview
```

### CLI Commands

Run these from `backend`:

```bash
node index.js init
node index.js add <file>
node index.js commit "<message>"
node index.js push
node index.js pull
node index.js revert <commitID>
```

**TODO:** The current add command writes to `.apnagit/staging`, while init, commit, and revert use `.apnaGit`. Verify and standardize this directory name before relying on the CLI workflow.

## Screenshots

### Login

![Login screenshot placeholder](./screenshots/login.png)

### Dashboard

![Dashboard screenshot placeholder](./screenshots/dashboard.png)

### Repository Page

![Repository screenshot placeholder](./screenshots/repository.png)

### Profile

![Profile screenshot placeholder](./screenshots/profile.png)

## Challenges Solved

- Combined Mongoose models with direct MongoDB collections while keeping the two user and repository data paths usable.
- Added a configurable frontend API base URL for local and deployed environments.
- Configured separate frontend and backend deployment settings for Render.
- Added repository file storage and issue relationships to the Repository model.
- Added basic ObjectId validation and repository file path checks.

## Future Scope

- Fix issue creation route and repository CLI path mismatches
- Add implemented JWT middleware and ownership/permission checks
- Move the S3 bucket name out of code and align CLI configuration
- Replace sample contribution, follower, pull-request, and issue counts with calculated or persisted data
- Add repository file editing and reading endpoints
- Add tests for authentication, repository, issue, and file operations
- Replace localStorage-only authentication with a more secure session strategy
- Improve AWS credential and error handling

## Author

**Ankit**

- GitHub: [https://github.com/Ankit522coder](https://github.com/Ankit522coder)
- LinkedIn: **TODO — add profile URL**
- Email: **TODO — add email address**
