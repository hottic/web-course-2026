import { memo, useState } from 'react';

/**
 * Форма добавления новой задачи.
 * @param {Object} props
 * @param {(text: string, completed: boolean) => void} props.onAdd
 */
function TodoForm({ onAdd }) {
  const [text, setText] = useState('');
  const [initialStatus, setInitialStatus] = useState('active');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Введите текст задачи');
      return;
    }

    onAdd(trimmed, initialStatus === 'completed');
    setText('');
    setInitialStatus('active');
    setError('');
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <input
          type="text"
          className="text-input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          placeholder="Новая задача..."
          aria-label="Текст задачи"
        />
        <select
          className="select-input"
          value={initialStatus}
          onChange={(e) => setInitialStatus(e.target.value)}
          aria-label="Начальный статус"
        >
          <option value="active">Активная</option>
          <option value="completed">Выполненная</option>
        </select>
        <button type="submit" className="primary-btn">
          Добавить
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
    </form>
  );
}

export default memo(TodoForm);
