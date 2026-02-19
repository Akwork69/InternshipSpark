export type Company = {
  id: string;
  name: string;
  domain: string;
  description: string;
  sector: string;
  stage: string;
  location: string;
  founded: number;
  employees: string;
  funding: string;
  lastRound: string;
  tags: string[];
  score: number;
  signals: Signal[];
  enrichment?: EnrichmentData;
};

export type Signal = {
  type: 'hiring' | 'funding' | 'product' | 'press' | 'partnership';
  title: string;
  date: string;
  description: string;
};

export type EnrichmentData = {
  summary: string;
  whatTheyDo: string[];
  keywords: string[];
  derivedSignals: string[];
  sources: { url: string; scrapedAt: string }[];
  cachedAt: string;
};

export type SavedSearch = {
  id: string;
  name: string;
  query: string;
  filters: Record<string, string>;
  createdAt: string;
};

export type CompanyList = {
  id: string;
  name: string;
  description: string;
  companyIds: string[];
  createdAt: string;
  updatedAt: string;
};

export type Note = {
  id: string;
  companyId: string;
  content: string;
  createdAt: string;
};

export const SECTORS = [
  'AI/ML', 'Fintech', 'Healthtech', 'SaaS', 'Climate', 'Cybersecurity',
  'Edtech', 'E-commerce', 'DevTools', 'Biotech', 'Web3', 'Logistics',
];

export const STAGES = [
  'Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Growth',
];

export const LOCATIONS = [
  'San Francisco, CA', 'New York, NY', 'London, UK', 'Berlin, DE',
  'Bangalore, IN', 'Singapore', 'Tel Aviv, IL', 'Austin, TX', 'Toronto, CA', 'Paris, FR',
];

