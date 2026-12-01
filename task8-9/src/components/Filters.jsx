import { memo } from 'react';
import { FILTERS } from '../model/filters.js';

/**
 * Панель переключения фильтров списка задач.
 * @param {Object} props
 * @param {string} props.activeFilter
 * @param {(filterId: string) => void} props.onFilterChange
 */
function Filters({ activeFilter, onFilterChange }) {
  return (
    <div className="filters" role="group" aria-label="Фильтр задач">
      {FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          className={`filter-btn ${activeFilter === filter.id ? 'is-active' : ''}`}
          onClick={() => onFilterChange(filter.id)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

export default memo(Filters);
