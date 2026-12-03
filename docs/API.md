# AlumSetu API Contract

This file is the single source of truth for how the frontend and backend talk to each other.
Frontend and backend must both follow it exactly. If an endpoint needs to change, change this file in the same pull request.

- **Base URL (local):** `http://localhost:5050/api`
- **Base URL (production):** set in `client/.env` as `VITE_API_URL`
- **Format:** JSON in, JSON out (except file upload, which is `multipart/form-data`)
- **Owner column:** who writes the backend code for that endpoint

---

## 1. Conventions

### Authentication
Protected endpoints need this header:
```
Authorization: Bearer <token>
```
**Development only (until `feat/auth-jwt` is merged):** when `NODE_ENV` is not `production`, the header `X-Dev-User-Id: <user uuid>` makes a request act as that user. The automated tests use it. It is ignored in production.

The token is a JWT returned by register/login. Payload: `{ "id": "<uuid>", "role": "student|alumni|admin" }`, expiry 7 days.

### Error format (every error, every endpoint)
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Email is required", "details": [] } }
```

| HTTP | code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Body or query fails Zod validation (`details` lists the fields) |
| 401 | `UNAUTHORIZED` | Missing, invalid or expired token; wrong password |
| 403 | `FORBIDDEN` | Logged in, but role or ownership not allowed (also: unverified alumni, suspended user) |
| 404 | `NOT_FOUND` | Record does not exist |
| 409 | `CONFLICT` | Duplicate (email taken, already applied, already registered, active request exists) |
| 422 | `CONTENT_BLOCKED` | Moderation filter rejected the text |
| 429 | `TOO_MANY_REQUESTS` | Rate limit reached (see below) |
| 500 | `INTERNAL_ERROR` | Anything unexpected (message is generic; details go to the logs only) |

### Rate limits
| Applies to | Limit | Counted per |
|---|---|---|
| Every endpoint except `/health` | 300 requests per minute | Logged-in user, or IP if not logged in |
| `POST /auth/login` | 30 attempts per minute | IP |
| `POST /auth/login`, failed only | 10 per 5 minutes | IP and email |
| `POST /auth/register` | 20 sign-ups per 10 minutes | IP |

Responses carry `RateLimit-*` headers, and a 429 also has `Retry-After` (seconds). Code: `server/src/middleware/rateLimit.js`.

### Pagination
List endpoints accept `?page=1&limit=20` (max `limit` 50) and return:
```json
{ "items": [], "page": 1, "limit": 20, "total": 134 }
```

### Search
- Every `search` parameter (`/alumni`, `/posts`, `/jobs`, `/skills`) is a case-insensitive "contains" match, so `search=info` finds "Infosys".
- These searches are backed by trigram indexes (`pg_trgm`), so they stay fast as the data grows. See `docs/DB-TUNING.md`.

### Rules for every response
- Never return `password_hash`.
- Dates are ISO strings (`2026-11-20T10:00:00.000Z`).
- IDs: users are UUID strings; everything else is an integer.

---

## 2. Shared objects

**User**
```json
{ "id": "uuid", "email": "a@b.com", "full_name": "Asha Rao", "role": "student", "status": "active", "created_at": "..." }
```

**AlumniCard** (used in directory, matches, profile view)
```json
{
  "user_id": "uuid",
  "full_name": "Rahul Meena",
  "institution": { "id": 3, "name": "Govt. Engineering College, Ajmer" },
  "branch": "CSE",
  "graduation_year": 2021,
  "current_company": "Infosys",
  "job_title": "Data Engineer",
  "industry": "IT Services",
  "location": "Jaipur",
  "is_verified": true,
  "available_for_mentoring": true,
  "skills": [{ "id": 4, "name": "Python" }]
}
```

---

## 3. Endpoints

### Health
| Method | Path | Auth | Owner |
|---|---|---|---|
| GET | `/health` | none | done |

### Auth: owner Dhanishtha
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| POST | `/auth/register` | none | `{ email, password (min 8), full_name, role: "student" \| "alumni" }` | `201 { token, user }` |
| POST | `/auth/login` | none | `{ email, password }` | `{ token, user }` |
| GET | `/auth/me` | any | | `{ user }` |

- Admin accounts cannot self-register; they are created by seed script.
- New accounts get `status: "active"`. Alumni start with `is_verified: false` until an admin approves them.
- Suspended users get `403` on login.

### Profiles: owner Ashmita
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| GET | `/profiles/me` | any | | `{ user, profile, skills }` |
| PUT | `/profiles/me` | student, alumni | see below | `{ user, profile, skills }` |
| GET | `/profiles/:userId` | any | | `{ user, profile, skills }` (no email or phone unless it's you or admin) |

PUT body for a **student**:
```json
{ "full_name": "...", "institution_id": 3, "branch": "CSE", "enrollment_year": 2024,
  "expected_grad_year": 2028, "career_goal": "data engineer", "target_industry": "Fintech",
  "interests": ["Open source", "Startups & entrepreneurship"], "bio": "...", "skill_ids": [1, 4, 9] }
