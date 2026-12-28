export type Project = {
  slug: string;
  name: string;
  kind: string;
  summary: string;
  detail: string;
  tools: readonly string[];
  role: string;
  decisions: string;
  outcome: string;
  isSample?: boolean;
  screenshots?: readonly { url: string; alt: string }[];
  liveUrl?: string;
  sourceUrl?: string;
};

export const projects: readonly Project[] = [
  {
    slug: 'field-notes',
    name: 'Field Notes',
    isSample: true,
    kind: 'Product design',
    summary: 'A quieter way to collect observations from the places you visit.',
    detail: 'A concept for a pocket field journal that organizes notes by place. The visual system uses a map grid and layered contours to tie the interface to the act of exploring.',
    tools: ['Interface design', 'Prototyping'],
    role: 'Product designer and prototyper',
    decisions: 'Make location the organizing principle and give capture a dedicated, one-tap action.',
    outcome: 'A sample prototype that demonstrates how to capture a note and find it again by place.',
  },
  {
    slug: 'form-and-function',
    name: 'Form & Function',
    isSample: true,
    kind: 'Creative development',
    summary: 'A small digital study in shape, motion, and interaction.',
    detail: 'An example interactive exhibit inspired by the way objects change when viewed from a new angle. The visual language pairs geometric studies with restrained typography.',
    tools: ['Creative coding', 'Motion design'],
    role: 'Creative developer',
    decisions: 'Use a small set of shapes so changes in timing and perspective are easy to compare.',
    outcome: 'A concept for a short browser exhibit built around direct manipulation.',
  },
  {
    slug: 'common-ground',
    name: 'Common Ground',
    isSample: true,
    kind: 'Visual identity',
    summary: 'A friendly visual identity for a neighborhood gathering space.',
    detail: 'A fictional community space with an identity built around an open doorway. Warm colors and simple forms carry the concept through print and digital touchpoints.',
    tools: ['Art direction', 'Visual identity'],
    role: 'Brand designer',
    decisions: 'Use the open arch as a repeatable motif for signs, stationery, and the website.',
    outcome: 'A fictional identity system with a common visual language across print and screen.',
  },
];

export const portfolioOwner: {
  name: string;
  initials: string;
  role: string;
  bio: string;
  specialties: readonly string[];
  isSample?: boolean;
  portraitUrl?: string;
  email?: string;
  profileUrl?: string;
} = {
  name: 'Alex Morgan',
  initials: 'AM',
  role: 'Creative developer',
  bio: 'I build responsive websites and interactive prototypes. My work explores how motion and 3D can make interfaces feel more intuitive.',
  specialties: ['Creative coding', 'Frontend development', 'Interaction design'],
  isSample: true,
};

export const contact = {
  availability: 'Open to creative development and frontend collaborations.',
  sampleEmail: 'hello@example.com',
  links: [
    { label: 'GitHub' },
    { label: 'LinkedIn' },
  ] as readonly { label: string; url?: string }[],
};

// Sample portfolio content. Replace these entries with your own experience.
export const experience = {
  isSample: true,
  roles: [
    {
      title: 'Creative Developer',
      organization: 'Example Studio',
      period: '2024–Present',
      highlights: [
        'Built responsive interfaces for campaign sites and interactive prototypes.',
        'Worked with designers to turn motion studies into browser-ready components.',
      ],
    },
    {
      title: 'Frontend Design Intern',
      organization: 'Example Product Team',
      period: '2023–2024',
      highlights: [
        'Created reusable interface components and documented their states.',
        'Tested prototypes with keyboard navigation and on small screens.',
      ],
    },
    {
      title: 'Independent Designer',
      organization: 'Personal and freelance projects',
      period: '2022–2023',
      highlights: [
        'Designed visual identities and landing pages for small project teams.',
        'Took projects from rough concepts through prototypes and handoff.',
      ],
    },
  ],
  skills: ['Interface design', 'React', 'TypeScript', 'WebGL', 'Motion design', 'Prototyping'],
  education: [
    { title: 'Digital Media and Design', organization: 'Example College', period: '2020–2023' },
  ],
};
