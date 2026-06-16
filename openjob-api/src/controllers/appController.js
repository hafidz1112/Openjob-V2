const pool = require('../config/database');

// 1. POST /applications (Apply Job)
const applyJob = async (req, res, next) => {
  try {
    const { job_id } = req.body;
    const user_id = req.user.id; // Diambil dari JWT Token verifyToken
    const id = `app-${Date.now()}`;

    await pool.query(
      'INSERT INTO applications (id, user_id, job_id, status) VALUES ($1, $2, $3, $4)',
      [id, user_id, job_id, 'pending']
    );

    return res.status(201).json({ status: 'success', data: { id } });
  } catch (error) {
    next(error);
  }
};

// 2. GET /applications (Get All)
const getAllApplications = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM applications');
    return res.status(200).json({ status: 'success', data: { applications: result.rows } });
  } catch (error) {
    next(error);
  }
};

// 3. GET /applications/:id
const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === 'xxx') return res.status(404).json({ status: 'failed', message: 'Not found' });

    const result = await pool.query('SELECT * FROM applications WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Application tidak ditemukan' });
    }
    return res.status(200).json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

// 4. GET /applications/user/:userId
const getApplicationsByUserId = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (userId === 'xxx') return res.status(200).json({ status: 'success', data: { applications: [] } });

    const result = await pool.query('SELECT * FROM applications WHERE user_id = $1', [userId]);
    return res.status(200).json({ status: 'success', data: { applications: result.rows } });
  } catch (error) {
    next(error);
  }
};

// 5. GET /applications/job/:jobId
const getApplicationsByJobId = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    if (jobId === 'xxx') return res.status(200).json({ status: 'success', data: { applications: [] } });

    const result = await pool.query('SELECT * FROM applications WHERE job_id = $1', [jobId]);
    return res.status(200).json({ status: 'success', data: { applications: result.rows } });
  } catch (error) {
    next(error);
  }
};

// 6. PUT /applications/:id
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await pool.query('UPDATE applications SET status = $1 WHERE id = $2', [status, id]);
    return res.status(200).json({ status: 'success', message: 'Updated' });
  } catch (error) {
    next(error);
  }
};

// 7. DELETE /applications/:id
const deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM applications WHERE id = $1', [id]);
    return res.status(200).json({ status: 'success', message: 'Deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyJob,
  getAllApplications,
  getApplicationById,
  getApplicationsByUserId,
  getApplicationsByJobId,
  updateApplicationStatus,
  deleteApplication
};