```
PUT body for an **alumnus**:
```json
{ "full_name": "...", "institution_id": 3, "branch": "CSE", "graduation_year": 2021,
  "current_company": "Infosys", "job_title": "Data Engineer", "industry": "IT Services",
  "location": "Jaipur", "linkedin_url": "https://...", "available_for_mentoring": true, "skill_ids": [4, 9],
  "employment_status": "employed", "bio": "...", "achievements": "...", "phone": "+91 98290 12345",
  "interests": ["Data science & analytics", "Cloud & DevOps"] }
```
`PUT` creates the profile if it does not exist yet (upsert). `is_verified` can never be set here.
- `employment_status` (optional): `employed`, `self_employed`, `higher_studies`, `seeking` or `other`.
- `phone` (optional) is a private contact detail: only the alumnus and admins ever get it back.
- `interests` (optional, up to 8): names from the fixed list in `GET /profile-options`. Anything else is `400`. Leaving it out saves an empty list.
- `target_industry` (students, optional): the industry they want to work in. Used for matching.
- Every text field (name, branch, career goal, target industry, bio, company, job title, industry, location, achievements) goes through the moderation filter. Blocked text returns `422 CONTENT_BLOCKED` and nothing is saved. Names are also checked at sign-up.

### Lookups: owner Ashmita
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| GET | `/institutions` | none | | `[ { id, name, city, district } ]` |
| GET | `/profile-options` | none | | `{ interests: [...], industries: [...] }`: the fixed interests list and industry suggestions |
| GET | `/skills?search=py` | none | | `[ { id, name } ]` |
| POST | `/skills` | any | `{ name }` | `201 { skill }` (returns the existing one if the name already exists) |

### Alumni directory: owner Ashmita
| Method | Path | Auth | Returns |
|---|---|---|---|
| GET | `/alumni` | any | paginated `AlumniCard` list |
| GET | `/alumni/:userId` | any | `AlumniCard` + `linkedin_url`, `employment_status`, `bio`, `achievements` (never `phone`) |

Query filters for `GET /alumni` (all optional, combine freely):
`search` (name, company or job title), `institution_id`, `branch`, `graduation_year`, `company`, `skill_id`, `verified=true`, `mentoring=true`, `sort=name|graduation_year`, `page`, `limit`.

### AI mentor matching: owner Ashmita
| Method | Path | Auth | Returns |
|---|---|---|---|
| GET | `/matches?limit=5` | student | list below |

```json
[
  {
    "alumni": { "...AlumniCard": "..." },
    "score": 0.58,
    "breakdown": { "skill_overlap": 0.4, "interest_overlap": 0.5, "goal_similarity": 0.8, "same_industry": 1, "same_branch": 1 },
    "shared_skills": ["SQL", "Python"],
    "shared_interests": ["Open source"],
    "reasons": ["2 shared skills: SQL, Python", "1 shared interest: Open source", "Similar career path",
                "Works in your target industry (IT Services)", "Same branch (CSE)"]
  }
]
```
- `score = 0.4 × skill_overlap + 0.2 × interest_overlap + 0.2 × goal_similarity + 0.1 × same_industry + 0.1 × same_branch`, between 0 and 1.
- `skill_overlap` and `interest_overlap` are Jaccard similarities. `same_industry` is 1 when the student's `target_industry` equals the alumnus's `industry` (ignoring case).
- Students with no skills, interests, career goal or target industry get `[]` with `200`. The UI shows "complete your profile".
- Only verified alumni of the **student's own college** who are open to mentoring are considered.
- Only matches with at least one reason are returned. `limit` defaults to 5 (max 10).
- Goal similarity compares the student's `career_goal` with the alumnus's `job_title` and `industry`.

### Mentorship: owner Ashmita
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| POST | `/mentorship` | student | `{ alumni_id, message }` | `201 { request }` |
| GET | `/mentorship?status=pending` | student, alumni | | requests I sent (student) or received (alumni), each with the other person's name |
| PATCH | `/mentorship/:id` | see rules | `{ status }` | `{ request }` |

Each item returned by `GET /mentorship` (and the `request` in POST/PATCH responses):
```json
{ "id": 12, "student_id": "uuid", "alumni_id": "uuid", "message": "...", "match_score": 0.58,
  "status": "pending", "created_at": "...", "responded_at": null,
  "other_user": { "id": "uuid", "full_name": "Rahul Meena" } }
