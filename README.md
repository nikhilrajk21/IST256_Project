# IST 256 Project

A student project that combines a ticketing website with a content submission and approval workflow. The static pages are served by an Express application, and submissions are stored in SQLite.

## Run locally

1. Install Node.js 16 or a compatible later release.
2. From this directory, install dependencies:

   ```sh
   npm install
   ```

3. Start the server:

   ```sh
   npm start
   ```

4. Open http://localhost:3000.

The SQLite database file is created locally when the server initializes the submissions table. It is intentionally excluded from Git so each checkout starts with a clean local database.

## Submission API

- `GET /api/submissions` — list submissions; add `?status=Pending`, `?status=Approved`, or `?status=Rejected` to filter.
- `POST /api/submissions` — create a submission. Requires `title`, `description`, `speaker`, and `category`; `date` and `location` are optional.
- `PATCH /api/submissions/:id` — set a submission status to `Pending`, `Approved`, or `Rejected`.

## Project files

- `server.js`, `db.js` — Express API and SQLite setup.
- `submission.html`, `submission.jsx`, `approval.html`, `approval.jsx` — proposal submission and review pages.
- `index.html`, `signup.html`, `tickets.html`, `cart.html`, `finalization.html` — ticketing flow.
- `styles.css`, `*.js`, `*.json` — page behavior, styling, and sample ticket data.
