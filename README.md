# Unix Terminal Portfolio — Kalind Koirala

Single-page developer portfolio with a Unix terminal aesthetic: typewriter intro, profile image, auto-scroll, syntax highlighting, and an interactive shell after the session completes.

Content sourced from [kalindkoirala.com.np](https://kalindkoirala.com.np/).

## Quick start

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Customize your content

Edit **`profile`** in **[`src/content/portfolio.ts`](src/content/portfolio.ts)** — name, bio, skills, experience, projects, contact links, and `profileImage`. The intro session and shell commands are generated from that data.

To change the shell prompt (`user@host:path$`), update `terminal` in the same file:

```ts
terminal: {
  user: 'alex',
  host: 'portfolio',
  cwd: '~',
},
```

Update **[`index.html`](index.html)** `title`, `meta description`, and `author` to match your `siteMeta`.

## Build & deploy

```bash
npm run build
npm run preview   # optional local check of production build
```

Deploy the `dist/` folder to any static host (Vercel, Netlify, GitHub Pages, Cloudflare Pages).

### Vercel

```bash
npx vercel
```

### GitHub Pages

Set `base` in `vite.config.ts` to your repo name if needed, then deploy `dist/` via GitHub Actions or `gh-pages` branch.

## Interaction

- Lines type out sequentially with a blinking cursor; the terminal **auto-scrolls** as content appears.
- **Click** or press any **key** during the intro to skip lines.
- When the session finishes, type real commands: `whoami`, `cat about.txt`, `feh profile.jpeg`, `ls -la skills/`, `cat experience.log`, `ls projects/`, `cat projects/<slug>.md`, `echo $CONTACT`, `help`, `clear`.
- **↑ / ↓** for command history.
- Respects `prefers-reduced-motion` (instant reveal, no blink animation).

## Project structure

| Path | Purpose |
|------|---------|
| `src/content/portfolio.ts` | Your portfolio data (edit here) |
| `src/content/buildSession.ts` | Builds terminal script from data |
| `src/hooks/useTypewriter.ts` | Typing animation logic |
| `src/components/Terminal.tsx` | Main terminal UI |
| `src/styles/terminal.css` | Terminal theme & tokens |

## Tech stack

- Vite + React + TypeScript
- No backend, no router — one landing page only
