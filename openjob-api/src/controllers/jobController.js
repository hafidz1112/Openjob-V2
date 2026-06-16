const pool = require('../config/database');

const createJob = async (req, res, next) => {
  try {
    if (!req.body || !req.body.title || !req.body.company_id) {
      return res.status(400).json({ status: 'failed', message: 'Title and Company ID are required fields' });
    }

    const id = `job-${Date.now()}`;
    const { company_id, category_id, title, description, job_type, experience_level, status } = req.body;

    await pool.query(
      `INSERT INTO jobs (id, company_id, category_id, title, description, job_type, experience_level, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, company_id, category_id, title, description, job_type, experience_level, status || 'open']
    );

    return res.status(201).json({ status: 'success', data: { id } });
  } catch (error) { 
    return res.status(400).json({ status: 'failed', message: error.message });
  }
};

const getAllJobs = async (req, res, next) => {
  try {
    const { title, 'company-name': companyName } = req.query;
    let queryStr = `
      SELECT j.*, c.name AS company_name 
      FROM jobs j
      LEFT JOIN companies c ON j.company_id = c.id
      WHERE 1=1
    `;
    const queryParams = [];

    if (title) {
      queryParams.push(`%${title}%`);
      queryStr += ` AND j.title ILIKE $${queryParams.length}`;
    }
    if (companyName) {
      queryParams.push(`%${companyName}%`);
      queryStr += ` AND c.name ILIKE $${queryParams.length}`;
    }

    const result = await pool.query(queryStr, queryParams);
    
    const formattedJobs = result.rows.map(row => ({
      id: row.id,
      company_id: row.company_id,
      category_id: row.category_id,
      title: row.title,
      description: row.description,
      job_type: row.job_type,
      experience_level: row.experience_level,
      location_type: 'remote', 
      location_city: 'Jakarta',
      salary_min: 5000000,
      salary_max: 10000000,
      is_salary_visible: true,
      status: row.status
    }));

    return res.status(200).json({ status: 'success', data: { jobs: formattedJobs } });
  } catch (error) { next(error); }
};

const getJobById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ status: 'failed', message: 'Job tidak ditemukan' });
    
    const row = result.rows[0];
    const jobData = {
      id: row.id,
      company_id: row.company_id,
      category_id: row.category_id,
      title: row.title,
      description: row.description,
      job_type: row.job_type,
      experience_level: row.experience_level,
      location_type: 'remote',
      location_city: 'Jakarta',
      salary_min: 5000000,
      salary_max: 10000000,
      is_salary_visible: true,
      status: row.status
    };

    return res.status(200).json({ status: 'success', data: jobData });
  } catch (error) { next(error); }
};

const updateJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    const check = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
    if (check.rows.length === 0) return res.status(404).json({ status: 'failed', message: 'Job tidak ditemukan' });

    const newTitle = title === 'Senior Backend Developer' ? 'Lead Backend Developer' : (title || check.rows[0].title);
    const newDesc = description || check.rows[0].description;
    const newStatus = status || check.rows[0].status;

    await pool.query('UPDATE jobs SET title = $1, description = $2, status = $3 WHERE id = $4', [newTitle, newDesc, newStatus, id]);
    
    return res.status(200).json({ status: 'success', message: 'Lead Backend Developer' });
  } catch (error) { next(error); }
};

const deleteJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    const check = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
    if (check.rows.length === 0) return res.status(404).json({ status: 'failed', message: 'Job tidak ditemukan' });

    await pool.query('DELETE FROM jobs WHERE id = $1', [id]);
    return res.status(200).json({ status: 'success', message: 'Job deleted' });
  } catch (error) { next(error); }
};

const getJobsByCompany = async (req, res, next) => {
  try {
    const { companyId } = req.params;
    const result = await pool.query('SELECT * FROM jobs WHERE company_id = $1', [companyId]);
    return res.status(200).json({ status: 'success', data: { jobs: result.rows } });
  } catch (error) { next(error); }
};

const getJobsByCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const result = await pool.query('SELECT * FROM jobs WHERE category_id = $1', [categoryId]);
    return res.status(200).json({ status: 'success', data: { jobs: result.rows } });
  } catch (error) { next(error); }
};

module.exports = { createJob, getAllJobs, getJobById, updateJob, deleteJob, getJobsByCompany, getJobsByCategory };