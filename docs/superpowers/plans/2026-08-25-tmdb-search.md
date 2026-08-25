# TMDB Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add real TMDB movie search to the existing watchlist while preserving all Lab 04 behavior.

**Architecture:** `App` owns temporary search state and the persistent watchlist state. A focused API module handles Axios, poster URLs, and TMDB-to-watchlist conversion, while two new components handle search input and result presentation.

**Tech Stack:** React 18, Vite 8, Axios, Tailwind CSS, DaisyUI, Node test runner

**Spec:** `docs/superpowers/specs/2026-08-25-tmdb-search-design.md`

## Global Constraints

- Follow every graded requirement in Lab Activity 06.
- Keep `AddMovieForm.jsx`, `MovieCard.jsx`, `MovieList.jsx`, `FilterBar.jsx`, and `SummaryBar.jsx` unchanged.
- Use clear student-level code with descriptive names and small functions.
- Do not add explanatory comments to source code.
- Store TMDB IDs using the numeric `tmdbMovie.id` value from the handout.
- Never commit or print the real TMDB API key.
- Preserve all Lab 04 behavior and existing tests.

---

## File Structure

- Create `.env.example` to document the required Vite environment variable.
- Create `src/api/tmdb.js` for the Axios request and data transformation helpers.
- Create `src/api/tmdb.test.js` for deterministic helper tests.
- Create `src/components/SearchBar.jsx` for the controlled search form.
- Create `src/components/SearchResults.jsx` for loading, error, and TMDB result presentation.
- Create `src/components/SearchComponents.test.js` for source-level component contract tests using the existing Node test runner.
- Modify `src/App.jsx` to own search state, fetch results, prevent stale updates, and add transformed movies.
- Create `src/App.test.js` for the required integration wiring contract.
- Modify `package.json` and `package-lock.json` only through `npm install axios`.

### Task 1: TMDB Environment and API Helper

**Files:**
- Create: `.env.example`
- Create: `src/api/tmdb.js`
- Create: `src/api/tmdb.test.js`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: `import.meta.env.VITE_TMDB_API_KEY`, Axios `get(url, config)`
- Produces: `searchMovies(query, options?)`, `getPosterUrl(path, size?)`, `toWatchlistMovie(tmdbMovie)`

- [ ] **Step 1: Install Axios**

Run: `npm install axios`

Expected: `axios` appears under `dependencies` in `package.json` and the lockfile is updated.

- [ ] **Step 2: Add the safe environment example**

Create `.env.example`:

```dotenv
VITE_TMDB_API_KEY=
```

Run: `git check-ignore .env .env.local`

Expected: both private environment filenames are printed as ignored.

- [ ] **Step 3: Write failing API helper tests**

Create `src/api/tmdb.test.js`:

```js
import assert from "node:assert/strict";
import test from "node:test";
import { getPosterUrl, toWatchlistMovie } from "./tmdb.js";

test("builds TMDB poster URLs and uses a placeholder", () => {
  assert.equal(
    getPosterUrl("/poster.jpg"),
    "https://image.tmdb.org/t/p/w342/poster.jpg",
  );
  assert.equal(
    getPosterUrl(null),
    "https://placehold.co/342x513?text=No+Poster",
  );
});

test("transforms a TMDB result into a watchlist movie", () => {
  assert.deepEqual(
    toWatchlistMovie({
      id: 550,
      title: "Fight Club",
      poster_path: "/poster.jpg",
      release_date: "1999-10-15",
      vote_average: 8.433,
    }),
    {
      id: 550,
      title: "Fight Club",
      poster: "https://image.tmdb.org/t/p/w342/poster.jpg",
      genre: "Unknown",
      year: 1999,
      rating: 8.4,
      watched: false,
    },
  );
});

test("uses safe values for missing dates and ratings", () => {
  const movie = toWatchlistMovie({
    id: 1,
    title: "Unknown Movie",
    poster_path: null,
    release_date: "",
    vote_average: 0,
  });

  assert.equal(movie.year, 0);
  assert.equal(movie.rating, 0);
});
```

