export type BiomeId =
  | 'home'
  | 'about'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'journey'
  | 'achievements'
  | 'contact';

export type PortfolioClass = 'builder' | 'pipeline';

export type BadgeId = 'quest' | 'inventory' | 'gallery' | 'journeyComplete' | 'secretFinder';

export interface BiomeDefinition {
  id: BiomeId;
  hash: `#${BiomeId}`;
  label: string;
  biomeName: string;
  summary: string;
  accentHex: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
  lookAtOffset: [number, number, number];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  stack: string[];
  problem: string;
  outcome: string;
  builderHighlight: string;
  pipelineHighlight: string;
  builderOrder: number;
  pipelineOrder: number;
  badgeNote?: string;
}

export interface SkillSlot {
  id: string;
  name: string;
  code: string;
  group: 'Build' | 'Data' | 'Ship' | 'AI / Automation';
  usedIn: string;
  emphasis: ('builder' | 'pipeline')[];
  color: string;
}

export interface ExperienceRole {
  id: string;
  wing: 'technical' | 'non-technical';
  role: string;
  organization: string;
  dates: string;
  whatIDid: string;
  skillsGained: string[];
  pipelineNote: string;
  certificateId?: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  dataUri: string | null;
}

export interface JourneyMilestone {
  id: string;
  title: string;
  organization: string;
  period: string;
  summary: string;
  impact: string;
}

export interface GalleryPhoto {
  id: string;
  slot: number;
  eventName: string;
  datePlace: string;
  role: string;
  caption: string;
  dataUri: string | null;
  isHero?: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialOrDoi: string;
  details: string;
}

export const RESUME_PDF_PATH = '/assets/aistudio/Lakshmi_M_SDE_573194ca.pdf';
export const HERO_PHOTO_PATH = '/assets/aistudio/image_8b7cd170.png';

export const PROFILE = {
  name: 'Lakshmi M',
  level: 21,
  playerHeadline:
    'Lakshmi M, Level 21 Full-Stack and AI Builder. Seeking: Software Engineer / DevOps Intern. Mysuru, India.',
  location: 'Mysuru, Karnataka, India',
  email: 'lakshmi.manjunath006@gmail.com',
  phone: '+91 9008479581',
  githubUrl: 'https://github.com/the-lakshh',
  githubHandle: 'github.com/the-lakshh',
  linkedinUrl: 'https://www.linkedin.com/in/lakshmi-manjunath',
  linkedinHandle: 'linkedin.com/in/lakshmi-manjunath',
  bio: 'Final-year Computer Science Engineering student building full-stack, AI-powered applications in Java, JavaScript, TypeScript, and Python. Experienced in mentor-reviewed engineering through an IEEE internship, with deployed web apps, automated CI/CD workflows, and a peer-reviewed journal publication.',
  education: [
    {
      school: 'ATME College of Engineering, Mysuru, Karnataka',
      degree: 'B.E. in Computer Science and Engineering',
      period: '2023 – Expected 2027',
      score: 'CGPA: 8.54 / 10',
    },
    {
      school: 'Vijaya Vittala Composite Pre-University College, Mysuru, Karnataka',
      degree: 'Pre-University Course (PCM with Computer Science)',
      period: '2021 – 2023',
      score: 'CGPA: 9.54 / 10',
    },
  ],
  languages: [
    { name: 'English', level: 'Fully Professional' },
    { name: 'Kannada', level: 'Native' },
    { name: 'Hindi', level: 'Professional Working' },
    { name: 'Tamil', level: 'Elementary' },
  ],
};

export const CLASS_CONFIG: Record<
  PortfolioClass,
  {
    id: PortfolioClass;
    name: string;
    roleTitle: string;
    heroLine: string;
    focusSummary: string;
  }
