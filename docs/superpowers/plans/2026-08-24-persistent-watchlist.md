# Persistent Watchlist Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restore the missing Lab 03 interactions and complete every graded Lab 04 persistence requirement.

**Architecture:** `App.jsx` owns canonical movie and filter state and passes focused callbacks to presentational components. Pure list, filter, and storage-initialization behavior lives in `src/utils/watchlist.js` so it can be exercised with Node's built-in test runner; React effects synchronize state with localStorage and the browser title.

**Tech Stack:** React 18, Vite 8, JavaScript ES modules, Tailwind CSS 3, daisyUI 4, Node built-in test runner

**Spec:** `docs/superpowers/specs/2026-08-24-persistent-watchlist-design.md`

## Global Constraints

- Work only on `lab-04-useeffect` until the user explicitly approves merging or pushing.
- Add no APIs, third-party libraries, or bonus filter-specific document title.
- Use exact localStorage keys `movies` and `filter`.
- Use exact filter values `all`, `watched`, and `unwatched`.
- Preserve a stored empty movie array instead of restoring starter data.
- Keep effects free of state updates and give every effect its precise dependency array.
- Preserve the user's current uncommitted `src/App.jsx` work by evolving it into the planned implementation rather than discarding it.

## File Structure

- Create `src/utils/watchlist.js`: pure initialization, filtering, CRUD, and counting functions.
- Create `src/utils/watchlist.test.js`: built-in Node tests for the pure behavior.
- Create `src/components/AddMovieForm.jsx`: controlled form that emits validated movie input.
- Create `src/components/FilterBar.jsx`: active-filter controls.
- Create `src/components/SummaryBar.jsx`: counts and Clear All control.
- Modify `src/components/MovieList.jsx`: callback forwarding and empty state.
- Modify `src/components/MovieCard.jsx`: toggle and delete controls.
- Modify `src/App.jsx`: state ownership, handlers, effects, derived data, and component composition.
- Modify `package.json`: add the `test` script only; add no package dependencies.

---

### Task 1: Restore the Lab 03 movie-state foundation

**Files:**
- Create: `src/utils/watchlist.js`
- Create: `src/utils/watchlist.test.js`
- Create: `src/components/AddMovieForm.jsx`
- Create: `src/components/FilterBar.jsx`
- Create: `src/components/SummaryBar.jsx`
- Modify: `src/components/MovieList.jsx`
- Modify: `src/components/MovieCard.jsx`
- Modify: `src/App.jsx`
- Modify: `package.json`

**Interfaces:**
- Produces: `addMovie(movies, input)`, `toggleMovie(movies, id)`, `deleteMovie(movies, id)`, `filterMovies(movies, filter)`, and `getMovieCounts(movies)` from `src/utils/watchlist.js`.
- Produces: `AddMovieForm({ onAddMovie })`, `FilterBar({ filter, onFilterChange })`, and `SummaryBar({ counts })`.
- Produces: `MovieList({ movies, onToggleMovie, onDeleteMovie })` and `MovieCard({ movie, onToggle, onDelete })`.

- [ ] **Step 1: Add the built-in test command and write failing CRUD/filter tests**

Add this script to `package.json`:

```json
"test": "node --test src/**/*.test.js"
```

