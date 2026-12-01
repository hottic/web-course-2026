const express = require('express');
const db = require('../db');
const { isValidIsoDate, validateTransactionBody } = require('../validators');

const router = express.Router();

const BASE_SELECT = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

function findTransactionById(id) {
  return db.prepare(`${BASE_SELECT} WHERE t.id = ?`).get(id);
}

router.get('/', (req, res) => {
  try {
    const { category_id, type, from, to } = req.query;
    const conditions = [];
    const params = [];

    if (category_id) {
      const catId = Number(category_id);
      if (!Number.isInteger(catId) || catId <= 0) {
        return res.status(400).json({ error: 'Параметр category_id должен быть целым числом' });
      }
      conditions.push('t.category_id = ?');
      params.push(catId);
    }

    if (type) {
      if (type !== 'income' && type !== 'expense') {
        return res.status(400).json({ error: 'Параметр type должен быть income или expense' });
      }
      conditions.push('c.type = ?');
      params.push(type);
    }

    if (from) {
      if (!isValidIsoDate(from)) {
        return res.status(400).json({ error: 'Параметр from должен быть в формате ГГГГ-ММ-ДД' });
      }
      conditions.push('t.date >= ?');
      params.push(from);
    }

    if (to) {
      if (!isValidIsoDate(to)) {
        return res.status(400).json({ error: 'Параметр to должен быть в формате ГГГГ-ММ-ДД' });
      }
      conditions.push('t.date <= ?');
      params.push(to);
    }

    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(`${BASE_SELECT}${whereClause} ORDER BY t.date DESC, t.id DESC`)
      .all(...params);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось получить операции' });
  }
});

router.post('/', (req, res) => {
  try {
    const { error, data } = validateTransactionBody(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const result = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(data.amount, data.category_id, data.date, data.comment);

    res.status(201).json(findTransactionById(result.lastInsertRowid));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось создать операцию' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Некорректный id операции' });
    }

    if (!findTransactionById(id)) {
      return res.status(404).json({ error: 'Операция не найдена' });
    }

    const { error, data } = validateTransactionBody(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    db.prepare(
      'UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?'
    ).run(data.amount, data.category_id, data.date, data.comment, id);

    res.json(findTransactionById(id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось обновить операцию' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Некорректный id операции' });
    }

    const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Операция не найдена' });
    }

    res.json({ message: 'Операция удалена' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось удалить операцию' });
  }
});

module.exports = router;
