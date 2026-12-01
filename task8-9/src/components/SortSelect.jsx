import { memo } from 'react';
import { SORTS } from '../model/sorts.js';

/**
 * Выбор способа сортировки списка задач.
 * @param {Object} props
 * @param {string} props.activeSort
 * @param {(sortId: string) => void} props.onSortChange
 */
function SortSelect({ activeSort, onSortChange }) {
  return (
    <label className="sort-label">
      Сортировка:
      <select
        className="select-input"
        value={activeSort}
        onChange={(e) => onSortChange(e.target.value)}
      >
        {SORTS.map((sort) => (
          <option key={sort.id} value={sort.id}>
            {sort.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default memo(SortSelect);
