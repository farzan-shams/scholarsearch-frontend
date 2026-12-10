# ScholarSearch — Frontend

The web app for ScholarSearch, a search engine over 3M+ open-access academic papers. Built with Next.js (App Router), React and TypeScript.

Backend and data pipeline: [scholarsearch-backend](https://github.com/farzan-shams/scholarsearch-backend)

> Status: in active development.

<!-- Add screenshots: save them in docs/ and uncomment.
![Search results](docs/search.png)
![Paper page](docs/paper.png)
-->

## Features

- **Search** with debounced input, title autocomplete (keyboard navigable), and the query, filters and page kept in the URL so every result page is shareable.
- **Filters and sorting**: year range, minimum citations, sort by relevance, citations or recency.
- **Facets sidebar**: top authors, top venues and a year histogram for the current results.
- **Paper page**: abstract, authors, venue, DOI, references and cited-by lists, figures extracted from the open-access PDF, and PDF download.
- **Accounts**: sign up, log in, email verification, forgot and reset password, change password. Sessions use an HTTP-only cookie set by the API.
- **Saved papers** list per user.
- **Light and dark themes**, persisted per browser with no flash on load.

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, ESLint.

## Running locally

Start the [backend](https://github.com/farzan-shams/scholarsearch-backend) first (it serves on `http://localhost:8000`).

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The API address defaults to `http://localhost:8000`. To point at another backend, create `.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=https://your-api.example.com
```

## Project layout

```
src/
  app/              routes: search, papers/[id], saved, settings, auth pages
  components/       Navbar, Sidebar (facets), ResultCard, Pagination, SuggestionsDropdown
  contexts/         auth, saved papers and theme state
  lib/api.ts        typed client for every backend endpoint
  types/            shared response types
```