> = {
  builder: {
    id: 'builder',
    name: 'Builder',
    roleTitle: 'Software Developer',
    heroLine:
      'Shipping full-stack React, TypeScript, Node.js, and Python applications with validated Gemini AI and zero-downtime fallbacks.',
    focusSummary: 'Highlights full-stack architecture, auth systems, technical roles, and product UX.',
  },
  pipeline: {
    id: 'pipeline',
    name: 'Pipeline Engineer',
    roleTitle: 'DevOps Intern',
    heroLine:
      'Automating reliable delivery pipelines with Docker, Jenkins, CI/CD, Git, cloud deployments, and sub-15s n8n workflows.',
    focusSummary: 'Highlights deployment reliability, fallbacks, automation, and delivery execution.',
  },
};

export const BIOMES: BiomeDefinition[] = [
  {
    id: 'home',
    hash: '#home',
    label: 'Village',
    biomeName: 'Spawn Village',
    summary:
      'Welcome to Mysuru Spawn Village — meet Lakshmi M, pick a role focus, or travel to any biome.',
    accentHex: '#0d9488',
    position: [0, 0, 0],
    cameraOffset: [0, 7.5, 14.5],
    lookAtOffset: [0, 1.4, 0],
  },
  {
    id: 'about',
    hash: '#about',
    label: 'About',
    biomeName: 'About House',
    summary:
      'Final-year CSE student at ATME College of Engineering (CGPA 8.54/10) fluent in four languages.',
    accentHex: '#d97706',
    position: [-24, 0, -16],
    cameraOffset: [-7, 7.5, 12.5],
    lookAtOffset: [0, 1.8, 0],
  },
  {
    id: 'projects',
    hash: '#projects',
    label: 'Quests',
    biomeName: 'Quest Board',
    summary:
      'Four shipped full-stack, AI, computer vision, and automation projects built for real-world reliability.',
    accentHex: '#2563eb',
    position: [24, 0, -16],
    cameraOffset: [6, 7.5, 13.5],
    lookAtOffset: [0, 2.0, 0],
  },
  {
    id: 'skills',
    hash: '#skills',
    label: 'Skills',
    biomeName: 'Inventory Cave',
    summary:
      'Inspect Lakshmi’s engineering inventory across Build, Data, Ship (DevOps), and AI / Automation.',
    accentHex: '#059669',
    position: [-28, 0, 12],
    cameraOffset: [-6, 7.5, 13.5],
    lookAtOffset: [0, 1.8, 0],
  },
  {
    id: 'experience',
    hash: '#experience',
    label: 'Guild',
    biomeName: 'Guild Hall',
    summary:
      'Explore Technical and Non-Technical roles across IEEE IAMPro, Google Student Ambassador, Placement & IEEE SB.',
    accentHex: '#0284c7',
    position: [28, 0, 12],
    cameraOffset: [6, 8.2, 15.5],
    lookAtOffset: [0, 2.0, 0],
  },
  {
    id: 'journey',
    hash: '#journey',
    label: 'Journey',
    biomeName: 'Journey Trail',
    summary:
      'Walk the 11-frame event gallery wall from IEEE stages and Karnataka hackathons to Bengaluru Tech Summit & IISc.',
    accentHex: '#ea580c',
    position: [-16, 0, 32],
    cameraOffset: [0, 6.2, 16.5],
    lookAtOffset: [0, 2.2, -2.5],
  },
  {
    id: 'achievements',
    hash: '#achievements',
    label: 'Library',
    biomeName: 'Library',
    summary:
      'Peer-reviewed IJRPR journal publication, ICDSCNC 2026 paper, IBM Agentic AI & JPMorgan credentials.',
    accentHex: '#7c3aed',
    position: [0, 0, -32],
    cameraOffset: [0, 8, 13.5],
    lookAtOffset: [0, 2.2, 0],
  },
  {
    id: 'contact',
    hash: '#contact',
    label: 'Contact',
    biomeName: 'Contact Portal',
    summary:
      'Ready to join your engineering or DevOps team — reach Lakshmi M directly via email, GitHub, or LinkedIn.',
    accentHex: '#10b981',
    position: [18, 0, 30],
    cameraOffset: [0, 7.5, 13.5],
    lookAtOffset: [0, 2.2, 0],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'hireme',
    title: 'HireMe.dev',
    subtitle: 'AI Resume Tailoring Platform',
    stack: ['React 19', 'TypeScript', 'Node.js', 'Express', 'Gemini API', 'Google OAuth'],
    problem:
      'Job applicants struggle to tailor master resumes to varying ATS criteria without manual rewriting or broken workflows when LLM APIs rate-limit.',
    outcome:
      'Engineered a full-stack platform with ATS scoring using structured Gemini JSON output, PDF/Word parsing & export, Google OAuth, and deterministic rule-based fallbacks when AI is unavailable.',
    builderHighlight:
      'React 19 + TypeScript client paired with Node.js/Express REST services, structured JSON schema parsing, and multi-format PDF/Word export.',
    pipelineHighlight:
      'Fault-tolerant graceful degradation: rule-based fallback generators keep every endpoint operational during upstream Gemini API outages.',
    builderOrder: 1,
    pipelineOrder: 2,
    badgeNote: 'Fault-Tolerant Full-Stack',
  },
  {
    id: 'vidhipath',
    title: 'VidhiPath.ai',
    subtitle: 'AI Legal Assistant for Indian Law',
    stack: ['Python', 'Flask', 'Gemini API', 'bcrypt', 'JWT', 'Email OTP'],
    problem:
      'Understanding Indian legal documents and case procedures requires accessible guidance backed by secure authentication and verifiable outputs.',
    outcome:
      'Built during IEEE Computer Society IAMPro internship: legal Q&A chatbot, document checker, AI case assessment, admin dashboard, and secure bcrypt + JWT + email OTP login with AI validation fallbacks.',
    builderHighlight:
      'Full-stack Flask architecture featuring role-gated admin controls, bcrypt password hashing, JWT sessions, and email OTP verification.',
    pipelineHighlight:
      'Production-minded validation layer checks AI responses before delivery and routes failed inferences to deterministic fallback handlers.',
    builderOrder: 2,
    pipelineOrder: 3,
    badgeNote: 'IEEE IAMPro Internship Build',
  },
  {
    id: 'vayulekha',
    title: 'VayuLekha',
    subtitle: 'Gesture-Based Inclusive Learning Platform',
    stack: ['React', 'TypeScript', 'Computer Vision', 'Vercel'],
    problem:
      'Neurodivergent learners—including my younger cousin brother with Cerebral Palsy—need accessible, touch-free learning interfaces that make learning exciting.',
    outcome:
      'Built and deployed on Vercel a camera-driven air-drawing web platform with emotion detection, 3 role dashboards (student/teacher/parent), and an ICDSCNC 2026 conference paper—created to help my younger cousin brother with Cerebral Palsy learn with excitement.',
    builderHighlight:
      'Real-time browser computer vision air-drawing canvas synced across Student, Teacher, and Parent dashboards in English.',
    pipelineHighlight:
      'Zero-friction continuous deployment on Vercel with browser-side inference minimizing server overhead and documented architecture (ICDSCNC 2026).',
    builderOrder: 3,
    pipelineOrder: 4,
    badgeNote: 'Deployed on Vercel · ICDSCNC 2026',
  },
  {
    id: 'whatsapp-classifier',
    title: 'WhatsApp Academic File Classifier',
    subtitle: 'Automated Notes Structuring Workflow',
    stack: ['WhatsApp Cloud API', 'n8n', 'Gemini API', 'Google Drive API'],
    problem:
      'Students share hundreds of unstructured lecture PDFs in chat groups, making exam revision slow and error-prone.',
    outcome:
      'Automated end-to-end classification by semester, subject, and module into organized Google Drive folders with 90%+ accuracy in under 15 seconds; co-authored peer-reviewed IJRPR paper.',
    builderHighlight:
      'Integrated WhatsApp Cloud API webhooks with Gemini classification and structured Google Drive API folder provisioning.',
    pipelineHighlight:
      'End-to-end n8n event-driven automation pipeline achieving 90%+ accuracy and sub-15-second SLA from message ingestion to Drive archival.',
    builderOrder: 4,
    pipelineOrder: 1,
    badgeNote: '90%+ Accuracy · <15s · IJRPR Paper',
  },
];

