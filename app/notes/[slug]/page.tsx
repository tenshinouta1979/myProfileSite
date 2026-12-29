import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { BackLink } from '@/components/detail';
import { formatNoteDate, getNote, getNotes } from '@/lib/notes';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getNotes()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const note = await getNote(slug);
  if (!note) notFound();
  return { title: note.title, description: note.description, openGraph: { type: 'article', title: note.title, description: note.description, publishedTime: note.date } };
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params;
  const note = await getNote(slug);
  if (!note) notFound();
  return (
    <main id="main-content" className="site-container detail-shell">
      <BackLink section="notes" />
      <article>
        <header className="detail-hero reader-hero">
          <p className="meta">Notes · {note.tag}</p>
          <h1>{note.title}</h1>
          <p className="lead">{note.description}</p>
          <p className="meta"><time dateTime={note.date}>{formatNoteDate(note.date)}</time> · {note.minutes} min read</p>
        </header>
        <div className="detail-body"><MDXRemote source={note.content} /></div>
      </article>
    </main>
  );
}
