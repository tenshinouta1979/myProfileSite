import type { Metadata } from 'next';
import { BackLink } from '@/components/detail';
import { formatNoteDate } from '@/lib/notes';
import { getRevisions } from '@/lib/revisions';

const title = 'Revisions';
const description = 'What changed on this site, how, and the thinking behind it.';

export const metadata: Metadata = { title, description, openGraph: { title, description } };

export default async function RevisionsPage() {
  const revisions = await getRevisions();
  return (
    <main id="main-content" className="site-container detail-shell">
      <BackLink />
      <header className="detail-hero">
        <h1>{title}</h1>
        <p className="lead">{description}</p>
      </header>
      <ol className="revision-list" role="list">
        {revisions.map(({ version, date, title: heading, what, how, why }) => (
          <li key={version}>
            <p className="meta"><strong>{version}</strong> · <time dateTime={date}>{formatNoteDate(date)}</time></p>
            <h2>{heading}</h2>
            <dl>
              <div><dt>What</dt><dd>{what}</dd></div>
              <div><dt>How</dt><dd>{how}</dd></div>
              <div><dt>Why</dt><dd>{why}</dd></div>
            </dl>
          </li>
        ))}
      </ol>
      <p className="meta">The site before v2.0 counts as v1.</p>
    </main>
  );
}