```
`other_user` is the alumnus when a student asks, and the student when an alumnus asks.

Rules:
- Target must be a verified alumnus available for mentoring, otherwise `403`.
- Target must be from the **student's own college**, otherwise `403`. A student without a profile gets `400`.
- `409` if a `pending` or `accepted` request already exists between the same pair.
- `match_score` is calculated by the server, not sent by the client.
- Only the receiving alumnus can set `accepted` / `declined` (from `pending`).
- Either side can set `completed` (from `accepted`).

### Forum: owner Ashmita (moderation filter: Dhanishtha)
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| GET | `/posts?category=&search=` | any | | paginated posts `{ id, title, body, category, author: { id, full_name, role }, comment_count, created_at }` |
| POST | `/posts` | any | `{ title, body, category }` | `201 { post }` |
| GET | `/posts/:id` | any | | `{ post, comments: [...] }` |
| PATCH | `/posts/:id` | author | `{ title?, body?, category? }` | `{ post }` |
| DELETE | `/posts/:id` | author, admin | | `204` |
| POST | `/posts/:id/comments` | any | `{ body }` | `201 { comment }` |
| DELETE | `/comments/:id` | author, admin | | `204` |

Each comment in `GET /posts/:id` (and the `comment` in the POST response):
```json
{ "id": 7, "post_id": 3, "body": "...", "author": { "id": "uuid", "full_name": "Asha Rao", "role": "student" }, "created_at": "..." }
```

- `category` is one of `general`, `careers`, `academics`, `placements`.
- Text goes through the moderation filter first; a blocked post returns `422 CONTENT_BLOCKED`.
- Posts and comments with `is_flagged = true` are hidden from everyone except admins.

### Reports and moderation: owner Dhanishtha
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| POST | `/reports` | any | `{ post_id \| comment_id, reason }` | `201 { report }` |
| GET | `/admin/reports?status=pending` | admin | | paginated reports with the reported text |
| PATCH | `/admin/reports/:id` | admin | `{ status: "approved" \| "rejected" }` | `{ report }` |

`approved` means the report is valid, so the post or comment gets `is_flagged = true` (hidden). `rejected` leaves it visible.
- Send exactly one of `post_id` or `comment_id`; `reason` is 3–200 characters (`400` otherwise).
- `400` for reporting your own content; `404` if the item does not exist or is already hidden; `409` if you already have a pending report on it.
- `PATCH` only works on `pending` reports (`409` otherwise).
- Each item from `GET /admin/reports`: `{ id, reason, status, created_at, reporter: { id, full_name }, target: { type: "post" | "comment", id, post_id, title, body, is_flagged, author: { id, full_name } } }` (`title` is `null` for comments).
- The moderation filter blocks abusive words (English and Hinglish, including look-alike spellings such as `sh1t`) and posts with more than 5 links. The list is in `server/src/data/blockedWords.js`.

### Events: owner Ashmita
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| GET | `/events?when=upcoming\|past&type=` | any | | paginated events with `registered_count` |
| POST | `/events` | verified alumni, admin | `{ title, description, type, mode, venue_or_link, start_time }` | `201 { event }` |
| GET | `/events/:id` | any | | `{ event, registered_count, is_registered }` |
| PATCH | `/events/:id` | organizer, admin | any event field | `{ event }` |
| DELETE | `/events/:id` | organizer, admin | | `204` |
| POST | `/events/:id/register` | student, alumni | | `201 { registered: true }` |
| GET | `/events/:id/registrations` | organizer, admin | | `[ { user, registered_at, attended } ]` |
| GET | `/me/registrations` | any | | events I registered for, each with `registered_at` |

- `type`: `meetup`, `webinar`, `panel`, `career_session`. `mode`: `online`, `offline`.
- `409` if already registered or the event is full; `400` if the event is in the past.
- Every event includes `organizer: { id, full_name, role }`. Lists also include `registered_count`.
- Registration locks the event row in a transaction, so the last seat cannot be taken twice.
- Each item from `GET /events/:id/registrations`: `{ user: { id, full_name, email, role }, registered_at, attended }`.

### Jobs and applications: owner Ashmita
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| GET | `/jobs?type=&search=&location=` | any | | paginated jobs with poster name |
| POST | `/jobs` | verified alumni | `{ title, company, type, location, description, deadline }` | `201 { job }` |
| GET | `/jobs/:id` | any | | `{ job, has_applied }` |
| DELETE | `/jobs/:id` | poster, admin | | `204` |
| POST | `/jobs/:id/apply` | student | `{ resume_url? }` | `201 { application }` |
| GET | `/jobs/:id/applications` | poster | | applications with student name |
| GET | `/applications/my` | student | | my applications with job title and status |
| PATCH | `/applications/:id` | job poster | `{ status: "shortlisted" \| "rejected" \| "selected" }` | `{ application }` |

- `type`: `job`, `internship`, `referral`.
- `409` if already applied; `400` if past `deadline`.
- Every job includes `posted_by: { id, full_name }` and `is_open` (deadline not passed).
- `GET /jobs` hides closed jobs unless `?include_closed=true`. `deadline` is a date `YYYY-MM-DD`.
- Each item from `GET /jobs/:id/applications`: `{ id, resume_url, status, applied_at, student: { id, full_name, email } }`.
- Each item from `GET /applications/my`: `{ id, resume_url, status, applied_at, job: { id, title, company, type, deadline } }`.
- `PATCH /applications/:id` by anyone except the poster returns `404`.

### File upload: owner Dhanishtha
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| POST | `/uploads` | any | multipart: `file`, `kind: "verification" \| "resume"` | `201 { url }` |

PDF, JPG or PNG only, max 5 MB. Stored on Cloudinary; verification files are uploaded as private (authenticated) assets and admins get a time-limited signed link.
- `kind: "verification"` is for alumni only; `kind: "resume"` is for students only (`403` otherwise).
- The file type is checked from the file's content, not its name. A renamed file is rejected with `400`.
- `400` if the file is missing or larger than 5 MB.

### Alumni verification: owner Dhanishtha
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| POST | `/verification` | alumni | `{ document_url }` | `201 { request }` |
| GET | `/verification/me` | alumni | | latest request or `null` |
| GET | `/admin/verifications?status=pending` | admin | | paginated requests with alumni name and a signed document link |
| PATCH | `/admin/verifications/:id` | admin | `{ status: "approved" \| "rejected", remarks? }` | `{ request }` |

`approved` sets `alumni_profiles.is_verified = true`. A rejected alumnus can submit again.
- Each item from `GET /admin/verifications`: `{ id, status, remarks, submitted_at, reviewed_at, reviewed_by_name, alumnus: { id, full_name, email }, profile: { institution, branch, graduation_year, current_company, job_title }, document_link }`. `document_link` is a signed Cloudinary link valid for 10 minutes (`null` if uploads aren't configured); the private file URL itself is never sent.
- `PATCH` needs `remarks` when rejecting (`400` otherwise), and only works on `pending` requests (`409`).
- `document_url` must be a private file returned by `POST /uploads` with `kind: "verification"` (`400` otherwise).
- `400` if the alumnus has no profile yet; `409` if a request is already pending or the alumnus is already verified.
- `GET /verification/me` returns `{ id, user_id, document_url, status, remarks, submitted_at, reviewed_at }` or `null`.

### Admin: owner Dhanishtha
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| GET | `/admin/stats` | admin | | `{ students, alumni, verified_alumni, pending_verifications, pending_reports, mentorships, events, jobs }` |
| GET | `/admin/users?role=&status=&search=` | admin | | paginated users |
| PATCH | `/admin/users/:id` | admin | `{ status: "active" \| "suspended" }` | `{ user }` |

- Each item from `GET /admin/users`: `{ id, email, full_name, role, status, created_at, is_verified }` (`is_verified` is `null` for non-alumni).
- An admin cannot change their own status (`400`) or suspend another admin (`403`). Suspension takes effect immediately, because every request re-checks the account status.

**Alumni database** (the department's central alumni record)

| Method | Path | Auth | Returns |
|---|---|---|---|
| GET | `/admin/alumni?search=&institution_id=&branch=&graduation_year=&employment_status=&verified=` | admin | paginated alumni + `by_employment` |

- Each item: `{ user_id, full_name, email, phone, status, created_at, institution, city, district, branch, graduation_year, employment_status, current_company, job_title, industry, location, linkedin_url, achievements, is_verified, available_for_mentoring, skills }` (`skills` is a comma-separated string).
- `employment_status` filter: one of the profile values, or `unknown` for alumni who haven't said. `verified`: `yes` or `no`.
- `by_employment`: count per employment status for the same filters (the employment filter itself is ignored), e.g. `{ "employed": 41, "higher_studies": 6, "unknown": 3 }`.

---

## 4. Permission summary

| Action | Student | Alumni (unverified) | Alumni (verified) | Admin |
|---|---|---|---|---|
| Browse directory, forum, events, jobs | yes | yes | yes | yes |
| Get mentor matches, request mentorship, apply to jobs | yes | no | no | no |
| Accept mentees, post jobs, create events | no | no | yes | events only |
| Post and comment in forum, report content | yes | yes | yes | yes |
| Verify alumni, review reports, manage users | no | no | no | yes |
