export type UserRole = 
  | 'PRESIDENT' 
  | 'SUPER_ADMIN' 
  | 'VICE_PRESIDENT' 
  | 'CORE_COUNCIL' 
  | 'DIVISION_LEAD' 
  | 'TEAM_MEMBER';

export type MembershipStatus = 'active' | 'inactive' | 'suspended' | 'pending';

export interface UserProfile {
  id: string;
  email: string;
  username?: string;
  fullName: string;
  avatarUrl: string;
  role: UserRole;
  designation: string; // e.g. "President & Founder", "Lead AI Researcher", "Full-Stack Builder"
  divisionId?: string; // e.g. "alpha", "beta", "gamma"
  divisionName?: string;
  memberId: string; // e.g. "HL-0001"
  college: string;
  course: string;
  year: string;
  phone?: string;
  skills: string[];
  bio: string;
  githubUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  twitterUrl?: string;
  portfolioUrl?: string;
  status: MembershipStatus;
  points: number;
  joinedAt: string;
  qrCodeData?: string;
}

export interface Division {
  id: string;
  name: string;
  slug: string;
  badge: string;
  focus: string; // e.g., "Autonomous Systems & Hardware", "Full-Stack AI & Web3", "Open Source & Systems"
  description: string;
  leadId: string;
  leadName?: string;
  leadAvatar?: string;
  memberCount: number;
  projectCount: number;
  activities: string[];
  createdAt: string;
}

export interface Application {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  college: string;
  course: string;
  year: string;
  skills: string[];
  interests: string[];
  github: string;
  linkedin: string;
  whyJoin: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  notes?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  divisionId: string;
  divisionName?: string;
  leadId: string;
  leadName?: string;
  contributorIds: string[];
  contributors?: { id: string; name: string; avatar: string }[];
  techStack: string[];
  githubUrl: string;
  demoUrl?: string;
  bannerUrl: string;
  status: 'planning' | 'in_progress' | 'completed' | 'archived';
  featured: boolean;
  starsCount?: number;
  createdAt: string;
}

export interface Hackathon {
  id: string;
  name: string;
  organizer: string;
  date: string;
  location: string;
  mode: 'in_person' | 'virtual' | 'hybrid';
  projectTitle: string;
  teamName: string;
  teamMemberIds: string[];
  teamMembers?: { id: string; name: string; avatar: string }[];
  result: 'winner' | '1st_runner_up' | '2nd_runner_up' | 'finalist' | 'participant' | 'upcoming';
  prize?: string;
  certificateUrl?: string;
  photoUrl?: string;
  badge?: string;
  story?: string;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  type: 'hackathon' | 'workshop' | 'tech_talk' | 'meetup' | 'demo_day';
  description: string;
  date: string;
  time: string;
  location: string;
  isVirtual: boolean;
  virtualLink?: string;
  bannerUrl: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  registrationCount: number;
  maxRegistrations: number;
  speaker?: {
    name: string;
    role: string;
    company: string;
    avatar: string;
  };
  schedule?: { time: string; activity: string }[];
  isCompleted: boolean;
  createdAt: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  userId: string;
  userName: string;
  userEmail: string;
  registeredAt: string;
  status: 'confirmed' | 'cancelled' | 'attended';
}

export interface Achievement {
  id: string;
  title: string;
  category: 'hackathon' | 'startup' | 'grant' | 'publication' | 'milestone';
  date: string;
  description: string;
  memberIds: string[];
  memberNames?: string[];
  projectIds?: string[];
  certificateUrl?: string;
  badgeUrl?: string;
  photoUrl?: string;
  awardAmount?: string;
  verified: boolean;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: 'normal' | 'high' | 'urgent';
  authorId: string;
  authorName: string;
  authorRole: string;
  targetRole?: UserRole | 'ALL';
  pinned: boolean;
  createdAt: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedToName?: string;
  assignedToAvatar?: string;
  createdBy: string;
  divisionId?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'todo' | 'in_progress' | 'review' | 'done';
  dueDate: string;
  tags: string[];
  createdAt: string;
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  category: 'swag' | 'hardware' | 'cloud_credits' | 'mentorship' | 'ticket';
  stock: number;
  icon: string;
  active: boolean;
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  userName?: string;
  type: 'credit' | 'debit';
  amount: number;
  reason: string;
  referenceId?: string;
  createdBy: string;
  createdAt: string;
}

export interface RewardRedemption {
  id: string;
  rewardId: string;
  rewardTitle: string;
  userId: string;
  userName: string;
  pointsSpent: number;
  status: 'pending' | 'approved' | 'fulfilled' | 'rejected';
  requestedAt: string;
  processedAt?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  type: 'image' | 'video';
  url: string;
  thumbnailUrl?: string;
  album: string;
  eventId?: string;
  date: string;
  caption: string;
  tags: string[];
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  module: string;
  details: string;
  timestamp: string;
}

export interface WebsiteContent {
  hero: {
    badge: string;
    headline: string;
    subheadline: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  stats: {
    activeBuilders: number;
    hackathonWins: number;
    prizesWon: string;
    openSourceProjects: number;
    divisionsCount: number;
  };
  about: {
    headline: string;
    description: string;
    mission: string;
    vision: string;
    philosophy: string;
    culture: string[];
    differentiators: { title: string; desc: string }[];
  };
  contact: {
    email: string;
    secondaryEmail: string;
    address: string;
    phone: string;
    telegramUrl: string;
    discordUrl: string;
    githubUrl: string;
    linkedinUrl: string;
    instagramUrl: string;
    twitterUrl: string;
  };
  banner: {
    enabled: boolean;
    text: string;
    linkText: string;
    linkUrl: string;
  };
}

export interface Lecture {
  id: string;
  title: string;
  youtubeUrl: string;
  youtubeId: string;
  duration?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  lectures: Lecture[];
  createdAt: string;
}

export interface AdminSettings {
  communityName: string;
  brandTagline: string;
  logoText: string;
  allowPublicApplications: boolean;
  requireApplicationApproval: boolean;
  defaultMemberPoints: number;
  autoIssueIdCard: boolean;
  enableWalletModule: boolean;
  notificationEmail: string;
}
