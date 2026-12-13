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
  Course,
  Lecture,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_DIVISIONS,
  INITIAL_PROJECTS,
  INITIAL_HACKATHONS,
  INITIAL_EVENTS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_TASKS,
  INITIAL_REWARDS,
  INITIAL_WALLET_TRANSACTIONS,
  INITIAL_REDEMPTIONS,
  INITIAL_APPLICATIONS,
  INITIAL_GALLERY,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_CMS,
  INITIAL_SETTINGS,
} from '../data/mockData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { generateMemberId } from '../lib/utils';

const STORAGE_KEYS = {
  USERS: 'hacklab_users_v3',
  DIVISIONS: 'hacklab_divisions_v3',
  PROJECTS: 'hacklab_projects_v3',
  HACKATHONS: 'hacklab_hackathons_v3',
  EVENTS: 'hacklab_events_v3',
  ACHIEVEMENTS: 'hacklab_achievements_v3',
  ANNOUNCEMENTS: 'hacklab_announcements_v3',
  TASKS: 'hacklab_tasks_v3',
  REWARDS: 'hacklab_rewards_v3',
  TRANSACTIONS: 'hacklab_wallet_tx_v3',
  REDEMPTIONS: 'hacklab_redemptions_v3',
  APPLICATIONS: 'hacklab_applications_v3',
  GALLERY: 'hacklab_gallery_v3',
  LOGS: 'hacklab_activity_logs_v3',
  CMS: 'hacklab_cms_content_v3',
  SETTINGS: 'hacklab_settings_v3',
  COURSES: 'hacklab_courses_v1',
  COMPLETED_LECTURES: 'hacklab_completed_lectures_v1',
};

// Safe local storage helper
function getStored<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    return JSON.parse(item) as T;
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err);
    return fallback;
  }
}

function setStored<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent('hacklab:data-changed', { detail: { key } }));
  } catch (err) {
    console.error(`Error writing ${key} to localStorage:`, err);
  }
}

