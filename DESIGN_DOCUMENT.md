# HireHub – Design Document

## Objective
HireHub is a recruitment platform where recruiters publish jobs and manage applicants, candidates apply and track progress, and administrators oversee platform users.

## Roles and permissions
| Feature | Candidate | Recruiter | Admin |
|---|---|---|---|
| Browse/search jobs | Yes | Yes | Yes |
| Apply to jobs | Yes | No | No |
| Edit own profile | Yes | Yes | Yes |
| Manage own job listings | No | Yes | Yes |
| View applications | Own | Own jobs | All |
| Change application status | No | Own jobs | All |
| Recruiter analytics | No | Own jobs | All |
| Manage user roles | No | No | Yes |

## Architecture
The React client calls an Express REST API. Express uses Mongoose to store records in MongoDB. Socket.IO authenticates connections using JWT and places each user in a private `user:<id>` room. When an application status changes, the server saves a Notification record and emits `notification:new` to the candidate's room.

## Main collections
- **User:** name, unique email, bcrypt password hash, role, profile (phone, location, skills, resume URL/text, bio).
- **Job:** title, company, location, type, description, requirements, salary range, active flag, recruiter reference.
- **Application:** job reference, candidate reference, cover letter, status, status history. Compound unique index `{ job: 1, candidate: 1 }` prevents duplicate applications.
- **Notification:** recipient, application/job references, message, read timestamp.

## Application lifecycle
1. Candidate submits an application to an active job.
2. The database unique index prevents a second application by the same candidate to that job.
3. Recruiter views applications for their own job.
4. Recruiter changes status to shortlisted, rejected, or hired.
5. Server stores the new status and history, creates a persistent notification, and emits a live Socket.IO event.
6. Candidate can retrieve notifications later, even if they were offline.

## Security
Passwords are bcrypt-hashed. JWT protects REST and Socket.IO. Role middleware restricts privileged routes. Recruiters can only manage their own jobs and applicants. Public registration cannot create admins. Helmet, rate limiting, JSON size limits and CORS allow-list are configured. Secrets are stored in environment variables.

## Deployment
- Frontend: Vercel, Vite output `dist`
- Backend: Render Web Service, root `backend`, start command `npm start`
- Database: MongoDB Atlas
- Configure `VITE_API_URL`, `VITE_SOCKET_URL`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`.

## Scaling
For multiple backend instances, add a shared Socket.IO adapter (for example Redis). Use object storage for uploaded resume files and store their URLs in the user profile.
