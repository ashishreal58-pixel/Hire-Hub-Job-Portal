import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';

import connectDB from './config/db.js';
import User from './models/User.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
const server = http.createServer(app);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const frontendDistPath = path.resolve(
  __dirname,
  '../frontend/dist'
);

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (
      !origin ||
      allowedOrigins.length === 0 ||
      allowedOrigins.includes(origin)
    ) {
      return callback(null, true);
    }

    return callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true
};

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);

const io = new Server(server, {
  cors: corsOptions
});

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(payload.id).select('_id');

    if (!user) {
      return next(new Error('User not found'));
    }

    socket.userId = String(user._id);
    next();
  } catch {
    next(new Error('Invalid socket token'));
  }
});

io.on('connection', socket => {
  socket.join(`user:${socket.userId}`);
});

app.set('io', io);

// API routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'HireHub API'
  });
});

app.use('/api', routes);

// Serve React frontend
app.use(express.static(frontendDistPath));

// React Router fallback
app.get(/.*/, (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }

  res.sendFile(
    path.join(frontendDistPath, 'index.html'),
    err => {
      if (err) next(err);
    }
  );
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const port = process.env.PORT || 5000;

try {
  await connectDB();

  server.listen(port, '0.0.0.0', () => {
    console.log(`HireHub server listening on ${port}`);
  });
} catch (error) {
  console.error('Startup failed:', error);
  process.exit(1);
}
