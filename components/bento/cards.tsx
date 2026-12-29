import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Brush, Building2, ChevronDown, Download, Droplet, Flame, Gamepad2, MapPin, Moon, Share2, Skull, Swords, TrendingUp, Trophy, Users, Vote, WalletCards, Workflow } from 'lucide-react';
import { gamer } from '@/data/games';
import { availability, earlierRoles, experience, profile, speaking, stack } from '@/data/resume';
import { projects, type Project } from '@/data/projects';
import { getLastCommitDate } from '@/lib/github';
import { formatNoteDate, getNotes } from '@/lib/notes';
import { getUpdates, type Update } from '@/lib/updates';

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

export function StatusBadge({ project }: { project: Project }) {
  return <span className={`status-badge status-${project.status}`}>{project.badge}</span>;
}

/** Date of the newest update entry and, for projects with a public repository, of its last commit. */
export async function ProjectDates({ project }: { project: Project }) {
  const updated = (await getUpdates()).find(({ slug }) => slug === project.slug)?.date;
  const committed = project.repo ? await getLastCommitDate(project.repo) : null;
  if (!updated && !committed) return null;
  return (
    <div className="project-dates">
      {updated && <span className="updated">Updated <time dateTime={updated}>{formatNoteDate(updated)}</time></span>}
      {committed && <span className="last-commit">Last commit <time dateTime={committed}>{formatNoteDate(committed)}</time></span>}
    </div>
  );
}

export function UpdateList({ updates, showProject = false }: { updates: Update[]; showProject?: boolean }) {
  return (
    <ol className="update-list">
      {updates.map((update, index) => {
        const project = showProject && projects.find(({ slug }) => slug === update.slug);
        return (
          <li key={index}>
            <p className="meta">
              <time dateTime={update.date}>{formatNoteDate(update.date)}</time>
              {project && <> · {project.caseStudy ? <Link href={`/projects/${project.slug}`}>{project.title}</Link> : project.title}</>}
            </p>
            <p className="update-body">{update.body}</p>
            {update.image && <Image src={update.image} alt="" width={640} height={360} unoptimized />}
            {update.link && <a className="inline-link" href={update.link}>View link<ArrowUpRight size={16} aria-hidden="true" /></a>}
          </li>
        );
      })}
    </ol>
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
    <article className="project-card">
      <div className="project-cover">
        {project.cover
          ? <Image src={project.cover} alt="" width={160} height={160} unoptimized />
          : <Icon size={36} aria-hidden="true" />}
      </div>
      <div className="project-body">
        <StatusBadge project={project} />
        <ProjectDates project={project} />
        <h4>
          {project.caseStudy ? <Link href={`/projects/${project.slug}`}>{project.title}</Link> : project.title}
        </h4>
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
