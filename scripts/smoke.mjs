import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { connections, hubs } from '../data/connections.ts';
import { projects, statusLabels } from '../data/projects.ts';
import { buildGraph } from '../lib/graph.ts';
import { parseRevisions } from '../lib/revisions.ts';
import { firstSentence, latestDate, parseUpdates } from '../lib/updates.ts';

const baseURL = process.env.BASE_URL || 'http://localhost:3000';
const screenshots = process.env.CAPTURE_SCREENSHOTS === '1';
const output = 'screenshots-local';
const routes = [
  ['home', '/', 'I picture a new world. Then I build.'],
  ['experience', '/experience', 'Experience'],
  ['revisions', '/revisions', 'Revisions'],
  ['project', '/projects/event-driven-ai-rag', 'RAG Pipeline'],
  ['showcase', '/projects/pokermind-pro', 'PokerMind Pro'],
  ['note', '/notes/zero-trust-cross-domain-sso', 'Designing Zero-Trust Cross-Domain SSO for Public Sector Platforms'],
];
for (const { slug, title } of projects) {
  if (!routes.some(([, path]) => path === `/projects/${slug}`)) routes.push([`project-${slug}`, `/projects/${slug}`, title]);
}
if (screenshots) await mkdir(output, { recursive: true });

const updates = parseUpdates(await readFile('content/updates.md', 'utf8'));
const revisions = parseRevisions(await readFile('content/revisions.md', 'utf8'));

// Unregistered projects must keep their descriptive names.
for (const [slug, title] of [
  ['companyhq', 'CompanyHQ'],
  ['trading-strategy-sns', 'Trading Strategy SNS'],
  ['tradebot', 'Tradebot'],
  ['crowd-adjudication', 'Crowd Adjudication'],
  ['senior-expert-network', 'Senior Expert Network'],
]) assert.equal(projects.find((project) => project.slug === slug)?.title, title, `${slug} public name`);

const icon = 'games/pokermindpro/icons/Icon-512.png';
assert.deepEqual(
  parseUpdates(`## 2026-01-01 | rag\r\nimage: /${icon}\r\nOne.\r\nlink: https://example.com/a\r\nTwo.\n## 2026-01-02 | companyhq\nNewer.\n`),
  [
    { date: '2026-01-02', slug: 'companyhq', body: 'Newer.' },
    { date: '2026-01-01', slug: 'event-driven-ai-rag', body: 'One. Two.', image: `/${icon}`, link: 'https://example.com/a' },
  ], 'updates parse, alias and sort');
for (const [entry, reason] of [
  ['## 2026-02-30 | companyhq\nText', /invalid date/],
  ['## 2026-01-01 | unknown\nText', /unknown project slug/],
  ['## 2026-01-01 companyhq\nText', /heading must be/],
  ['## 2026-01-01 | companyhq\nlink: https://example.com', /no text/],
  ['## 2026-01-01 | companyhq\nText\nlink: javascript:alert(1)', /link must start/],
  ['## 2026-01-01 | companyhq\nText\nimage: /missing.png', /image not found/],
  ['## 2026-01-01 | companyhq\nText\nimage: /../outside.png', /image must be/],
  ['## 2026-01-01 | companyhq\nText\nimage: /games/pokermindpro/icons/brand.svg', /image must be/],
]) assert.throws(() => parseUpdates(entry), reason);
console.log('PASS updates parser: valid entries, alias, ordering and rejected entries');

const parts = 'what: One.\nhow: Two.\nwhy: Three.';
assert.deepEqual(
  parseRevisions(`<!-- template -->\n## v2.9 | 2026-01-01 | Older\r\nWhat: One\r\nmore.\r\nhow: Two.\r\nwhy: Three.\n## v2.10 | 2026-01-02 | Newer\n${parts}\n`),
  [
    { version: 'v2.10', date: '2026-01-02', title: 'Newer', what: 'One.', how: 'Two.', why: 'Three.' },
    { version: 'v2.9', date: '2026-01-01', title: 'Older', what: 'One more.', how: 'Two.', why: 'Three.' },
  ], 'revisions parse and sort by version number');
