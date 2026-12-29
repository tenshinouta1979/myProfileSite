import { ActivityFeed, Contact, Identity, NoteList, Overview, ProjectCard, Section, Speaking, StatusLegend } from '@/components/bento/cards';
import { GithubPulse } from '@/components/bento/github-pulse';
import { projects } from '@/data/projects';

const active = projects.filter(({ status }) => status === 'in-progress');
const others = projects.filter(({ status }) => status !== 'in-progress');

export default function Home() {
  return (
    <main id="main-content">
      <Overview />
      <Section id="projects" title="Projects">
        <ActivityFeed />
        <StatusLegend />
        <h3 className="group-heading">Active</h3>
        <div className="active-projects">
          {active.map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
        <h3 className="group-heading">Concepts &amp; Past</h3>
        <div className="other-projects">
          {others.map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
      </Section>
      <Section id="identity" title="Identity">
        <Identity />
      </Section>
      <Section id="notes" title="Notes">
        <NoteList />
        <div className="notes-extra">
          <Speaking />
          <GithubPulse />
        </div>
      </Section>
      <Section id="contact" title="Contact">
        <Contact />
      </Section>
    </main>
  );
}
