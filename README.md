# LearnRust — Interactive Rust Learning Platform

A self-hosted, zero-dependency learning website mirroring the 20-chapter structure of *The Rust Programming Language* ("The Book"), featuring:

- **20 Structured Chapters** building progressively from *Hello, World!* to a multithreaded web server.
- **Reinforcement Quizzes** at the end of every chapter with instant explanations and score tracking.
- **In-Browser Rust IDE** powered by your local `rustc` compiler (works completely offline), featuring Rustlings-style fix-it tasks, unit test tasks, real compiler diagnostics, progressive hints, error-code coaching, and revealable solutions.
- **5 Milestone Knowledge Tests** after Chapters 4, 8, 12, 16, and 20 to verify cumulative mastery.
- **Dark & Light Theme** inspired by `rust-lang.org`, with progress saved in `localStorage`.

## Quick Start

```bash
node server.js
# or
bash start.sh
```

Then open `http://127.0.0.1:3000` in your browser.

### Requirements

- `node` (no `npm install` required)
- `rustc` in `PATH`

### Optional Environment Variables

- `PORT` (default `3000`)
- `HOST` (default `127.0.0.1`)
