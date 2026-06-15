require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = async () => {
  const connect = require('./config/db');
  await connect();
};

const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const alertRoutes = require('./routes/alertRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const { errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Connect to Database
connectDB();

// Middlewares
app.use(cors({
  origin: '*', // Allow all origins for simplicity in testing/dev
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Core API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/complaints', complaintRoutes);
app.use('/api/v1/alerts', alertRoutes);
app.use('/api/v1/notices', noticeRoutes);

// Fallback Route for API healthcheck
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Hostel Guardian API is operational',
    version: '1.0.0',
  });
});

// Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