export const SKILL_SLOTS: SkillSlot[] = [
  // Build
  {
    id: 'java',
    name: 'Java',
    code: 'JV',
    group: 'Build',
    usedIn: 'Core DSA, OOP systems, and JPMorgan Forage simulation',
    emphasis: ['builder'],
    color: '#ea580c',
  },
  {
    id: 'ts',
    name: 'TypeScript',
    code: 'TS',
    group: 'Build',
    usedIn: 'HireMe.dev & VayuLekha type-safe full-stack apps',
    emphasis: ['builder'],
    color: '#2563eb',
  },
  {
    id: 'js',
    name: 'JavaScript',
    code: 'JS',
    group: 'Build',
    usedIn: 'Interactive frontend & Node.js backend workflows',
    emphasis: ['builder'],
    color: '#eab308',
  },
  {
    id: 'python',
    name: 'Python',
    code: 'PY',
    group: 'Build',
    usedIn: 'VidhiPath.ai Flask backend & AI/automation scripting',
    emphasis: ['builder', 'pipeline'],
    color: '#0284c7',
  },
  {
    id: 'react',
    name: 'React 19',
    code: 'RX',
    group: 'Build',
    usedIn: 'HireMe.dev & VayuLekha multi-dashboard SPAs',
    emphasis: ['builder'],
    color: '#06b6d4',
  },
  {
    id: 'node',
    name: 'Node & Express',
    code: 'ND',
    group: 'Build',
    usedIn: 'HireMe.dev REST APIs, OAuth, and PDF/Word pipelines',
    emphasis: ['builder'],
    color: '#16a34a',
  },
  {
    id: 'flask',
    name: 'Flask & REST',
    code: 'FL',
    group: 'Build',
    usedIn: 'VidhiPath.ai legal analysis API & JWT/OTP auth',
    emphasis: ['builder'],
    color: '#475569',
  },
  {
    id: 'cpp',
    name: 'C / C++',
    code: 'C+',
    group: 'Build',
    usedIn: 'CSE coursework, algorithms, and systems fundamentals',
    emphasis: ['builder'],
    color: '#4f46e5',
  },

  // Data
  {
    id: 'mongodb',
    name: 'MongoDB',
    code: 'MG',
    group: 'Data',
    usedIn: 'Document persistence for full-stack web apps',
    emphasis: ['builder'],
    color: '#15803d',
  },
  {
    id: 'mysql',
    name: 'MySQL',
    code: 'MY',
    group: 'Data',
    usedIn: 'Relational schema design and structured queries',
    emphasis: ['builder'],
    color: '#0369a1',
  },
  {
    id: 'kafka',
    name: 'Kafka & H2',
    code: 'KF',
    group: 'Data',
    usedIn: 'JPMorgan Chase & Co. Forage event stream integration',
    emphasis: ['builder', 'pipeline'],
    color: '#7c3aed',
  },

  // Ship (DevOps)
  {
    id: 'docker',
    name: 'Docker',
    code: 'DK',
    group: 'Ship',
    usedIn: 'Containerizing backend & full-stack environments',
    emphasis: ['pipeline'],
    color: '#0284c7',
  },
  {
    id: 'jenkins',
    name: 'Jenkins',
    code: 'JK',
    group: 'Ship',
    usedIn: 'Automated build, test, and deployment pipelines',
    emphasis: ['pipeline'],
    color: '#dc2626',
  },
  {
    id: 'cicd',
    name: 'CI/CD & SDLC',
    code: 'CI',
    group: 'Ship',
    usedIn: 'Continuous integration & Vercel production releases',
    emphasis: ['pipeline'],
    color: '#059669',
  },
  {
    id: 'git',
    name: 'Git & GitHub',
    code: 'GT',
    group: 'Ship',
    usedIn: 'Version control across IEEE internship & hackathons',
    emphasis: ['builder', 'pipeline'],
    color: '#f97316',
  },
  {
    id: 'aws',
    name: 'AWS (Basics)',
    code: 'AW',
    group: 'Ship',
    usedIn: 'Cloud compute, storage basics, and app hosting concepts',
    emphasis: ['pipeline'],
    color: '#d97706',
  },
  {
    id: 'gcp',
    name: 'Google Cloud',
    code: 'GC',
    group: 'Ship',
    usedIn: 'OAuth, Drive API, and Gemini cloud integrations',
    emphasis: ['pipeline'],
    color: '#2563eb',
  },

  // AI / Automation
  {
    id: 'gemini',
    name: 'Gemini API',
    code: 'GM',
    group: 'AI / Automation',
    usedIn: 'HireMe.dev, VidhiPath.ai & WhatsApp Classifier',
    emphasis: ['builder', 'pipeline'],
    color: '#0d9488',
  },
  {
    id: 'agentic',
    name: 'Agentic AI & NLP',
    code: 'AG',
    group: 'AI / Automation',
    usedIn: 'IBM Agentic AI program & validated LLM workflows',
    emphasis: ['builder'],
    color: '#8b5cf6',
  },
  {
    id: 'n8n',
    name: 'n8n Automation',
    code: 'N8',
    group: 'AI / Automation',
    usedIn: 'Sub-15s WhatsApp-to-Google-Drive classification pipeline',
    emphasis: ['pipeline'],
    color: '#e11d48',
  },
  {
    id: 'apis',
    name: 'WhatsApp & Drive API',
    code: 'WA',
    group: 'AI / Automation',
    usedIn: 'Automated Academic File Classifier (90%+ accuracy)',
    emphasis: ['pipeline'],
    color: '#10b981',
  },
  {
    id: 'cv',
    name: 'Computer Vision',
    code: 'CV',
    group: 'AI / Automation',
    usedIn: 'VayuLekha air-drawing & emotion recognition',
    emphasis: ['builder'],
    color: '#14b8a6',
  },
  {
    id: 'design',
    name: 'Figma & Canva',
    code: 'FG',
    group: 'AI / Automation',
    usedIn: 'UI layouts, community posters, and technical branding',
    emphasis: ['builder'],
    color: '#ec4899',
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-ieee-iampro',
    title: 'Certificate of Internship Completion — IEEE CS IAMPro’25',
    issuer: 'IEEE Computer Society Bangalore Chapter',
    date: '01 Apr 2025 – 30 Sep 2025 (6 Months)',
    dataUri: '/assets/aistudio/image_3d617f99.png',
  },
  {
    id: 'cert-gsa',
    title: 'Certificate of Participation — Google Student Ambassador Program',
    issuer: 'Google Gemini · Communique',
    date: '31 Dec 2025',
    dataUri: '/assets/aistudio/image_600bb788.png',
  },
];