export const mockCompanies: Company[] = [
  {
    id: '1', name: 'NeuralForge', domain: 'neuralforge.ai',
    description: 'Enterprise AI infrastructure for deploying and managing ML models at scale.',
    sector: 'AI/ML', stage: 'Series A', location: 'San Francisco, CA', founded: 2022,
    employees: '25-50', funding: '$12M', lastRound: 'Series A',
    tags: ['MLOps', 'Infrastructure', 'Enterprise'],
    score: 92,
    signals: [
      { type: 'hiring', title: 'Hiring 8 engineers', date: '2026-02-10', description: 'Posted 8 new engineering roles including VP of Engineering.' },
      { type: 'product', title: 'Launched v2.0', date: '2026-01-28', description: 'Major platform release with multi-cloud deployment support.' },
    ],
  },
  {
    id: '2', name: 'PayGrid', domain: 'paygrid.io',
    description: 'Embedded payment infrastructure for B2B SaaS platforms with real-time settlement.',
    sector: 'Fintech', stage: 'Seed', location: 'New York, NY', founded: 2023,
    employees: '10-25', funding: '$4.5M', lastRound: 'Seed',
    tags: ['Payments', 'B2B', 'API-first'],
    score: 78,
    signals: [
      { type: 'funding', title: 'Closed seed round', date: '2026-01-15', description: 'Raised $4.5M led by Accel.' },
      { type: 'partnership', title: 'Stripe partnership', date: '2026-02-01', description: 'Announced Stripe Connect integration.' },
    ],
  },
  {
    id: '3', name: 'HelixBio', domain: 'helixbio.com',
    description: 'AI-driven drug discovery platform using protein folding simulations.',
    sector: 'Biotech', stage: 'Series B', location: 'London, UK', founded: 2020,
    employees: '50-100', funding: '$45M', lastRound: 'Series B',
    tags: ['Drug Discovery', 'Protein Folding', 'AI'],
    score: 88,
    signals: [
      { type: 'press', title: 'Featured in Nature', date: '2026-02-05', description: 'Research published in Nature Biotechnology.' },
      { type: 'hiring', title: 'Expanding research team', date: '2026-01-20', description: 'Opening new lab in Cambridge, UK.' },
    ],
  },
  {
    id: '4', name: 'CarbonMesh', domain: 'carbonmesh.co',
    description: 'Carbon credit marketplace with transparent MRV and blockchain verification.',
    sector: 'Climate', stage: 'Series A', location: 'Berlin, DE', founded: 2021,
    employees: '25-50', funding: '$18M', lastRound: 'Series A',
    tags: ['Carbon Credits', 'MRV', 'Marketplace'],
    score: 85,
    signals: [
      { type: 'partnership', title: 'EU partnership', date: '2026-01-30', description: 'Selected for EU Green Deal pilot.' },
      { type: 'product', title: 'API launch', date: '2026-02-08', description: 'Public API for carbon offset integration.' },
    ],
  },
  {
    id: '5', name: 'VaultShield', domain: 'vaultshield.io',
    description: 'Zero-trust identity platform for distributed workforces.',
    sector: 'Cybersecurity', stage: 'Series A', location: 'Tel Aviv, IL', founded: 2022,
    employees: '25-50', funding: '$15M', lastRound: 'Series A',
    tags: ['Zero Trust', 'Identity', 'Remote Work'],
    score: 81,
    signals: [
      { type: 'hiring', title: 'Hiring sales team', date: '2026-02-12', description: 'Building US sales team, 5 new positions.' },
    ],
  },
  {
    id: '6', name: 'LearnStack', domain: 'learnstack.dev',
    description: 'AI-powered coding education platform with pair programming assistants.',
    sector: 'Edtech', stage: 'Seed', location: 'Bangalore, IN', founded: 2023,
    employees: '10-25', funding: '$3M', lastRound: 'Seed',
    tags: ['Coding Education', 'AI Tutor', 'Developer'],
    score: 72,
    signals: [
      { type: 'product', title: 'Mobile app launch', date: '2026-02-14', description: 'iOS and Android apps launched.' },
    ],
  },
  {
    id: '7', name: 'FleetPulse', domain: 'fleetpulse.com',
    description: 'Real-time fleet management and predictive maintenance for logistics companies.',
    sector: 'Logistics', stage: 'Series B', location: 'Austin, TX', founded: 2020,
    employees: '100-250', funding: '$35M', lastRound: 'Series B',
    tags: ['Fleet Management', 'IoT', 'Predictive'],
    score: 76,
    signals: [
      { type: 'funding', title: 'Series B close', date: '2026-01-05', description: 'Raised $35M from Tiger Global.' },
      { type: 'press', title: 'Inc. 5000 list', date: '2026-02-03', description: 'Named to Inc. 5000 fastest-growing.' },
    ],
  },
  {
    id: '8', name: 'SynthLabs', domain: 'synthlabs.ai',
    description: 'Synthetic data generation for training ML models without privacy concerns.',
    sector: 'AI/ML', stage: 'Seed', location: 'Toronto, CA', founded: 2024,
    employees: '5-10', funding: '$2.2M', lastRound: 'Pre-seed',
    tags: ['Synthetic Data', 'Privacy', 'ML Training'],
    score: 69,
    signals: [
      { type: 'product', title: 'Beta launch', date: '2026-02-16', description: 'Public beta launched with 3 data types.' },
    ],
  },
  {
    id: '9', name: 'MediSync', domain: 'medisync.health',
    description: 'Interoperability platform connecting EHR systems with real-time data sync.',
    sector: 'Healthtech', stage: 'Series A', location: 'San Francisco, CA', founded: 2021,
    employees: '50-100', funding: '$22M', lastRound: 'Series A',
    tags: ['EHR', 'Interoperability', 'HIPAA'],
    score: 83,
    signals: [
      { type: 'partnership', title: 'Epic integration', date: '2026-01-25', description: 'Official Epic marketplace partner.' },
      { type: 'hiring', title: 'CTO hired', date: '2026-02-11', description: 'Former Google Health VP joins as CTO.' },
    ],
  },
  {
    id: '10', name: 'BuildKit', domain: 'buildkit.dev',
    description: 'Open-source component library and design system for React developers.',
    sector: 'DevTools', stage: 'Seed', location: 'Paris, FR', founded: 2023,
    employees: '10-25', funding: '$5M', lastRound: 'Seed',
    tags: ['Open Source', 'React', 'Design System'],
    score: 74,
    signals: [
      { type: 'product', title: 'v3.0 release', date: '2026-02-09', description: 'Major release with 50+ new components.' },
      { type: 'press', title: 'GitHub trending', date: '2026-02-15', description: 'Top trending repo for 3 consecutive days.' },
    ],
  },
  {
    id: '11', name: 'QuantumPay', domain: 'quantumpay.finance',
    description: 'Quantum-resistant cryptographic payment rails for financial institutions.',
    sector: 'Fintech', stage: 'Pre-seed', location: 'Singapore', founded: 2024,
    employees: '5-10', funding: '$1.5M', lastRound: 'Pre-seed',
    tags: ['Quantum', 'Cryptography', 'Banking'],
    score: 65,
    signals: [
      { type: 'press', title: 'TechCrunch feature', date: '2026-02-13', description: 'Profiled as one of the most interesting pre-seed startups.' },
    ],
  },
  {
    id: '12', name: 'AgriNova', domain: 'agrinova.tech',
    description: 'Precision agriculture platform using satellite imagery and soil sensors.',
    sector: 'Climate', stage: 'Series A', location: 'Bangalore, IN', founded: 2021,
    employees: '25-50', funding: '$10M', lastRound: 'Series A',
    tags: ['Agriculture', 'Satellite', 'IoT'],
    score: 77,
    signals: [
      { type: 'funding', title: 'Series A close', date: '2026-01-18', description: 'Led by Sequoia India with $10M.' },
      { type: 'partnership', title: 'Government pilot', date: '2026-02-07', description: 'Selected for India Smart Agriculture initiative.' },
    ],
  },
];
