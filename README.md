# VBDF 2047 Clone

A local frontend + backend clone of the Viksit Bharat Development Forum 2047 website.

## What It Includes

- Public landing page with hero, about, leadership, pillars, partnerships, impact, programs, contact, and newsletter sections
- Express backend APIs for contact submissions and newsletter subscriptions
- Password-gated admin dashboard for reviewing stored submissions
- Local JSON-based persistence under `data/`

## Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example`.

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open:
   - Site: `http://localhost:5000`
   - Admin: `http://localhost:5000/admin`

## API

- `GET /api/health`
- `POST /api/contact`
- `POST /api/newsletter`
- `POST /api/admin/login`
- `GET /api/admin/contacts`
- `GET /api/admin/newsletter`

## Notes

- Admin login uses `ADMIN_PASSWORD` from `.env`.
- Submissions are stored locally in:
  - `data/contact-requests.json`
  - `data/newsletter-subscribers.json`
