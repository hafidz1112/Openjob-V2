const Joi = require('joi');

const errorHandling = (err, req, res, next) => {
  if (!err) return next();

  // Jika error bersumber dari kegagalan validasi input library Joi
  if (err.isJoi || err instanceof Joi.ValidationError) {
    return res.status(400).json({
      status: 'failed', 
      message: err.message,
    });
  }

  const statusCode = err.statusCode || 500;
  const statusMessage = statusCode >= 400 && statusCode < 500 ? 'failed' : 'error';

  return res.status(statusCode).json({
    status: statusMessage,
    message: err.message || 'Terjadi kesalahan pada server internal',
  });
};

module.exports = errorHandling;