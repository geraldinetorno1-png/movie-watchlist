# TMDB Search Design

## Goal

Add the Lab Activity 06 TMDB movie search to the existing watchlist without breaking the completed Lab 04 features. A user can search TMDB, see real movie information, add a result to the personal watchlist, and keep that movie after refreshing the page.

## Scope

The work will follow the Lab 06 handout and retain React, Vite, Tailwind CSS, and DaisyUI. Axios will be added for the TMDB request. The existing `AddMovieForm`, `MovieCard`, `MovieList`, `FilterBar`, and `SummaryBar` components will remain unchanged.

The implementation will use clear student-level code with descriptive names and small functions. Source files will not contain explanatory comments.

## API and Environment

`src/api/tmdb.js` will contain the TMDB base URL, the Axios search request, the poster URL helper, and the conversion from a TMDB result to the watchlist movie shape.

The private key will be read from `import.meta.env.VITE_TMDB_API_KEY`. The local `.env` and `.env.local` files are already ignored. A committed `.env.example` will document the expected variable with an empty value.

TMDB IDs will be stored as strings such as `tmdb-550`. Manually added movies use numeric IDs, so namespacing remote IDs prevents unrelated movies from accidentally sharing an ID.

## Components

### `SearchBar.jsx`

The search bar will keep its own input text. Submitting a trimmed, non-empty value will call `onSearch`. Typing by itself will not call TMDB, and an empty submission will do nothing.

### `SearchResults.jsx`

The results component will display one of four states: loading, error, no visible section before a successful search, or a responsive grid of TMDB results. Each result will show its poster, title, release year, rating, and an Add to Watchlist button.

This component will use the TMDB result shape directly. It will not reuse `MovieCard`, because `MovieCard` expects the internal watchlist shape.

### `App.jsx`

`App` will retain ownership of the personal `movies` and `filter` state. It will add `results`, `searchTerm`, `isLoading`, and `error` state for the temporary search flow.

The search section will render above the existing manual-add and watchlist sections. A successful Add to Watchlist action will transform the selected result and append it to `movies`. The existing Lab 04 effect will then save the updated watchlist to localStorage.

## Search Data Flow

1. The user enters a query and submits the search form.
2. `SearchBar` sends the trimmed query to `App`.
3. Changing `searchTerm` runs the search effect once.
4. `App` shows loading, clears the old error, and calls `searchMovies`.
5. A successful response replaces the temporary results.
6. A failed response displays the handout's friendly error message without crashing.
7. Starting a newer search aborts the older request so stale results cannot replace the latest results.
8. Selecting a result converts it to the internal movie shape and adds it unless that TMDB movie is already present.

Search results will not be saved. Only movies explicitly added to the watchlist will persist.

## Error and Edge-Case Handling

- Empty or whitespace-only searches do nothing.
- Missing, invalid, offline, or rejected requests show `Failed to fetch movies. Try again.`
- A newer search aborts the previous request and only the latest response updates the page.
- An aborted request will not display an error.
- Missing poster paths use the handout's placeholder image.
- Missing release dates display `N/A` and convert to year `0` when added.
- Missing or zero ratings display a safe fallback and convert to rating `0`.
- Adding the same TMDB result twice does nothing.
- Existing manual-add, toggle, delete, filter, summary, title, and localStorage behavior remain intact.

## Testing

Automated tests will cover the pure TMDB helpers and relevant source behavior without adding a large testing framework. Existing tests must remain green.

Final verification will include:

1. Run the complete test suite.
2. Run the production build.
3. Search with a valid key and confirm real titles, posters, years, and ratings.
4. Confirm the loading and failure states.
5. Confirm an empty search makes no request.
6. Perform rapid searches and confirm only the latest results appear.
7. Add a result twice and confirm only one copy exists.
8. Refresh and confirm an added result persists.
9. Confirm added results can be toggled, filtered, counted, and deleted.
10. Confirm manual movie entry still works and the console has no application errors.

## Git Workflow

Work will be implemented on `lab-06-tmdb`. The work will be split into meaningful commits aligned with the handout tasks. The API key will never be committed or printed. Pushing, merging Lab 06, and submitting the repository remain separate user-approved actions.
