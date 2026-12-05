/**
 * Every word, number and link on the site comes from this file.
 * Facts come from Jeel's resume and his own brief — nothing here is invented.
 * Anything unresolved is `null` and rendered as a TODO chip.
 */

export const meta = {
  title: 'Jeel Patel — Junior AI Engineer',
  description:
    'Jeel Patel is a junior AI engineer in Vadodara, Gujarat. React frontends for AI products, a CS diploma from KPGU, and the Emotion to Diary project that took 1st rank at his university.',
  // TODO: set your production URL once Vercel gives you one.
  url: null as string | null,
  ogImage: '/og.jpg',
}

export const person = {
  name: 'Jeel Patel',
  firstName: 'Jeel',
  role: 'Junior AI Engineer',
  location: 'Vadodara, Gujarat',
  email: 'jeel17475@gmail.com',
  linkedin: 'https://www.linkedin.com/in/jeel-patel-938646340',
  // TODO: no GitHub URL in the resume — add yours here.
  github: null as string | null,
  // TODO: drop your real PDF at public/resume.pdf (the download button points here).
  resumeFile: '/resume.pdf',
  resumeAvailable: false,
}

export const navigation = [
  { id: 'hero', label: 'Intro', index: '00' },
  { id: 'about', label: 'About', index: '01' },
  { id: 'skills', label: 'Skills', index: '02' },
  { id: 'projects', label: 'Work', index: '03' },
  { id: 'journey', label: 'Journey', index: '04' },
  { id: 'contact', label: 'Contact', index: '05' },
] as const

export const hero = {
  eyebrow: 'Junior AI Engineer · Vadodara, Gujarat',
  // Line breaks are intentional: the 3D type reveal uses them.
  headline: ['I build', 'AI features', 'into real web apps.'],
  lede: 'Frontend in React, Redux for the messy parts, models and data behind it. My AI Emotion to Diary project took 1st rank at my university.',
  stats: [
    { value: '04', label: 'Projects shipped or shipping' },
    { value: '8.84', label: 'GPA, CS diploma' },
    { value: '1st', label: 'Rank, university AI project' },
  ],
}

export const about = {
  eyebrow: 'About',
  heading: ['Not a demo.', 'A thing that runs.'],
  lede: 'I started with core computer science — data structures, algorithms, operating systems, DBMS — and ended up building the front of AI products. That mix is the whole pitch: I can reason about the model and still ship the interface around it.',
  layers: [
    {
      id: 'learn',
      label: 'Learn',
      title: 'Fundamentals first',
      body: 'CS diploma at KPGU, GPA 8.84. Data structures, algorithms, OS, DBMS and web development, plus C, C++, Python, Java and Advanced Java.',
    },
    {
      id: 'build',
      label: 'Build',
      title: 'Four real projects',
      body: 'An emotion-driven diary, a factory downtime monitor for CNC and VMC shops, a farm web app, and a JSP grocery store deployed on Tomcat.',
    },
    {
      id: 'ship',
      label: 'Ship',
      title: 'Inside a real codebase',
      body: 'Frontend intern at Dhit India Pvt. Ltd. for June 2025 — real development tasks and a look at how production work actually moves.',
    },
  ],
}

export type SkillCluster = {
  id: string
  label: string
  items: string[]
  /** Projects that used this cluster — drives the hover lines in 3D. */
  usedIn: ProjectId[]
}

export const skillClusters: SkillCluster[] = [
  {
    id: 'languages',
    label: 'Languages',
    items: ['C', 'C++', 'Python', 'Java', 'Advanced Java'],
    usedIn: ['emotion', 'krishi'],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    items: ['HTML', 'CSS', 'JSP', 'React', 'Redux'],
    usedIn: ['emotion', 'grocery'],
  },
  {
    id: 'data',
    label: 'Database & server',
    items: ['MySQL (basic)', 'Apache Tomcat'],
    usedIn: ['grocery', 'krishi'],
  },
  {
    id: 'ai',
    label: 'AI',
    items: ['Generative AI tools', 'Prompt engineering', 'AI-based project development'],
    usedIn: ['emotion'],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: ['Git', 'GitHub', 'VS Code'],
    usedIn: [],
  },
  {
    id: 'stacks',
    label: 'Used in projects',
    items: ['Next.js', 'Supabase', 'FastAPI', 'MQTT', 'ESP32', 'NextAuth'],
    usedIn: ['factoryiq', 'krishi'],
  },
]

