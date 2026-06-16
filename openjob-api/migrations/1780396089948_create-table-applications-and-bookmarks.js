exports.up = (pgm) => {
  pgm.createTable('applications', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    user_id: { type: 'VARCHAR(50)', notNull: true, references: '"users"', onDelete: 'CASCADE' },
    job_id: { type: 'VARCHAR(50)', notNull: true, references: '"jobs"', onDelete: 'CASCADE' },
    status: { type: 'VARCHAR(20)', notNull: true, default: 'pending' },
    created_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') }
  }, { ifNotExists: true }); // <--- Ditambahkan di sini

  pgm.createTable('bookmarks', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    user_id: { type: 'VARCHAR(50)', notNull: true, references: '"users"', onDelete: 'CASCADE' },
    job_id: { type: 'VARCHAR(50)', notNull: true, references: '"jobs"', onDelete: 'CASCADE' },
    created_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') }
  }, { ifNotExists: true }); // <--- Ditambahkan di sini
};

exports.down = (pgm) => {
  pgm.dropTable('bookmarks', { ifExists: true });
  pgm.dropTable('applications', { ifExists: true });
};