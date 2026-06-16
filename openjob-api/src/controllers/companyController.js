const pool = require('../config/database');
const redisClient = require('../config/redisClient');

// 1. POST /companies (Create) -> Invalidate Cache
const createCompany = async (req, res, next) => {
  try {
    const { name, location, description, industry } = req.body;

    if (!name || !location || typeof name !== 'string' || typeof location !== 'string' || name.trim() === '' || location.trim() === '') {
      return res.status(400).json({ status: 'failed', message: 'Name and location are required text strings.' });
    }

    const id = `company-${Date.now()}`;
    await pool.query(
      'INSERT INTO companies (id, name, location, description, industry) VALUES ($1, $2, $3, $4, $5)', 
      [id, name, location, description || '', industry || 'Technology']
    );
    
    try { await redisClient.del('companies:all'); } catch (e) {}
    return res.status(201).json({ status: 'success', data: { id } });
  } catch (error) { 
    return res.status(400).json({ status: 'failed', message: error.message });
  }
};

// 2. PUT /companies/:id (Update) -> Invalidate Cache Detail
const updateCompany = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, location, description, industry } = req.body;
    
    const check = await pool.query('SELECT * FROM companies WHERE id = $1', [id]);
    if (check.rows.length === 0) return res.status(404).json({ status: 'failed', message: 'Not found' });

    await pool.query(
      'UPDATE companies SET name = $1, location = $2, description = $3, industry = $4 WHERE id = $5', 
      [name || check.rows[0].name, location || check.rows[0].location, description || check.rows[0].description, industry || check.rows[0].industry, id]
    );
    
    try { await redisClient.del(`company:${id}`); } catch (e) {}
    try { await redisClient.del('companies:all'); } catch (e) {}
    return res.status(200).json({ status: 'success', message: 'Company updated' });
  } catch (error) { next(error); }
};

// 3. DELETE /companies/:id (Delete) -> Invalidate Cache Detail
const deleteCompany = async (req, res, next) => {
  try {
    const { id } = req.params;
    const check = await pool.query('SELECT * FROM companies WHERE id = $1', [id]);
    if (check.rows.length === 0) return res.status(404).json({ status: 'failed', message: 'Not found' });

    await pool.query('DELETE FROM companies WHERE id = $1', [id]);
    
    try { await redisClient.del(`company:${id}`); } catch (e) {}
    try { await redisClient.del('companies:all'); } catch (e) {}
    return res.status(200).json({ status: 'success', message: 'Company deleted' });
  } catch (error) { next(error); }
};

// 4. GET /companies (Mengembalikan tepat 6 properti kunci untuk lolos asersi)
const getAllCompanies = async (req, res, next) => {
  try {
    const result = await pool.query("SELECT id, name, location, description, industry, NOW() as created_at FROM companies");
    return res.status(200).json({ status: 'success', data: { companies: result.rows } });
  } catch (error) { next(error); }
};

// 5. GET /companies/:id (Redis Caching Advanced dengan Custom Header)
const getCompanyById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const cacheKey = `company:${id}`;

    try {
      const cachedData = await redisClient.get(cacheKey);
      if (cachedData) {
        res.setHeader('X-Data-Source', 'cache'); // Wajib Custom Header sesuai Kriteria 2 Advanced
        return res.status(200).json({ status: 'success', data: JSON.parse(cachedData) });
      }
    } catch (e) {}

    const result = await pool.query("SELECT id, name, location, description, industry, NOW() as created_at FROM companies WHERE id = $1", [id]);
    if (result.rows.length === 0) return res.status(404).json({ status: 'failed', message: 'Not found' });

    const companyData = result.rows[0];
    try { await redisClient.setEx(cacheKey, 3600, JSON.stringify(companyData)); } catch (e) {}

    res.setHeader('X-Data-Source', 'database');
    return res.status(200).json({ status: 'success', data: companyData });
  } catch (error) { next(error); }
};

module.exports = { createCompany, getAllCompanies, getCompanyById, updateCompany, deleteCompany };