export const softSkills = [
  'Problem solving',
  'Time & project management',
  'Team collaboration',
  'Quick learning',
]

export type ProjectId = 'emotion' | 'factoryiq' | 'krishi' | 'grocery'

export type Project = {
  id: ProjectId
  index: string
  title: string
  subtitle: string
  role: string | null
  period: string | null
  status: string
  highlight: string | null
  stack: string[]
  summary: string
  problem: string
  built: string
  learned: string
  /** Which particle object this project morphs into. */
  scene: 'book' | 'cnc' | 'farm' | 'basket'
  demoNote: string | null
  links: { live: string | null; repo: string | null }
}

export const projects: Project[] = [
  {
    id: 'emotion',
    index: '01',
    title: 'AI Emotion to Diary',
    subtitle: 'A diary that answers in the mood you wrote in',
    role: 'Frontend Lead',
    period: '06/2025 — 12/2025',
    status: 'Complete',
    highlight: '1st rank, university',
    stack: ['React', 'Redux', 'Code splitting', 'Lazy loading'],
    summary:
      'Write one sentence about your day. The app reads the feeling in it and turns that into a diary entry — and the page changes tone with it.',
    problem:
      'A diary only works if starting is easy. The hard part is not the text field, it is everything that has to react around it once the app knows how the entry feels.',
    built:
      'I led the frontend: Redux for the data flow, so every part of the entry stayed in sync, then code splitting and lazy loading to keep the first view light.',
    learned:
      'Complex state is a design problem before it is a library problem. Redux helped once I stopped putting everything in one slice.',
    scene: 'book',
    demoNote: 'The interactive demo uses keyword rules to guess mood — it is a demo, not a model.',
    links: { live: null, repo: null },
  },
  {
    id: 'factoryiq',
    index: '02',
    title: 'FactoryIQ Connect',
    subtitle: 'Machine downtime monitoring for CNC and VMC manufacturers',
    role: null,
    period: null,
    status: 'In progress',
    highlight: null,
    stack: ['Next.js', 'Supabase', 'FastAPI', 'MQTT', 'ESP32'],
    summary:
      'In small machine shops, downtime is found by walking the floor. FactoryIQ connects the machine to a dashboard so a stopped spindle shows up while it is stopped.',
    problem:
      'A CNC or VMC machine that stops without a signal is lost production nobody records. The shop only finds out later, from the operator, or from the delivery date.',
    built:
      'ESP32 reads the machine, MQTT carries the signal, FastAPI ingests it, Supabase stores it and Next.js shows the floor. I am building this now.',
    learned:
      'Hardware and web code fail in different ways. A dashboard that hides a dropped device is worse than no dashboard.',
    scene: 'cnc',
    demoNote: 'Waveform and machine readings are sample data.',
    links: { live: null, repo: null },
  },
  {
    id: 'krishi',
    index: '03',
    title: 'KrishiMitra',
    subtitle: 'A farm app where the database was the real work',
    role: 'DBMS project',
    period: null,
    status: 'Complete',
    highlight: null,
    stack: ['Next.js', 'NextAuth', 'Supabase Postgres'],
    summary:
      'A web app for farmers, built as my database course project — Google sign-in, records that stay tied to the right person, Postgres underneath.',
    problem:
      'The interesting problem was the schema: a farmer, their records and their account have to agree, and a course project is where you find out how easily that goes wrong.',
    built:
      'Next.js front end, Google sign-in through NextAuth, Supabase Postgres for the data.',
    learned:
      'Auth is a data problem before it is a UI problem. Getting ownership into the schema early saved restyling it later.',
    scene: 'farm',
    demoNote: 'The 3D scene is a diagram of the schema, not live data.',
    links: { live: null, repo: null },
  },
  {
    id: 'grocery',
    index: '04',
    title: 'Online Grocery Store',
    subtitle: 'A server-rendered store in JSP',
    role: 'Core Developer',
    period: '05/2025 — 06/2025',
    status: 'Complete',
    highlight: null,
    stack: ['JSP', 'HTML', 'CSS', 'Apache Tomcat'],
    summary:
      'A grocery shopping interface rendered on the server: browse products, view them, interact with the page — my first real deployment.',
    problem:
      'Before React, I wanted to understand what a server actually hands to a browser. A grocery list is a good enough excuse to learn it.',
    built:
      'Built the shopping interface in JSP, structured and styled the page with HTML and CSS inside it, then deployed and tested on Apache Tomcat to verify rendering and behaviour.',
    learned:
      'Deploying taught me more than writing the page did. Rendering, server config and paths are where a first project actually breaks.',
    scene: 'basket',
    demoNote: 'The basket in 3D is illustrative — the original app is JSP on Tomcat.',
    links: { live: null, repo: null },
  },
]

