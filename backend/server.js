import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import categoryRoutes from './routes/categoryRoutes.js';
import greetingCardRoutes from './routes/greetingCardRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing in environment variables.');
  process.exit(1);
}

const defaultOrigins = [
  'http://localhost:5173',
  'https://frontend-ten-pi-44.vercel.app',
  'https://greetings-app-orcin.vercel.app',
  'https://greetings-app-git-main-arpita-chaudhary.vercel.app',
];

const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((item) => item.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));
const isAllowedVercelPreview = (origin) =>
  /^https:\/\/greetings-[a-z0-9-]+\.vercel\.app$/.test(origin);

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (
        allowedOrigins.includes(normalizedOrigin) ||
        isAllowedVercelPreview(normalizedOrigin)
      ) {
        return callback(null, true);
      }
      const corsError = new Error('CORS policy: Origin not allowed');
      corsError.statusCode = 403;
      return callback(corsError);
    },
  })
);
app.use(express.json());

// Health check routes
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'WarmWishes Greetings API is running.',
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'OK',
  });
});

// API Routes
app.use('/api/categories', categoryRoutes);
app.use('/api/cards', greetingCardRoutes);
app.use('/api/users', userRoutes);

// 404 & Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB, then start Express server
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
