import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Brush, Building2, ChevronDown, Download, Droplet, Flame, Gamepad2, MapPin, Moon, Share2, Skull, Swords, TrendingUp, Trophy, Users, Vote, WalletCards, Workflow } from 'lucide-react';
import { ConnectionMap } from '@/components/bento/connection-map';
import { connections, hubs } from '@/data/connections';
import { gamer } from '@/data/games';
import { availability, earlierRoles, experience, profile, speaking, stack } from '@/data/resume';
import { projects, statusLabels, type Project } from '@/data/projects';
import { getLastCommitDate } from '@/lib/github';
import { buildGraph } from '@/lib/graph';
import { formatNoteDate, getNotes } from '@/lib/notes';
import { firstSentence, getUpdates, latestDate, type Update } from '@/lib/updates';

const projectIcons = {
  workflow: Workflow, chart: TrendingUp, founder: Trophy, gamepad: Gamepad2,
  company: Building2, share: Share2, vote: Vote, people: Users,
};

const gameIcons = { skull: Skull, flame: Flame, droplet: Droplet, cards: WalletCards, brush: Brush, swords: Swords, moon: Moon };

export function Section({ id, title, alt = false, children }: { id: string; title: string; alt?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} className={alt ? 'band band-alt' : 'band'} aria-labelledby={`${id}-heading`}>
      <div className="site-container">
        <h2 id={`${id}-heading`}>{title}</h2>
        {children}
      </div>
    </section>
  );
}

export function Overview() {
  return (
    <section id="overview" className="band overview" aria-labelledby="overview-heading">
      <div className="site-container">
        <p className="hero-name">{profile.name}</p>
        <h1 id="overview-heading">{profile.headline}</h1>
        <p className="lead">{profile.tagline}</p>
        <p className="profile-title">{profile.title}</p>
        <p className="location"><MapPin size={16} aria-hidden="true" />{profile.location}</p>
        <div className="actions">
          <a href="#projects" className="button button-primary">See projects</a>
          <Link href="/experience" className="button">Experience</Link>
        </div>
      </div>
    </section>
  );
}

/** The graph on wide screens; the same connections as a grouped list on small ones. */
export function ProjectMap() {
  const graph = buildGraph(projects, hubs, connections);
  const find = (id: string) => graph.nodes.find((node) => node.id === id)!; // buildGraph rejects unknown ids
  const isHub = (id: string) => find(id).kind !== 'project';
  const name = (id: string) => {
    const { href, title } = find(id);
    return href ? <Link href={href}>{title}</Link> : title;
  };
  // Each connection is listed once, under its hub.
  const groups = hubs.map(({ id }) => ({
    id,
    items: connections.flatMap(({ from, to, why }) => {
      if (from === id) return [{ id: to, why }];
      return to === id && !isHub(from) ? [{ id: from, why }] : [];
    }),
  })).filter(({ items }) => items.length);
  const direct = connections.filter(({ from, to }) => !isHub(from) && !isHub(to));
  return (
    <>
      <p className="lead">How the ideas, the work and the projects connect.</p>
      <ConnectionMap graph={graph} />
      <ul className="status-legend map-key" role="list" aria-label="Map colors">
        <li className="map-identity">Identity</li>
        <li className="map-theme">Theme</li>
        {Object.entries(statusLabels).map(([status, label]) => <li key={status} className={`status-${status}`}>{label}</li>)}
      </ul>
      <div className="map-list">
        {groups.map(({ id, items }) => (
          <div key={id}>
            <h3>{name(id)}</h3>
            <ul role="list">{items.map((item) => <li key={item.id}><strong>{name(item.id)}</strong><span>{item.why}</span></li>)}</ul>
          </div>
        ))}
        {direct.length > 0 && (
          <div>
            <h3>Project to project</h3>
            <ul role="list">{direct.map(({ from, to, why }) => <li key={`${from} ${to}`}><strong>{name(from)} ↔ {name(to)}</strong><span>{why}</span></li>)}</ul>
          </div>
        )}
      </div>
    </>
  );
}

export function StatusBadge({ project }: { project: Project }) {
  return <span className={`status-badge status-${project.status}`}>{project.badge}</span>;
}

export function StatusLegend() {
  return (
    <ul className="status-legend" role="list" aria-label="Project status colors">
      {Object.entries(statusLabels).map(([status, label]) => <li key={status} className={`status-${status}`}>{label}</li>)}
    </ul>
  );
}

/** The newer of the latest update entry and, for projects with a public repository, its last commit. */
export async function UpdatedDate({ project }: { project: Project }) {
  const entry = (await getUpdates()).find(({ slug }) => slug === project.slug)?.date;
  const updated = latestDate(entry, project.repo ? await getLastCommitDate(project.repo) : null);
  if (!updated) return null;
  return <p className="updated">Updated <time dateTime={updated}>{formatNoteDate(updated)}</time></p>;
}

export function UpdateList({ updates }: { updates: Update[] }) {
  return (
    <ol className="update-list">
      {updates.map((update, index) => (
        <li key={index}>
          <p className="meta"><time dateTime={update.date}>{formatNoteDate(update.date)}</time></p>
          <p className="update-body">{update.body}</p>
          {update.image && <Image src={update.image} alt="" width={640} height={360} unoptimized />}
          {update.link && <a className="inline-link" href={update.link}>View link<ArrowUpRight size={16} aria-hidden="true" /></a>}
        </li>
      ))}
    </ol>
  );
}

