export const FILTERS = [
  { id: 'all', label: 'Все', test: () => true },
  { id: 'active', label: 'Активные', test: (todo) => !todo.completed },
  { id: 'completed', label: 'Завершённые', test: (todo) => todo.completed },
];
