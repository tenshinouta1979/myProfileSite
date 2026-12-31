import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Brush, Building2, ChevronDown, Clapperboard, Download, DraftingCompass, Droplet, Flame, Gamepad2, MapPin, MicVocal, Moon, PenLine, Rocket, Share2, Skull, Sparkles, Swords, TrendingUp, Trophy, Users, Vote, WalletCards, Workflow } from 'lucide-react';
import { games } from '@/data/games';
import { identities } from '@/data/identities';
import { availability, earlierRoles, experience, profile, speaking, stack } from '@/data/resume';
import type { Project } from '@/data/projects';
import { formatNoteDate, getNotes } from '@/lib/notes';

const projectIcons = {
  workflow: Workflow, chart: TrendingUp, founder: Trophy, gamepad: Gamepad2,
  company: Building2, share: Share2, vote: Vote, people: Users,
};

const identityIcons = { gamepad: Gamepad2, pen: PenLine, compass: DraftingCompass, rocket: Rocket, mic: MicVocal, film: Clapperboard, sparkles: Sparkles };

const gameIcons = { skull: Skull, flame: Flame, droplet: Droplet, cards: WalletCards, brush: Brush, swords: Swords, moon: Moon };

export function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="band" aria-labelledby={`${id}-heading`}>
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
        <p className="profile-title">{profile.title}</p>
        <p className="lead">{profile.tagline}</p>
        <p className="location"><MapPin size={16} aria-hidden="true" />{profile.location} · {profile.workStyle}</p>
        <div className="actions">
          <ResumeButton />
          <a href="#projects" className="button">See projects</a>
          <Link href="/experience" className="button">Experience</Link>
        </div>
      </div>
    </section>
  );
}

function ResumeButton() {
  return <a href={profile.resume} download className="button button-primary"><Download size={18} aria-hidden="true" /> Resume PDF</a>;
}

function Signals() {
  return (
    <dl className="signals">
      {profile.signals.map(({ metric, label }) => <div key={label}><dt>{label}</dt><dd>{metric}</dd></div>)}
    </dl>
  );
}

export function RecentExperience() {
  return (
    <>
      <Signals />
      <ol className="recent-roles" role="list">
        {experience.map((role) => (
          <li key={role.organization}>
            <p className="timeline-dates">{role.dates}</p>
            <div>
              <h3>{role.title}</h3>
              <p className="timeline-org">{role.organization}{role.location ? ` · ${role.location}` : ''}</p>
              <p>{role.summary}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href="/experience" className="inline-link">Full experience<ArrowRight size={16} aria-hidden="true" /></Link>
    </>
  );
}

export function SkillList({ skills }: { skills: string[] }) {
  return <ul className="badges skills" aria-label="Skills">{skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>;
}

export function StatusBadge({ project }: { project: Project }) {
  return <span className={`status-badge status-${project.status}`}>{project.badge}</span>;
}

export function DemoLink({ href }: { href: string }) {
  return (
    <a className="button button-primary" href={href} target="_blank" rel="noopener noreferrer">
      Open demo <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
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
        <h3><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3>
        <p>{project.summary}</p>
        <SkillList skills={project.skills} />
        {project.demoHref && <DemoLink href={project.demoHref} />}
      </div>
    </article>
  );
}

/** One tile per identity, then the Gamer's games. */
export function Identity() {
  return (
    <>
      <ul className="identity-grid" role="list">
        {identities.map(({ name, line, icon, tone }) => {
          const Icon = identityIcons[icon];
          return (
            <li key={name} className="identity-card">
              <span className={`identity-art tone-${tone}`}><Icon size={48} strokeWidth={1.5} aria-hidden="true" /></span>
              <div className="identity-body">
                <h3>{name}</h3>
                <p>{line}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="identity-more">…and more</p>
      {/* Keeps old links to /#gamer working. */}
      <h3 id="gamer" className="group-heading">Games</h3>
      <div className="game-grid">
        <ul className="game-list" role="list">
          {games.map(({ name, icon, tone }) => {
            const Icon = gameIcons[icon];
            return (
              <li key={name} className="game-card">
                <span className={`game-art tone-${tone}`}><Icon size={44} strokeWidth={1.5} aria-hidden="true" /></span>
                <span className="game-name">{name}</span>
              </li>
            );
          })}
        </ul>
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
        <ResumeButton />
      </div>
      <Signals />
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
