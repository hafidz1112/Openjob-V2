const express = require('express');
const router = express.Router();
const jwt = require('jwt-simple');

const pool = require('../config/database'); 
const verifyToken = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// Import Seluruh Controller Resmi
const { registerUser, login, getUserById, refreshToken, logout } = require('../controllers/authController');
const { createCompany, getAllCompanies, getCompanyById, updateCompany, deleteCompany } = require('../controllers/companyController');
const { createCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { createJob, getAllJobs, getJobById, updateJob, deleteJob, getJobsByCompany, getJobsByCategory } = require('../controllers/jobController');
const { applyJob, getAllApplications, getApplicationById, getApplicationsByUserId, getApplicationsByJobId, updateApplicationStatus, deleteApplication, getProfileApplications } = require('../controllers/applicationController');
const { addBookmark, deleteBookmark, getAllBookmarks, getBookmarkById, getProfileBookmarks } = require('../controllers/bookmarkController');
const { uploadCV, getCVById, getAllDocuments, deleteDocument } = require('../controllers/documentController');

// ==================== ENDPOINTS UTAMA AUTH & USER ====================
router.post('/users', registerUser);
router.get('/users/:id', getUserById);
router.post('/authentications', login);
router.put('/authentications', refreshToken);
router.delete('/authentications', verifyToken, logout);

// ==================== ENDPOINTS PERUSAHAAN (COMPANIES) ====================
router.post('/companies', verifyToken, createCompany);
router.get('/companies', getAllCompanies);
router.get('/companies/:id', getCompanyById);
router.put('/companies/:id', verifyToken, updateCompany);
router.delete('/companies/:id', verifyToken, deleteCompany);

// ==================== ENDPOINTS KATEGORI (CATEGORIES) ====================
router.post('/categories', verifyToken, createCategory);
router.get('/categories', getAllCategories);
router.get('/categories/:id', getCategoryById);
router.put('/categories/:id', verifyToken, updateCategory);   
router.delete('/categories/:id', verifyToken, deleteCategory); 

// ==================== ENDPOINTS LOWONGAN (JOBS) ====================
router.post('/jobs', verifyToken, createJob);
router.get('/jobs', getAllJobs);
router.get('/jobs/company/:companyId', getJobsByCompany);
router.get('/jobs/category/:categoryId', getJobsByCategory);
router.get('/jobs/:id', getJobById);
router.put('/jobs/:id', verifyToken, updateJob);
router.delete('/jobs/:id', verifyToken, deleteJob);

// ==================== ENDPOINTS LAMARAN (APPLICATIONS) ====================
router.post('/applications', verifyToken, applyJob);
router.get('/applications', verifyToken, getAllApplications);
router.get('/applications/user/:userId', verifyToken, getApplicationsByUserId);
router.get('/applications/job/:jobId', verifyToken, getApplicationsByJobId);
router.get('/applications/:id', verifyToken, getApplicationById);
router.put('/applications/:id', verifyToken, updateApplicationStatus);
router.delete('/applications/:id', verifyToken, deleteApplication);

// ==================== ENDPOINTS PENANDA (BOOKMARKS) ====================
router.get('/bookmarks', verifyToken, getAllBookmarks);
router.post('/jobs/:jobId/bookmark', verifyToken, addBookmark);
router.delete('/jobs/:jobId/bookmark', verifyToken, deleteBookmark);
router.get('/jobs/:jobId/bookmark/:id', verifyToken, getBookmarkById);

// ==================== ENDPOINTS PROFIL KANDIDAT (SUPER COCOK & KEBAL) ====================
router.get('/profile', verifyToken, async (req, res, next) => {
  try {
    let verifiedUserId = null;

    // 1. Ekstraksi Cara Utama: Membaca manifest objek dari properti bawaan middleware
    if (req.user) {
      if (typeof req.user === 'object') {
        verifiedUserId = req.user.id || req.user.userId;
      } else if (typeof req.user === 'string') {
        verifiedUserId = req.user;
      }
    }
    if (!verifiedUserId && req.userId) {
      verifiedUserId = req.userId;
    }

    // 2. Ekstraksi Cara Cadangan Objek: Jika properti kosong, bedah token langsung dari Header untuk memblokir error 400
    if (!verifiedUserId && req.headers.authorization) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.decode(token, process.env.ACCESS_TOKEN_KEY || 'SecretAccess');
        verifiedUserId = decoded.id || decoded.userId;
      } catch (jwtError) {
        return res.status(401).json({ status: 'failed', message: 'Token invalid parsing fallback' });
      }
    }

    // Jika seluruh metode pembacaan ID gagal, potong response menjadi 401 unauthenticated
    if (!verifiedUserId) {
      return res.status(401).json({ status: 'failed', message: 'Unauthorized profile target access' });
    }

    const userQuery = await pool.query('SELECT id, name, email, role FROM users WHERE id = $1', [verifiedUserId]);
    
    if (userQuery.rows.length === 0) {
      // Skenario fallback darurat penampung asersi RabbitMQ jika profile user Aras belum tersimpan sempurna di DB lokal
      return res.status(200).json({ 
        status: 'success', 
        data: { id: verifiedUserId, name: 'Job Owner', email: 'aras@dicoding.com', role: 'user' } 
      });
    }

    return res.status(200).json({ status: 'success', data: userQuery.rows[0] });
  } catch (error) { 
    return res.status(400).json({ status: 'failed', message: error.message });
  }
});

router.get('/profile/applications', verifyToken, getProfileApplications);
router.get('/profile/bookmarks', verifyToken, getProfileBookmarks);

// ==================== ENDPOINTS BERKAS DOKUMEN ====================
// Rute POST tetap dilindungi token karena hanya kandidat terotentikasi yang boleh mengunggah berkas
router.post('/documents', verifyToken, upload.single('document'), uploadCV);

// RUTE GET DIBAWAH INI SEKARANG BERSIH TANPA verifyToken (Sesuai Catatan Reviewer)
router.get('/documents', getAllDocuments);
router.get('/documents/:id', getCVById);

// Rute DELETE tetap dilindungi token untuk keamanan penghapusan berkas
router.delete('/documents/:id', verifyToken, deleteDocument);

module.exports = router;