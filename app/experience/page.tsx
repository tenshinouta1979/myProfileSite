import type { Metadata } from 'next';
import { Experience } from '@/components/bento/cards';
import { profile } from '@/data/resume';

const title = 'Experience';
const description = profile.bio;

export const metadata: Metadata = { title, description, openGraph: { title, description } };

export default function ExperiencePage() {
  return (
    <main id="main-content" className="site-container experience-page">
      <h1>{title}</h1>
      <Experience />
    </main>
  );
}
