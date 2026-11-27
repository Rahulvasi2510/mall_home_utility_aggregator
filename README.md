# Handy — Local utility services

Handy is a responsive web MVP for discovering and booking verified neighborhood service professionals for home and facility jobs. The interface includes client, provider, and admin views.

## Run locally

No build step or package installation is required. Open `index.html` in a browser, or serve this folder with any static file server, for example:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Included in this MVP

- Browse electricians, plumbers, carpenters, tailors, and maintenance professionals.
- Search by service need and neighborhood; filter for availability or verification; sort by rating or hourly price.
- Review a provider's experience, rating, availability, service area, hourly price, and customer reviews.
- Submit an instant or scheduled booking request without in-app payment.
- Request residential or commercial/mall service.
- Review booking history and status; cancel a request that has not yet been accepted.
- Rate completed services and report an issue for manual admin review.
- Submit a provider profile with service category, experience, rates, service area, skills, and an ID/skills document selection.
- Use the provider hub to select a demo provider account, accept or decline assigned requests, start work, mark jobs complete, and toggle availability.
- Use the admin view to review applications, approve/reject profiles, monitor requests, and resolve reported issues.
- Keep demo bookings, reviews, provider applications, disputes, and profile availability in browser `localStorage`.

## Technical notes

- `index.html` contains the semantic page structure and accessible dialog shell.
- `styles.css` provides the responsive desktop/mobile layouts and component styles.
- `app.js` implements client-side filtering, booking workflows, role dashboards, and local persistence.
- The provider list, users, and pending applications are seeded demo data. The client and provider identities are illustrative, not authenticated accounts.
- Provider document selection is local only: file names are recorded for the admin demo view, but file contents are never uploaded or persisted. Do not select real identity documents in this demo.
- This is a browser-only prototype, not a production service: it has no API, authentication, server-side storage, real identity verification, maps integration, notifications, or payment processing. Browser storage is not a secure shared database. A production deployment needs a secured REST API, persistent database, role-based access control, secure document upload and review, server-side validation, and operational monitoring.

## Core records

- **Provider:** name, service category, experience, hourly price, service area, availability, verification, rating.
- **Booking:** requester/provider references, service, job description, scheduled date/time, location, notes, status, creation time.
- **Provider application:** applicant name, trade, experience, submission time.

