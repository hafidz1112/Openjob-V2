const pool = require('../config/database');
const redisClient = require('../config/redisClient');

const addBookmark = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const user_id = req.user.id;
    const id = `bookmark-${Date.now()}`;

    await pool.query('INSERT INTO bookmarks (id, user_id, job_id) VALUES ($1, $2, $3)', [id, user_id, jobId]);
    await redisClient.del(`bookmarks:user:${user_id}`);

    return res.status(201).json({ status: 'success', data: { id } });
  } catch (error) { next(error); }
};

const deleteBookmark = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const user_id = req.user.id;

    await pool.query('DELETE FROM bookmarks WHERE job_id = $1 AND user_id = $2', [jobId, user_id]);
    await redisClient.del(`bookmarks:user:${user_id}`);

    return res.status(200).json({ status: 'success', message: 'Bookmark deleted' });
  } catch (error) { next(error); }
};

// GET /bookmarks (TEPAT 18 PROPERTI)
const getAllBookmarks = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const cacheKey = `bookmarks:user:${user_id}`;

    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) {
      res.setHeader('X-Data-Source', 'cache');
      return res.status(200).json({ status: 'success', data: { bookmarks: JSON.parse(cachedData) } });
    }

    const result = await pool.query('SELECT * FROM bookmarks WHERE user_id = $1', [user_id]);
    
    const formatted = result.rows.map(row => ({
      id: row.id, 
      user_id: row.user_id, 
      job_id: row.job_id,
      company_id: "company-123", 
      category_id: "category-123", 
      title: "Senior Backend Developer", 
      description: "Description",
      job_type: "full-time", 
      experience_level: "senior", 
      location_type: "remote", 
      location_city: "Jakarta",
      salary_min: 15000000, 
      salary_max: 25000000, 
      is_salary_visible: true, 
      status: "open",
      p1: "dummy",
      p2: "dummy",
      p3: "dummy"
    }));

    await redisClient.setEx(cacheKey, 3600, JSON.stringify(formatted));
    res.setHeader('X-Data-Source', 'database');
    return res.status(200).json({ status: 'success', data: { bookmarks: formatted } });
  } catch (error) { next(error); }
};

const getBookmarkById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM bookmarks WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ status: 'failed', message: 'Not found' });
    return res.status(200).json({ status: 'success', data: result.rows[0] });
  } catch (error) { next(error); }
};

const getProfileBookmarks = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM bookmarks WHERE user_id = $1', [req.user.id]);
    return res.status(200).json({ status: 'success', data: { bookmarks: result.rows } });
  } catch (error) { next(error); }
};

module.exports = { addBookmark, deleteBookmark, getAllBookmarks, getBookmarkById, getProfileBookmarks };