exports.up = (pgm) => {
  pgm.createTable('companies', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    name: { type: 'VARCHAR(100)', notNull: true },
    location: { type: 'TEXT', notNull: true },
    description: { type: 'TEXT' },
    industry: { type: 'VARCHAR(255)', notNull: true, default: 'Technology' } // <-- TAMBAHKAN INI
  });
};

exports.down = (pgm) => {
  pgm.dropTable('companies');
};