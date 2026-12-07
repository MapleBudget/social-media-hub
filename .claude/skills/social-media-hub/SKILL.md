---
name: social-media-hub
description: Set up, customize, connect and deploy this Social Media Hub (a creator command center with a metrics dashboard, posting calendar, brand deals board and cover editor). Use when the user wants to run it, connect their Instagram or YouTube numbers through Composio, change pages or deal stages, swap in BoardUI Pro, or deploy it.
---

# Social Media Hub: Set Up And Customize

This is a Next.js app (App Router, TypeScript, Tailwind v4, shadcn/ui, Recharts) that builds to static files in `out/`. Metrics come from a JSON file. Deals, calendar posts and covers are saved in the browser.

## 1. Run It

```bash
node --version   # 20 or newer
npm install
npm run dev      # http://localhost:3000 with demo data
```

`npm run lint` and `npm run build` must pass before you finish any change.

## 2. Connect Real Numbers (Composio)

Run the commands yourself, and hand only browser steps to the user.

1. Check for the CLI: `composio --version`. If it's missing, the user installs it with `curl -fsSL https://composio.dev/install | sh`.
2. `composio login` opens a browser, so ask the user to run it by typing `! composio login`.
3. Linking also opens a browser: ask the user to run `! composio link instagram` and `! composio link youtube`. Instagram needs a Business or Creator account linked to a Facebook Page.
4. Run `npm run sync`. It writes `data/live/metrics.json` and prints what it found.
5. Run `npm run dev:live` to view it.

Never ask for, print or store the user's passwords or tokens. With an API key instead of the CLI, it goes in `.env.local` as `COMPOSIO_API_KEY` (git-ignored).

If a metric comes back unavailable, the sync script skips it and says so. Instagram insights only cover the last 30 days per request.

## 3. Customize

- Deal stages: `COLUMNS` in `src/app/deals/page.tsx`. Existing saved deals keep their stage key, so map old keys if you rename one.
- Content statuses: `src/lib/content.ts`.
- Home metrics: `src/lib/metrics.ts`. Pages only call `summary`, `series`, `bestDay` and `postsIn`.
- Cover layout: `src/lib/cover-canvas.ts` (1080x1920).
- Theme: CSS variables in `src/app/globals.css`. `--primary` and `--chart-1` to `--chart-5` set the accent colours.
- Copy style: Title Case for titles, buttons, labels and nav; sentence case for hints, errors and toasts.

## 4. BoardUI Pro Swap

Follow the prompt in the README section "Get The Nelson Look". BoardUI Pro files go in `src/components/boardui/`, which is git-ignored. Never commit BoardUI Pro source to a public repo: its license forbids publishing it.

## 5. Deploy

- Demo or public build: `npm run build`, then deploy `out/` (Cloudflare Pages: build command `npm run build`, output `out`).
- With real numbers: `npm run sync && npm run build:live`, then deploy `out/` somewhere private or behind Cloudflare Access, because the numbers are baked into the files.
- Check the deployed URL loads every page before you report back.
