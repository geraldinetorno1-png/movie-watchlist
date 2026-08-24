const options = [
  ["all", "All"],
  ["watched", "Watched"],
  ["unwatched", "Unwatched"],
];

export default function FilterBar({ filter, onFilterChange }) {
  return (
    <div className="join" aria-label="Filter movies">
      {options.map(([value, label]) => (
        <button
          className={`btn btn-sm join-item ${
            filter === value ? "btn-active" : ""
          }`}
          key={value}
          type="button"
          onClick={() => onFilterChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
