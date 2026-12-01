export const SORTS = [
  { id: 'newest', label: 'Сначала новые', compare: (a, b) => b.createdAt - a.createdAt },
  { id: 'oldest', label: 'Сначала старые', compare: (a, b) => a.createdAt - b.createdAt },
  { id: 'az', label: 'По алфавиту (А → Я)', compare: (a, b) => a.text.localeCompare(b.text, 'ru') },
  { id: 'za', label: 'По алфавиту (Я → А)', compare: (a, b) => b.text.localeCompare(a.text, 'ru') },
];
