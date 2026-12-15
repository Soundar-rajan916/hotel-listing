import { useState } from "react";

function PriceFilter({ minPrice, maxPrice, onApply, onClear }) {
  const [minInput, setMinInput] = useState(minPrice ?? "");
  const [maxInput, setMaxInput] = useState(maxPrice ?? "");
  const [validationError, setValidationError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedMin = String(minInput).trim();
    const trimmedMax = String(maxInput).trim();

    if (trimmedMin !== "" && (Number.isNaN(Number(trimmedMin)) || Number(trimmedMin) < 0)) {
      setValidationError("Minimum price must be 0 or greater.");
      return;
    }

    if (trimmedMax !== "" && (Number.isNaN(Number(trimmedMax)) || Number(trimmedMax) < 0)) {
      setValidationError("Maximum price must be 0 or greater.");
      return;
    }

    if (
      trimmedMin !== "" &&
      trimmedMax !== "" &&
      Number(trimmedMin) > Number(trimmedMax)
    ) {
      setValidationError("Minimum price cannot exceed maximum price.");
      return;
    }

    setValidationError("");
    onApply({ minPrice: trimmedMin, maxPrice: trimmedMax });
  };

  const handleClear = () => {
    setMinInput("");
    setMaxInput("");
    setValidationError("");
    onClear();
  };

  const hasValues = minInput !== "" || maxInput !== "" || minPrice !== "" || maxPrice !== "";

  return (
    <form className="price-filter-form" onSubmit={handleSubmit} noValidate>
      <div className="price-inputs">
        <div className="price-input-group">
          <label htmlFor="min-price" className="filter-field-label">
            Min Price
          </label>
          <input
            id="min-price"
            type="number"
            min="0"
            step="any"
            className="input-control"
            placeholder="0"
            value={minInput}
            onChange={(e) => {
              setMinInput(e.target.value);
              if (validationError) setValidationError("");
            }}
          />
        </div>
        <div className="price-input-group">
          <label htmlFor="max-price" className="filter-field-label">
            Max Price
          </label>
          <input
            id="max-price"
            type="number"
            min="0"
            step="any"
            className="input-control"
            placeholder="Any"
            value={maxInput}
            onChange={(e) => {
              setMaxInput(e.target.value);
              if (validationError) setValidationError("");
            }}
          />
        </div>
      </div>

      <div className="price-actions">
        <button type="submit" className="btn btn-primary">
          Apply Filter
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleClear}
          disabled={!hasValues}
        >
          Clear Filter
        </button>
      </div>

      {validationError && (
        <p className="filter-error-text" role="alert">
          {validationError}
        </p>
      )}
    </form>
  );
}

export default PriceFilter;
