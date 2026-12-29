# LearnRust — Interactive Rust Learning Platform

A zero-dependency interactive Rust learning website mirroring the 20-chapter structure of *The Rust Programming Language* ("The Book") plus a bonus **Async Rust** chapter, designed for both **complete beginners** and **experienced developers**:

- **21 Structured Chapters (112 Sections)** across 5 progressive parts, each with a clickable lesson outline, scannable bullet summaries, focused code examples, and collapsible **Beginner walkthrough** boxes (minimized by default in **Concise** mode, or expandable all at once in **Guided** mode).
- **84 Reinforcement Quiz Questions** (4 per chapter) with instant explanations and score tracking.
- **In-Browser Coding Lab (44 Original Tasks)** with real `rustc` compiler diagnostics, progressive hints, error-code coaching, and revealable solutions — automatically powered by the public **Rust Playground API** (`play.rust-lang.org`) when hosted statically, or your local `rustc` offline.
- **5 Milestone Knowledge Tests** after Chapters 4, 8, 12, 16, and 20 to verify cumulative mastery.
- **Collapsible Progress Sidebar** that minimizes into a compact vertical breadcrumb progress rail with anchored **Reference & Cheatsheet** and **Rust Scratchpad** shortcuts.
- **Dark & Light Theme**, automatic browser persistence (`localStorage`), **Export / Import JSON backup**, and optional cross-device sync when self-hosted.

## Deploying Live (Static — Cloudflare Pages)

The entire live site lives in `public/` and needs **no build step** and **no backend server**:

1. Connect this repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Set:
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `public`
3. Deploy!
   - `public/_headers` automatically applies strict security headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) and cache rules.
   - Code execution runs safely in the browser via the official `play.rust-lang.org` Playground API (zero arbitrary-code risk on your infrastructure).

### Optional: Cross-Device User Sync (Cloudflare Pages Functions + D1)

This repo includes ready-to-use serverless endpoints in `functions/api/*` (powered by D1 SQLite and Web Crypto PBKDF2-SHA256) so visitors can optionally create an account and sync progress across devices while Rust code continues to execute safely via the Playground API:

1. Create a D1 database:
   ```bash
   npx wrangler d1 create learnrust-db
   ```
2. Copy the returned `database_id` into `wrangler.toml`.
3. Apply the schema to your remote D1 database:
   ```bash
   npx wrangler d1 execute learnrust-db --remote --file=schema.sql
   ```
4. In **Cloudflare Dashboard → Pages project → Settings → Bindings**, add a **D1 database** binding:
   - **Variable name:** `DB`
   - **D1 database:** `learnrust-db`
5. Redeploy. `GET /api/health` will now return `{ "syncEnabled": true, "runtime": "cloudflare-pages" }` and the **Sign In / Create Account** form will appear automatically inside **☁ Sync**.

## Local / Offline Development

```bash
node server.js
# or
bash start.sh
```

Then open `http://127.0.0.1:3000` in your browser.

### Local Requirements

- `node` (no `npm install` required)
- `rustc` in `PATH` *(optional — automatically falls back to the Rust Playground API when `rustc` is unavailable)*

### Optional Environment Variables (`server.js`)

- `PORT` (default `3000`)
- `HOST` (default `127.0.0.1`)
- `ALLOW_LOCAL_RUN` — enabled automatically on localhost (`127.0.0.1` / `localhost` / `::1`) and disabled by default when bound to a non-localhost interface so arbitrary code is never executed unsandboxed on a public host.

## Attribution

- Chapter arc and topic progression are inspired by [*The Rust Programming Language*](https://doc.rust-lang.org/book/) (dual-licensed MIT OR Apache-2.0).
- The interactive fix-it exercise style is inspired by [*Rustlings*](https://github.com/rustlings/rustlings) (MIT license).
- LearnRust is an independent project. All lessons, quizzes, and Coding Lab exercises in this repository are original content created for this platform and are not affiliated with or endorsed by the Rust Project.

## License

Released under the [MIT License](LICENSE).
