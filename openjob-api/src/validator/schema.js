const Joi = require('joi');

// 1. Skema Validasi Pendaftaran User Baru (Register)
const RegisterUserSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().optional()
});

// 2. Skema Validasi Masuk Aplikasi (Login)
const LoginPayloadSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.base': 'Email harus berupa string',
    'string.empty': 'Email tidak boleh kosong',
    'string.email': 'Format email tidak valid',
    'any.required': 'Email wajib diisi'
  }),
  password: Joi.string().required().messages({
    'string.base': 'Password harus berupa string',
    'string.empty': 'Password tidak boleh kosong',
    'any.required': 'Password wajib diisi'
  })
});

// 3. WAJIB DITAMBAHKAN: Skema Validasi Kategori menggunakan Joi murni (Catatan Reviewer)
const CategoryPayloadSchema = Joi.object({
  name: Joi.string().trim().required().messages({
    'string.base': 'Nama kategori harus berupa string',
    'string.empty': 'Nama kategori wajib diisi',
    'any.required': 'Nama kategori wajib diisi'
  })
});

// 4. Skema Validasi Penambahan Perusahaan (Companies)
const CompanyPayloadSchema = Joi.object({
  name: Joi.string().required(),
  location: Joi.string().required(),
  description: Joi.string().optional()
});

// 5. Skema Validasi Lowongan Pekerjaan (Jobs)
const JobPayloadSchema = Joi.object({
  company_id: Joi.string().required(),
  category_id: Joi.string().required(),
  title: Joi.string().required(),
  description: Joi.string().required(),
  job_type: Joi.string().optional(),
  experience_level: Joi.string().optional(),
  location_type: Joi.string().optional(),
  location_city: Joi.string().optional(),
  salary_min: Joi.number().optional(),
  salary_max: Joi.number().optional(),
  is_salary_visible: Joi.boolean().optional(),
  status: Joi.string().optional()
});

module.exports = { RegisterUserSchema, LoginPayloadSchema, CategoryPayloadSchema, CompanyPayloadSchema, JobPayloadSchema };