export const EXPERIENCE_ROLES: ExperienceRole[] = [
  {
    id: 'exp-ieee-intern',
    wing: 'technical',
    role: 'Full Stack Project Intern',
    organization: 'IEEE Computer Society IAMPro',
    dates: 'Apr 2025 – Sep 2025',
    whatIDid:
      'Built VidhiPath.ai end-to-end using Python, Flask, HTML, CSS, and JavaScript. Validated AI outputs before rendering, implemented deterministic fallback responses, and iterated through weekly mentor design reviews.',
    skillsGained: ['Python', 'Flask', 'Gemini API', 'AI Validation', 'Fallbacks', 'Design Reviews'],
    pipelineNote:
      'Implemented strict output validation and automated fallback routing so legal checks never fail silently when AI APIs time out.',
    certificateId: 'cert-ieee-iampro',
  },
  {
    id: 'exp-gsa',
    wing: 'technical',
    role: 'Google Student Ambassador',
    organization: 'ATME College of Engineering',
    dates: 'Sep 2025 – Dec 2025',
    whatIDid:
      'Onboarded 50+ verified students into the program and co-organised/delivered the hands-on "Play with Gemini CLI" technical workshop on campus.',
    skillsGained: ['Gemini CLI', 'Technical Speaking', 'Developer Onboarding', 'Workshop Execution'],
    pipelineNote:
      'Guided 50+ peers through live CLI installation, environment configuration, and prompt-driven terminal automation workflows.',
    certificateId: 'cert-gsa',
  },
  {
    id: 'exp-placement',
    wing: 'non-technical',
    role: 'Student Placement Coordinator',
    organization: 'ATME College of Engineering',
    dates: '2025 – Present',
    whatIDid:
      'Coordinated campus recruitment drives between visiting engineering teams, faculty placement officers, and final-year students—managing drive logistics, schedules, and peer interview/aptitude preparation.',
    skillsGained: ['Stakeholder Coordination', 'Drive Logistics', 'Peer Mentoring', 'Communication'],
    pipelineNote:
      'Managed end-to-end drive checklists, candidate readiness tracking, and zero-friction schedule handoffs across interview panels.',
  },
  {
    id: 'exp-ieee-sb',
    wing: 'non-technical',
    role: 'Volunteer Committee Head',
    organization: 'IEEE Student Branch (ATME SB)',
    dates: '2024 – Present',
    whatIDid:
      'Coordinated 20+ student volunteers across publicity, stage operations, and design to plan and deliver technical events, membership drives, and college workshops.',
    skillsGained: ['Team Leadership', 'Event Operations', 'Delegation', 'Community Design'],
    pipelineNote:
      'Organized 20+ volunteers into parallel execution tracks with clear runbooks, timelines, and event-day contingency plans.',
  },
];

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: 'ieee-intern',
    title: 'Full Stack Project Intern',
    organization: 'IEEE Computer Society IAMPro',
    period: 'Apr 2025 – Sep 2025',
    summary:
      'Built VidhiPath.ai using Python, Flask, HTML, CSS, and JavaScript with validated AI outputs and resilient fallback responses.',
    impact:
      'Collaborated with mentors through architecture reviews, design discussions, and iterative real-world software delivery.',
  },
  {
    id: 'gsa',
    title: 'Google Student Ambassador',
    organization: 'ATME College of Engineering',
    period: 'Sep 2025 – Dec 2025',
    summary:
      'Onboarded 50+ verified students and co-organized a hands-on Gemini CLI workshop on campus.',
    impact:
      'Drove peer collaboration and practical adoption of modern developer & AI CLI tools across batches.',
  },
  {
    id: 'placement-coord',
    title: 'Student Placement Coordinator',
    organization: 'ATME College of Engineering',
    period: '2025 – Present',
    summary:
      'Coordinated hiring drives, company visits, and student readiness preparation across batches.',
    impact:
      'Strengthened communication between recruiting teams and student candidates.',
  },
  {
    id: 'ieee-head',
    title: 'Volunteer Committee Head',
    organization: 'IEEE Student Branch, ATMECE',
    period: '2024 – Present',
    summary:
      'Coordinated 20+ student volunteers to plan, schedule, and run campus technical events and workshops.',
    impact:
      'Built dependable execution habits across cross-functional student teams.',
  },
  {
    id: 'hackathons',
    title: 'Hackathons Across Karnataka',
    organization: 'Mysuru, Dharwad & Shivamogga',
    period: '2024 – 2026',
    summary:
      'Designed and shipped working prototypes for AI, workflow automation, and social-impact challenges under tight deadlines.',
    impact:
      'Rapidly validated full-stack architectures from problem framing to live demo.',
  },
];

