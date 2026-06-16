// Middleware global penanganan error
const errorHandler = (err, req, res, next) => {
  // Jika error berasal dari validasi Joi
  if (err.isJoi || err.name === 'ValidationError') {
    return res.status(400).json({
      status: 'failed',
      message: err.message || 'Payload yang diberikan tidak valid'
    });
  }

  // Jika error berasal dari JWT
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      status: 'failed',
      message: 'Token tidak valid atau telah kedaluwarsa'
    });
  }

  console.error('❌ Internal Server Error:', err);
  return res.status(500).json({
    status: 'error',
    message: err.message || 'Terjadi kesalahan pada internal server'
  });
};

module.exports = errorHandler;