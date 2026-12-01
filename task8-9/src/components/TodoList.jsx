import { memo } from 'react';
import TodoItem from './TodoItem.jsx';

/**
 * Список отфильтрованных и отсортированных задач.
 * @param {Object} props
 * @param {Array<{ id: number, text: string, completed: boolean }>} props.todos
 * @param {(id: number) => void} props.onToggle
 * @param {(id: number) => void} props.onDelete
 * @param {(id: number, text: string) => void} props.onEdit
 */
function TodoList({ todos, onToggle, onDelete, onEdit }) {
  if (todos.length === 0) {
    return <p className="empty-state">Задач пока нет</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}

export default memo(TodoList);
