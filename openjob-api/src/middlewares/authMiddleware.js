const jwt = require('jwt-simple');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      status: 'failed', 
      message: 'Access denied. Token missing.' 
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.decode(token, process.env.ACCESS_TOKEN_KEY || 'SecretAccess');
    req.user = decoded; // Menyimpan objek user yang diderivasi dari token JWT
    next();
  } catch (error) {
    return res.status(401).json({ 
      status: 'failed', 
      message: 'Invalid or expired token.' 
    });
  }
};

module.exports = verifyToken;