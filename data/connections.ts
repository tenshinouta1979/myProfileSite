// The Map section. Every entry in data/projects.ts is a node automatically, with its slug as the id.
// Hubs are the other nodes. All text here is public, so unregistered names must stay out of it.

export type Hub = {
  id: string;
  title: string;
  kind: 'identity' | 'theme';
  href?: string; // where a click goes; a hub without it only highlights its connections
};

export const hubs: Hub[] = [
  { id: 'gamer', title: 'Gamer', kind: 'identity', href: '/#gamer' },
  { id: 'ai', title: 'Ai', kind: 'identity', href: '/#overview' },
  { id: 'experience', title: 'Experience', kind: 'identity', href: '/experience' },
  { id: 'ideas', title: 'Ideas', kind: 'theme' },
  { id: 'trust', title: 'Trust', kind: 'theme' },
];

// `why` is shown when either end is highlighted, and in the list on small screens.
export type Connection = { from: string; to: string; why: string };

export const connections: Connection[] = [
  { from: 'ideas', to: 'gamer', why: 'Where ideas start' },
  { from: 'ideas', to: 'ai', why: 'Gives ideas speed' },
  { from: 'ideas', to: 'experience', why: 'Keeps ideas standing' },
  { from: 'gamer', to: 'pokermind-pro', why: 'Grew out of playing games' },
  { from: 'ai', to: 'pokermind-pro', why: 'A coach that explains each play' },
  { from: 'ai', to: 'trading-strategy-sns', why: 'Strategies as machine-readable rules' },
  { from: 'ai', to: 'event-driven-ai-rag', why: 'Answers grounded in retrieved documents' },
  { from: 'experience', to: 'companyhq', why: 'Knowing what running a company takes' },
  { from: 'experience', to: 'degreecenter', why: 'Founded, run and sold' },
  { from: 'trust', to: 'degreecenter', why: 'Verified credentials' },
  { from: 'trust', to: 'senior-expert-network', why: 'Guaranteed experts only' },
  { from: 'trading-strategy-sns', to: 'tradebot', why: 'Sharing strategies, automating trades' },
  { from: 'crowd-adjudication', to: 'senior-expert-network', why: 'Adjudication and voting' },
];