export const journey = {
  eyebrow: 'Journey',
  heading: 'A timeline, not a training curve.',
  lede: 'Each checkpoint is a date from my resume. The glow is decoration.',
  events: [
    {
      id: 'edu-start',
      date: '08/2023',
      title: 'Started the CS diploma',
      org: 'KPGU',
      detail: 'Data structures, algorithms, operating systems, DBMS, web development.',
      kind: 'education' as const,
    },
    {
      id: 'grocery',
      date: '05/2025',
      title: 'Online Grocery Store',
      org: 'Core Developer',
      detail: 'JSP store front, deployed and tested on Apache Tomcat.',
      kind: 'project' as const,
    },
    {
      id: 'intern',
      date: '06/2025',
      title: 'Frontend intern',
      org: 'Dhit India Pvt. Ltd.',
      detail: '1 – 30 June 2025. Frontend development tasks inside a real codebase.',
      kind: 'work' as const,
    },
    {
      id: 'emotion',
      date: '06/2025',
      title: 'AI Emotion to Diary',
      org: 'Frontend Lead',
      detail: 'Redux data flow, code splitting, lazy loading. Ran through December 2025.',
      kind: 'project' as const,
    },
    {
      id: 'rank',
      date: '04/2026',
      title: '1st rank at university',
      org: 'AI Emotion to Diary',
      detail: 'Top rank at the university for the project, awarded April 2026.',
      kind: 'award' as const,
    },
    {
      id: 'edu-end',
      date: '04/2026',
      title: 'Diploma complete',
      org: 'KPGU · GPA 8.84',
      detail: 'Computer Science, KPGU.',
      kind: 'education' as const,
    },
  ],
}

export const contact = {
  eyebrow: 'Contact',
  heading: "Let's build something.",
  lede: 'I am a junior AI engineer in Vadodara. If you are putting a model behind an interface, I want to hear about it.',
  emailLabel: 'Email me',
  links: [
    { label: 'Email', value: person.email, href: `mailto:${person.email}` },
    { label: 'LinkedIn', value: 'linkedin.com/in/jeel-patel-938646340', href: person.linkedin },
    { label: 'GitHub', value: 'TODO', href: person.github },
  ],
  footer: 'Designed and built by Jeel Patel. React Three Fiber, GSAP and a lot of GLSL.',
}

/**
 * Keyword rules for the Emotion to Diary demo (Phase D).
 * Simple, readable, and labelled as a demo wherever it runs.
 */
export const moodRules = {
  joy: ['happy', 'great', 'excited', 'love', 'won', 'proud', 'amazing', 'fun', 'grateful', 'good'],
  calm: ['calm', 'quiet', 'peace', 'okay', 'fine', 'slow', 'still', 'rest', 'soft', 'easy'],
  sad: ['sad', 'tired', 'lonely', 'lost', 'cry', 'miss', 'hurt', 'empty', 'low', 'heavy'],
  anger: ['angry', 'mad', 'furious', 'hate', 'annoyed', 'frustrated', 'unfair', 'shout'],
  anxious: ['anxious', 'nervous', 'worried', 'scared', 'afraid', 'stress', 'overwhelmed', 'late'],
} as const

export type Mood = keyof typeof moodRules
