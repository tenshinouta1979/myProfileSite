import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { Architecture, BackLink } from '@/components/detail';
import { DemoLink, ProjectDates, StatusBadge, UpdateList } from '@/components/bento/cards';
import { projects } from '@/data/projects';
import { getUpdates } from '@/lib/updates';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.filter(({ caseStudy }) => caseStudy).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);
  if (!project?.caseStudy) notFound();
  const { title, caseStudy: { description } } = project;
  return { title, description, openGraph: { title, description } };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);
  if (!project?.caseStudy) notFound();
  const { caseStudy } = project;
  const updates = (await getUpdates()).filter((update) => update.slug === slug);

  return (
    <main id="main-content" className="site-container detail-shell">
      <BackLink section="projects" />
      <article>
        <header className="detail-hero">
          <p className="meta">Case study · {caseStudy.category}</p>
          <h1>{project.title}</h1>
          <StatusBadge project={project} />
          <ProjectDates project={project} />
          <p className="lead">{caseStudy.description}</p>
          <p className="meta">{caseStudy.stack.join(', ')}</p>
          {project.demoHref && <DemoLink href={project.demoHref} />}
        </header>
        <div className="detail-body">
          {updates.length > 0 && <><h2>Updates</h2><UpdateList updates={updates} /></>}
          <h2>Architecture overview</h2>
          <Architecture architecture={caseStudy.architecture} />
          <h2>Context</h2><p>{caseStudy.context}</p>
          <h2>Approach</h2><p>{caseStudy.approach}</p>
          <h2>Key takeaways</h2><ul>{caseStudy.takeaways.map((item) => <li key={item}>{item}</li>)}</ul>
          {caseStudy.planned && <><h2>What’s next</h2><p>{caseStudy.planned}</p></>}
          {caseStudy.links.length > 0 && <><h2>Project links</h2><ul>{caseStudy.links.map(({ label, href }) => <li key={href}><a className="inline-link" href={href}>{label}<ArrowUpRight size={16} aria-hidden="true" /></a></li>)}</ul></>}
        </div>
      </article>
    </main>
  );
}
