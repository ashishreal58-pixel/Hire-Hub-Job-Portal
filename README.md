# HireHub – Job Portal

A full-stack job portal with Candidate, Recruiter and Admin roles, JWT authentication, MongoDB, and real-time application-status notifications.

## Stack
- Backend: Node.js 20+, Express, Mongoose, bcryptjs, JSON Web Token, Socket.IO
- Frontend: React, Vite, React Router, Context API, Fetch API, socket.io-client
- Deployment: Vercel (frontend), Render (backend), MongoDB Atlas (database)

## Local setup
1. Create a MongoDB database (MongoDB Atlas or local MongoDB).
2. Backend:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```
3. Frontend in another terminal:
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173`.

## Backend environment (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/hirehub
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_NAME=HireHub Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeThisPassword123!
```

## Frontend environment (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Create the first admin
Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in backend `.env`, then run:
```bash
cd backend
npm run seed:admin
```
Public registration only permits candidate/recruiter roles.

## Deploy

### MongoDB Atlas
Create a cluster and database user, configure network access for your backend host, and copy the connection string.

### Render backend
Create a Web Service from this repository:
- Root Directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV=production`.
- `CLIENT_URL` must be the exact deployed Vercel origin, without a trailing slash.

### Vercel frontend
Import the repository:
- Root Directory: `frontend`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api`
- Set `VITE_SOCKET_URL=https://YOUR-RENDER-SERVICE.onrender.com`

After deploying Vercel, update Render's `CLIENT_URL` to the final Vercel URL and redeploy the backend.

## API routes
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `PUT /api/users/profile`
- `GET /api/jobs`, `GET /api/jobs/:id`, `POST /api/jobs`, `PUT /api/jobs/:id`, `DELETE /api/jobs/:id`
- `POST /api/applications/:jobId`, `GET /api/applications/mine`
- `GET /api/applications/job/:jobId`, `PATCH /api/applications/:id/status`
- `GET /api/notifications`, `PATCH /api/notifications/read`
- `GET /api/dashboard/recruiter`
- `GET /api/admin/overview`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`

## Notes
- Never commit `.env` or publish your JWT secret.
- Notifications are saved in MongoDB and emitted live over authenticated Socket.IO.
- For multiple backend instances, configure a shared Socket.IO adapter such as Redis.
- Free hosting may sleep when idle; the first request can take longer.
