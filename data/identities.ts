// Who Ryan is, shown as tiles in the Identity section in this order.
// To add one, copy an entry and edit it. Keep `line` to one short, true line.
export type Identity = {
  name: string;
  line: string;
  icon: 'gamepad' | 'pen' | 'compass' | 'rocket' | 'mic' | 'film' | 'sparkles'; // sparkles suits anything without its own icon
  tone: 'red' | 'amber' | 'rose' | 'violet' | 'blue' | 'green' | 'slate';
};

export const identities: Identity[] = [
  { name: 'Gamer', line: 'Who I chose to be.', icon: 'gamepad', tone: 'violet' },
  { name: 'Writer', line: 'Ideas and notes, written down.', icon: 'pen', tone: 'amber' },
  { name: 'Architect', line: 'System architecture, with 20+ years in technology.', icon: 'compass', tone: 'blue' },
  { name: 'Entrepreneur', line: 'Founded and sold DegreeCenter. Now building my own products.', icon: 'rocket', tone: 'green' },
  // Dreams, not credentials: keep the wording as "wanted to".
  { name: 'Rapper', line: 'Wanted to be one. Rap and hip-hop.', icon: 'mic', tone: 'rose' },
  { name: 'Film', line: 'Wanted to act, and to write scripts.', icon: 'film', tone: 'slate' },
];
