require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const apiRoutes = require('./routes/api');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/', apiRoutes);

// GLOBAL ERROR HANDLER MUTLAK REFIKASI JSON ANTI-HTML MUNTALAN EXPRESS
app.use((err, req, res, next) => {
  console.error('⚠️ Deteksi Sistem Crash Server:', err.message);
  
  // Jika rute unauthenticated terbentur oleh jwt-simple, paksa lempar status 401 JSON murni
  if (err.message && (err.message.includes('signature') || err.message.includes('token') || err.message.includes('jwt') || err.message.includes('no auth'))) {
    return res.status(401).json({
      status: 'failed',
      message: 'Unauthorized access. Token is invalid or missing.'
    });
  }

  return res.status(err.status || 400).json({
    status: 'failed',
    message: err.message || 'Bad Request Processing'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 API Server up and running on http://localhost:${PORT}`);
});

module.exports = app;