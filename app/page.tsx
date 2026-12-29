import { Contact, Gamer, NoteList, Overview, ProjectCard, Section, Speaking, UpdateList } from '@/components/bento/cards';
import { GithubPulse } from '@/components/bento/github-pulse';
import { projects } from '@/data/projects';
import { getUpdates } from '@/lib/updates';

const active = projects.filter(({ status }) => status === 'in-progress');
const others = projects.filter(({ status }) => status !== 'in-progress');

export default async function Home() {
  const latest = (await getUpdates()).slice(0, 3);
  return (
    <main id="main-content">
      <Overview />
      <Section id="projects" title="Projects" alt>
        <h3 className="group-heading">Active</h3>
        <div className="active-projects">
          {active.map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
        <h3 className="group-heading">Concepts &amp; Past</h3>
        <div className="other-projects">
          {others.map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
        {latest.length > 0 && <>
          <h3 className="group-heading">Latest updates</h3>
          <UpdateList updates={latest} showProject />
        </>}
      </Section>
      <Section id="gamer" title="Gamer">
        <Gamer />
      </Section>
      <Section id="notes" title="Notes" alt>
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
