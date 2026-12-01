const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    comment TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );
`);

const { total } = db.prepare('SELECT COUNT(*) AS total FROM categories').get();

if (total === 0) {
  const seedCategory = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
  seedCategory.run('Продукты', 'expense');
  seedCategory.run('Транспорт', 'expense');
  seedCategory.run('Зарплата', 'income');
  seedCategory.run('Подработка', 'income');
}

module.exports = db;
