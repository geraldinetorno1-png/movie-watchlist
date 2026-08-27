import test from "node:test";
import assert from "node:assert/strict";
import {
  addMovie,
  clearMovies,
  deleteMovie,
  filterMovies,
  getMovieCounts,
  loadFilter,
  loadMovies,
  toggleMovie,
} from "./watchlist.js";

const sample = [
  { id: 1, title: "One", watched: false },
  { id: 2, title: "Two", watched: true },
];

test("adds a normalized unwatched movie", () => {
  const result = addMovie(sample, {
    title: "Three",
    poster: "poster.jpg",
    year: "2024",
    genre: "Drama",
    rating: "8.5",
  });

  assert.equal(result.length, 3);
  assert.deepEqual(result[2], {
    id: 3,
    title: "Three",
    poster: "poster.jpg",
    year: 2024,
    genre: "Drama",
    rating: 8.5,
    watched: false,
  });
});

test("toggles only the selected movie", () => {
  const result = toggleMovie(sample, 1);

  assert.equal(result[0].watched, true);
  assert.equal(result[1].watched, true);
});

test("deletes only the selected movie", () => {
  assert.deepEqual(deleteMovie(sample, 1), [sample[1]]);
});

test("clears every movie after confirmation", () => {
  assert.deepEqual(clearMovies(sample, () => true), []);
});

test("keeps every movie when clearing is cancelled", () => {
  assert.strictEqual(clearMovies(sample, () => false), sample);
});

test("filters watched and unwatched movies", () => {
  assert.deepEqual(filterMovies(sample, "all"), sample);
  assert.deepEqual(filterMovies(sample, "watched"), [sample[1]]);
  assert.deepEqual(filterMovies(sample, "unwatched"), [sample[0]]);
});

test("counts total, watched, and unwatched movies", () => {
  assert.deepEqual(getMovieCounts(sample), {
    total: 2,
    watched: 1,
    unwatched: 1,
  });
});

test("loads saved movies and preserves an empty saved list", () => {
  assert.deepEqual(loadMovies({ getItem: () => JSON.stringify(sample) }, []), sample);
  assert.deepEqual(loadMovies({ getItem: () => "[]" }, sample), []);
});

test("falls back when saved movies are missing or malformed", () => {
  assert.deepEqual(loadMovies({ getItem: () => null }, sample), sample);
  assert.deepEqual(loadMovies({ getItem: () => "bad json" }, sample), sample);
  assert.deepEqual(loadMovies({ getItem: () => "{}" }, sample), sample);
});

test("loads only supported saved filters", () => {
  assert.equal(loadFilter({ getItem: () => "watched" }), "watched");
  assert.equal(loadFilter({ getItem: () => "unwatched" }), "unwatched");
  assert.equal(loadFilter({ getItem: () => "all" }), "all");
  assert.equal(loadFilter({ getItem: () => "invalid" }), "all");
  assert.equal(loadFilter({ getItem: () => null }), "all");
});

test("falls back when filter storage is unavailable", () => {
  assert.equal(
    loadFilter({
      getItem: () => {
        throw new Error("storage unavailable");
      },
    }),
    "all",
  );
});
