import { Contact, Identity, NoteList, Overview, ProjectCard, RecentExperience, Section, Speaking } from '@/components/bento/cards';
import { projects } from '@/data/projects';

export default function Home() {
  return (
    <main id="main-content">
      <Overview />
      <Section id="recent-experience" title="Recent experience">
        <RecentExperience />
      </Section>
      <Section id="projects" title="Projects">
        <p className="section-intro">Past projects: what I built, and the skills each one showed.</p>
        <div className="other-projects">
          {projects.map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
      </Section>
      <Section id="identity" title="Identity">
        <Identity />
      </Section>
      <Section id="notes" title="Notes">
        <NoteList />
        <div className="notes-extra">
          <Speaking />
        </div>
      </Section>
      <Section id="contact" title="Contact">
        <Contact />
      </Section>
    </main>
  );
}