/** One line per update across all projects; the full entries are on the project pages. */
export async function ActivityFeed() {
  const recent = (await getUpdates()).slice(0, 5);
  if (!recent.length) return null;
  return (
    <section className="activity" aria-labelledby="activity-heading">
      <h3 id="activity-heading">Recent activity</h3>
      <ol role="list">
        {recent.map(({ date, slug, body }, index) => {
          const project = projects.find((entry) => entry.slug === slug)!; // parseUpdates rejects unknown slugs
          return (
            <li key={index} className={`status-${project.status}`}>
              <time dateTime={date}>{formatNoteDate(date)}</time>
              <Link href={`/projects/${slug}`}>{project.title}</Link>
              <p>{firstSentence(body)}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function DemoLink({ href }: { href: string }) {
  return (
    <a className="button button-primary" href={href} target="_blank" rel="noopener noreferrer">
      Launch Demo <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  const Icon = projectIcons[project.icon];
  return (
    <article className={`project-card status-${project.status}`}>
      <div className="project-cover">
        {project.cover
          ? <Image src={project.cover} alt="" width={160} height={160} unoptimized />
          : <Icon size={36} aria-hidden="true" />}
      </div>
      <div className="project-body">
        <StatusBadge project={project} />
        <UpdatedDate project={project} />
        <h4><Link href={`/projects/${project.slug}`}>{project.title}</Link></h4>
        <p>{project.summary}</p>
        {project.demoHref && <DemoLink href={project.demoHref} />}
      </div>
    </article>
  );
}

/** Seven current games; the project that grew out of them takes the eighth grid cell. */
export function Gamer() {
  const project = projects.find(({ slug }) => slug === 'pokermind-pro');
  return (
    <>
      <p className="lead">{gamer.line}</p>
      <h3 className="group-heading">Now playing</h3>
      <div className="game-grid">
        <ul className="game-list" role="list">
          {gamer.games.map(({ name, icon, tone }) => {
            const Icon = gameIcons[icon];
            return (
              <li key={name} className="game-card">
                <span className={`game-art tone-${tone}`}><Icon size={44} strokeWidth={1.5} aria-hidden="true" /></span>
                <span className="game-name">{name}</span>
              </li>
            );
          })}
        </ul>
        {project?.cover && (
          <Link href={`/projects/${project.slug}`} className="game-card game-origin">
            <span className="game-art"><Image src={project.cover} alt="" width={72} height={72} unoptimized /></span>
            <span className="game-name">{project.title} grew out of this <ArrowRight size={16} aria-hidden="true" /></span>
          </Link>
        )}
      </div>
    </>
  );
}

export function Experience() {
  return (
    <>
      <p className="lead">{profile.bio}</p>
      <p className="strengths">{profile.strengths.join(', ')}</p>
      <div className="actions">
        <a href={profile.resume} download className="button button-primary"><Download size={18} aria-hidden="true" /> Resume PDF</a>
      </div>
      <dl className="signals">
        {profile.signals.map(({ metric, label }) => <div key={label}><dt>{label}</dt><dd>{metric}</dd></div>)}
      </dl>
      <ol className="timeline">
        {experience.map((role) => (
          <li key={role.organization}>
            <p className="timeline-dates">{role.dates}</p>
            <div>
              <h2>{role.title}</h2>
              <p className="timeline-org">{role.organization}{role.location ? ` · ${role.location}` : ''}</p>
              <p>{role.summary}</p>
              <details>
                <summary>Highlights<span className="sr-only"> from {role.organization}</span><ChevronDown size={16} aria-hidden="true" /></summary>
                <ul>{role.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
              </details>
            </div>
          </li>
        ))}
        <li>
          <p className="timeline-dates">2007 – 2012</p>
          <div>
            <h2>Earlier roles</h2>
            <p>Software, product &amp; quality engineering</p>
            <details>
              <summary>Show earlier roles<ChevronDown size={16} aria-hidden="true" /></summary>
              <ul className="earlier-roles">{earlierRoles.map((role) => (
                <li key={role.organization}>
                  <strong>{role.title} · {role.organization}</strong>
                  <span className="meta">{role.location} · {role.dates}</span>
                  <p>{role.summary}</p>
                </li>
              ))}</ul>
            </details>
          </div>
        </li>
      </ol>
      <div className="credentials">
        <div><h2>Certifications</h2><p>{profile.certifications.join(', ')}</p></div>
        <div><h2>Training</h2><p>{profile.training.join(', ')}</p></div>
        <div><h2>Education</h2><p>{profile.education}</p></div>
      </div>
      <h2>Tech stack</h2>
      <dl className="stack">
        {stack.map(({ name, skills }) => <div key={name}><dt>{name}</dt><dd>{skills.join(', ')}</dd></div>)}
      </dl>
    </>
  );
}

export async function NoteList() {
  const notes = await getNotes();
  return (
    <ul className="note-list">
      {notes.map((note) => (
        <li key={note.slug}>
          <Link href={`/notes/${note.slug}`} className="note-preview">
            <div>
              <p className="meta"><time dateTime={note.date}>{formatNoteDate(note.date)}</time> · {note.minutes} min read</p>
              <h3>{note.title}</h3>
              <p>{note.description}</p>
            </div>
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Speaking() {
  return (
    <section aria-labelledby="speaking-heading">
      <h3 id="speaking-heading">{speaking.title}</h3>
      <ul className="speaking-list">{speaking.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
    </section>
  );
}

export function Contact() {
  return (
    <>
      <p className="lead">{availability.summary}</p>
      <p className="location"><MapPin size={16} aria-hidden="true" />{availability.location}</p>
      <div className="contact-links">{availability.links.map(({ href, label }) => (
        <a key={href} href={href}>{label}<ArrowUpRight size={16} aria-hidden="true" /></a>
      ))}</div>
    </>
  );
}
