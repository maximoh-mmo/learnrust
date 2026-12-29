# LearnRust — Interactive Rust Learning Platform

A self-hosted, zero-dependency learning website mirroring the 20-chapter structure of *The Rust Programming Language* ("The Book") plus a bonus **Async Rust** chapter, featuring:

- **21 Structured Chapters** building progressively from *Hello, World!* to a multithreaded web server and async futures.
- **Reinforcement Quizzes** at the end of every chapter with instant explanations and score tracking.
- **In-Browser Coding Lab** powered by your local `rustc` compiler offline — with automatic fallback to the public **Rust Playground API** (`play.rust-lang.org`) when hosted statically without a local server. Features **27 original Rustlings-style fix-it tasks** and unit tests, real compiler diagnostics, progressive hints, error-code coaching, and revealable solutions.
- **5 Milestone Knowledge Tests** after Chapters 4, 8, 12, 16, and 20 to verify cumulative mastery.
- **Reference & Cheatsheet** covering derivable traits, smart pointers, common compiler error codes, and Rust 2021–2023 idioms.
- **Dark & Light Theme** inspired by `rust-lang.org`, with progress saved automatically on your device (`localStorage`), plus **Export / Import JSON backup** and optional **cross-device account sync** (`☁ Sync`, stored locally in gitignored `data/users.json` when self-hosted).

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

## Attribution

- Chapter arc and topic progression are inspired by [*The Rust Programming Language*](https://doc.rust-lang.org/book/) (dual-licensed MIT OR Apache-2.0).
- The interactive fix-it exercise style is inspired by [*Rustlings*](https://github.com/rust-lang/rustlings) (MIT license).
- LearnRust is an independent project. All lessons, quizzes, and Coding Lab exercises in this repository are original content created for this platform and are not affiliated with or endorsed by the Rust Project.

## License

Released under the [MIT License](LICENSE).
