const db = require('./db');

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validateCategoryBody(body) {
  const { name, type } = body || {};

  if (typeof name !== 'string' || !name.trim()) {
    return { error: 'Название категории обязательно' };
  }
  if (name.trim().length > 60) {
    return { error: 'Название категории не должно превышать 60 символов' };
  }
  if (type !== 'income' && type !== 'expense') {
    return { error: 'Тип категории должен быть income или expense' };
  }

  return {
    data: {
      name: name.trim(),
      type,
    },
  };
}

function validateTransactionBody(body) {
  const { amount, category_id, date, comment } = body || {};

  const numericAmount = typeof amount === 'number' ? amount : Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return { error: 'Сумма должна быть числом больше 0' };
  }

  const categoryId = Number(category_id);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: 'Некорректный идентификатор категории' };
  }

  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);
  if (!category) {
    return { error: 'Указанная категория не найдена' };
  }

  if (!isValidIsoDate(date)) {
    return { error: 'Дата должна быть в формате ГГГГ-ММ-ДД' };
  }

  if (comment !== undefined && comment !== null && typeof comment !== 'string') {
    return { error: 'Комментарий должен быть строкой' };
  }

  return {
    data: {
      amount: Math.round(numericAmount * 100) / 100,
      category_id: categoryId,
      date,
      comment: comment ? comment.trim() : '',
    },
  };
}

module.exports = {
  isValidIsoDate,
  validateCategoryBody,
  validateTransactionBody,
};
