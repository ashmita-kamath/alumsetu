# AlumSetu

**A bridge between students and alumni of technical institutions in Rajasthan.**

AlumSetu is a web platform where current students connect with verified alumni of their own college for mentorship, career guidance, academic support, events and placement help, backed by a central alumni database and AI-suggested mentor matches.

> Capstone project for **Advanced Programming (AP)** and **Data Engineering (DE)**, Newton School of Technology.
> Problem statement: SIH 2024, **SIH1633**, *Intelligent platform to Interconnect Alumni and Student for Technical Education Department, Govt. of Rajasthan* (Center for Electronic Governance).

## Live

| | Link |
|---|---|
| Website | https://alumsetu.vercel.app |
| API | [Health check](https://alumsetu-api.onrender.com/api/health) · base URL `https://alumsetu-api.onrender.com/api` (every endpoint is listed in [`docs/API.md`](docs/API.md)) |

Demo accounts (student, verified alumni, admin) are listed in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md); the password is shared with evaluators on request.
The API runs on Render's free plan, so the first request after a quiet period takes about a minute.

Check the live server end to end (from `server/`):
```
API_URL=https://alumsetu-api.onrender.com/api SITE_URL=https://alumsetu.vercel.app DEMO_PASSWORD='...' npm run smoke-test
```

---

## Features

| Feature | Description |
|---|---|
| Role-based login | Student, Alumni and Admin accounts (JWT) |
| Central alumni database | Employment status, contact details, achievements, areas of expertise; admins search and filter it |
| Profiles | Education, batch, company, skills, interests, career goal, target industry |
| Alumni directory | Opens on your own college; search by college, branch, batch, company, skill |
| AI mentor matching | Suggests alumni from your college with similar skills, interests, career path and industry, with the reasons |
| Mentorship programs | Request, accept or decline, and track status; only with verified alumni of your own college |
| Discussion forums | Posts and comments with auto-moderation and reporting |
| Career guidance sessions | Sessions hosted by alumni, plus career questions answered in the forum |
| Placement assistance | Alumni post jobs and referrals, students apply |
| Academic support | Subject, lab and project questions answered by seniors |
| Interaction events | Alumni meetups, online webinars, panel discussions, with registration |
| Verified alumni | Alumni upload proof (degree or ID) and an admin approves it before they can mentor, post jobs or host events |
| Content filtering | Blocks abusive text in forum posts, comments, profiles and names; users can report posts and comments to an admin review queue |
| Admin panel | Alumni verification, user management, reports queue, alumni database and platform statistics |

**End goal:** a responsive website, deployed live on the cloud.

## Tech Stack

- **Frontend:** React (Vite), React Router, Tailwind CSS
- **Backend:** Node.js, Express, JWT, bcrypt, Zod, Winston
- **Database:** PostgreSQL (hosted on Neon)
- **Hosting:** Vercel (client), Render (server), Neon (database), Cloudinary (file uploads)

Full justification: [`docs/STAGE1.md`](docs/STAGE1.md)

- API contract: [`docs/API.md`](docs/API.md)
- Deployment: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) · [`docs/DEPLOY-SERVER.md`](docs/DEPLOY-SERVER.md)
- Database tuning: [`docs/DB-TUNING.md`](docs/DB-TUNING.md)

## AI Mentor Matching

Each student is matched only with verified alumni of their own college who are open to mentoring. Every candidate gets a score from 0 to 1:

```
score = 0.4 × skill overlap + 0.2 × interest overlap + 0.2 × career-goal similarity + 0.1 × industry match + 0.1 × same branch
```

- Skill and interest overlap use Jaccard similarity (shared items ÷ all items).
- Career-goal similarity uses TF-IDF and cosine similarity (NLP) between the student's career goal and the alumnus's job title and industry.
- The top matches are shown with their reasons, for example "2 shared interests".

Code: [`server/src/services/matching/`](server/src/services/matching/)

## Database

15 tables in PostgreSQL, normalised to 3NF.

**Overview** (blue = users and profiles, orange = mentorship and forum, green = events and jobs)

![ER Overview](docs/er/er-overview.png)

**Module 1: Users and profiles**

![Users and profiles](docs/er/er-users-profiles.png)

**Module 2: Mentorship and forum**

![Mentorship and forum](docs/er/er-mentorship-forum.png)

**Module 3: Events and jobs**

![Events and jobs](docs/er/er-events-jobs.png)

- Full diagram (all tables and columns): [`docs/er-diagram.png`](docs/er-diagram.png) · [SVG](docs/er-diagram.svg)
- SQL schema: [`database/schema.sql`](database/schema.sql)
- Diagram generator (Graphviz): [`docs/er/generate_er.py`](docs/er/generate_er.py)
- Mermaid source: [`docs/er-diagram.mmd`](docs/er-diagram.mmd)

