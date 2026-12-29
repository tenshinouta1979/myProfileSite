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
- `data/projects.ts`: project cards. `in-progress` projects are listed under Active, the rest under Concepts & Past. An optional `repo` (public `owner/name`) shows the repository's last commit date. Add an optional `caseStudy` to give a project its own page at `/projects/<slug>`.
- `data/games.ts`: the Gamer section's line and current games. The smoke test checks the list, so update `scripts/smoke.mjs` with it.
- `content/updates.md`: paste a `## YYYY-MM-DD | slug` entry (template and valid slugs are at the top of the file). The newest entry sets the project's "Updated" date, and the three newest appear on the home page. An invalid date, slug, image, or link fails the build.
- `content/notes/*.mdx`: add a lower-case hyphenated filename and front matter with `title`, `description`, `date` (quoted YYYY-MM-DD), and `tag`. Only commit trusted MDX; it is compiled as code.
- `public/resume-ryan-lee.pdf`: regenerate the public résumé from `data/resume.ts` with `npm run resume:pdf` after installing Chromium as above.

The GitHub panel reads the public profile calendar and ranks languages by primary language among up to 100 recently updated public, non-fork repositories. The data is fetched at build time into `/api/github.json` (refreshed by the daily scheduled deploy). If GitHub rate-limits or is unreachable, the affected part falls back to a profile link and an unavailable message, and project last commit dates are omitted. An optional build-time `GITHUB_TOKEN` raises the REST limit (CI passes the workflow token); keep it out of source control.
