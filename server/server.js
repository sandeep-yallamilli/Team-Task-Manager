const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const path = require('path');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

const http = require('http');
const socketio = require('socket.io');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);
const io = socketio(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors({
  origin: true, // Allows any origin to reach the API for now to fix connection issues
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api', apiLimiter);

// Socket.io connection
const jwt = require('jsonwebtoken');

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) {
    return next(new Error('Authentication error: No token provided'));
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id; // set securely from token
    next();
  } catch (err) {
    return next(new Error('Authentication error: Invalid token'));
  }
});

io.on('connection', async (socket) => {
  console.log('New client connected:', socket.id, 'User:', socket.userId);

  // Automatically join user room based on authenticated userId
  if (socket.userId) {
    socket.join(`user:${socket.userId}`);

    // Set user as online in DB
    try {
      const User = require('./models/User');
      await User.findByIdAndUpdate(socket.userId, { status: 'online' });
      socket.broadcast.emit('userStatusChanged', { userId: socket.userId, status: 'online' });
    } catch (err) {
      console.error('Socket connect error:', err);
    }
  }

  // Deprecated client joinUser handling (kept for backward compatibility during transition if needed)
  socket.on('joinUser', (userId) => {
    // We already do this securely above, no-op or log
    console.log(`User ${socket.userId} attempted joinUser with ${userId}`);
  });

  socket.on('joinProject', (projectId) => {
    socket.join(projectId);
    console.log(`User ${socket.userId} joined project: ${projectId}`);
  });

  socket.on('disconnect', async () => {
    console.log('Client disconnected:', socket.id);
    if (socket.userId) {
      try {
        const User = require('./models/User');
        await User.findByIdAndUpdate(socket.userId, { status: 'offline' });
        io.emit('userStatusChanged', { userId: socket.userId, status: 'offline' });
      } catch (err) {
        console.error('Socket disconnect error:', err);
      }
    }
  });
});

// Make io accessible to our routes
app.set('io', io);

// Routes
app.get('/', (req, res) => {
  res.send('Team Task Manager API is running...');
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/activities', require('./routes/activities'));

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  // Set static folder
  app.use(express.static(path.join(__dirname, '../client/dist')));

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client', 'dist', 'index.html'));
  });
}

// Centralized error handler (must be after routes)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  console.log(`Uncaught Exception: ${err.message}`);
  process.exit(1);
});