export const DataService = {
  // --- USERS & MEMBERS ---
  getUsers(): UserProfile[] {
    return getStored<UserProfile[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  },

  getUser(id: string): UserProfile | undefined {
    return this.getUsers().find((u) => u.id === id);
  },

  createUser(user: Omit<UserProfile, 'id' | 'memberId' | 'joinedAt'>): UserProfile {
    const users = this.getUsers();
    const newUser: UserProfile = {
      ...user,
      id: `usr-${Date.now()}`,
      memberId: generateMemberId(users.map((u) => u.memberId)),
      joinedAt: new Date().toISOString(),
    };
    const updated = [newUser, ...users];
    setStored(STORAGE_KEYS.USERS, updated);
    this.logActivity(
      'CURRENT_USER',
      'President/Admin',
      'PRESIDENT',
      'CREATED_MEMBER',
      'MEMBERS',
      `Created member ${newUser.fullName} (${newUser.memberId}) with role ${newUser.role}`
    );
    return newUser;
  },

  updateUser(id: string, updates: Partial<UserProfile>): UserProfile | null {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) return null;

    users[index] = { ...users[index], ...updates };
    setStored(STORAGE_KEYS.USERS, users);
    return users[index];
  },

  deleteUser(id: string): boolean {
    const users = this.getUsers();
    const filtered = users.filter((u) => u.id !== id);
    if (filtered.length === users.length) return false;
    setStored(STORAGE_KEYS.USERS, filtered);
    return true;
  },

  // --- DIVISIONS ---
  getDivisions(): Division[] {
    return getStored<Division[]>(STORAGE_KEYS.DIVISIONS, INITIAL_DIVISIONS);
  },

  getDivision(id: string): Division | undefined {
    return this.getDivisions().find((d) => d.id === id || d.slug === id);
  },

  createDivision(division: Omit<Division, 'id' | 'createdAt'>): Division {
    const divisions = this.getDivisions();
    const newDiv: Division = {
      ...division,
      id: division.slug || `div-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [...divisions, newDiv];
    setStored(STORAGE_KEYS.DIVISIONS, updated);
    this.logActivity('CURRENT_USER', 'Admin', 'PRESIDENT', 'CREATED_DIVISION', 'DIVISIONS', `Created division ${newDiv.name}`);
    return newDiv;
  },

  updateDivision(id: string, updates: Partial<Division>): Division | null {
    const divisions = this.getDivisions();
    const index = divisions.findIndex((d) => d.id === id);
    if (index === -1) return null;
    divisions[index] = { ...divisions[index], ...updates };
    setStored(STORAGE_KEYS.DIVISIONS, divisions);
    return divisions[index];
  },

  deleteDivision(id: string): boolean {
    const divisions = this.getDivisions();
    const filtered = divisions.filter((d) => d.id !== id);
    if (filtered.length === divisions.length) return false;
    setStored(STORAGE_KEYS.DIVISIONS, filtered);
    return true;
  },

  // --- PROJECTS ---
  getProjects(): Project[] {
    return getStored<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
  },

  getProject(id: string): Project | undefined {
    return this.getProjects().find((p) => p.id === id || p.slug === id);
  },

  createProject(project: Omit<Project, 'id' | 'createdAt'>): Project {
    const projects = this.getProjects();
    const newProj: Project = {
      ...project,
      id: `prj-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newProj, ...projects];
    setStored(STORAGE_KEYS.PROJECTS, updated);
    this.logActivity('CURRENT_USER', 'Admin', 'CORE_COUNCIL', 'CREATED_PROJECT', 'PROJECTS', `Created project ${newProj.title}`);
    return newProj;
  },

  updateProject(id: string, updates: Partial<Project>): Project | null {
    const projects = this.getProjects();
    const index = projects.findIndex((p) => p.id === id);
    if (index === -1) return null;
    projects[index] = { ...projects[index], ...updates };
    setStored(STORAGE_KEYS.PROJECTS, projects);
    return projects[index];
  },

  deleteProject(id: string): boolean {
    const projects = this.getProjects();
    const filtered = projects.filter((p) => p.id !== id);
    if (filtered.length === projects.length) return false;
    setStored(STORAGE_KEYS.PROJECTS, filtered);
    return true;
  },

  // --- HACKATHONS ---
  getHackathons(): Hackathon[] {
    return getStored<Hackathon[]>(STORAGE_KEYS.HACKATHONS, INITIAL_HACKATHONS);
  },

  createHackathon(hackathon: Omit<Hackathon, 'id' | 'createdAt'>): Hackathon {
    const hackathons = this.getHackathons();
    const newHack: Hackathon = {
      ...hackathon,
      id: `hck-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newHack, ...hackathons];
    setStored(STORAGE_KEYS.HACKATHONS, updated);
    this.logActivity('CURRENT_USER', 'Admin', 'CORE_COUNCIL', 'LOGGED_HACKATHON', 'HACKATHONS', `Logged hackathon ${newHack.name}`);
    return newHack;
  },

  updateHackathon(id: string, updates: Partial<Hackathon>): Hackathon | null {
    const hackathons = this.getHackathons();
    const index = hackathons.findIndex((h) => h.id === id);
    if (index === -1) return null;
    hackathons[index] = { ...hackathons[index], ...updates };
    setStored(STORAGE_KEYS.HACKATHONS, hackathons);
    return hackathons[index];
  },

  deleteHackathon(id: string): boolean {
    const hackathons = this.getHackathons();
    const filtered = hackathons.filter((h) => h.id !== id);
    if (filtered.length === hackathons.length) return false;
    setStored(STORAGE_KEYS.HACKATHONS, filtered);
    return true;
  },

  // --- EVENTS ---
  getEvents(): Event[] {
    return getStored<Event[]>(STORAGE_KEYS.EVENTS, INITIAL_EVENTS);
  },

  createEvent(event: Omit<Event, 'id' | 'registrationCount' | 'isCompleted' | 'createdAt'>): Event {
    const events = this.getEvents();
    const newEvt: Event = {
      ...event,
      id: `evt-${Date.now()}`,
      registrationCount: 0,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };
    const updated = [newEvt, ...events];
    setStored(STORAGE_KEYS.EVENTS, updated);
    this.logActivity('CURRENT_USER', 'Admin', 'CORE_COUNCIL', 'CREATED_EVENT', 'EVENTS', `Created event ${newEvt.title}`);
    return newEvt;
  },

  updateEvent(id: string, updates: Partial<Event>): Event | null {
    const events = this.getEvents();
    const index = events.findIndex((e) => e.id === id);
    if (index === -1) return null;
    events[index] = { ...events[index], ...updates };
    setStored(STORAGE_KEYS.EVENTS, events);
    return events[index];
  },

  deleteEvent(id: string): boolean {
    const events = this.getEvents();
    const filtered = events.filter((e) => e.id !== id);
    if (filtered.length === events.length) return false;
    setStored(STORAGE_KEYS.EVENTS, filtered);
    return true;
  },

  registerForEvent(eventId: string, user: { id: string; fullName: string; email: string }): boolean {
    const events = this.getEvents();
    const evt = events.find((e) => e.id === eventId);
    if (!evt) return false;
    if (evt.registrationCount >= evt.maxRegistrations) return false;

    evt.registrationCount += 1;
    setStored(STORAGE_KEYS.EVENTS, events);

    this.logActivity(
      user.id,
      user.fullName,
      'TEAM_MEMBER',
      'REGISTERED_FOR_EVENT',
      'EVENTS',
      `Registered for event "${evt.title}"`
    );
    return true;
  },

  // --- ACHIEVEMENTS ---
  getAchievements(): Achievement[] {
    return getStored<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
  },

  createAchievement(ach: Omit<Achievement, 'id' | 'createdAt'>): Achievement {
    const achievements = this.getAchievements();
    const newAch: Achievement = {
      ...ach,
      id: `ach-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newAch, ...achievements];
    setStored(STORAGE_KEYS.ACHIEVEMENTS, updated);
    this.logActivity('CURRENT_USER', 'Admin', 'PRESIDENT', 'CREATED_ACHIEVEMENT', 'ACHIEVEMENTS', `Logged achievement "${newAch.title}"`);
    return newAch;
  },

  updateAchievement(id: string, updates: Partial<Achievement>): Achievement | null {
    const items = this.getAchievements();
    const idx = items.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...updates };
    setStored(STORAGE_KEYS.ACHIEVEMENTS, items);
    return items[idx];
  },

  deleteAchievement(id: string): boolean {
    const items = this.getAchievements();
    const filtered = items.filter((a) => a.id !== id);
    if (filtered.length === items.length) return false;
    setStored(STORAGE_KEYS.ACHIEVEMENTS, filtered);
    return true;
  },

  // --- ANNOUNCEMENTS ---
  getAnnouncements(): Announcement[] {
    return getStored<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS);
  },

  createAnnouncement(ann: Omit<Announcement, 'id' | 'createdAt'>): Announcement {
    const announcements = this.getAnnouncements();
    const newAnn: Announcement = {
      ...ann,
      id: `ann-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newAnn, ...announcements];
    setStored(STORAGE_KEYS.ANNOUNCEMENTS, updated);
    this.logActivity(ann.authorId, ann.authorName, ann.authorRole, 'PUBLISHED_ANNOUNCEMENT', 'ANNOUNCEMENTS', `Published "${newAnn.title}"`);
    return newAnn;
  },

  deleteAnnouncement(id: string): boolean {
    const items = this.getAnnouncements();
    const filtered = items.filter((a) => a.id !== id);
    if (filtered.length === items.length) return false;
    setStored(STORAGE_KEYS.ANNOUNCEMENTS, filtered);
    return true;
  },

  // --- TASKS ---
  getTasks(): TaskItem[] {
    return getStored<TaskItem[]>(STORAGE_KEYS.TASKS, INITIAL_TASKS);
  },

  createTask(task: Omit<TaskItem, 'id' | 'createdAt'>): TaskItem {
    const tasks = this.getTasks();
    const newTask: TaskItem = {
      ...task,
      id: `tsk-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newTask, ...tasks];
    setStored(STORAGE_KEYS.TASKS, updated);
    return newTask;
  },

  updateTask(id: string, updates: Partial<TaskItem>): TaskItem | null {
    const tasks = this.getTasks();
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    tasks[idx] = { ...tasks[idx], ...updates };
    setStored(STORAGE_KEYS.TASKS, tasks);
    return tasks[idx];
  },

  deleteTask(id: string): boolean {
    const tasks = this.getTasks();
    const filtered = tasks.filter((t) => t.id !== id);
    if (filtered.length === tasks.length) return false;
    setStored(STORAGE_KEYS.TASKS, filtered);
    return true;
  },

  // --- REWARDS & WALLET ---
  getRewards(): RewardItem[] {
    return getStored<RewardItem[]>(STORAGE_KEYS.REWARDS, INITIAL_REWARDS);
  },

  createReward(reward: Omit<RewardItem, 'id' | 'createdAt'>): RewardItem {
    const rewards = this.getRewards();
    const newRew: RewardItem = {
      ...reward,
      id: `rew-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setStored(STORAGE_KEYS.REWARDS, [newRew, ...rewards]);
    return newRew;
  },

  updateReward(id: string, updates: Partial<RewardItem>): RewardItem | null {
    const rewards = this.getRewards();
    const idx = rewards.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    rewards[idx] = { ...rewards[idx], ...updates };
    setStored(STORAGE_KEYS.REWARDS, rewards);
    return rewards[idx];
  },

  deleteReward(id: string): boolean {
    const rewards = this.getRewards();
    const filtered = rewards.filter((r) => r.id !== id);
    if (filtered.length === rewards.length) return false;
    setStored(STORAGE_KEYS.REWARDS, filtered);
    return true;
  },

  getWalletTransactions(): WalletTransaction[] {
    return getStored<WalletTransaction[]>(STORAGE_KEYS.TRANSACTIONS, INITIAL_WALLET_TRANSACTIONS);
  },

  addPoints(userId: string, amount: number, reason: string, adminId: string): boolean {
    const user = this.getUser(userId);
    if (!user) return false;

    // Update user points
    const newPoints = Math.max(0, user.points + amount);
    this.updateUser(userId, { points: newPoints });

    // Record transaction
    const txs = this.getWalletTransactions();
    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      userId,
      userName: user.fullName,
      type: amount >= 0 ? 'credit' : 'debit',
      amount: Math.abs(amount),
      reason,
      createdBy: adminId,
      createdAt: new Date().toISOString(),
    };
    setStored(STORAGE_KEYS.TRANSACTIONS, [newTx, ...txs]);

    this.logActivity(
      adminId,
      'Admin',
      'PRESIDENT',
      amount >= 0 ? 'CREDITED_POINTS' : 'DEBITED_POINTS',
      'WALLET',
      `${amount >= 0 ? 'Credited' : 'Debited'} ${Math.abs(amount)} points to ${user.fullName} (${reason})`
    );
    return true;
  },

  getRedemptions(): RewardRedemption[] {
    return getStored<RewardRedemption[]>(STORAGE_KEYS.REDEMPTIONS, INITIAL_REDEMPTIONS);
  },

  redeemReward(rewardId: string, user: UserProfile): { success: boolean; message: string } {
    const reward = this.getRewards().find((r) => r.id === rewardId);
    if (!reward) return { success: false, message: 'Reward not found.' };
    if (!reward.active || reward.stock <= 0) return { success: false, message: 'Reward is currently out of stock.' };
    if (user.points < reward.pointsCost) return { success: false, message: 'Insufficient points in your wallet.' };

    // Deduct points
    this.addPoints(user.id, -reward.pointsCost, `Redemption: ${reward.title}`, user.id);

    // Update stock
    this.updateReward(reward.id, { stock: reward.stock - 1 });

    // Create redemption record
    const redemptions = this.getRedemptions();
    const newRdm: RewardRedemption = {
      id: `rdm-${Date.now()}`,
      rewardId: reward.id,
      rewardTitle: reward.title,
      userId: user.id,
      userName: user.fullName,
      pointsSpent: reward.pointsCost,
      status: 'pending',
      requestedAt: new Date().toISOString(),
    };
    setStored(STORAGE_KEYS.REDEMPTIONS, [newRdm, ...redemptions]);

    return { success: true, message: `Successfully redeemed "${reward.title}". Your request is pending fulfillment.` };
  },

  updateRedemptionStatus(id: string, status: RewardRedemption['status']): boolean {
    const list = this.getRedemptions();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    list[idx].status = status;
    list[idx].processedAt = new Date().toISOString();
    setStored(STORAGE_KEYS.REDEMPTIONS, list);
    return true;
  },

  // --- APPLICATIONS ---
  getApplications(): Application[] {
    return getStored<Application[]>(STORAGE_KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
  },

  submitApplication(app: Omit<Application, 'id' | 'status' | 'createdAt'>): Application {
    const apps = this.getApplications();
    const newApp: Application = {
      ...app,
      id: `app-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setStored(STORAGE_KEYS.APPLICATIONS, [newApp, ...apps]);
    this.logActivity('PUBLIC', app.fullName, 'GUEST', 'SUBMITTED_APPLICATION', 'APPLICATIONS', `Submitted membership application for ${app.fullName}`);
    return newApp;
  },

  reviewApplication(id: string, status: 'approved' | 'rejected', notes: string, reviewerId: string): boolean {
    const apps = this.getApplications();
    const idx = apps.findIndex((a) => a.id === id);
    if (idx === -1) return false;

    apps[idx].status = status;
    apps[idx].notes = notes;
    apps[idx].reviewedBy = reviewerId;
    apps[idx].reviewedAt = new Date().toISOString();
    setStored(STORAGE_KEYS.APPLICATIONS, apps);

    // If approved, optionally auto-create user profile
    if (status === 'approved') {
      const app = apps[idx];
      const existingUser = this.getUsers().find((u) => u.email === app.email);
      if (!existingUser) {
        this.createUser({
          email: app.email,
          fullName: app.fullName,
          avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200`,
          role: 'TEAM_MEMBER',
          designation: 'Junior Builder',
          divisionId: 'beta',
          divisionName: 'HackLab Beta',
          college: app.college,
          course: app.course,
          year: app.year,
          phone: app.phone,
          skills: app.skills,
          bio: app.whyJoin,
          githubUrl: app.github,
          linkedinUrl: app.linkedin,
          status: 'active',
          points: 100,
        });
      }
    }

    this.logActivity(reviewerId, 'Admin', 'PRESIDENT', `APPLICATION_${status.toUpperCase()}`, 'APPLICATIONS', `Marked application #${id} as ${status}`);
    return true;
  },

  // --- GALLERY ---
  getGallery(): GalleryItem[] {
    return getStored<GalleryItem[]>(STORAGE_KEYS.GALLERY, INITIAL_GALLERY);
  },

  createGalleryItem(item: Omit<GalleryItem, 'id'>): GalleryItem {
    const gallery = this.getGallery();
    const newItem: GalleryItem = {
      ...item,
      id: `gal-${Date.now()}`,
    };
    setStored(STORAGE_KEYS.GALLERY, [newItem, ...gallery]);
    return newItem;
  },

  deleteGalleryItem(id: string): boolean {
    const gallery = this.getGallery();
    const filtered = gallery.filter((g) => g.id !== id);
    if (filtered.length === gallery.length) return false;
    setStored(STORAGE_KEYS.GALLERY, filtered);
    return true;
  },

  // --- ACTIVITY LOGS ---
  getActivityLogs(): ActivityLog[] {
    return getStored<ActivityLog[]>(STORAGE_KEYS.LOGS, INITIAL_ACTIVITY_LOGS);
  },

  logActivity(userId: string, userName: string, userRole: string, action: string, module: string, details: string): void {
    const logs = this.getActivityLogs();
    const newLog: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId,
      userName,
      userRole,
      action,
      module,
      details,
      timestamp: new Date().toISOString(),
    };
    // Keep last 150 logs
    const updated = [newLog, ...logs].slice(0, 150);
    setStored(STORAGE_KEYS.LOGS, updated);
  },

  // --- WEBSITE CMS ---
  getCMS(): WebsiteContent {
    const stored = getStored<WebsiteContent>(STORAGE_KEYS.CMS, INITIAL_CMS);
    const contact = { ...INITIAL_CMS.contact, ...(stored.contact || {}) };
    if (!contact.linkedinUrl || contact.linkedinUrl === 'https://linkedin.com/company/hacklab-community') {
      contact.linkedinUrl = INITIAL_CMS.contact.linkedinUrl;
    }
    if (!contact.instagramUrl) {
      contact.instagramUrl = INITIAL_CMS.contact.instagramUrl;
    }
    const stats = {
      ...INITIAL_CMS.stats,
      ...(stored.stats || {}),
      activeBuilders: stored.stats?.activeBuilders || INITIAL_CMS.stats.activeBuilders,
      hackathonWins: stored.stats?.hackathonWins || INITIAL_CMS.stats.hackathonWins,
      openSourceProjects: stored.stats?.openSourceProjects || INITIAL_CMS.stats.openSourceProjects,
    };
    return { ...INITIAL_CMS, ...stored, contact, stats };
  },

  updateCMS<K extends keyof WebsiteContent>(section: K, data: WebsiteContent[K]): void {
    const cms = this.getCMS();
    cms[section] = data;
    setStored(STORAGE_KEYS.CMS, cms);
    this.logActivity('CURRENT_USER', 'Admin', 'PRESIDENT', 'UPDATED_CMS', 'CMS', `Updated website CMS section: ${String(section)}`);
  },

  // --- ADMIN SETTINGS ---
  getSettings(): AdminSettings {
    return getStored<AdminSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  },

  updateSettings(data: Partial<AdminSettings>): AdminSettings {
    const settings = this.getSettings();
    const updated = { ...settings, ...data };
    setStored(STORAGE_KEYS.SETTINGS, updated);
    this.logActivity('CURRENT_USER', 'Admin', 'PRESIDENT', 'UPDATED_SETTINGS', 'SETTINGS', `Updated global community settings`);
    return updated;
  },

  // --- COURSES & LECTURES ---
  getCourses(): Course[] {
    return getStored<Course[]>(STORAGE_KEYS.COURSES, []);
  },

  _persistCoursesToSupabase(courses: Course[]): void {
    fetch('/api/courses/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courses }),
    }).catch(() => {});

    if (!isSupabaseConfigured || !supabase) return;
    supabase
      .from('website_content')
      .upsert(
        { key: 'courses_catalog', content: courses, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      )
      .then(({ error }) => {
        if (error) console.error('Failed to sync courses to Supabase:', error);
      });
  },

  createCourse(data: Omit<Course, 'id' | 'lectures' | 'createdAt'>): Course {
    const courses = this.getCourses();
    const newCourse: Course = {
      ...data,
      id: `crs-${Date.now()}`,
      lectures: [],
      createdAt: new Date().toISOString(),
    };
    const updated = [newCourse, ...courses];
    setStored(STORAGE_KEYS.COURSES, updated);
    this._persistCoursesToSupabase(updated);
    return newCourse;
  },

  deleteCourse(courseId: string): void {
    const filtered = this.getCourses().filter((c) => c.id !== courseId);
    setStored(STORAGE_KEYS.COURSES, filtered);
    this._persistCoursesToSupabase(filtered);
  },

  addLecture(courseId: string, lecture: Omit<Lecture, 'id'>): Course | null {
    const courses = this.getCourses();
    const idx = courses.findIndex((c) => c.id === courseId);
    if (idx === -1) return null;
    const newLecture: Lecture = {
      ...lecture,
      id: `lec-${Date.now()}`,
    };
    courses[idx] = {
      ...courses[idx],
      lectures: [...courses[idx].lectures, newLecture],
    };
    setStored(STORAGE_KEYS.COURSES, courses);
    this._persistCoursesToSupabase(courses);
    return courses[idx];
  },

  deleteLecture(courseId: string, lectureId: string): void {
    const courses = this.getCourses().map((c) =>
      c.id === courseId
        ? { ...c, lectures: c.lectures.filter((l) => l.id !== lectureId) }
        : c
    );
    setStored(STORAGE_KEYS.COURSES, courses);
    this._persistCoursesToSupabase(courses);
  },

  getCompletedLectures(userId: string): string[] {
    const map = getStored<Record<string, string[]>>(STORAGE_KEYS.COMPLETED_LECTURES, {});
    return map[userId] || [];
  },

  completeLecture(userId: string, lectureId: string, lectureTitle: string): boolean {
    const map = getStored<Record<string, string[]>>(STORAGE_KEYS.COMPLETED_LECTURES, {});
    const existing = map[userId] || [];
    if (existing.includes(lectureId)) return false;

    map[userId] = [...existing, lectureId];
    setStored(STORAGE_KEYS.COMPLETED_LECTURES, map);
    this.addPoints(userId, 10, `Completed lecture: ${lectureTitle}`, userId);
    return true;
  },

  // --- CROSS-DEVICE SUPABASE SYNC ---
  async syncFromSupabase(): Promise<void> {
    if (!isSupabaseConfigured || !supabase) return;

    try {
      let profiles: Array<Record<string, any>> | null = null;

      try {
        const res = await fetch('/api/auth/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ list: true }),
        });
        if (res.ok) {
          const payload = (await res.json()) as {
            ok?: boolean;
            profiles?: Array<Record<string, any>>;
          };
          if (payload.ok && Array.isArray(payload.profiles)) {
            profiles = payload.profiles;
          }
        }
      } catch {
        // Fallback to direct Supabase client below
      }

      if (!profiles || profiles.length === 0) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .order('joined_at', { ascending: true });
        profiles = data;
      }

      if (profiles && profiles.length > 0) {
        const mapped: UserProfile[] = profiles.map((row) => ({
          id: row.id,
          email: row.email || '',
          username: row.username || undefined,
          fullName: row.full_name || 'Member',
          avatarUrl:
            row.avatar_url ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(row.full_name || 'Member')}&background=0055FF&color=FFFFFF`,
          role: row.role,
          designation: row.designation || 'Member',
          divisionId: row.division_id || undefined,
          memberId: row.member_id,
          college: row.college || '',
          course: row.course || '',
          year: row.year || '',
          phone: row.phone || undefined,
          skills: row.skills || [],
          bio: row.bio || '',
          githubUrl: row.github_url || undefined,
          linkedinUrl: row.linkedin_url || undefined,
          instagramUrl: row.instagram_url || undefined,
          twitterUrl: row.twitter_url || undefined,
          portfolioUrl: row.portfolio_url || undefined,
          status: row.status,
          points: row.points && row.points > 0 ? row.points : 100,
          joinedAt: row.joined_at || row.created_at || new Date().toISOString(),
          qrCodeData: row.qr_code_data || undefined,
        }));
        setStored(STORAGE_KEYS.USERS, mapped);
      }

      try {
        const res = await fetch('/api/courses/sync');
        if (res.ok) {
          const payload = (await res.json()) as { ok?: boolean; courses?: Course[] };
          if (payload.ok && Array.isArray(payload.courses) && payload.courses.length > 0) {
            setStored(STORAGE_KEYS.COURSES, payload.courses);
          }
        }
      } catch {
        // Fallback to direct Supabase client below
      }

      const { data: coursesRow } = await supabase
        .from('website_content')
        .select('content')
        .eq('key', 'courses_catalog')
        .maybeSingle();

      if (coursesRow && Array.isArray(coursesRow.content) && coursesRow.content.length > 0) {
        setStored(STORAGE_KEYS.COURSES, coursesRow.content as Course[]);
      }

      const { data: appsRow } = await supabase
        .from('website_content')
        .select('content')
        .eq('key', 'applications_inbox')
        .maybeSingle();

      if (appsRow && Array.isArray(appsRow.content) && appsRow.content.length > 0) {
        const existingApps = this.getApplications();
        const mergedMap = new Map<string, Application>();
        [...(appsRow.content as Application[]), ...existingApps].forEach((a) => {
          mergedMap.set(a.id, a);
        });
        setStored(STORAGE_KEYS.APPLICATIONS, Array.from(mergedMap.values()));
      }
    } catch (err) {
      console.error('Supabase sync error:', err);
    }
  },

  async getUserByMemberId(memberId: string): Promise<UserProfile | null> {
    const cleanId = decodeURIComponent(memberId).trim().toLowerCase();
    if (!cleanId) return null;

    const localUsers = this.getUsers();
    const localMatch = localUsers.find((u) => u.memberId.toLowerCase() === cleanId);
    if (localMatch) return localMatch;

    if (!isSupabaseConfigured || !supabase) return null;

    try {
      let { data: row } = await supabase
        .from('profiles')
        .select('*')
        .ilike('member_id', cleanId)
        .maybeSingle();

      if (!row) {
        try {
          const res = await fetch('/api/auth/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ memberId: cleanId }),
          });
          if (res.ok) {
            const payload = (await res.json()) as { ok?: boolean; profile?: typeof row };
            if (payload.ok && payload.profile) {
              row = payload.profile;
            }
          }
        } catch {
          // Ignore fallback errors
        }
      }

      if (!row) return null;

      return {
        id: row.id,
        email: row.email || '',
        username: row.username || undefined,
        fullName: row.full_name || 'Member',
        avatarUrl:
          row.avatar_url ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(row.full_name || 'Member')}&background=0055FF&color=FFFFFF`,
        role: row.role,
        designation: row.designation || 'Member',
        divisionId: row.division_id || undefined,
        memberId: row.member_id,
        college: row.college || '',
        course: row.course || '',
        year: row.year || '',
        phone: row.phone || undefined,
        skills: row.skills || [],
        bio: row.bio || '',
        githubUrl: row.github_url || undefined,
        linkedinUrl: row.linkedin_url || undefined,
        instagramUrl: row.instagram_url || undefined,
        twitterUrl: row.twitter_url || undefined,
        portfolioUrl: row.portfolio_url || undefined,
        status: row.status,
        points: row.points && row.points > 0 ? row.points : 100,
        joinedAt: row.joined_at || row.created_at || new Date().toISOString(),
        qrCodeData: row.qr_code_data || undefined,
      };
    } catch {
      return null;
    }
  },

  // Reset demo data to defaults
  resetToDefaults(): void {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  },
};
