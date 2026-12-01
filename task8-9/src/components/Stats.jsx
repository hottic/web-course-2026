import { memo } from 'react';

/**
 * Сводные счётчики задач.
 * @param {Object} props
 * @param {number} props.total
 * @param {number} props.remaining
 * @param {number} props.completed
 */
function Stats({ total, remaining, completed }) {
  return (
    <div className="stats-bar">
      <span>Всего: <strong>{total}</strong></span>
      <span>Осталось: <strong>{remaining}</strong></span>
      <span>Выполнено: <strong>{completed}</strong></span>
    </div>
  );
}

export default memo(Stats);
