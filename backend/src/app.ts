import express from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import healthRoutes from './routes/health.routes';
import adminRoutes from './routes/admin.routes';
import matchRoutes from './routes/match.routes';
import fanbaseRoutes from './routes/fanbase.routes';
import authRoutes from './routes/auth.routes';
import postsRoutes from './routes/posts.routes';
import usersRoutes from './routes/users.routes';
import contactRoutes from './routes/contact.routes';
import uploadRoutes from './routes/upload.routes';
import stadiumRoutes from './routes/stadium.routes';
import { LOCAL_UPLOAD_DIR } from './controllers/upload.controller';

const app = express();

// 1. Request logging — goes first so all requests are logged
app.use(morgan('dev'));

// 2. Security headers — helmet sets Content-Security-Policy, X-Frame-Options, etc.
app.use(helmet());

// 3. CORS — only allow requests from our frontend URL
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// 4. Parse JSON request bodies
app.use(express.json());

// 5. Parse httpOnly cookies — required to read req.cookies.token in auth middleware
app.use(cookieParser());

// 6. Rate limiting — max 100 requests per 15 minutes per IP
// This protects against brute force and scraping
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Serve locally saved photo uploads (only used when Azure Blob Storage is not configured)
app.use('/uploads', express.static(LOCAL_UPLOAD_DIR));

// Routes
app.use('/api', healthRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/fanbase', fanbaseRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/stadiums', stadiumRoutes);

export default app;