Create `src/utils/watchlist.test.js`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import {
  addMovie,
  deleteMovie,
  filterMovies,
  getMovieCounts,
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
```

- [ ] **Step 2: Run the tests and verify RED**

Run: `npm test`

Expected: FAIL because `src/utils/watchlist.js` does not exist.

- [ ] **Step 3: Implement the pure watchlist functions**

Create `src/utils/watchlist.js`:

```js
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

export function filterMovies(movies, filter) {
  if (filter === "watched") return movies.filter((movie) => movie.watched);
  if (filter === "unwatched") return movies.filter((movie) => !movie.watched);
  return movies;
}

export function getMovieCounts(movies) {
  const watched = movies.filter((movie) => movie.watched).length;
  return { total: movies.length, watched, unwatched: movies.length - watched };
}
```

- [ ] **Step 4: Run the tests and verify GREEN**

Run: `npm test`

Expected: 5 tests pass and 0 fail.

- [ ] **Step 5: Implement the Lab 03 components and state flow**

Create `src/components/AddMovieForm.jsx`:

```jsx
import { useState } from "react";

const emptyForm = { title: "", poster: "", year: "", genre: "", rating: "" };

export default function AddMovieForm({ onAddMovie }) {
  const [form, setForm] = useState(emptyForm);

  const handleChange = ({ target: { name, value } }) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.title.trim()) return;
    onAddMovie(form);
    setForm(emptyForm);
  };

  return (
    <form className="card mb-6 bg-base-100 shadow-xl" onSubmit={handleSubmit}>
      <div className="card-body">
        <h2 className="card-title">Add a Movie</h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <input className="input input-bordered" name="title" value={form.title} onChange={handleChange} placeholder="Title" required />
          <input className="input input-bordered" name="poster" value={form.poster} onChange={handleChange} placeholder="Poster URL" required />
          <input className="input input-bordered" name="year" type="number" min="1888" value={form.year} onChange={handleChange} placeholder="Year" required />
          <input className="input input-bordered" name="genre" value={form.genre} onChange={handleChange} placeholder="Genre" required />
          <input className="input input-bordered" name="rating" type="number" min="0" max="10" step="0.1" value={form.rating} onChange={handleChange} placeholder="Rating" required />
        </div>
        <div className="card-actions justify-end">
          <button className="btn btn-primary" type="submit">Add Movie</button>
        </div>
      </div>
    </form>
  );
}
```

Create `src/components/FilterBar.jsx`:

```jsx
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
          className={`btn btn-sm join-item ${filter === value ? "btn-active" : ""}`}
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
```

Create `src/components/SummaryBar.jsx`:

```jsx
export default function SummaryBar({ counts }) {
  return (
    <div className="mb-6 flex flex-wrap gap-2 rounded-box bg-base-100 p-4 shadow">
      <div className="flex flex-wrap gap-2">
        <span className="badge badge-lg">Total: {counts.total}</span>
        <span className="badge badge-success badge-lg">Watched: {counts.watched}</span>
        <span className="badge badge-ghost badge-lg">Unwatched: {counts.unwatched}</span>
      </div>
    </div>
  );
}
```

Replace `src/components/MovieCard.jsx` with:

```jsx
export default function MovieCard({ movie, onToggle, onDelete }) {
  return (
    <div className="card bg-base-100 shadow-xl">
      <figure>
        <img src={movie.poster} alt={movie.title} className="h-88 w-full object-cover" />
      </figure>
      <div className="card-body">
        <h2 className="card-title">
          {movie.title}
          {movie.rating >= 8 && <span className="badge badge-warning">Top Rated</span>}
        </h2>
        <p className="text-sm opacity-70">{movie.year}</p>
        <p className="text-sm">{movie.genre}</p>
        <p className="text-sm">Rating: {movie.rating}</p>
        <div className="card-actions mt-2 items-center justify-end">
          <span className={`badge ${movie.watched ? "badge-success" : "badge-ghost"}`}>
            {movie.watched ? "Watched" : "Unwatched"}
          </span>
          <button className="btn btn-success btn-sm" type="button" onClick={() => onToggle(movie.id)}>
            {movie.watched ? "Mark Unwatched" : "Mark Watched"}
          </button>
          <button className="btn btn-error btn-sm" type="button" onClick={() => onDelete(movie.id)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
```

Replace `src/components/MovieList.jsx` with:

```jsx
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
```

Replace the partial `src/App.jsx` with the following temporary non-persistent Lab 03 foundation:

```jsx
import { useState } from "react";
import AddMovieForm from "./components/AddMovieForm";
import FilterBar from "./components/FilterBar";
import MovieList from "./components/MovieList";
import SummaryBar from "./components/SummaryBar";
import initialMovies from "./data/movies";
import Layout from "./layouts/Layout";
import {
  addMovie,
  deleteMovie,
  filterMovies,
  getMovieCounts,
  toggleMovie,
} from "./utils/watchlist";

export default function App() {
  const [movies, setMovies] = useState(initialMovies);
  const [filter, setFilter] = useState("all");

  const visibleMovies = filterMovies(movies, filter);
  const counts = getMovieCounts(movies);
  const handleAddMovie = (input) => setMovies((current) => addMovie(current, input));
  const handleToggleMovie = (id) => setMovies((current) => toggleMovie(current, id));
  const handleDeleteMovie = (id) => setMovies((current) => deleteMovie(current, id));

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Watchlist</h1>
        <p className="opacity-70">A collection of movies I've watched and want to watch.</p>
      </div>
      <AddMovieForm onAddMovie={handleAddMovie} />
      <div className="mb-4 flex justify-end">
        <FilterBar filter={filter} onFilterChange={setFilter} />
      </div>
      <SummaryBar counts={counts} />
      <MovieList
        movies={visibleMovies}
        onToggleMovie={handleToggleMovie}
        onDeleteMovie={handleDeleteMovie}
      />
    </Layout>
  );
}
```

- [ ] **Step 6: Verify the restored foundation**

Run: `npm test`

Expected: 5 tests pass and 0 fail.

Run: `npm run build`

Expected: exit 0. Vite plugin deprecation notices are allowed; application errors are not.

Manually verify: add one movie, toggle it, delete it, and switch all three filters without refreshing.

- [ ] **Step 7: Commit the prerequisite foundation**

```bash
git add package.json src/App.jsx src/components src/utils
git commit -m "feat: restore interactive movie watchlist"
```

---

### Task 2: Persist the movies list to localStorage

**Files:**
- Modify: `src/utils/watchlist.js`
- Modify: `src/utils/watchlist.test.js`
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: the Task 1 movie array and mutation functions.
- Produces: `loadMovies(storage, fallbackMovies)` returning a valid movie array.

- [ ] **Step 1: Write failing storage-initialization tests**

Append to `src/utils/watchlist.test.js`:

```js
test("loads saved movies and preserves an empty saved list", () => {
  assert.deepEqual(loadMovies({ getItem: () => JSON.stringify(sample) }, []), sample);
  assert.deepEqual(loadMovies({ getItem: () => "[]" }, sample), []);
});

test("falls back when saved movies are missing or malformed", () => {
  assert.deepEqual(loadMovies({ getItem: () => null }, sample), sample);
  assert.deepEqual(loadMovies({ getItem: () => "bad json" }, sample), sample);
  assert.deepEqual(loadMovies({ getItem: () => "{}" }, sample), sample);
});
```

Add `loadMovies` to the test import.

- [ ] **Step 2: Run the tests and verify RED**

Run: `npm test`

Expected: FAIL because `loadMovies` is not exported.

- [ ] **Step 3: Implement safe lazy loading and synchronization**

Add to `src/utils/watchlist.js`:

```js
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
```

In `App.jsx`, replace the temporary movie initializer and add its effect:

```jsx
const [movies, setMovies] = useState(() => loadMovies(localStorage, initialMovies));

useEffect(() => {
  localStorage.setItem("movies", JSON.stringify(movies));
}, [movies]);
```

Change the React import to `import { useEffect, useState } from "react";` and add `loadMovies` to the `./utils/watchlist` import.

Remove every use of the obsolete `watchlist` state and `watchlist` storage key.

- [ ] **Step 4: Verify persistence behavior**

Run: `npm test`

Expected: 7 tests pass and 0 fail.

Run: `npm run build`

Expected: exit 0.

Manually verify: add, toggle, and delete a movie; refresh after each operation and confirm the result survives.

- [ ] **Step 5: Commit Task 1 from the handout**

```bash
git add src/App.jsx src/utils/watchlist.js src/utils/watchlist.test.js
git commit -m "Task 1: persist movies to localStorage"
```

---

### Task 3: Synchronize the document title

**Files:**
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: `movies.length` from the canonical movie state.
- Produces: browser title `Movie Watchlist (N)`.

- [ ] **Step 1: Add the precise title effect**

Add after the movie persistence effect:

```jsx
useEffect(() => {
  document.title = `Movie Watchlist (${movies.length})`;
}, [movies.length]);
```

- [ ] **Step 2: Verify title integration**

Run: `npm test`

Expected: 7 tests pass and 0 fail.

Run: `npm run build`

Expected: exit 0.

Manually add and delete a movie and confirm the tab count updates immediately. Confirm the effect contains `[movies.length]`, not a missing dependency array.

- [ ] **Step 3: Commit Task 2 from the handout**

```bash
git add src/App.jsx
git commit -m "Task 2: sync document title with movie count"
```

---

### Task 4: Persist the active filter

**Files:**
- Modify: `src/utils/watchlist.js`
- Modify: `src/utils/watchlist.test.js`
- Modify: `src/App.jsx`

**Interfaces:**
- Produces: `loadFilter(storage)` returning `all`, `watched`, or `unwatched`.
- Consumes: Task 1's `FilterBar` interface.

- [ ] **Step 1: Write failing filter-initialization tests**

Append to `src/utils/watchlist.test.js` and add `loadFilter` to its import:

```js
test("loads only supported saved filters", () => {
  assert.equal(loadFilter({ getItem: () => "watched" }), "watched");
  assert.equal(loadFilter({ getItem: () => "unwatched" }), "unwatched");
  assert.equal(loadFilter({ getItem: () => "all" }), "all");
  assert.equal(loadFilter({ getItem: () => "invalid" }), "all");
  assert.equal(loadFilter({ getItem: () => null }), "all");
});
```

- [ ] **Step 2: Run the tests and verify RED**

Run: `npm test`

Expected: FAIL because `loadFilter` is not exported.

- [ ] **Step 3: Implement filter loading and synchronization**

Add to `src/utils/watchlist.js`:

```js
export function loadFilter(storage) {
  const saved = storage.getItem("filter");
  return ["all", "watched", "unwatched"].includes(saved) ? saved : "all";
}
```

Replace the temporary filter initializer and add its effect in `App.jsx`:

```jsx
const [filter, setFilter] = useState(() => loadFilter(localStorage));

useEffect(() => {
  localStorage.setItem("filter", filter);
}, [filter]);
```

Add `loadFilter` to the existing `./utils/watchlist` import.

- [ ] **Step 4: Verify filter persistence**

Run: `npm test`

Expected: 8 tests pass and 0 fail.

Run: `npm run build`

Expected: exit 0.

Manually choose Watched, refresh, and confirm Watched remains active. Repeat for All and Unwatched. Inspect localStorage and confirm the `filter` key.

- [ ] **Step 5: Commit Task 3 from the handout**

```bash
git add src/App.jsx src/utils/watchlist.js src/utils/watchlist.test.js
git commit -m "Task 3: persist active filter to localStorage"
```

---

### Task 5: Add confirmed Clear All behavior

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/components/SummaryBar.jsx`

**Interfaces:**
- Extends: Task 1's `SummaryBar({ counts })` to `SummaryBar({ counts, onClearAll })`.
- Produces: confirmed transition from the current movie list to `[]`.

- [ ] **Step 1: Add the exact confirmation handler**

Add to `App.jsx`:

```jsx
const handleClearAll = () => {
  if (confirm("Clear your entire watchlist? This cannot be undone.")) {
    setMovies([]);
  }
};
```

Pass `handleClearAll` to `SummaryBar` as `onClearAll`, then add the button beside the count badges:

```jsx
<button className="btn btn-error btn-sm" type="button" onClick={onClearAll}>
  Clear All
</button>
```

- [ ] **Step 2: Verify Clear All and the complete app**

Run: `npm test`

Expected: 8 tests pass and 0 fail.

Run: `npm run build`

Expected: exit 0.

Manual acceptance sequence:

1. Cancel Clear All and confirm the list is unchanged.
2. Confirm Clear All and verify the list, summary counts, and title become empty/zero.
3. Refresh and verify the list remains empty.
4. Inspect localStorage: `movies` equals `[]` and `filter` contains the active filter.
5. Exercise add, toggle, delete, and all filters once more.
6. Confirm the browser console has no application errors or missing-dependency warnings.

- [ ] **Step 3: Commit Task 4 from the handout**

```bash
git add src/App.jsx src/components/SummaryBar.jsx
git commit -m "Task 4: add Clear All button"
```

---

### Task 6: Final acceptance and handoff

**Files:**
- Modify only files required by failures discovered during final verification.

**Interfaces:**
- Consumes: all prior tasks.
- Produces: a verified `lab-04-useeffect` branch ready for user-approved push and merge.

- [ ] **Step 1: Run fresh automated verification**

Run: `npm test`

Expected: 8 tests pass and 0 fail.

Run: `npm run build`

Expected: exit 0.

Run: `git diff --check`

Expected: no output and exit 0.

- [ ] **Step 2: Audit the assignment requirements**

Confirm all seven acceptance criteria from the handout, verify the branch has multiple meaningful commits, and run `git status --short` to identify any remaining uncommitted files.

- [ ] **Step 3: Stop for integration approval**

Report the verification evidence and current commits. Do not push, merge to `main`, or discard the worktree unless the user explicitly chooses that action.
