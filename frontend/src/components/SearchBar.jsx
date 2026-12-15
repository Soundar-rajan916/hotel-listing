function SearchBar({ value, onChange, onClear }) {
  return (
    <div>
      <label htmlFor="hotel-search" className="filter-field-label">
        Search by Title
      </label>
      <div className="search-input-wrap">
        <span className="search-icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>
        <input
          id="hotel-search"
          type="text"
          className="input-control input-with-icon"
          placeholder="Search hotels (e.g. Taj, Grand, Resort)..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {value && (
          <button
            type="button"
            className="search-clear-btn"
            aria-label="Clear search"
            onClick={onClear}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchBar;
