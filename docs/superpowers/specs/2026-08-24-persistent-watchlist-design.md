# Persistent Watchlist Design

## Goal

Complete the missing Lab 03 watchlist interactions, then implement every graded Lab 04 persistence requirement from the supplied handout. The finished app must add, delete, toggle, filter, summarize, and clear movies while preserving the movie list and active filter across page refreshes.

## Scope

The work will retain the existing React, Vite, Tailwind CSS, and daisyUI stack. It will not add APIs or third-party libraries. The optional filter-specific browser title is excluded because the handout marks it as ungraded.

Although the Lab 04 handout says to edit only `src/App.jsx`, that instruction assumes the Lab 03 components already exist. This repository is missing `AddMovieForm`, `FilterBar`, and `SummaryBar`, and its existing movie components do not expose toggle or delete actions. Those prerequisite components and interfaces must therefore be restored before the Lab 04 effects can satisfy the acceptance criteria.

## Component Design

### `App.jsx`

`App` will own the canonical `movies` and `filter` state. It will provide handlers for adding a movie, toggling its watched status, deleting it, and clearing the complete list. It will derive the visible list from the active filter and pass data and callbacks to child components.

Two lazy initializers and three effects will synchronize state with browser systems:

- A lazy `movies` initializer reads the `movies` localStorage key once and falls back to the imported starter list.
- A `[movies]` effect serializes the current list to the `movies` key.
- A `[movies.length]` effect updates the title to `Movie Watchlist (N)`.
- A lazy `filter` initializer reads the `filter` key and accepts only `all`, `watched`, or `unwatched`.
- A `[filter]` effect saves the active filter.

The localStorage reader will safely recover from malformed JSON or a non-array value by using the starter list. A stored empty array remains valid and must not be replaced by defaults.

### `AddMovieForm.jsx`

The form will collect title, poster URL, year, genre, and rating. Title is required. Submission will create a movie with a stable unique ID, normalized numeric year and rating values, and `watched: false`, then reset the form.

### `FilterBar.jsx`

The filter bar will render All, Watched, and Unwatched buttons. It receives the current filter and a setter callback, visually identifies the active option, and uses lowercase storage values: `all`, `watched`, and `unwatched`.

### `SummaryBar.jsx`

The summary bar will show total, watched, and unwatched counts. The confirmed Clear All action will sit alongside it. Clear All will use the handout's confirmation message and call `setMovies([])` only after confirmation.

### `MovieList.jsx` and `MovieCard.jsx`

`MovieList` will pass each complete movie and the toggle/delete callbacks to `MovieCard`. `MovieCard` will retain the existing presentation while adding explicit watched-toggle and delete controls. An empty filtered result will render a helpful empty-state message instead of an empty grid.

## Data Flow

1. On first render, `movies` and `filter` are restored from localStorage.
2. `App` derives the visible movies from `filter`.
3. User actions update the canonical `movies` state through callbacks.
4. React rerenders the summary and filtered list.
5. Effects synchronize the changed list, filter, and movie count with localStorage and the browser title.
6. On refresh, the lazy initializers reconstruct the last saved state.

## Error and Edge-Case Handling

- Missing or malformed movie storage falls back to starter data.
- An empty stored list is preserved.
- An unknown stored filter falls back to `all`.
- Empty titles are rejected by form validation.
- Clear All cancellation leaves state unchanged.
- Filtering an empty list or a category with no matches shows an empty state.
- Effects use precise dependency arrays and do not update the state they observe, preventing render loops.

## Verification

Because the assignment prohibits new libraries and this repository has no test framework, verification will use the production build plus manual browser checks of the real interactions and persistence behavior.

Manual browser verification will follow the handout's acceptance criteria:

1. Add, toggle, and delete movies, refreshing after each action.
2. Confirm the browser title updates with the current count.
3. Select each filter and verify it survives refresh.
4. Clear all movies, refresh, and confirm the list remains empty.
5. Inspect localStorage for `movies` and `filter` keys.
6. Confirm the console has no application errors or missing-dependency warnings.

## Git Workflow

Work will remain on `lab-04-useeffect`. The missing Lab 03 foundation will receive its own meaningful commit, followed by separate commits for movie persistence, document-title synchronization, filter persistence, and Clear All. Existing unrelated changes will not be discarded, and pushing or merging will require explicit user approval.