for (const [entry, reason] of [
  ['', /no entries/],
  [`Text\n## v2.0 | 2026-01-01 | Title\n${parts}`, /:1: text before the first/],
  [`## v2.0 | 2026-01-01\n${parts}`, /heading must be/],
  [`## 2.0 | 2026-01-01 | Title\n${parts}`, /version must look like/],
  [`## v2.0 | 2026-02-30 | Title\n${parts}`, /invalid date/],
  [`## v2.0 | 2026-01-01 | A\n${parts}\n## v2.0 | 2026-01-01 | B\n${parts}`, /:5: version is used twice/],
  ['## v2.0 | 2026-01-01 | Title\nwhat: One.\nhow: Two.', /why: is missing/],
  ['## v2.0 | 2026-01-01 | Title\nText', /must start with/],
  [`## v2.0 | 2026-01-01 | Title\n${parts}\nwhat: Again.`, /more than one what/],
]) assert.throws(() => parseRevisions(entry), reason);
console.log('PASS revisions parser: valid entries, version order and rejected entries');

assert.equal(latestDate('2026-01-02', '2026-01-03'), '2026-01-03', 'newer commit wins');
assert.equal(latestDate('2026-01-04', '2026-01-03'), '2026-01-04', 'newer entry wins');
assert.equal(latestDate('2026-01-02', null), '2026-01-02', 'the entry is used when GitHub is unavailable');
assert.equal(latestDate(undefined, null), undefined, 'no date');
assert.equal(firstSentence('Version 1.5 is out. More soon.'), 'Version 1.5 is out.');
console.log('PASS updated date and first sentence');

const graph = buildGraph(projects, hubs, connections);
assert.deepEqual(graph, buildGraph(projects, hubs, connections), 'map layout is the same on every build');
assert.deepEqual(graph.nodes.filter(({ id }) => !connections.some(({ from, to }) => from === id || to === id)).map(({ id }) => id), [], 'every map node is connected');
for (const pair of [
  ['gamer', 'pokermind-pro'], ['trading-strategy-sns', 'tradebot'], ['crowd-adjudication', 'senior-expert-network'],
  ['ai', 'event-driven-ai-rag'], ['ai', 'trading-strategy-sns'], ['ai', 'pokermind-pro'], ['experience', 'companyhq'], ['experience', 'degreecenter'],
]) assert.ok(connections.some(({ from, to }) => pair.includes(from) && pair.includes(to)), `map connects ${pair.join(' and ')}`);
for (const [edges, reason] of [
  [[{ from: 'ai', to: 'missing', why: '' }], /unknown id: missing/],
  [[{ from: 'ai', to: 'ai', why: '' }], /connected to itself/],
  [[{ from: 'ai', to: 'gamer', why: '' }, { from: 'gamer', to: 'ai', why: '' }], /connected twice/],
]) assert.throws(() => buildGraph(projects, hubs, edges), reason);
console.log('PASS map data: stable layout, required connections and rejected entries');

const formatDate = (date) => new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date));

// With a repository, the last commit seen at build time may be newer than the newest entry.
async function checkUpdated(container, { slug, repo }) {
  const entry = updates.find((update) => update.slug === slug)?.date;
  const label = container.locator('.updated');
  if (!await label.count()) return assert.equal(entry, undefined, `${slug} updated date is missing`);
  const date = await label.locator('time').getAttribute('datetime');
  assert.equal(await label.textContent(), `Updated ${formatDate(date)}`, `${slug} updated label`);
  if (repo) assert.ok(!entry || date >= entry, `${slug} updated date is not older than its newest entry`);
  else assert.equal(date, entry, `${slug} updated date`);
}

