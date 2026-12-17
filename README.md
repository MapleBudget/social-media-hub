# Social Media Hub

**Your social media command center: views, engagement, net followers, a posting calendar, a brand deals board and a cover editor, all in one place.**

I built this with Claude to run my own content as a part-time creator. It shows how every post is doing, what to post next, which brands are in the pipeline and who still owes me money. This is the open-source version, so you can run your own for free.

**[See The Live Demo →](https://socialmediahub.mvci.holdings)**

![The Home dashboard with the BoardUI Pro look](docs/screenshots/pro-home.webp)

*The Nelson look, built with BoardUI Pro ([See Below To Get It](#get-the-nelson-look-boardui-pro)).*

#### Calendar

![Posting calendar, Pro look](docs/screenshots/pro-calendar.webp)

#### Brand Deals

![Brand deals project board, Pro look](docs/screenshots/pro-deals.webp)

#### Covers

![Cover editor, Pro look](docs/screenshots/pro-covers.webp)

#### On Your Phone

<img src="docs/screenshots/pro-phone-home.webp" alt="Home on a phone, Pro look" width="320">

> **What you get from this repo:** the free version, built on [shadcn/ui](https://ui.shadcn.com) and [Recharts](https://recharts.org). It has every page and feature shown above. The screenshots above are my own copy after swapping in BoardUI Pro, a paid component library. The swap takes one Claude Code prompt if you have a license, and it's below.

### Free Version (shadcn/ui)

This is what you get when you clone the repo:

#### Home

![Home, free version](docs/screenshots/free-home.webp)

#### Calendar

![Calendar, free version](docs/screenshots/free-calendar.webp)

#### Brand Deals

![Brand deals, free version](docs/screenshots/free-deals.webp)

#### Covers

![Covers, free version](docs/screenshots/free-covers.webp)

## Get The Nelson Look (BoardUI Pro)

The code in this repo is the free shadcn/ui version. My own hub, the one at the top of this page, uses **[BoardUI Pro](https://boardui.com/?via=NelsonXLee)** for the calendar, the project board, the marketing dashboard and the charts. BoardUI Pro is a paid component library, so it can't be included here, but if you have a license, Claude Code can swap it in for you in a few minutes.

1. Get BoardUI Pro: **https://boardui.com/?via=NelsonXLee** (that's my affiliate link, thanks for the support).
2. Open this folder in [Claude Code](https://claude.com/claude-code) and paste this prompt:

```text
I have a BoardUI Pro license. Replace the shadcn/ui components in this project with BoardUI to get the Nelson look.

1. Add the BoardUI MCP server (claude mcp add boardui -- npx -y boardui@latest mcp) and log in with my license: npx boardui login <MY LICENSE KEY>
2. Run npx boardui init, and use a boardui.json so every BoardUI file goes in src/components/boardui/ (that folder is already in .gitignore).
3. Install template-marketing, calendar, project-board, stat-cards, area-chart-card, earnings-chart-card, bar-list-card, data-table, app-shell and sidebar.
4. Rebuild each page with BoardUI, keeping every data function, type and saved-data key exactly as it is:
   - Shell (src/app/layout.tsx and src/components/hub/app-sidebar.tsx): BoardUI app-shell and sidebar with the same Home, Calendar, Brand Deals, Covers and Settings links.
   - Home (src/app/page.tsx): the template-marketing layout, BoardUI stat-cards, chart cards for views, net followers and best day to post, and a data-table for Top Posts. Keep using summary(), series(), bestDay() and postsIn() from src/lib/metrics.ts.
   - Calendar (src/app/calendar/page.tsx): the BoardUI calendar, with drag to reschedule still saving through useStored("calendar").
   - Brand Deals (src/app/deals/page.tsx): the BoardUI project-board with the same COLUMNS, still saving through useStored("deals"), and keep the Owes Me total.
   - Covers and Settings: BoardUI cards and form controls. Keep src/lib/cover-canvas.ts as is.
5. Remove the shadcn components that are no longer used.
6. Run npm run lint and npm run build, fix anything that fails, then start the dev server and show me each page.

BoardUI Pro code is licensed per developer, so never commit it to a public repository. If this folder is a fork of the public repo, keep it private or keep the BoardUI files ignored.
```

Don't have Pro? Everything works with the free shadcn version, and you can restyle it however you like.

## What's Inside

- **Home:** views, engagement rate, net followers and sends per 1,000 people reached, with charts for daily views, follower gains, your best day to post, your audience and your top posts. Filter by platform and by 7, 30 or 90 days.
- **Calendar:** plan every video from idea to posted. Drag a post to another day to reschedule it.
- **Brand Deals:** a kanban board from Prospect to Paid. It totals your open pipeline and shows exactly who still owes you money, with overdue payments flagged.
- **Covers:** upload a video, scrub to the frame you like, write the title and export a 1080x1920 cover. It all happens in your browser.
- **Settings:** connect your real accounts, and back up or restore your data.

It starts with demo data, so you can try everything right away. The demo is set up as my account (Nelson Lee, @nelsonxlee), but every number, post, brand and deal in it is made up. Connect your own accounts to replace it with your real numbers.

## Quick Start

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/MapleBudget/social-media-hub.git
cd social-media-hub
npm install
npm run dev
```

Open http://localhost:3000.

## Connect Your Real Numbers With Composio

[Composio](https://composio.dev) handles the logins for Instagram and YouTube, so you never paste a password or an API token into this app.

1. Install the Composio CLI: `curl -fsSL https://composio.dev/install | sh`
2. Log in: `composio login`
3. Connect your accounts: `composio link instagram` and `composio link youtube`. Instagram needs a Business or Creator account.
4. Pull your numbers: `npm run sync`. This saves them to `data/live/metrics.json`, which is never committed.
5. Run the hub with your data: `npm run dev:live`

Run `npm run sync` again whenever you want fresh numbers.

**Prefer an API key?** Create a project in the Composio dashboard, connect Instagram and YouTube there, copy `.env.example` to `.env.local` and set `COMPOSIO_API_KEY`. `npm run sync` uses the key instead of the CLI.

**What gets pulled:** your Instagram profile, follower count, daily reach and follower gains for the last 30 days, and your recent Reels with views, reach, likes, comments, shares, saves and average watch time. From YouTube, your subscriber count. TikTok isn't supported yet.

## Deploy It

The hub builds to plain static files, so it runs anywhere.

**Cloudflare Pages (free):** connect your fork in the Cloudflare dashboard with build command `npm run build` and output directory `out`. Or deploy from your computer with `npm run build && npx wrangler pages deploy out`.

**With your real numbers:** run `npm run sync`, then `npm run build:live`, then deploy the `out` folder. Your numbers are baked into the build, so only deploy it somewhere private, or behind [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/policies/access/), if you don't want them public.

## Make It Yours

To put your own name on the demo, edit `creator` in `scripts/generate-demo.mjs` and run `npm run demo:data`. Your real name comes through automatically once you run `npm run sync`.


| Part | Where |
|---|---|
| Pages | `src/app/` (Home, `calendar/`, `deals/`, `covers/`, `settings/`) |
| Metric math (totals, deltas, best day) | `src/lib/metrics.ts` |
| Deal stages, content statuses | `src/app/deals/page.tsx`, `src/lib/content.ts` |
| Currency rates for deal totals | `USD_RATE` in `src/lib/format.ts` |
| Cover layout | `src/lib/cover-canvas.ts` |
| Colours and fonts | `src/app/globals.css` |
| Demo data | `scripts/generate-demo.mjs` (run `npm run demo:data`) |
| Composio sync | `scripts/sync-composio.mjs` |

### Your Own AI Instructions

The hub ships an AI instructions page (`/ai-instructions/`), the same page as Markdown (`/ai-instructions.md`), `/llms.txt`, `/robots.txt` and `/sitemap.xml`, so AI assistants describe your copy correctly. They read these build-time variables. Set them in `.env.local` or in your host's build settings, then rebuild. Anything you leave out falls back to the original live demo.

| Variable | What it sets | Default |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Your site's address, used in every link, robots.txt and the sitemap | `https://socialmediahub.mvci.holdings` |
| `NEXT_PUBLIC_SITE_OWNER` | Whose hub this is, shown as "Made by" | `Nelson Lee` |
| `NEXT_PUBLIC_SITE_OWNER_HANDLE` | Your handle | `@nelsonxlee` |
| `NEXT_PUBLIC_SITE_OWNER_URL` | Where your name links to | `https://www.instagram.com/nelsonxlee` |
| `NEXT_PUBLIC_REPO_URL` | Your fork's repository | `https://github.com/MapleBudget/social-media-hub` |

The wording itself lives in `src/lib/ai-instructions.ts`.

There's also a Claude Code skill in `.claude/skills/social-media-hub/` that knows how to set up, customize and deploy this project. Just ask Claude.

## Privacy

- Your deals, calendar and covers are saved in your own browser (localStorage). Download a backup from Settings to move them.
- Your metrics stay on your computer in `data/live/`, which is git-ignored.
- No analytics, no tracking and no server.

## Credits

Built by [Nelson Lee](https://www.instagram.com/nelsonxlee) with Claude. Components from [shadcn/ui](https://ui.shadcn.com), charts by [Recharts](https://recharts.org), and connections by [Composio](https://composio.dev).

## License

[MIT](LICENSE)
