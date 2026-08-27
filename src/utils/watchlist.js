export function addMovie(movies, input) {
  const nextId = movies.reduce((max, movie) => Math.max(max, movie.id), 0) + 1;

  return [
    ...movies,
    {
      id: nextId,
      title: input.title.trim(),
      poster: input.poster.trim(),
      year: Number(input.year),
      genre: input.genre.trim(),
      rating: Number(input.rating),
      watched: false,
    },
  ];
}

export function toggleMovie(movies, id) {
  return movies.map((movie) =>
    movie.id === id ? { ...movie, watched: !movie.watched } : movie,
  );
}

export function deleteMovie(movies, id) {
  return movies.filter((movie) => movie.id !== id);
}

export function clearMovies(movies, confirmClear) {
  return confirmClear() ? [] : movies;
}

export function filterMovies(movies, filter) {
  if (filter === "watched") {
    return movies.filter((movie) => movie.watched);
  }

  if (filter === "unwatched") {
    return movies.filter((movie) => !movie.watched);
  }

  return movies;
}

export function getMovieCounts(movies) {
  const watched = movies.filter((movie) => movie.watched).length;

  return {
    total: movies.length,
    watched,
    unwatched: movies.length - watched,
  };
}

export function loadMovies(storage, fallbackMovies) {
  try {
    const saved = storage.getItem("movies");
    if (saved === null) return fallbackMovies;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : fallbackMovies;
  } catch {
    return fallbackMovies;
  }
}

export function loadFilter(storage) {
  try {
    const saved = storage.getItem("filter");
    return ["all", "watched", "unwatched"].includes(saved) ? saved : "all";
  } catch {
    return "all";
  }
}