async function checkMap(page, device) {
  const map = page.locator('#map');
  await map.getByRole('heading', { level: 2, name: 'Map', exact: true }).waitFor();
  if (device === 'mobile') {
    assert.equal(await map.locator('.map-graph').isVisible(), false, 'no graph on mobile');
    assert.ok(await map.locator('.map-list').isVisible(), 'map list is visible on mobile');
    assert.deepEqual((await map.locator('.map-list li > span').allTextContents()).sort(), connections.map(({ why }) => why).sort(), 'each connection is listed once');
    return;
  }
  assert.equal(await map.locator('.map-list').isVisible(), false, 'no map list on desktop');
  assert.deepEqual(await map.locator('.map-node').evaluateAll((all) => all.map((node) => [node.dataset.node, node.querySelector('.map-label').textContent, node.getAttribute('href')])),
    graph.nodes.map(({ id, title, href }) => [id, title, href ?? null]), 'map nodes and links');
  assert.equal(await map.locator('line').count(), connections.length, 'one line per connection');
  const collisions = await map.locator('.map-stage').evaluate((stage) => {
    const outer = stage.getBoundingClientRect();
    const boxes = [...stage.querySelectorAll('.map-node')].map((node) => [node.dataset.node, node.getBoundingClientRect()]);
    return boxes.flatMap(([id, a], index) => [
      ...(a.left < outer.left || a.right > outer.right || a.top < outer.top || a.bottom > outer.bottom ? [`${id} is outside`] : []),
      ...boxes.slice(index + 1).filter(([, b]) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom).map(([other]) => `${id} overlaps ${other}`),
    ]);
  });
  assert.deepEqual(collisions, [], 'map nodes are readable');

  const node = (id) => map.locator(`[data-node="${id}"]`);
  const lit = () => map.locator('.map-node.is-lit').evaluateAll((all) => all.map(({ dataset }) => dataset.node).sort());
  const around = (id) => [...new Set(connections.filter(({ from, to }) => from === id || to === id).flatMap(({ from, to }) => [from, to]))].sort();
  await node('pokermind-pro').hover();
  await map.locator('.map-panel').getByText('Grew out of playing games').waitFor();
  assert.deepEqual(await lit(), around('pokermind-pro'), 'hover highlights neighbors');
  assert.equal(await map.locator('line.is-lit').count(), around('pokermind-pro').length - 1, 'hover highlights connections');
  if (screenshots) await map.screenshot({ path: `${output}/map-${page.viewportSize().width}.png` });
  await page.mouse.move(0, 0);
  await map.locator('.map-hint').waitFor();
  assert.deepEqual(await lit(), [], 'highlight clears');
  await node('trust').focus();
  assert.deepEqual(await lit(), around('trust'), 'keyboard focus highlights neighbors');
  await node('trust').blur();

  // Dragging pulls neighbors along, does not open the page, and springs back.
  const place = (id) => node(id).evaluate(({ style }) => [style.left, style.top]);
  const [home, neighborHome] = [await place('tradebot'), await place('trading-strategy-sns')];
  await map.locator('.map-stage').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const dot = await node('tradebot').locator('.map-dot').boundingBox();
  const stage = await map.locator('.map-stage').boundingBox();
  await page.mouse.move(dot.x + dot.width / 2, dot.y + dot.height / 2);
  await page.mouse.down();
  await page.mouse.move(stage.x + stage.width / 2, stage.y + stage.height / 2, { steps: 8 });
  await page.waitForTimeout(300);
  assert.notDeepEqual(await place('tradebot'), home, 'node follows the pointer');
  assert.notDeepEqual(await place('trading-strategy-sns'), neighborHome, 'neighbor is pulled along');
  await page.mouse.up();
  await page.waitForFunction(([id, left, top]) => {
    const { style } = document.querySelector(`[data-node="${id}"]`);
    return style.left === left && style.top === top;
  }, ['tradebot', ...home]);
  assert.equal(new URL(page.url()).pathname, '/', 'dragging does not navigate');
  await page.mouse.move(0, 0);
}

// Exactly one menu link is active, and it is the only one that looks different.
async function checkActive(page, label, context) {
  const read = () => page.locator('.site-nav a').evaluateAll((links) => {
    const look = (el) => { const { color, borderBottomColor, backgroundColor } = getComputedStyle(el); return [color, borderBottomColor, backgroundColor].join(); };
    const looks = links.map(look);
    return {
      current: links.filter((el) => el.hasAttribute('aria-current')).map((el) => el.textContent),
      distinct: links.filter((_, index) => looks.filter((other) => other === looks[index]).length === 1).map((el) => el.textContent),
    };
  });
  const expected = { current: [label], distinct: [label] };
  await page.mouse.move(0, 0); // hovering also colors a link
  let actual;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    actual = await read();
    if (JSON.stringify(actual) === JSON.stringify(expected)) return;
    await page.waitForTimeout(100);
  }
  assert.deepEqual(actual, expected, `active menu link ${context}`);
}

