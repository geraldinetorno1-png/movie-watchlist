import { useEffect, useState } from "react";
import AddMovieForm from "./components/AddMovieForm";
import FilterBar from "./components/FilterBar";
import MovieList from "./components/MovieList";
import SummaryBar from "./components/SummaryBar";
import initialMovies from "./data/movies";
import Layout from "./layouts/Layout";
import {
  addMovie,
  clearMovies,
  deleteMovie,
  filterMovies,
  getMovieCounts,
  loadFilter,
  loadMovies,
  toggleMovie,
} from "./utils/watchlist";

export default function App() {
  const [movies, setMovies] = useState(() => loadMovies(localStorage, initialMovies));
  const [filter, setFilter] = useState(() => loadFilter(localStorage));

  useEffect(() => {
    localStorage.setItem("movies", JSON.stringify(movies));
  }, [movies]);

  useEffect(() => {
    localStorage.setItem("filter", filter);
  }, [filter]);

  useEffect(() => {
    document.title = `Movie Watchlist (${movies.length})`;
  }, [movies.length]);

  const visibleMovies = filterMovies(movies, filter);
  const counts = getMovieCounts(movies);
  const handleAddMovie = (input) =>
    setMovies((current) => addMovie(current, input));
  const handleToggleMovie = (id) =>
    setMovies((current) => toggleMovie(current, id));
  const handleDeleteMovie = (id) =>
    setMovies((current) => deleteMovie(current, id));
  const handleClearAll = () =>
    setMovies((current) =>
      clearMovies(current, () =>
        confirm("Clear your entire watchlist? This cannot be undone."),
      ),
    );

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Watchlist</h1>
        <p className="opacity-70">
          A collection of movies I've watched and want to watch.
        </p>
      </div>
      <AddMovieForm onAddMovie={handleAddMovie} />
      <div className="mb-4 flex justify-end">
        <FilterBar filter={filter} onFilterChange={setFilter} />
      </div>
      <SummaryBar counts={counts} onClearAll={handleClearAll} />
      <MovieList
        movies={visibleMovies}
        onToggleMovie={handleToggleMovie}
        onDeleteMovie={handleDeleteMovie}
      />
    </Layout>
  );
}