## Project Structure

```
alumsetu/
├── client/                 React frontend (Vite + Tailwind)
│   └── src/
│       ├── components/     UI kit (ui/) and feature components
│       ├── context/        Auth and toast state
│       ├── hooks/          useApi, useAdminList, useCanPost
│       ├── layouts/        Page shell (navbar + footer)
│       ├── pages/          One file per screen (admin/, events/, forum/, guidance/, jobs/ ...)
│       ├── routes/         App routes and role-based ProtectedRoute
│       ├── services/       api.js (fetch wrapper, uploads)
│       └── utils/          Date formatting
├── server/                 Express backend
│   ├── src/
│   │   ├── routes/         URL → middleware → controller
│   │   ├── controllers/    Read the request, call a service, send the response
│   │   ├── services/       Business rules and SQL
│   │   ├── validators/     Zod schemas for body, query and params
│   │   ├── middleware/     Auth, validation, file upload, errors
│   │   ├── config/         Database connection, CORS, env checks
│   │   ├── data/           Blocked-word list, profile options (interests, industries)
│   │   ├── scripts/        create-admin, create-demo-users, db-check, smoke-test
│   │   └── utils/          Errors, JWT, logger
│   └── tests/              node:test + Supertest
├── database/
│   ├── schema.sql          PostgreSQL schema
│   ├── seed.sql            Colleges and skills
│   ├── migrations/         Changes for an existing database (002–006)
│   └── sample-*.sql        Demo data (development only)
└── docs/
    ├── STAGE1.md           Problem, features, architecture, stack
    ├── API.md              Every endpoint with examples
    ├── DEPLOYMENT.md       Live links, demo accounts, smoke test
    ├── DEPLOY-SERVER.md    Render setup
    ├── DB-TUNING.md        Indexes and query benchmarks
    ├── viva-qna.md         Likely review questions
    ├── er-diagram.*        Full ER diagram (png, svg, mermaid)
    └── er/                 Overview + module ER diagrams
```

## Getting Started

**Prerequisites:** Node.js 18+, a free Neon PostgreSQL database, a free Cloudinary account.

Backend:
```bash
cd server
npm install
cp .env.example .env
npm run dev
```
Then open http://localhost:5050/api/health

Frontend (in a second terminal):
```bash
cd client
npm install
npm run dev
```
Then open http://localhost:5173

Database: open the Neon SQL editor and run, in order: `database/schema.sql`, `database/seed.sql`, and (for development only) `database/sample-data.sql`, `database/sample-students.sql`, `database/sample-content.sql` and `database/sample-interests.sql`.

An existing database only needs the files in `database/migrations/`, in number order (all are safe to run more than once).

Check the connection with `npm run db:check` inside `server/`.

Run the automated tests with `npm test` inside `server/` (148 tests). The integration tests need `DATABASE_URL` in `server/.env`; they create temporary users with `@test.alumsetu.dev` emails and delete everything they create when they finish.

Protected endpoints need `Authorization: Bearer <token>` from `POST /api/auth/login`. For quick local testing you can instead send `X-Dev-User-Id: <user uuid>`; this is ignored when `NODE_ENV` is `production`. Create the first admin with `npm run create-admin` inside `server/`.

## Team

| Member | Role |
|---|---|
| Ashmita Kamath | Team lead · backend · database · AI matching |
| Siddhanth S Shiraguppi | Frontend · UI/UX |
| Dhanishtha | Auth and admin · moderation · deployment · docs |

## Milestones

- [x] **Stage 1 (13–24 Oct):** ideation, architecture, ER diagram, repo
- [x] Auth and profiles
- [x] Directory, mentorship, AI matching
- [x] Forum, events, jobs, admin panel
- [x] Problem statement alignment: alumni record, career guidance, academic support, own-college connections, interest and industry matching
- [x] API deployed on Render, database on Neon, private uploads on Cloudinary (smoke test: 17/17)
- [x] Website on Vercel: https://alumsetu.vercel.app
- [ ] **Stage 2 (26 Nov – 4 Dec):** integration, presentation

## Credits and Attribution

- Problem statement: Smart India Hackathon 2024 (Govt. of Rajasthan)
- Libraries: React, Vite, Express, pg, jsonwebtoken, bcrypt, express-rate-limit, Zod, Winston, Morgan, Tailwind CSS, Cloudinary SDK
- Diagrams: Graphviz, Mermaid
- AI tools: Claude (Anthropic) was used as a coding and documentation assistant. All changes were reviewed by the team through pull requests.

## License

MIT
