import { memo, useState } from 'react';

/**
 * Отдельная строка задачи с переключением, редактированием и удалением.
 * @param {Object} props
 * @param {{ id: number, text: string, completed: boolean }} props.todo
 * @param {(id: number) => void} props.onToggle
 * @param {(id: number) => void} props.onDelete
 * @param {(id: number, text: string) => void} props.onEdit
 */
function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);

  const handleSave = (event) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) {
      return;
    }
    onEdit(todo.id, trimmed);
    setIsEditing(false);
  };

  const handleStartEdit = () => {
    setDraft(todo.text);
    setIsEditing(true);
  };

  return (
    <li className="todo-item">
      {isEditing ? (
        <form className="edit-form" onSubmit={handleSave}>
          <input
            type="text"
            className="text-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setIsEditing(false);
            }}
            aria-label="Редактировать текст задачи"
            autoFocus
          />
          <button type="submit" className="small-btn">Сохранить</button>
          <button
            type="button"
            className="small-btn"
            onClick={() => setIsEditing(false)}
          >
            Отмена
          </button>
        </form>
      ) : (
        <>
          <label className="todo-content">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => onToggle(todo.id)}
            />
            <span className={todo.completed ? 'todo-text is-completed' : 'todo-text'}>
              {todo.text}
            </span>
          </label>
          <div className="item-actions">
            <button type="button" className="small-btn" onClick={handleStartEdit}>
              Изм.
            </button>
            <button
              type="button"
              className="delete-btn"
              onClick={() => onDelete(todo.id)}
            >
              Удалить
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export default memo(TodoItem);
