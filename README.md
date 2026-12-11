# HireReady AI

HireReady AI is a Next.js mock-interview app: signed-in users generate a five-question interview for a chosen role, record answers, receive Gemini feedback, and review their results.

## Stack

- Next.js 14 App Router and React
- Clerk authentication
- Gemini API (`GEMINI_MODEL`, default `gemini-3.5-flash-lite`)
- MySQL 8+ with `mysql2` and parameterized raw SQL

## Setup

1. Create a MySQL database configured for `utf8mb4`, then run `schema.sql` against it.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, and the Clerk keys. Keep all Gemini and database values server-only; never use `NEXT_PUBLIC_` for them.
3. Install packages and start the app:

   ```bash
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000), sign in, and create an interview.

## Verification

```bash
npm run build
```

The schema protects answers with a foreign key and uses a `(mockId, questionHash)` unique key, so re-saving an answer updates it rather than creating a duplicate.
