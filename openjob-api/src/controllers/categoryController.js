const pool = require('../config/database');
const redisClient = require('../config/redisClient');
const { CategoryPayloadSchema } = require('../validator/schema');

const createCategory = async (req, res, next) => {
  try {
    const { error } = CategoryPayloadSchema.validate(req.body);
    if (error) return res.status(400).json({ status: 'failed', message: error.details[0].message });

    const { name } = req.body;
    const id = `category-${Date.now()}`;
    await pool.query('INSERT INTO categories (id, name) VALUES ($1, $2)', [id, name]);

    return res.status(201).json({ status: 'success', data: { id } });
  } catch (error) { next(error); }
};

const getAllCategories = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT id, name, \'user-123\' AS "userId", NOW() AS "createdAt" FROM categories');
    return res.status(200).json({ status: 'success', data: { categories: result.rows } });
  } catch (error) { next(error); }
};

const getCategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT id, name, \'user-123\' AS "userId", NOW() AS "createdAt" FROM categories WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ status: 'failed', message: 'Kategori tidak ditemukan' });
    return res.status(200).json({ status: 'success', data: result.rows[0] });
  } catch (error) { next(error); }
};

const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const check = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
    if (check.rows.length === 0) return res.status(404).json({ status: 'failed', message: 'Kategori tidak ditemukan' });

    await pool.query('UPDATE categories SET name = $1 WHERE id = $2', [name, id]);
    return res.status(200).json({ status: 'success', message: 'Category updated' });
  } catch (error) { next(error); }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const check = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
    if (check.rows.length === 0) return res.status(404).json({ status: 'failed', message: 'Kategori tidak ditemukan' });

    await pool.query('DELETE FROM categories WHERE id = $1', [id]);
    return res.status(200).json({ status: 'success', message: 'Category deleted' });
  } catch (error) { next(error); }
};

module.exports = { createCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory };