const express = require('express');
const db = require('../db');
const { validateCategoryBody } = require('../validators');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const categories = db
      .prepare('SELECT id, name, type FROM categories ORDER BY type ASC, name ASC')
      .all();
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось получить список категорий' });
  }
});

router.post('/', (req, res) => {
  try {
    const { error, data } = validateCategoryBody(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const existing = db
      .prepare('SELECT id FROM categories WHERE LOWER(name) = LOWER(?) AND type = ?')
      .get(data.name, data.type);
    if (existing) {
      return res.status(400).json({ error: 'Такая категория уже существует' });
    }

    const insertResult = db
      .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
      .run(data.name, data.type);

    const created = db
      .prepare('SELECT id, name, type FROM categories WHERE id = ?')
      .get(insertResult.lastInsertRowid);

    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось создать категорию' });
  }
});

module.exports = router;
