import { Search, X } from 'lucide-react';
import './SearchBar.css';

function SearchBar({
  value,
  onChange,
  onClear,
  placeholder = 'Search greeting cards by occasion, title, or mood...',
}) {
  return (
    <div className="search-bar">
      <Search size={19} className="search-bar-icon" aria-hidden="true" />
      <input
        type="text"
        className="search-bar-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search greeting cards"
      />
      {value && (
        <button
          type="button"
          className="search-bar-clear"
          onClick={onClear}
          aria-label="Clear search"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export default SearchBar;
