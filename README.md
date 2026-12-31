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

- `data/resume.ts`: profile, links, work style, metrics, tech stack, and experience (the home page shows recent roles; `/experience` shows everything).
- `data/sections.ts`: main menu links, including the ones under More.
- `data/projects.ts`: projects. Each entry gets a home page card and its own page; see [Add a project](#add-a-project).
- `data/identities.ts`: the Identity section's tiles, each with a `name`, one short `line`, an `icon`, and a `tone` (color). Copy an entry to add one; the page and the smoke test pick it up automatically. Use the `sparkles` icon when no other fits.
- `data/games.ts`: the current games listed under Now playing in the Identity section. The smoke test checks the list, so update `scripts/smoke.mjs` with it.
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
    skills: ['Skill'],       // what the project is evidence of
    // Optional:
    // description: 'Longer text for the project page. The summary is used without it.',
    // cover: '/path/under/public.png',
    // demoHref: '/games/my-project/',
    // repo: 'owner/name',   // public GitHub repository
  },
```

- Only `released` projects are public, in array order. Other statuses stay in the file but are not rendered.
- The activity feed, updates, "Updated" dates, GitHub panel and revisions page are currently hidden, so `content/updates.md` and `content/revisions.md` are not shown.
- The PokerMind Pro demo files remain under `public/games/` but are redirected away in `public/_redirects`.
- An optional `caseStudy` adds architecture, context, approach, and takeaways to the page. Copy the shape from an existing entry.

The GitHub panel reads the public profile calendar and ranks languages by primary language among up to 100 recently updated public, non-fork repositories. The data is fetched at build time and rendered into the page (refreshed by the daily scheduled deploy). If GitHub rate-limits or is unreachable, the affected part falls back to a profile link and an unavailable message, and project "Updated" dates come from `content/updates.md` alone. An optional build-time `GITHUB_TOKEN` raises the REST limit (CI passes the workflow token); keep it out of source control.
