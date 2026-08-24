import MovieCard from "./MovieCard";

export default function MovieList({ movies, onToggleMovie, onDeleteMovie }) {
  if (movies.length === 0) {
    return <p className="py-12 text-center opacity-70">No movies found.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          onToggle={onToggleMovie}
          onDelete={onDeleteMovie}
        />
      ))}
    </div>
  );
}
