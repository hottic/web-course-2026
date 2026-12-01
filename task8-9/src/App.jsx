import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import TodoForm from './components/TodoForm.jsx';
import Filters from './components/Filters.jsx';
import SortSelect from './components/SortSelect.jsx';
import Stats from './components/Stats.jsx';
import TodoList from './components/TodoList.jsx';
import { FILTERS } from './model/filters.js';
import { SORTS } from './model/sorts.js';
import { loadTodosFromStorage, saveTodosToStorage } from './model/todoStorage.js';

const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=8';

function App() {
  const [todos, setTodos] = useState(loadTodosFromStorage);
  const [filterId, setFilterId] = useState('all');
  const [sortId, setSortId] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const seqRef = useRef(0);

  const createUniqueStamp = useCallback(() => {
    seqRef.current += 1;
    return Date.now() * 1000 + (seqRef.current % 1000);
  }, []);

  useEffect(() => {
    saveTodosToStorage(todos);
  }, [todos]);

  const addTodo = useCallback((text, completed) => {
    const stamp = createUniqueStamp();
    setTodos((prev) => [
      ...prev,
      {
        id: stamp,
        text,
        completed,
        createdAt: stamp,
      },
    ]);
  }, [createUniqueStamp]);

  const toggleTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo))
    );
  }, []);

  const deleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }, []);

  const editTodo = useCallback((id, text) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, text } : todo))
    );
  }, []);

  const handleLoadFromApi = useCallback(async () => {
    setIsLoading(true);
    setApiError('');

    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      const imported = data.map((item) => {
        const stamp = createUniqueStamp();
        return {
          id: stamp,
          text: item.title,
          completed: Boolean(item.completed),
          createdAt: stamp,
        };
      });
      setTodos((prev) => [...prev, ...imported]);
    } catch {
      setApiError('Не удалось загрузить задачи из JSONPlaceholder.');
    } finally {
      setIsLoading(false);
    }
  }, [createUniqueStamp]);

  const visibleTodos = useMemo(() => {
    const activeFilter = FILTERS.find((item) => item.id === filterId) || FILTERS[0];
    const activeSort = SORTS.find((item) => item.id === sortId) || SORTS[0];
    const query = searchQuery.trim().toLowerCase();

    const filtered = todos.filter((todo) => {
      const matchesFilter = activeFilter.test(todo);
      const matchesQuery = !query || todo.text.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });

    return [...filtered].sort(activeSort.compare);
  }, [todos, filterId, sortId, searchQuery]);

  const stats = useMemo(() => {
    const completed = todos.filter((todo) => todo.completed).length;
    return {
      total: todos.length,
      completed,
      remaining: todos.length - completed,
    };
  }, [todos]);

  return (
    <main className="todo-app">
      <h1>Список задач</h1>

      <TodoForm onAdd={addTodo} />

      <div className="controls-grid">
        <Filters activeFilter={filterId} onFilterChange={setFilterId} />
        <SortSelect activeSort={sortId} onSortChange={setSortId} />
      </div>

      <input
        type="search"
        className="text-input search-input"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Поиск среди задач..."
        aria-label="Поиск среди задач"
      />

      <Stats total={stats.total} remaining={stats.remaining} completed={stats.completed} />

      <TodoList
        todos={visibleTodos}
        onToggle={toggleTodo}
        onDelete={deleteTodo}
        onEdit={editTodo}
      />

      <div className="api-section">
        <button
          type="button"
          className="secondary-btn"
          onClick={handleLoadFromApi}
          disabled={isLoading}
        >
          {isLoading ? 'Загрузка…' : 'Загрузить примеры из JSONPlaceholder'}
        </button>
        {apiError && <p className="field-error">{apiError}</p>}
      </div>
    </main>
  );
}

export default App;
