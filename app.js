const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const cookieParser = require('cookie-parser');
const config = require('./config/config');
const connectDB = require('./config/db');

// Initialize Express App
const app = express();

// Connect to MongoDB Database
connectDB();

// Middleware: Body Parsers & Cookie Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static Directory setup
app.use(express.static(path.join(__dirname, 'public')));

// EJS View Engine & Layout Setup
app.use(expressLayouts);
app.set('layout', 'layouts/layout');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const http = require('http');
const { Server } = require('socket.io');

const server = http.createServer(app);
const io = new Server(server);

// Attach Socket.IO instance to req object
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Socket.IO Connection Handler
io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const groupRoutes = require('./routes/groupRoutes');
const routeRoutes = require('./routes/routeRoutes');

// Initial Base Route (Test Page)
app.get('/', (req, res) => {
  res.render('index', { title: 'Family Guardian System' });
});

// Authentication, Dashboard, Group & Tracking Routes
app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/', groupRoutes);
app.use('/', routeRoutes);

// Start Server
server.listen(config.PORT, () => {
  console.log(`Server running in development mode on http://localhost:${config.PORT}`);
});

module.exports = { app, server, io };