// Waits until the page has stopped scrolling.
async function settle(page) {
  for (let last = -1, same = 0; same < 4;) {
    await page.waitForTimeout(75);
    const now = await page.evaluate(() => window.scrollY);
    same = now === last ? same + 1 : 0;
    last = now;
  }
}

async function checkDemo(container) {
  const demo = container.getByRole('link', { name: 'Launch Demo (opens in a new tab)', exact: true });
  assert.equal(await demo.getAttribute('href'), '/games/pokermindpro/');
  assert.equal(await demo.getAttribute('target'), '_blank');
  assert.equal(await demo.getAttribute('rel'), 'noopener noreferrer');
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
try {
  for (const [device, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
    const page = await browser.newPage({ baseURL, viewport: { width, height }, isMobile: device === 'mobile', hasTouch: device === 'mobile' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    for (const [name, path, heading] of routes) {
      const response = await page.goto(path);
      assert.equal(response.status(), 200, path);
      await page.getByRole('heading', { level: 1, name: heading, exact: true }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      if (name === 'home') {
        await page.locator('.pulse-content').getByText('Loading contributions…').waitFor({ state: 'hidden' });
        const hero = page.locator('#overview');
        await hero.getByText('Ryan Lee', { exact: true }).waitFor();
        await hero.getByText('Ideas come first. Ai gives them speed. Deep knowledge keeps them standing.', { exact: true }).waitFor();
        assert.deepEqual(await hero.getByRole('link').evaluateAll((links) => links.map((link) => [link.textContent, link.getAttribute('href')])),
          [['See projects', '#projects'], ['Experience', '/experience']], 'hero buttons');
        const headlineIsLargest = await page.evaluate(() => {
          const size = (el) => parseFloat(getComputedStyle(el).fontSize);
          const h1 = document.querySelector('h1');
          return [...document.querySelectorAll('main *')].every((el) => el === h1 || size(el) < size(h1));
        });
        assert.ok(headlineIsLargest, 'headline is the largest text');
        assert.equal(await page.getByRole('link', { name: 'Resume PDF' }).count(), 0, 'resume download is not on home');
        await page.getByText('Technical Lead | DevOps, System Integration, Modernization & Cloud Migration', { exact: true }).waitFor();
        await page.getByRole('link', { name: 'ryanleetech.com', exact: true }).waitFor();
        assert.deepEqual(await page.locator('nav a').evaluateAll((links) => links.map((link) => [link.textContent, link.getAttribute('href')])),
          [['Overview', '/#overview'], ['Map', '/#map'],['Projects', '/#projects'], ['Gamer', '/#gamer'], ['Experience', '/experience'], ['Notes', '/#notes'], ['Contact', '/#contact']], 'menu');
        assert.ok(await page.locator('.site-nav').evaluate((nav) => nav.scrollWidth <= nav.clientWidth), `${device} menu fits without scrolling`);
        assert.equal(await page.locator('#experience, .timeline').count(), 0, 'experience is not on home');
        for (const id of ['overview', 'map', 'projects', 'gamer', 'notes', 'contact']) {
          assert.equal(await page.locator(`section#${id}`).count(), 1, `section #${id}`);
        }
        await checkMap(page, device);
        const gamer = page.locator('#gamer');
        await gamer.getByRole('heading', { level: 2, name: 'Gamer', exact: true }).waitFor();
        await gamer.getByText('Experience is where I worked. Gamer is who I chose to be.', { exact: true }).waitFor();
        assert.deepEqual(await gamer.getByRole('listitem').allTextContents(),
          ['Path of Exile 1', 'Path of Exile 2', 'Code Vein II', 'Slay the Spire 2', 'Clair Obscur: Expedition 33', 'No Rest for the Wicked', 'PRAGMATA'], 'current games');
        assert.equal(await gamer.getByRole('link', { name: 'PokerMind Pro grew out of this' }).getAttribute('href'), '/projects/pokermind-pro');
        await page.getByRole('heading', { name: 'Speaking & Mentoring', exact: true }).waitFor();
        assert.equal(await page.getByRole('link', { name: 'Email Ryan' }).getAttribute('href'), 'mailto:ryan_lee@live.com');
        assert.match(await page.getByRole('link', { name: 'Ryan Lee Space (Notion)' }).getAttribute('href'), /^https:\/\/[^/]+\.notion\.site\//);
        const showcase = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'PokerMind Pro', exact: true }) });
        await showcase.getByText('In progress · Playable demo', { exact: true }).waitFor();
        assert.equal(await showcase.getByRole('link', { name: 'PokerMind Pro', exact: true }).getAttribute('href'), '/projects/pokermind-pro');
        await checkDemo(showcase);
        assert.equal(await page.locator('.project-card').count(), projects.length, 'one card per project');
        const accents = new Map();
        for (const project of projects) {
          const { slug, title, badge, status } = project;
          const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
          assert.equal(await card.locator('.status-badge').textContent(), badge, `${slug} badge`);
          assert.equal(await card.getByRole('link', { name: title, exact: true }).getAttribute('href'), `/projects/${slug}`, `${slug} page link`);
          await checkUpdated(card, project);
          accents.set(status, await card.evaluate((el) => getComputedStyle(el).borderTopColor));
        }
        assert.equal(new Set(accents.values()).size, accents.size, 'each status has its own color');
        assert.deepEqual(await page.locator('#projects .status-legend li').allTextContents(), Object.values(statusLabels), 'status color key');
        const feed = page.locator('#projects .activity');
        await feed.getByRole('heading', { name: 'Recent activity', exact: true }).waitFor();
        assert.deepEqual(await feed.locator('li').evaluateAll((rows) => rows.map((row) => [...row.children].map((cell) => cell.textContent))),
          updates.slice(0, 5).map(({ date, slug, body }) => [formatDate(date), projects.find((project) => project.slug === slug).title, firstSentence(body)]), 'recent activity');
      } else if (name === 'experience') {
        const resume = page.getByRole('link', { name: 'Resume PDF' });
        assert.equal(await resume.getAttribute('download'), '');
        assert.equal(await resume.getAttribute('href'), '/resume-ryan-lee.pdf');
        await page.getByText('Mar 2025 – Dec 2026', { exact: true }).waitFor();
        await page.getByText('Years in technology', { exact: true }).waitFor();
        for (const section of ['Earlier roles', 'Certifications', 'Training', 'Education', 'Tech stack']) {
          await page.getByRole('heading', { name: section, exact: true }).waitFor();
        }
        await page.locator('.stack dd').getByText('Multi-Ai collaboration design and operation').waitFor();
      } else if (name === 'revisions') {
        assert.deepEqual(await page.locator('.revision-list > li').evaluateAll((all) => all.map((row) => [
          row.querySelector('strong').textContent, row.querySelector('time').getAttribute('datetime'), row.querySelector('h2').textContent,
          ...[...row.querySelectorAll('dd')].map((cell) => cell.textContent),
        ])), revisions.map(({ version, date, title, what, how, why }) => [version, date, title, what, how, why]), 'revision notes');
      } else if (name === 'project') {
        await page.getByRole('img', { name: 'System architecture flow' }).waitFor();
      } else if (name === 'showcase') {
        await page.getByRole('img', { name: 'System architecture flow' }).waitFor();
        assert.equal(await page.getByRole('link', { name: 'GitHub repository' }).getAttribute('href'), 'https://github.com/tenshinouta1979/PlayPokerLikeAPro');
        await checkDemo(page);
      } else if (name === 'note') {
        await page.getByRole('heading', { name: 'Write the identity contract first' }).waitFor();
      }
      const project = projects.find(({ slug }) => path === `/projects/${slug}`);
      if (project) {
        assert.equal(await page.locator('.detail-hero .lead').textContent(), project.description ?? project.summary, `${path} description`);
        assert.equal(await page.locator('.status-badge').textContent(), project.badge, `${path} status`);
        await checkUpdated(page, project);
        await page.getByRole('heading', { name: 'Updates', exact: true }).waitFor();
        const timeline = updates.filter(({ slug }) => slug === project.slug).map(({ body }) => body);
        assert.deepEqual(await page.locator('.update-body').allTextContents(), timeline, `${path} update timeline`);
        assert.equal(await page.getByText('No updates posted yet.', { exact: true }).count(), timeline.length ? 0 : 1, `${path} empty timeline`);
      }
      const footerLink = page.locator('.site-footer').getByRole('link');
      assert.equal(await footerLink.textContent(), `${revisions[0].version} · Revisions`, `${path} footer version`);
      assert.equal(await footerLink.getAttribute('href'), '/revisions', `${path} footer link`);
      assert.equal(await page.getByText('Solution Architect').count(), 0, `old title is gone from ${path}`);
      const dimensions = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth }));
      assert.equal(dimensions.viewport, width, `${device} ${path} viewport width`);
      assert.ok(dimensions.content <= dimensions.viewport, `${device} ${path} overflows horizontally`);
      const smallText = await page.evaluate(() => [...document.querySelectorAll('body *')]
        .filter((el) => el.checkVisibility() && !el.closest('.sr-only, svg'))
        .filter((el) => [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()))
        .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 14)
        .map((el) => el.textContent.trim().slice(0, 40)));
      assert.deepEqual(smallText, [], `${device} ${path} has text under 14px`);
      assert.deepEqual(errors, [], `${device} ${path} browser errors`);
      if (screenshots) await page.screenshot({ path: `${output}/${name}-${device}.png`, fullPage: true });
      if (name === 'experience') {
        const ontario = page.locator('.timeline > li').filter({ hasText: 'Government of Ontario' });
        await ontario.getByText('Cross-ministry identity and GIS modernization.').waitFor();
        await ontario.locator('summary').click();
        await page.getByText(/Shaped a multi-year GIS modernization roadmap/).waitFor();
        await ontario.locator('summary').click();
        await page.getByText(/Shaped a multi-year GIS modernization roadmap/).waitFor({ state: 'hidden' });
        await page.getByText('Show earlier roles', { exact: true }).click();
        await page.getByText('Jun 2007 – Jun 2010', { exact: false }).waitFor();
      }
      console.log(`PASS ${device} ${path}: 200, content visible, no overflow or console errors`);
    }
    await page.close();
  }

  const map = await browser.newPage({ baseURL, viewport: { width: 1440, height: 1000 } });
  for (const [id, path] of [['pokermind-pro', '/projects/pokermind-pro'], ['experience', '/experience'], ['gamer', '/#gamer']]) {
    await map.goto('/');
    await map.locator(`[data-node="${id}"]`).click();
    await map.waitForURL((url) => url.pathname.replace(/(.)\/$/, '$1') + url.hash === path);
  }
  for (const width of [820, 1000]) {
    await map.setViewportSize({ width, height: 900 });
    await map.goto('/');
    await checkMap(map, 'desktop');
  }
  console.log('PASS map: clicks open pages and sections, and the graph works on tablet widths');
  await map.close();

  // 1800px is tall enough for Notes and Contact to share the last screen.
  for (const [width, height] of [[1440, 1000], [1440, 1800], [390, 844]]) {
    const nav = await browser.newPage({ baseURL, viewport: { width, height } });
    const at = `at ${width}x${height}`;
    const link = (label) => nav.locator('.site-nav').getByRole('link', { name: label, exact: true });
    await nav.goto('/');
    await checkActive(nav, 'Overview', `on load ${at}`);
    for (const label of ['Contact', 'Notes', 'Gamer', 'Projects', 'Map', 'Contact']) {
      await link(label).click();
      await settle(nav);
      await checkActive(nav, label, `after clicking ${label} ${at}`);
      // The next input hands over to the scroll position, which must agree.
      await nav.keyboard.press('Shift');
      await nav.waitForTimeout(100);
      await checkActive(nav, label, `after clicking ${label} and pressing a key ${at}`);
    }
    // While scrolling to a clicked section, the ones passed on the way stay inactive.
    await link('Map').click();
    await settle(nav);
    await nav.evaluate(() => {
      window.seen = new Set();
      const watch = () => { window.seen.add(document.querySelector('.site-nav [aria-current]')?.textContent); requestAnimationFrame(watch); };
      watch();
    });
    await link('Contact').click();
    await settle(nav);
    assert.deepEqual(await nav.evaluate(() => [...window.seen]), ['Map', 'Contact'], `no other link lights up on the way ${at}`);

    await nav.goto('/');
    for (const [id, label] of [['projects', 'Projects'], ['gamer', 'Gamer']]) {
      await nav.evaluate((target) => window.scrollTo({ top: document.getElementById(target).offsetTop, behavior: 'instant' }), id);
      await checkActive(nav, label, `after scrolling to ${label} ${at}`);
    }
    await nav.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await checkActive(nav, 'Contact', `at the page end ${at}`);
    await nav.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await checkActive(nav, 'Overview', `back at the top ${at}`);

    await link('Experience').click();
    await nav.waitForURL('**/experience');
    await checkActive(nav, 'Experience', `on /experience ${at}`);
    await link('Contact').click();
    await nav.waitForURL('**/#contact');
    await settle(nav);
    await checkActive(nav, 'Contact', `from /experience to Contact ${at}`);
    for (const [path, label] of [['/projects/pokermind-pro', 'Projects'], ['/notes/zero-trust-cross-domain-sso', 'Notes']]) {
      await nav.goto(path);
      await checkActive(nav, label, `on ${path} ${at}`);
    }
    await nav.close();
  }
  console.log('PASS menu: only the clicked or visible section is active, including Contact at the page end');

  const page = await browser.newPage({ baseURL });
  await page.route('**/api/github.json', (route) => route.fulfill({ status: 503 }));
  await page.goto('/');
  await page.getByText('Contribution calendar unavailable. View activity on GitHub.').waitFor();
  await page.getByText('Language breakdown unavailable.').waitFor();
  assert.match(await page.getByRole('link', { name: /^@/ }).getAttribute('href'), /^https:\/\/github\.com\//);
  console.log('PASS GitHub unavailable: both fallbacks and profile link visible');
  await page.unroute('**/api/github.json');
  await page.route('**/api/github.json', (route) => route.fulfill({ json: { days: [{ date: '2026-10-15', level: 2 }], languages: [{ name: 'TypeScript', repos: 2 }] } }));
  await page.reload();
  await page.getByRole('img', { name: /1 active days/ }).waitFor();
  await page.getByText('TypeScript', { exact: true }).waitFor();
  console.log('PASS GitHub available: calendar and language badge render');
  await page.close();

  // The hosted PokerMind Pro build must be served from its subpath with the
  // matching base href, or its scripts and assets resolve to the site root.
  const game = await browser.newContext({ baseURL });
  const response = await game.request.get('/games/pokermindpro/');
  assert.equal(response.status(), 200, '/games/pokermindpro/');
  assert.ok((await response.text()).includes('<base href="/games/pokermindpro/">'), '/games/pokermindpro/ base href');
  const bootstrap = await game.request.get('/games/pokermindpro/flutter_bootstrap.js');
  assert.equal(bootstrap.status(), 200, '/games/pokermindpro/flutter_bootstrap.js');
  console.log('PASS PokerMind Pro: /games/pokermindpro/ is served with its base href');
  await game.close();

  const old = await browser.newContext({ baseURL });
  const moved = await old.request.get('/projects/ai-trading-market-analysis', { maxRedirects: 0 });
  assert.equal(moved.status(), 301, 'removed project redirects');
  assert.ok(moved.headers().location.endsWith('/#projects'), 'removed project redirects to the projects section');
  console.log('PASS removed AI Trading Agent page redirects to /#projects');
  await old.close();
} finally {
  await browser.close();
}
