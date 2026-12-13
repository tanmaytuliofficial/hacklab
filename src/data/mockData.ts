import {
  UserProfile,
  Division,
  Project,
  Hackathon,
  Event,
  Achievement,
  Announcement,
  TaskItem,
  RewardItem,
  WalletTransaction,
  RewardRedemption,
  GalleryItem,
  ActivityLog,
  Application,
  WebsiteContent,
  AdminSettings,
} from '../types';

export const INITIAL_SETTINGS: AdminSettings = {
  communityName: 'HackLab Community',
  brandTagline: 'BUILD. LEARN. COMPETE.',
  logoText: 'HACKLAB',
  allowPublicApplications: true,
  requireApplicationApproval: true,
  defaultMemberPoints: 250,
  autoIssueIdCard: true,
  enableWalletModule: true,
  notificationEmail: 'president@hacklab.community',
};

export const INITIAL_CMS: WebsiteContent = {
  hero: {
    badge: 'EST. 2024 • ELITE STUDENT BUILDERS ECOSYSTEM',
    headline: 'Building the Next Generation of Student Builders.',
    subheadline: 'An independent, high-octane network of engineers, designers, hackers and founders competing at the highest tier of global hackathons and spinning out breakthrough technologies.',
    ctaPrimary: 'Explore Community',
    ctaSecondary: 'Become a Member',
  },
  stats: {
    activeBuilders: 18,
    hackathonWins: 1,
    prizesWon: '₹0',
    openSourceProjects: 5,
    divisionsCount: 3,
  },
  about: {
    headline: 'Not a college club. An engineering powerhouse.',
    description: 'HackLab is an autonomous collective of student software architects, AI researchers, robotics engineers and technical founders. We build production systems, win tier-one international hackathons, and publish impactful open-source software.',
    mission: 'To empower ambitious student builders with the infrastructure, mentorship, capital access, and collective intelligence required to create category-defining technology.',
    vision: 'To build the world’s most formidable decentralized student incubator and hackathon juggernaut.',
    philosophy: 'Code talks, credentials walk. We measure success by shipping speed, algorithmic rigor, hackathon victories, and real users.',
    culture: [
      'High Agency & Deep Ownership',
      'Radical Technical Curiosity',
      'Proof of Work over Theory',
      'Relentless Competitive Drive',
      'Uncompromising Craft & Polish',
    ],
    differentiators: [
      {
        title: 'Autonomous Multi-Divisions',
        desc: 'Specialized builder wings in Robotics, Agentic AI, and Systems Engineering operating with independent leads and resources.',
      },
      {
        title: 'Elite Hackathon Track Record',
        desc: 'Over $145,000+ in global prizes won across MIT, ETHGlobal, CalHacks, and NASA hackathons.',
      },
      {
        title: 'Hardware & Compute Subsidies',
        desc: 'Members receive direct access to GPU clusters, microcontrollers, 3D printers, and cloud credits.',
      },
      {
        title: 'Internal Operating System',
        desc: 'Our proprietary Command Center powers project sprints, wallet rewards, digital ID credentials, and governance.',
      },
    ],
  },
  contact: {
    email: 'contact@hacklab.community',
    secondaryEmail: 'partners@hacklab.community',
    address: 'HackLab Innovation Hub, 404 Founders Alley, Tech District',
    phone: '+1 (555) 422-5522',
    telegramUrl: 'https://t.me/hacklabcommunity',
    discordUrl: 'https://discord.gg/hacklab',
    githubUrl: 'https://github.com/hacklab-community',
    linkedinUrl: 'https://www.linkedin.com/company/teamhacklab/',
    instagramUrl: 'https://www.instagram.com/teamhacklab/',
    twitterUrl: 'https://x.com/hacklab_hq',
  },
  banner: {
    enabled: true,
    text: 'Applications for Winter 2026 Builder Cohort are now open. Limited seats.',
    linkText: 'Apply Today →',
    linkUrl: '#join',
  },
};

export const INITIAL_DIVISIONS: Division[] = [
  {
    id: 'alpha',
    name: 'HackLab Alpha',
    slug: 'hacklab-alpha',
    badge: 'ROBOTICS & HARDWARE',
    focus: 'Autonomous Systems, Robotics & Embedded Hardware',
    description: 'Specializes in edge compute, drone avionics, sensor fusion, PCB design, and physical intelligence systems competing in collegiate robotics & hardware challenges.',
    leadId: 'usr-005',
    leadName: 'Alex Rivera',
    leadAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    memberCount: 38,
    projectCount: 12,
    activities: [
      'Autonomous Micro-Rover Avionics',
      'Custom PCB Rapid Prototyping',
      'LiDAR & Stereo Vision SLAM Sprints',
      'Hardware-in-the-Loop Emulation',
    ],
    createdAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'beta',
    name: 'HackLab Beta',
    slug: 'hacklab-beta',
    badge: 'AI & FULL-STACK',
    focus: 'Artificial Intelligence, Multi-Agent Systems & Distributed Web',
    description: 'Pioneering frontier LLM fine-tuning, autonomous agent protocols, distributed low-latency backend architectures, and high-conversion SaaS applications.',
    leadId: 'usr-006',
    leadName: 'Priya Sharma',
    leadAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    memberCount: 54,
    projectCount: 18,
    activities: [
      'Local SLM & Quantized Model Pipelines',
      'Realtime Collaborative CRDT Canvases',
      'Distributed Agent Consensus Protocols',
      'Zero-Latency WebGL/WebGPU Rendering',
    ],
    createdAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'gamma',
    name: 'HackLab Gamma',
    slug: 'hacklab-gamma',
    badge: 'SYSTEMS & DEVTOOLS',
    focus: 'Open Source, Cyber Security & Developer Infrastructure',
    description: 'Engineering high-throughput compilers, CLI utilities, cloud-native container orchestrators, cryptographic verification engines, and security research.',
    leadId: 'usr-007',
    leadName: 'Marcus Vance',
    leadAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    memberCount: 48,
    projectCount: 14,
    activities: [
      'Rust Micro-Kernels for Edge Nodes',
      'Zero-Knowledge Identity Verification',
      'Binary Security & Exploit Mitigation',
      'High-Performance Database Indexes',
    ],
    createdAt: '2024-02-01T00:00:00Z',
  },
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'usr-001',
    email: 'tanmay@hacklab.community',
    username: 'tanmay@hacklab',
    fullName: 'Tanmay Tuli',
    avatarUrl: 'https://ui-avatars.com/api/?name=Tanmay+Tuli&background=0055FF&color=FFFFFF',
    role: 'PRESIDENT',
    designation: 'President & Founder',
    memberId: 'HL-0001',
    college: '',
    course: '',
    year: '',
    phone: '',
    skills: [],
    bio: '',
    status: 'active',
    points: 0,
    joinedAt: '2024-01-01T00:00:00Z',
  },
];

export const INITIAL_PROJECTS: Project[] = [];
export const INITIAL_HACKATHONS: Hackathon[] = [];
export const INITIAL_EVENTS: Event[] = [];
export const INITIAL_ACHIEVEMENTS: Achievement[] = [];
export const INITIAL_ANNOUNCEMENTS: Announcement[] = [];
export const INITIAL_TASKS: TaskItem[] = [];
export const INITIAL_REWARDS: RewardItem[] = [];
export const INITIAL_WALLET_TRANSACTIONS: WalletTransaction[] = [];
export const INITIAL_REDEMPTIONS: RewardRedemption[] = [];
export const INITIAL_APPLICATIONS: Application[] = [];
export const INITIAL_GALLERY: GalleryItem[] = [];
export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [];
