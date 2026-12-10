# WebGuard – Web Application Security Learning Platform

A MERN starter project based on the supplied specification. It contains eight Mongoose models, JWT authentication, course/module management, safe simulated vulnerability labs, attempts, findings, and learning progress.

## Requirements
- Node.js 18+
- MongoDB Community Server or MongoDB Atlas

## Run locally

### 1. Backend
```bash
cd server
copy .env.example .env
npm install
npm run seed
npm run dev
```
On macOS/Linux use `cp .env.example .env` instead of `copy`.
Edit `server/.env` and set your MongoDB URI and a long JWT secret before running.

Backend: http://localhost:5000  
Health check: http://localhost:5000/api/health

Seeded demo login:
- Email: `student@webguard.dev`
- Password: `Student@123`

### 2. Frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Eight MongoDB models
1. User – student login account
2. UserProfile – profile information linked to User
3. SecurityCourse – course and learning path
4. SecurityModule – modules belonging to a course
5. VulnerabilityLab – safe lab activities linked to a module
6. LabAttempt – records a user's lab submission and result
7. SecurityFinding – findings linked to a lab attempt
8. LearningProgress – user's progress in a security course

## Safety design
The SQL injection and XSS activities are simulations. User input is evaluated against educational criteria and displayed as text; it is never executed as SQL, HTML, JavaScript, or a shell command. Do not deploy an intentionally vulnerable application on a public network.

## Useful API routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/courses`
- `GET /api/courses/:id`
- `POST /api/courses` (admin)
- `PUT /api/courses/:id` (admin)
- `DELETE /api/courses/:id` (admin)
- `GET /api/labs`
- `GET /api/labs/:id`
- `POST /api/labs/:id/attempt`
- `GET /api/progress/me`
- `GET /api/findings/me`
- `GET /api/profile/me`
- `PUT /api/profile/me`

The seeded account has the `admin` role so you can explore course CRUD. For a real deployment, change the demo password and review role assignment and security settings.