export const DEFAULT_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'photo-hero',
    slot: 1,
    eventName: 'Player One: Lakshmi M',
    datePlace: 'Mysuru, India · Level 21',
    role: 'Full-Stack & AI Builder',
    caption: 'Player One has entered the world.',
    dataUri: HERO_PHOTO_PATH,
    isHero: true,
  },
  {
    id: 'photo-ieee-speech',
    slot: 2,
    eventName: 'IEEE Membership Drive Speech',
    datePlace: 'ATMECE, Mysuru',
    role: 'IEEE Student Speaker',
    caption:
      'Took the stage to convince a full hall why IEEE is worth joining. Nervous at the start, no notes by the end.',
    dataUri: '/assets/aistudio/image_7a6d6df3.png',
  },
  {
    id: 'photo-mysuru-hack',
    slot: 3,
    eventName: 'Hackathon, Mysuru (8 hrs)',
    datePlace: 'Mysuru · 8-Hour Sprint',
    role: 'Full-Stack Builder',
    caption: 'Eight hours, one idea, one demo. Learned to ship before perfecting.',
    dataUri: '/assets/aistudio/image_ecc1aad0.png',
  },
  {
    id: 'photo-soft-skills',
    slot: 4,
    eventName: 'Soft Skills Activity',
    datePlace: 'ATMECE Classroom, Mysuru',
    role: 'Presenter & Communicator',
    caption:
      'Communication, teamwork and thinking on my feet: the skills no compiler checks.',
    dataUri: '/assets/aistudio/image_d8d99f4f.png',
  },
  {
    id: 'photo-dharwad-hack',
    slot: 5,
    eventName: 'Hackathon, Dharwad (24 hrs)',
    datePlace: 'KLS VDIT, Dharwad · Mar 11–12, 2025',
    role: 'Code Battle 2K25 Explorer',
    caption:
      'As a beginner, my team and I explored Dharwad just as much as the hackathon—learning by showing up and building together.',
    dataUri: '/assets/aistudio/image_c98fb13e.png',
  },
  {
    id: 'photo-ieee-day',
    slot: 6,
    eventName: 'IEEE Day Celebration',
    datePlace: 'ATMECE Student Branch, Mysuru',
    role: 'IEEE ATMECE Team Member',
    caption: 'Worked with the IEEE ATMECE team to pull off a successful celebration together.',
    dataUri: '/assets/aistudio/image_60cc41f2.png',
  },
  {
    id: 'photo-shivamogga',
    slot: 7,
    eventName: 'Techfest, Shivamogga',
    datePlace: 'JNNCE, Shivamogga · Yugma Techfest 1.0 (2025)',
    role: 'Treasure Hunt Round 1 Qualifier',
    caption: 'My friend and I cleared Treasure Hunt Round 1 in Shivamogga—pure teamwork under the clock.',
    dataUri: '/assets/aistudio/image_2dd18c5a.png',
  },
  {
    id: 'photo-bts-2025',
    slot: 8,
    eventName: 'BTS 2025 — Bengaluru Tech Summit',
    datePlace: 'BIEC, Bengaluru · Nov 18–20, 2025',
    role: 'Futurise Summit Attendee',
    caption:
      'Walked the Futurise expo floor at BIEC and saw firsthand how production AI and cloud teams scale ideas.',
    dataUri: '/assets/aistudio/image_660450ad.png',
  },
  {
    id: 'photo-gemini-cli',
    slot: 9,
    eventName: 'Gemini CLI Workshop',
    datePlace: 'ATMECE, Mysuru · Dec 2025',
    role: 'Google Student Ambassador',
    caption:
      'Grabbed the stage to lead the hands-on Gemini CLI workshop—and that is where the speech came in too.',
    dataUri: '/assets/aistudio/image_50463ad4.png',
  },
  {
    id: 'photo-ieee-annual',
    slot: 10,
    eventName: 'IEEE Annual Meet, Bengaluru',
    datePlace: 'Bengaluru · IEEE Bangalore Section',
    role: 'ATMECE IEEE Volunteer',
    caption:
      'Stood among IEEE volunteers from across the region and saw how big the community really is.',
    dataUri: '/assets/aistudio/image_efa171a6.png',
  },
  {
    id: 'photo-iisc',
    slot: 11,
    eventName: 'IISc Bengaluru Open Day',
    datePlace: 'Indian Institute of Science, Bengaluru · 2026',
    role: 'Research Explorer',
    caption:
      'Walked through real research labs and came away wanting to build things that matter.',
    dataUri: '/assets/aistudio/image_25db6e7a.png',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ijrpr',
    title: 'Automated File Classification and Notes Structuring Using WhatsApp Bot',
    issuer: 'International Journal of Research Publication and Reviews (IJRPR)',
    date: 'Published 2025',
    credentialOrDoi: 'DOI: 10.55248/gengpi.06.1225.4112',
    details:
      'Peer-reviewed journal publication documenting an n8n + Gemini + Google Drive automation pipeline with 90%+ accuracy and sub-15s turnaround.',
  },
  {
    id: 'icdscnc',
    title: 'VayuLekha System Architecture Paper',
    issuer: 'ICDSCNC 2026 Conference',
    date: '2026',
    credentialOrDoi: 'Conference Paper · ICDSCNC 2026',
    details:
      'Authored the technical architecture paper for VayuLekha, a camera-based air-drawing inclusive learning platform built to help my neurodivergent cousin brother with Cerebral Palsy learn better with excitement.',
  },
  {
    id: 'ibm-agentic',
    title: 'Agentic AI: From Learner to Builder (AI Agent Architect)',
    issuer: 'IBM SkillsBuild with CSRBOX',
    date: 'Jul 2025 (4-week program)',
    credentialOrDoi: 'Credential ID: AAI2025CSRBOX6040',
    details:
      'Completed intensive hands-on training designing autonomous, validated agentic AI workflows.',
  },
  {
    id: 'jpmorgan',
    title: 'Software Engineering Job Simulation',
    issuer: 'JPMorgan Chase & Co. (Forage)',
    date: 'Apr 2026',
    credentialOrDoi: 'Verification ID: 69e500fd78e3dc33b96111cf',
    details:
      'Implemented Kafka message integration, H2 database persistence, and REST API controllers in an enterprise simulation.',
  },
];

