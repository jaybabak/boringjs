# BoringJS

> **Boring is a feature.**

**BoringJS** is a minimal, React-based web framework inspired by the early days of Next.js.  
It focuses on **file-based routing**, **simple server-side rendering**, and a **great developer experience**—without unnecessary abstractions, hidden magic, or platform lock-in.

If you miss when web frameworks were easy to understand, easy to debug, and predictable, BoringJS is for you.

---

## Why BoringJS?

Modern web frameworks are powerful—but often complex, magical, and hard to reason about.

BoringJS exists to:
- Bring back a **simple mental model**
- Prefer **conventions over configuration**
- Make SSR understandable again
- Avoid framework sprawl and over-engineering
- Stay close to React, not on top of it

No app router.  
No implicit edge/runtime confusion.  
No vendor lock-in.

Just React, Vite, and boring, predictable behavior.

---

## Features (MVP)

- ⚛️ **React-only**
- 📁 **File-based routing** (`pages/` directory)
- 🧠 **Simple SSR** (Server-Side Rendering)
- 🔥 **Fast dev server + HMR** via Vite
- 🛠️ **Zero-config by default**
- 🧩 **Minimal API surface**
- 📦 **Node.js runtime**
- 🧪 Open-source & hackable

---

## Non-Goals (By Design)

BoringJS intentionally does **not** try to:
- Be a full backend framework
- Hide where code runs
- Introduce multiple routing paradigms
- Add implicit caching or revalidation magic
- Compete on feature count

---

## Getting Started (Coming Soon)

> 🚧 BoringJS is currently in early development.

Planned CLI usage:

```bash
npx create-boring-app my-app
cd my-app
npm run dev
```

Or with the CLI directly:

```bash
boring dev     # Start dev server
boring build   # Build for production
boring start   # Run production server
```

## Project Structure

```text
my-app/
├─ pages/
│  ├─ index.jsx        → /
│  ├─ about.jsx        → /about
│  └─ blog/
│     └─ [id].jsx      → /blog/123
├─ public/
├─ index.html
└─ boring.config.js (optional)
```

### Routing Rules
- Every file in pages/ becomes a route.
- Nested folders create nested routes.
- Brackets define dynamic routes.

## Rendering Model

### Server-Side Rendering (SSR)
- Pages render on each request.
- HTML sent fully rendered.
- Great SEO and predictable behavior.

### Static-Site Generation (Planned)
- Optional build-time rendering.
- Static HTML output.
- CDN-friendly.

The MVP focuses on SSR first to keep complexity low.

## Tech Stack
- React
- Node.js
- Vite
- Express (or native HTTP)
- ES Modules

No custom bundler.
No reinventing tooling.

## Philosophy
- Make the easy things easy.
- Make the hard things explicit.
- Make the framework boring.

BoringJS should feel:
- Predictable
- Transparent
- Easy to debug
- Familiar to early Next.js users

## Status
🚧 Early development / experimental

APIs may change rapidly.
Not recommended for production yet.

## Contributing
Contributions are welcome.

If you believe frameworks should:
- Do less
- Be easier to understand
- Respect developer time

…you’ll fit right in.

## License
MIT © BoringJS contributors