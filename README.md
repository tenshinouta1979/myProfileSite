# Ryan Lee · Portfolio

A Next.js portfolio with project case studies, a résumé, a GitHub activity panel, and an MDX engineering notebook.

See [DEPLOYMENT.md](DEPLOYMENT.md) for Cloudflare Pages setup and deployment.

## Run locally

Use Node.js 22 or newer (CI uses Node.js 24).

```sh
npm ci
npm run dev
```

Open <http://localhost:3000>. To check the production build:

```sh
npm run lint
npx tsc --noEmit
npm run build   # static export to out/
npm run start   # serves out/ with wrangler pages dev on :3000
```

In a second shell, install the browser with `npx playwright install chromium` and run `npm run test:smoke`. You can point tests at a different server via `BASE_URL`, use an installed Chromium via `CHROMIUM_PATH`, and capture screenshots with `CAPTURE_SCREENSHOTS=1`.

## Update content

- `data/resume.ts`: profile, links, metrics, tech stack, and experience (shown on `/experience`).
- `data/sections.ts`: main menu links.
- `data/connections.ts`: the Map section's hubs and connections; see [Connect a project on the map](#connect-a-project-on-the-map).
- `data/projects.ts`: projects. Each entry gets a home page card and its own page; see [Add a project](#add-a-project).
- `data/games.ts`: the Gamer section's line and current games. The smoke test checks the list, so update `scripts/smoke.mjs` with it.
- `content/updates.md`: paste a `## YYYY-MM-DD | slug` entry (the template is at the top of the file). Entries form the timeline on the project's page, and the first sentence of each of the five newest appears under Recent activity on the home page. An invalid date, slug, image, or link fails the build.
- `content/revisions.md`: when the site itself changes, paste a `## vX.Y | YYYY-MM-DD | Title` entry with `what:`, `how:` and `why:` (the template is at the top of the file). Entries appear on `/revisions`, and the highest version is shown in the footer. A repeated version, an invalid date, or a missing part fails the build.
- `content/notes/*.mdx`: add a lower-case hyphenated filename and front matter with `title`, `description`, `date` (quoted YYYY-MM-DD), and `tag`. Only commit trusted MDX; it is compiled as code.
- `public/resume-ryan-lee.pdf`: regenerate the public résumé from `data/resume.ts` with `npm run resume:pdf` after installing Chromium as above.

### Add a project

Paste this into the `projects` array in `data/projects.ts` and edit it. The card, the page at `/projects/<slug>`, and the smoke test pick it up automatically.

```ts
  {
    slug: 'my-project',      // lower-case, hyphenated; becomes the URL
    title: 'My Project',     // public, so use a descriptive name until the real one is registered
    status: 'in-progress',   // released | in-progress | paused | concept; sets the color
    badge: 'In progress',    // badge text, such as 'Sold' or 'In progress · Playable demo'
    icon: 'workflow',        // workflow | chart | founder | gamepad | company | share | vote | people
    summary: 'One short sentence for the card.',
    // Optional:
    // description: 'Longer text for the project page. The summary is used without it.',
    // cover: '/path/under/public.png',
    // demoHref: '/games/my-project/',
    // repo: 'owner/name',   // public GitHub repository
  },
```

- `in-progress` projects are listed under Active, the rest under Concepts & Past, in array order.
- "Updated" shows the newer of the project's latest `content/updates.md` entry and the last commit to `repo`, checked at build time. It is hidden when there is neither.
- An optional `caseStudy` adds architecture, context, approach, and takeaways to the page. Copy the shape from an existing entry.

### Connect a project on the map

Every project is a node on the home page map automatically. To connect one, add a line to `connections` in `data/connections.ts`:

```ts
  { from: 'ai', to: 'my-project', why: 'One short reason, shown on hover' },
```

- `from` and `to` are project slugs or hub ids, in either order. An unknown id, a repeated pair, or a self-connection fails the build.
- `hubs` in the same file holds the identities (Gamer, Ai, Experience) and themes (Ideas, Trust). Add one as `{ id, title, kind: 'identity' | 'theme', href? }`. Without `href`, a click only highlights its connections.
- Positions are computed at build time in `lib/graph.ts`, so there are no coordinates to edit. After adding a node, look at the map once to check that it still reads well.
- At 800px and below, the same connections appear as a grouped list. A project with no connections is on the graph but not in that list, and the smoke test reports it.
- Text here is public: use descriptive names for unregistered projects, as in `data/projects.ts`.

The GitHub panel reads the public profile calendar and ranks languages by primary language among up to 100 recently updated public, non-fork repositories. The data is fetched at build time into `/api/github.json` (refreshed by the daily scheduled deploy). If GitHub rate-limits or is unreachable, the affected part falls back to a profile link and an unavailable message, and project "Updated" dates come from `content/updates.md` alone. An optional build-time `GITHUB_TOKEN` raises the REST limit (CI passes the workflow token); keep it out of source control.