export const BADGE_META: Record<
  BadgeId,
  { title: string; description: string; xpReward: number }
> = {
  quest: {
    title: 'Read a quest',
    description: 'Inspected a project quest log on the Quest Board.',
    xpReward: 15,
  },
  inventory: {
    title: 'Opened the inventory',
    description: 'Inspected Lakshmi’s skills in the Inventory Cave.',
    xpReward: 15,
  },
  gallery: {
    title: 'Viewed the gallery',
    description: 'Opened a framed event story along the Journey Trail.',
    xpReward: 10,
  },
  journeyComplete: {
    title: 'Journey Complete',
    description: 'Viewed all 11 event frames (1/11 – 11/11) on the Journey Wall!',
    xpReward: 20,
  },
  secretFinder: {
    title: 'Secret Finder',
    description: 'Uncovered every fun fact inside the hidden Mystery Cube!',
    xpReward: 50,
  },
};

export const MYSTERY_FUN_FACTS: string[] = [
  'I wrote and published a research paper as an undergraduate: twice. (IJRPR publication + ICDSCNC 2026 paper)',
  'I built VayuLekha—an air-drawing learning platform—to help my neurodivergent younger cousin brother with Cerebral Palsy learn better with excitement.',
  'I speak 4 languages: Kannada, English, Hindi and Tamil.',
  'I taught 50+ students new AI tools, and led 20+ volunteers, before graduating.',
  'My apps have a backup plan for when the AI goes down.',
  'Whenever I have free time—or I am not in the mood to study—I play chess, proudly owning the title of blunder queen.',
  'At overnight hackathons I tried 99.9999999% not to sleep, and that 0.000000001% still took the sleep.',
  'I give work and sleep equal priority—and that balance is what lets me bring sharper perfection to everything I build.',
];
