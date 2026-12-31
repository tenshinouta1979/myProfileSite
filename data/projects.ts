export type CaseStudy = {
  category: string;
  stack: string[];
  context: string;
  approach: string;
  takeaways: string[];
  architecture: { nodes: [string, string, string]; description: string };
  planned?: string;
  links: { label: string; href: string }[];
};

// Sets the card and badge color, and the order of the color key on the home page.
export const statusLabels = {
  released: 'Completed / past',
  'in-progress': 'In progress',
  paused: 'Paused',
  concept: 'Concept',
} as const;

// Only released (completed or past) entries are public: a home page card and a page at /projects/<slug>.
// Entries with any other status stay in this file but are not rendered.
export type Project = {
  slug: string;
  title: string;
  status: keyof typeof statusLabels; // in-progress is listed under Active
  badge: string;
  icon: 'workflow' | 'chart' | 'founder' | 'gamepad' | 'company' | 'share' | 'vote' | 'people';
  summary: string;
  skills: string[]; // what the project is evidence of, for hiring managers
  description?: string; // longer text for the project page; the summary is used without it
  cover?: string;
  demoHref?: string;
  repo?: string; // public GitHub repository as owner/name; its last commit counts toward the Updated date
  caseStudy?: CaseStudy;
};

const allProjects: Project[] = [
  {
    slug: 'pokermind-pro',
    title: 'PokerMind Pro',
    status: 'in-progress',
    badge: 'In progress · Playable demo',
    icon: 'gamepad',
    summary: 'An interactive poker trainer with a rules-based coach.',
    skills: ['Dart', 'Flutter', 'Rules engine design', 'Testable architecture'],
    cover: '/games/pokermindpro/icons/Icon-512.png',
    demoHref: '/games/pokermindpro/',
    repo: 'tenshinouta1979/PlayPokerLikeAPro',
    description: 'An interactive Hold’em trainer that classifies starting hands and gives beginners plain-language feedback on each decision. It also includes a Blackjack card-counting trainer.',
    caseStudy: {
      category: 'Interactive Showcase',
      stack: ['Dart', 'Flutter', 'Web / Android / iOS'],
      context: 'Help new players build judgment through practice, without making them learn range charts or poker terminology before playing a hand.',
      approach: 'A pure Dart game engine handles game state and rules separately from the Flutter interface. In Hold’em, a rules-based coach classifies all 169 starting-hand types and uses the current betting context to explain a recommended play. Feedback stays visible as the hand continues.',
      takeaways: ['Keep game rules and coaching logic testable outside the UI.', 'Start feedback with the player’s actual cards, not abstract range theory.', 'Keep coaching separate from live table status so players can read it at their own pace.'],
      architecture: {
        nodes: ['Player decision', 'Dart game engine', 'Flutter table'],
        description: 'The Dart engine evaluates each decision against game state. Flutter presents the result and the coaching feedback without interrupting play.',
      },
      links: [{ label: 'GitHub repository', href: 'https://github.com/tenshinouta1979/PlayPokerLikeAPro' }],
    },
  },
  {
    slug: 'companyhq',
    title: 'CompanyHQ',
    status: 'in-progress',
    badge: 'In progress',
    icon: 'company',
    summary: 'Run an incorporated company in one place.',
    skills: ['Product design', 'Business workflows'],
  },
  {
    slug: 'trading-strategy-sns',
    title: 'Trading Strategy SNS',
    status: 'in-progress',
    badge: 'In progress',
    icon: 'share',
    summary: 'Share trading strategies as JSON rules.',
    skills: ['JSON rule design', 'Product design'],
  },
  {
    slug: 'tradebot',
    title: 'Tradebot',
    status: 'paused',
    badge: 'Paused',
    icon: 'chart',
    summary: 'A trading bot project, currently paused.',
    skills: ['Automation'],
  },
  {
    slug: 'crowd-adjudication',
    title: 'Crowd Adjudication',
    status: 'concept',
    badge: 'Concept',
    icon: 'vote',
    summary: 'Crowd adjudication for challenges and bets. Concept.',
    skills: ['Concept design'],
  },
  {
    slug: 'senior-expert-network',
    title: 'Senior Expert Network',
    status: 'concept',
    badge: 'Concept',
    icon: 'people',
    summary: 'A network of senior experts.',
    skills: ['Concept design'],
  },
  {
    slug: 'event-driven-ai-rag',
    title: 'RAG Pipeline',
    status: 'released',
    badge: 'Small tryout',
    icon: 'workflow',
    summary: 'Was built and operated on n8n and Supabase.',
    skills: ['n8n', 'Supabase', 'GCP', 'RAG'],
    description: 'A small tryout of self-hosted workflow orchestration and retrieval-augmented generation that was built and operated on n8n and Supabase.',
    caseStudy: {
      category: 'AI Infrastructure',
      stack: ['n8n', 'Supabase', 'GCP', 'LLMs'],
      context: 'The goal was to bring ingestion, retrieval, and generation into a single event-driven workflow while keeping infrastructure and model costs predictable.',
      approach: 'Self-hosted n8n orchestrated events and ingestion. Supabase stored the documents and vector index, while model calls were handled by a downstream generation step. GCP hosted the workflow services.',
      takeaways: ['Ingestion and generation needed to be independently retryable.', 'Each workflow needed only its own credentials.', 'Latency, model usage, and cost were worth tracking per workflow run.'],
      architecture: {
        nodes: ['Event / webhook', 'n8n + Supabase', 'LLM response'],
        description: 'Illustrative flow: an event started an n8n workflow, which retrieved context from Supabase and sent it to a language model.',
      },
      links: [],
    },
  },
  {
    slug: 'degreecenter',
    title: 'DegreeCenter',
    status: 'released',
    badge: 'Sold',
    icon: 'founder',
    summary: 'Credential verification for Korean police and military recruiting.',
    skills: ['Founder', 'Product delivery', 'Institutional requirements'],
    description: 'Built an academic credential verification platform for Korean police and military recruiting. Sold the business to a competitor.',
    caseStudy: {
      category: 'Founder, 2007–2010',
      stack: ['Credential Verification', 'Acquired'],
      context: 'Founded DegreeCenter to make academic credential verification easier for institutions that needed reliable confirmation.',
      approach: 'Built a dedicated platform for submitting credential checks and reviewing verification results, designed around the needs of Korean police and military recruiters.',
      takeaways: ['The design followed the institution’s verification process.', 'Clarity and trust were product requirements.', 'The business was sold to a competitor.'],
      architecture: {
        nodes: ['Institution', 'DegreeCenter', 'Verification result'],
        description: 'Conceptual diagram: an institution submitted a credential check and received a verification result from DegreeCenter.',
      },
      links: [],
    },
  },
];

export const projects = allProjects.filter(({ status }) => status === 'released');
