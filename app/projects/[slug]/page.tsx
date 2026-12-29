import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { Architecture, BackLink } from '@/components/detail';
import { DemoLink, StatusBadge, UpdatedDate, UpdateList } from '@/components/bento/cards';
import { projects } from '@/data/projects';
import { getUpdates } from '@/lib/updates';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) notFound();
  const { title, summary, description = summary } = project;
  return { title, description, openGraph: { title, description } };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) notFound();
  const { caseStudy } = project;
  const updates = (await getUpdates()).filter((update) => update.slug === slug);

  return (
    <main id="main-content" className="site-container detail-shell">
      <BackLink section="projects" />
      <article>
        <header className="detail-hero">
          <p className="meta">{caseStudy ? `Case study · ${caseStudy.category}` : 'Project'}</p>
          <h1>{project.title}</h1>
          <StatusBadge project={project} />
          <UpdatedDate project={project} />
          <p className="lead">{project.description ?? project.summary}</p>
          {caseStudy && <p className="meta">{caseStudy.stack.join(', ')}</p>}
          {project.demoHref && <DemoLink href={project.demoHref} />}
        </header>
        <div className="detail-body">
          <h2>Updates</h2>
          {updates.length > 0 ? <UpdateList updates={updates} /> : <p>No updates posted yet.</p>}
          {caseStudy && <>
            <h2>Architecture overview</h2>
            <Architecture architecture={caseStudy.architecture} />
            <h2>Context</h2><p>{caseStudy.context}</p>
            <h2>Approach</h2><p>{caseStudy.approach}</p>
            <h2>Key takeaways</h2><ul>{caseStudy.takeaways.map((item) => <li key={item}>{item}</li>)}</ul>
            {caseStudy.planned && <><h2>What’s next</h2><p>{caseStudy.planned}</p></>}
            {caseStudy.links.length > 0 && <><h2>Project links</h2><ul>{caseStudy.links.map(({ label, href }) => <li key={href}><a className="inline-link" href={href}>{label}<ArrowUpRight size={16} aria-hidden="true" /></a></li>)}</ul></>}
          </>}
        </div>
      </article>
    </main>
  );
}
