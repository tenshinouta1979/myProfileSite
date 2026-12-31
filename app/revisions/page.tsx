import { notFound } from 'next/navigation';

// Hidden from the public site. The entries stay in content/revisions.md.
export default function RevisionsPage(): never {
  notFound();
}
