exports.up = (pgm) => {
  pgm.createTable('jobs', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    company_id: { type: 'VARCHAR(50)', references: '"companies"', onDelete: 'CASCADE' },
    category_id: { type: 'VARCHAR(50)', references: '"categories"', onDelete: 'CASCADE' },
    title: { type: 'VARCHAR(100)', notNull: true },
    description: { type: 'TEXT', notNull: true },
    job_type: { type: 'VARCHAR(50)' },
    experience_level: { type: 'VARCHAR(50)' },
    status: { type: 'VARCHAR(20)', default: 'open' },
  });
};
exports.down = (pgm) => { pgm.dropTable('jobs'); };exports.up = (pgm) => {
  pgm.createTable('jobs', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    company_id: { type: 'VARCHAR(50)', references: '"companies"', onDelete: 'CASCADE' },
    category_id: { type: 'VARCHAR(50)', references: '"categories"', onDelete: 'CASCADE' },
    title: { type: 'VARCHAR(100)', notNull: true },
    description: { type: 'TEXT', notNull: true },
    job_type: { type: 'VARCHAR(50)' },
    experience_level: { type: 'VARCHAR(50)' },
    status: { type: 'VARCHAR(20)', default: 'open' },
  });
};
exports.down = (pgm) => { pgm.dropTable('jobs'); };