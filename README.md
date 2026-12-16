# PSU Academic Tickets & Event Approval

**Coursework project · IST 256**

A web development prototype exploring event-ticket workflows and event proposal review. The repository contains two related but separate flows: a browser-based ticketing demo and an event-submission/approval workflow backed by an Express API and SQLite.

## What the project demonstrates

- **Ticketing demo:** browse and manage sample listings, sign up, use a cart, and preview a registration flow. The storefront stores demo state in browser `localStorage`.
- **Event submission and approval:** submit an event proposal, review it in a queue, and change its status. The React pages call a JSON REST API served by Express; submission records are stored in SQLite.
- **Input and state handling:** validate required form fields, create records as `Pending`, filter by status, and accept only the supported `Pending`, `Approved`, or `Rejected` transitions.

## How the system fits together

~~~mermaid
flowchart LR
  A["Ticketing pages"] <--> B["Browser localStorage"]
  C["React submission page"] -->|POST| D["Express REST API"]
  E["React approval queue"] -->|GET and PATCH| D
  D <--> F["SQLite submissions"]
~~~

The ticket catalog/cart and the event-approval workflow use separate storage paths. That keeps the coursework prototypes simple to run, while making data ownership and the next integration step visible.

## Concepts and skills practiced

- Translating user tasks into page flows and form requirements
- HTML, CSS, JavaScript, Bootstrap, and React-based interfaces
- Client-side state and browser storage
- JSON requests, REST routes, and API error handling
- SQLite schema design, parameterized queries, and CRUD operations
- Input validation and approval-state transitions
- Separating demo behavior from production capabilities

## Run locally

Requires Node.js 16 or later.

~~~sh
npm install
npm start
~~~

Then open http://localhost:3000. The Express server serves the project pages and the submission API. SQLite creates its local database when the server starts; the database file is excluded from Git.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/submissions` | List submissions; optionally filter with `?status=Pending`, `Approved`, or `Rejected` |
| `POST` | `/api/submissions` | Create a submission; requires `title`, `description`, `speaker`, and `category` |
| `PATCH` | `/api/submissions/:id` | Change a submission's status |

## Scope and next iteration

This is a local coursework prototype. Ticket data is sample data, and the storefront does not process payments. It has no production authentication or deployed service. The next system-design step would be to bring ticket and submission data behind one API, then add automated tests and an authentication model before considering deployment.