- [ ] **Step 4: Run the API tests and verify failure**

Run: `node --test src/api/tmdb.test.js`

Expected: FAIL because `src/api/tmdb.js` does not exist.

- [ ] **Step 5: Implement the API helper**

Create `src/api/tmdb.js`:

```js
import axios from "axios";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

export async function searchMovies(query, options = {}) {
  const response = await axios.get(`${BASE_URL}/search/movie`, {
    params: {
      api_key: API_KEY,
      query,
    },
    signal: options.signal,
  });

  return response.data.results;
}

export function getPosterUrl(path, size = "w342") {
  return path
    ? `https://image.tmdb.org/t/p/${size}${path}`
    : "https://placehold.co/342x513?text=No+Poster";
}

export function toWatchlistMovie(tmdbMovie) {
  return {
    id: tmdbMovie.id,
    title: tmdbMovie.title,
    poster: getPosterUrl(tmdbMovie.poster_path),
    genre: "Unknown",
    year: tmdbMovie.release_date
      ? Number(tmdbMovie.release_date.slice(0, 4))
      : 0,
    rating: tmdbMovie.vote_average
      ? Number(tmdbMovie.vote_average.toFixed(1))
      : 0,
    watched: false,
  };
}
```

- [ ] **Step 6: Run all tests and build**

Run: `npm test && npm run build`

Expected: all tests pass and Vite completes the production build.

- [ ] **Step 7: Commit the API helper**

```bash
git add .env.example package.json package-lock.json src/api/tmdb.js src/api/tmdb.test.js
git commit -m "Task 1: add TMDB api helper"
```

### Task 2: Search Bar

**Files:**
- Create: `src/components/SearchBar.jsx`
- Create: `src/components/SearchComponents.test.js`

**Interfaces:**
- Consumes: `onSearch(query: string)`
- Produces: controlled form that submits one trimmed non-empty query

- [ ] **Step 1: Write the failing SearchBar contract test**

Create `src/components/SearchComponents.test.js`:

```js
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("SearchBar submits a trimmed non-empty query", async () => {
  const source = await readFile(
    new URL("./SearchBar.jsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /query\.trim\(\)/);
  assert.match(source, /onSearch\(query\.trim\(\)\)/);
  assert.match(source, /onSubmit=\{handleSubmit\}/);
});
```

- [ ] **Step 2: Run the test and verify failure**

Run: `node --test src/components/SearchComponents.test.js`

Expected: FAIL because `SearchBar.jsx` does not exist.

- [ ] **Step 3: Implement SearchBar**

Create `src/components/SearchBar.jsx`:

```jsx
import { useState } from "react";

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <form className="my-4 flex gap-2" onSubmit={handleSubmit}>
      <input
        className="input input-bordered flex-1"
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search TMDB for movies..."
      />
      <button className="btn btn-primary" type="submit">
        Search
      </button>
    </form>
  );
}
```

- [ ] **Step 4: Run all tests and build**

Run: `npm test && npm run build`

Expected: all tests pass and the build succeeds.

- [ ] **Step 5: Commit SearchBar**

```bash
git add src/components/SearchBar.jsx src/components/SearchComponents.test.js
git commit -m "Task 2: add SearchBar component"
```

### Task 3: Search Results

**Files:**
- Create: `src/components/SearchResults.jsx`
- Modify: `src/components/SearchComponents.test.js`

**Interfaces:**
- Consumes: `results`, `onAdd(movie)`, `isLoading`, `error`
- Produces: loading, error, empty, and populated TMDB result states

- [ ] **Step 1: Add the failing SearchResults contract test**

Append to `src/components/SearchComponents.test.js`:

```js
test("SearchResults includes every required display state", async () => {
  const source = await readFile(
    new URL("./SearchResults.jsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /Loading movies\.\.\./);
  assert.match(source, /text-red-500/);
  assert.match(source, /\{error\}/);
  assert.match(source, /results\.length === 0/);
  assert.match(source, /results\.map/);
  assert.match(source, /Add to Watchlist/);
  assert.match(source, /getPosterUrl/);
});
```

- [ ] **Step 2: Run the test and verify failure**

Run: `node --test src/components/SearchComponents.test.js`

Expected: FAIL because `SearchResults.jsx` does not exist.

- [ ] **Step 3: Implement SearchResults**

Create `src/components/SearchResults.jsx`:

```jsx
import { getPosterUrl } from "../api/tmdb";

export default function SearchResults({ results, onAdd, isLoading, error }) {
  if (isLoading) {
    return <p className="text-center">Loading movies...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500">{error}</p>;
  }

  if (results.length === 0) {
    return null;
  }

  return (
    <section className="my-4">
      <h2 className="mb-2 text-lg font-bold">Search Results</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {results.map((movie) => (
          <article className="card bg-base-200" key={movie.id}>
            <figure>
              <img src={getPosterUrl(movie.poster_path)} alt={movie.title} />
            </figure>
            <div className="card-body p-3">
              <h3 className="text-sm font-semibold">{movie.title}</h3>
              <p className="text-xs opacity-70">
                {movie.release_date?.slice(0, 4) || "N/A"} • ⭐{" "}
                {movie.vote_average?.toFixed(1) || "—"}
              </p>
              <button
                className="btn btn-primary btn-xs mt-1"
                type="button"
                onClick={() => onAdd(movie)}
              >
                Add to Watchlist
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run all tests and build**

Run: `npm test && npm run build`

Expected: all tests pass and the build succeeds.

- [ ] **Step 5: Commit SearchResults**

```bash
git add src/components/SearchResults.jsx src/components/SearchComponents.test.js
git commit -m "Task 4: add SearchResults component"
```

### Task 4: Search Fetching and Watchlist Integration

**Files:**
- Modify: `src/App.jsx`
- Create: `src/App.test.js`

**Interfaces:**
- Consumes: `searchMovies(query, { signal })`, `toWatchlistMovie(tmdbMovie)`, `SearchBar`, `SearchResults`
- Produces: latest-query-only result fetching and duplicate-safe watchlist addition

- [ ] **Step 1: Write the failing App integration contract test**

Create `src/App.test.js`:

```js
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("App wires TMDB search into the persistent watchlist", async () => {
  const source = await readFile(new URL("./App.jsx", import.meta.url), "utf8");

  assert.match(source, /const \[results, setResults\] = useState\(\[\]\)/);
  assert.match(source, /const \[searchTerm, setSearchTerm\] = useState\(""\)/);
  assert.match(source, /const \[isLoading, setIsLoading\] = useState\(false\)/);
  assert.match(source, /const \[error, setError\] = useState\(null\)/);
  assert.match(source, /new AbortController\(\)/);
  assert.match(source, /searchMovies\(searchTerm/);
  assert.match(source, /signal: controller\.signal/);
  assert.match(source, /controller\.abort\(\)/);
  assert.match(source, /movies\.some\(\(movie\) => movie\.id === tmdbMovie\.id\)/);
  assert.match(source, /toWatchlistMovie\(tmdbMovie\)/);
  assert.match(source, /<SearchBar onSearch=\{setSearchTerm\}/);
  assert.match(source, /<SearchResults/);
});
```

- [ ] **Step 2: Run the integration test and verify failure**

Run: `node --test src/App.test.js`

Expected: FAIL because the TMDB search state and components are not wired into `App`.

- [ ] **Step 3: Add imports and search state**

At the top of `src/App.jsx`, add:

```jsx
import { searchMovies, toWatchlistMovie } from "./api/tmdb";
import SearchBar from "./components/SearchBar";
import SearchResults from "./components/SearchResults";
```

Inside `App`, after the existing state, add:

```jsx
const [results, setResults] = useState([]);
const [searchTerm, setSearchTerm] = useState("");
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState(null);
```

- [ ] **Step 4: Add the search effect**

Add inside `App`:

```jsx
useEffect(() => {
  if (!searchTerm) {
    return;
  }

  const controller = new AbortController();

  const fetchResults = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const movies = await searchMovies(searchTerm, {
        signal: controller.signal,
      });
      setResults(movies);
    } catch (requestError) {
      if (requestError.name !== "CanceledError") {
        setError("Failed to fetch movies. Try again.");
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  };

  fetchResults();

  return () => {
    controller.abort();
  };
}, [searchTerm]);
```

- [ ] **Step 5: Add duplicate-safe transformation**

Add inside `App`:

```jsx
const handleAddFromSearch = (tmdbMovie) => {
  if (movies.some((movie) => movie.id === tmdbMovie.id)) {
    return;
  }

  const watchlistMovie = toWatchlistMovie(tmdbMovie);
  setMovies((current) => [...current, watchlistMovie]);
};
```

- [ ] **Step 6: Render the search section above the watchlist tools**

After the title block and before `AddMovieForm`, add:

```jsx
<SearchBar onSearch={setSearchTerm} />
<SearchResults
  results={results}
  onAdd={handleAddFromSearch}
  isLoading={isLoading}
  error={error}
/>
<hr className="my-6" />
```

- [ ] **Step 7: Run all tests and build**

Run: `npm test && npm run build`

Expected: all tests pass and the build succeeds.

- [ ] **Step 8: Commit the integration**

```bash
git add src/App.jsx src/App.test.js
git commit -m "Task 3: wire up useEffect data fetching"
```

### Task 5: Real API and Acceptance Verification

**Files:**
- Create locally only: `.env`
- Modify only if a verified defect is found: files introduced in Tasks 1–4

**Interfaces:**
- Consumes: a valid `VITE_TMDB_API_KEY`
- Produces: verified Lab 06 application behavior

- [ ] **Step 1: Add the local API key without printing it**

Create `.env` with this shape using the user's real key:

```dotenv
VITE_TMDB_API_KEY=the_real_key_value
```

Run: `git status --short --ignored`

Expected: `.env` appears only as ignored and never as a tracked change.

- [ ] **Step 2: Start the application**

Run: `npm run dev`

Expected: Vite serves the app at its displayed local URL.

- [ ] **Step 3: Verify successful search and loading**

Search for `star wars`.

Expected: loading text appears during the request, followed by real TMDB posters, titles, years, and ratings. The Network panel shows one movie-search request for the submission.

- [ ] **Step 4: Verify empty and rapid searches**

Submit an empty input, then search for `star` and immediately search for `wars`.

Expected: the empty input sends no request and only the latest `wars` results remain visible.

- [ ] **Step 5: Verify adding, duplicate protection, and persistence**

Add one TMDB result twice and refresh the page.

Expected: one copy appears in the watchlist and remains after refresh.

- [ ] **Step 6: Verify all existing watchlist behavior**

Toggle the added movie, switch among all three filters, inspect summary counts, delete it, and manually add a different movie.

Expected: every existing Lab 04 and manual-add action continues to work.

- [ ] **Step 7: Verify failure handling**

Temporarily add one incorrect character to the local key, restart Vite, and search. Restore the correct key and restart again afterward.

Expected: `Failed to fetch movies. Try again.` appears without a crash. The console has no application errors after the correct key is restored.

- [ ] **Step 8: Run final automated verification**

Run: `npm test && npm run build && git diff --check`

Expected: all tests pass, the build succeeds, and the diff check prints nothing.

- [ ] **Step 9: Audit protected files and secrets**

Run: `git diff main -- src/components/AddMovieForm.jsx src/components/MovieCard.jsx src/components/MovieList.jsx src/components/FilterBar.jsx src/components/SummaryBar.jsx`

Expected: no output.

Run: `git ls-files .env .env.local`

Expected: no output.

- [ ] **Step 10: Commit any verification-only correction**

If verification required a source correction, commit only the corrected tracked files:

```bash
git add src
git commit -m "Task 6: verify TMDB failure cases"
```

If no correction was needed, do not create an empty commit.
