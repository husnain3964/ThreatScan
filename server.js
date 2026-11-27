const express = require('express');
const cors = require('cors');
const path = require('path');
const scanRoutes = require('./src/routes/scanRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api', scanRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start Server
app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🛡️  Security Scanner Backend is running!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`🔌 Scan API: POST http://localhost:${PORT}/api/scan`);
  console.log(`===============================================`);
});

