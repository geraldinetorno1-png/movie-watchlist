export default function MovieCard({ movie, onToggle, onDelete }) {
  return (
    <div className="card bg-base-100 shadow-xl transition-transform duration-300 hover:scale-105 hover:z-10">
      <figure>
        <img
          src={movie.poster}
          alt={movie.title}
          className="w-full h-88 object-cover"
        />
      </figure>

      <div className="card-body">
        <h2 className="card-title">
          {movie.title}
          {movie.rating >= 8 && (
            <span className="badge badge-warning">Top Rated</span>
          )}
        </h2>

        <p className="text-sm opacity-70">{movie.year}</p>
        <p className="text-sm">{movie.genre}</p>
        <p className="text-sm">Rating: {movie.rating}</p>

        <div className="card-actions mt-2 items-center justify-end">
          <span className={`badge ${movie.watched ? "badge-success" : "badge-ghost"}`}>
            {movie.watched ? "Watched" : "Unwatched"}
          </span>
          <button
            className="btn btn-success btn-sm"
            type="button"
            onClick={() => onToggle(movie.id)}
          >
            {movie.watched ? "Mark Unwatched" : "Mark Watched"}
          </button>
          <button
            className="btn btn-error btn-sm"
            type="button"
            onClick={() => onDelete(movie.id)}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
