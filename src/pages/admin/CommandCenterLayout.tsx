import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { usePwaInstall } from '../../components/common/PwaInstallBanner';
import { Logo } from '../../components/common/Logo';
import {
  LayoutDashboard,
  Users,
  FileText,
  Layers,
  FolderGit2,
  Trophy,
  Calendar,
  CheckSquare,
  Bell,
  Coins,
  Globe,
  Activity,
  Settings,
  User,
  LogOut,
  ArrowLeft,
  Search,
  ShieldAlert,
  Shield,
  ChevronDown,
  Sparkles,
  CreditCard,
  Menu,
  X,
  PlayCircle,
  Mail,
  Sun,
  Moon,
  AppWindow,
  Download,
  Image as ImageIcon,
} from 'lucide-react';

// Modules
import { OverviewTab } from './tabs/OverviewTab';
import { MemberManagementTab } from './tabs/MemberManagementTab';
import { ApplicationsTab } from './tabs/ApplicationsTab';
import { DivisionManagementTab } from './tabs/DivisionManagementTab';
import { ProjectManagementTab } from './tabs/ProjectManagementTab';
import { HackathonManagementTab } from './tabs/HackathonManagementTab';
import { EventManagementTab } from './tabs/EventManagementTab';
import { AchievementsManagementTab } from './tabs/AchievementsManagementTab';
import { GalleryManagementTab } from './tabs/GalleryManagementTab';
import { WebsiteCmsTab } from './tabs/WebsiteCmsTab';
import { RewardsWalletTab } from './tabs/RewardsWalletTab';
import { HackLabBuddy } from '../../components/common/HackLabBuddy';
import { AnnouncementsTab } from './tabs/AnnouncementsTab';
import { ActivityLogsTab } from './tabs/ActivityLogsTab';
import { AdminSettingsTab } from './tabs/AdminSettingsTab';
import { MemberProfileTab } from './tabs/MemberProfileTab';
import { MemberIdCardTab } from './tabs/MemberIdCardTab';
import { CoursesTab } from './tabs/CoursesTab';
import { MailServiceTab } from './tabs/MailServiceTab';
import { AppsTab } from './tabs/AppsTab';
import { MemberSettingsTab } from './tabs/MemberSettingsTab';
import { LeaderboardTab } from './tabs/LeaderboardTab';
import { MyActivityTab } from './tabs/MyActivityTab';

interface CommandCenterLayoutProps {
  onBackToHome: () => void;
}

function getTabFromPath(): string {
  const cleanPath = window.location.pathname.replace(/\/+$/, '');
  if (cleanPath === '/editprofile' || cleanPath === '/team/editprofile') return 'profile';
  if (cleanPath === '/settings' || cleanPath === '/team/settings') return 'member-settings';
  if (cleanPath === '/admin-settings' || cleanPath === '/team/admin-settings') return 'settings';
  if (cleanPath.startsWith('/team/')) {
    return cleanPath.slice('/team/'.length) || 'overview';
  }
  const shortcuts: Record<string, string> = {
    '/my-activity': 'my-activity',
    '/leaderboard': 'leaderboard',
    '/id-card': 'id-card',
    '/wallet': 'wallet',
    '/courses': 'courses',
    '/mail': 'mail',
    '/applications': 'applications',
    '/divisions': 'divisions',
    '/logs': 'logs',
    '/cms': 'cms',
  };
  return shortcuts[cleanPath] || 'overview';
}

function getPathForTab(tabId: string): string {
  if (tabId === 'overview') return '/team';
  if (tabId === 'profile') return '/team/editprofile';
  if (tabId === 'member-settings') return '/team/settings';
  if (tabId === 'settings') return '/team/admin-settings';
  return `/team/${tabId}`;
}

export const CommandCenterLayout: React.FC<CommandCenterLayoutProps> = ({ onBackToHome }) => {
  const {
    currentUser,
    role,
    isPresident,
    isVP,
    isCoreCouncil,
    isDivisionLead,
    canManageSystem,
    canManageContent,
    canManageDivision,
    logout,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<string>(() => getTabFromPath());
  const { isDark, toggleTheme } = useTheme();
  const { canInstall, triggerInstall } = usePwaInstall();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const mainRef = React.useRef<HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const activeTabRef = React.useRef(activeTab);
  activeTabRef.current = activeTab;

  React.useEffect(() => {
    if (!currentUser) return;
    const sendPing = (isLogin: boolean, deltaSeconds: number) => {
      fetch('/api/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ping',
          userId: currentUser.id,
          email: currentUser.email,
          memberId: currentUser.memberId,
          fullName: currentUser.fullName,
          role: currentUser.role,
          isLogin,
          deltaSeconds,
          currentTab: activeTabRef.current,
        }),
      }).catch(() => {});
    };

    sendPing(true, 0);
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        sendPing(false, 30);
      }
    }, 30000);

    return () => window.clearInterval(timer);
  }, [currentUser?.id, currentUser?.email]);

  if (!currentUser) return null;

  // Workspace Nav items (visible to all members)
  const workspaceItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'courses', label: 'Learn by HackLab', icon: PlayCircle },
    { id: 'id-card', label: 'ID Card', icon: CreditCard },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'apps', label: 'Apps', icon: AppWindow },
    { id: 'announcements', label: 'Announcements', icon: Bell },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'wallet', label: 'Wallet by HackLab', icon: Coins },
    { id: 'my-activity', label: 'My Activity', icon: Activity },
  ];

  // Management Nav items (gated by RBAC)
  const managementItems = [
    ...(canManageContent ? [{ id: 'members', label: 'Members', icon: Users }] : []),
    ...(canManageContent ? [{ id: 'mail', label: 'Mail Service', icon: Mail }] : []),
    ...(canManageContent ? [{ id: 'applications', label: 'Applications', icon: FileText }] : []),
    ...(canManageDivision ? [{ id: 'divisions', label: 'Divisions', icon: Layers }] : []),
    ...(canManageContent ? [{ id: 'hackathons', label: 'Hackathons', icon: Trophy }] : []),
    ...(canManageContent ? [{ id: 'events', label: 'Events', icon: Calendar }] : []),
    ...(canManageSystem ? [{ id: 'achievements', label: 'Achievements', icon: Trophy }] : []),
    ...(canManageContent ? [{ id: 'gallery', label: 'Gallery', icon: ImageIcon }] : []),
    ...(canManageSystem ? [{ id: 'cms', label: 'Website CMS', icon: Globe }] : []),
    ...(canManageSystem ? [{ id: 'logs', label: 'Activity Logs', icon: Activity }] : []),
    ...(canManageSystem ? [{ id: 'settings', label: 'Admin Settings', icon: Settings }] : []),
  ];

  React.useEffect(() => {
    const onPop = () => setActiveTab(getTabFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    const nextPath = getPathForTab(tabId);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    setMobileSidebarOpen(false);
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      data-theme={isDark ? 'dark' : 'light'}
      className="h-dvh overflow-hidden bg-[#050507] text-white flex flex-col antialiased"
    >
      {/* Top Header */}
      <header className="h-16 border-b border-white/[0.08] bg-[#0B0B0E]/95 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-2 rounded-lg text-[#9CA3AF] hover:text-white lg:hidden border border-white/10"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div onClick={onBackToHome} className="cursor-pointer">
            <Logo size="md" />
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle (Dark / Light) */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#0055FF]" />}
          </button>

          {/* Active Role Badge */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-mono">
            <Shield className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span className="hidden md:inline text-[#9CA3AF]">Role:</span>
            <span className="font-bold text-white">{role.replace(/_/g, ' ')}</span>
          </div>

          {/* User profile dropdown button */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-xl hover:bg-white/[0.04] transition-colors"
            >
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.fullName}
                className="w-8 h-8 rounded-full object-cover border border-[#FFFFFF]/40"
              />
              <div className="hidden lg:block text-left">
                <span className="text-xs font-bold text-white block leading-tight">
                  {currentUser.fullName}
                </span>
                <span className="text-[10px] font-mono text-[#FFFFFF] block">
                  {currentUser.points} PTS
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF]" />
            </button>

            {userMenuOpen && (
              <div
                onClick={() => setUserMenuOpen(false)}
                className="fixed inset-0 z-40"
              />
            )}

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/15 bg-[#141418] p-2 shadow-2xl z-50 space-y-1">
                <div className="p-3 border-b border-white/10">
                  <p className="text-xs font-bold text-white">{currentUser.fullName}</p>
                  <p className="text-[11px] text-[#9CA3AF] truncate">{currentUser.email}</p>
                  <p className="text-[10px] font-mono text-[#FFFFFF] mt-1">ID: {currentUser.memberId}</p>
                </div>

                <button
                  onClick={() => {
                    handleSelectTab('profile');
                    setUserMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs text-white hover:bg-white/[0.06] flex items-center gap-2 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#FFFFFF]" />
                  <span>Edit Profile</span>
                </button>

                <button
                  onClick={() => {
                    handleSelectTab('member-settings');
                    setUserMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs text-white hover:bg-white/[0.06] flex items-center gap-2 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>Settings</span>
                </button>

                <button
                  onClick={onBackToHome}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs text-white hover:bg-white/[0.06] flex items-center gap-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-blue-400" />
                  <span>Public Website</span>
                </button>

                <div className="pt-1 border-t border-white/10">
                  <button
                    onClick={() => {
                      logout();
                      onBackToHome();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Body with Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-30 w-64 bg-[#08080A] border-r border-white/[0.08] flex flex-col justify-between pt-16 lg:pt-0 lg:static transition-transform duration-300 ${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          {/* Navigation Items */}
          <div className="p-4 space-y-6 overflow-y-auto flex-1">
            {/* WORKSPACE SECTION */}
            <div className="space-y-1">
              <span className="px-3 text-[10px] font-mono font-bold uppercase tracking-widest text-[#9CA3AF]/60 block">
                WORKSPACE
              </span>
              {workspaceItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#FFFFFF]/10 text-[#FFFFFF] border border-[#FFFFFF]/30 font-bold'
                        : 'text-[#9CA3AF] hover:text-white hover:bg-white/[0.03]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#FFFFFF]' : 'text-[#9CA3AF]'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* MANAGEMENT SECTION (Visible based on permissions) */}
            {managementItems.length > 0 && (
              <div className="space-y-1 pt-2 border-t border-white/[0.06]">
                <div className="px-3 flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FFFFFF]/80 block">
                    MANAGEMENT
                  </span>
                  <span className="text-[9px] font-mono text-white/40">ADMIN</span>
                </div>
                {managementItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#FFFFFF]/10 text-[#FFFFFF] border border-[#FFFFFF]/30 font-bold'
                          : 'text-[#9CA3AF] hover:text-white hover:bg-white/[0.03]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#FFFFFF]' : 'text-[#9CA3AF]'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sidebar Footer info */}
          <div className="p-4 border-t border-white/[0.06] bg-[#050507] space-y-2.5">
            {canInstall && (
              <button
                type="button"
                onClick={triggerInstall}
                className="md:hidden w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install as App</span>
              </button>
            )}
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-[#9CA3AF] uppercase">Hack Points</p>
                <p className="text-sm font-bold text-[#FFFFFF]">{currentUser.points} PTS</p>
              </div>
              <button
                onClick={() => handleSelectTab('id-card')}
                className="text-[10px] font-mono text-white/70 hover:text-white underline cursor-pointer"
              >
                View ID
              </button>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main ref={mainRef} className="flex-1 bg-[#050507] overflow-y-auto p-4 sm:p-8">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'overview' && <OverviewTab onNavigateTab={handleSelectTab} />}
            {activeTab === 'courses' && <CoursesTab />}
            {activeTab === 'profile' && <MemberProfileTab />}
            {activeTab === 'id-card' && <MemberIdCardTab />}
            {activeTab === 'projects' && <ProjectManagementTab />}
            {activeTab === 'apps' && <AppsTab />}
            {activeTab === 'announcements' && <AnnouncementsTab />}
            {activeTab === 'leaderboard' && <LeaderboardTab />}
            {activeTab === 'wallet' && <RewardsWalletTab />}
            {activeTab === 'my-activity' && <MyActivityTab />}
            {activeTab === 'member-settings' && <MemberSettingsTab />}
            {activeTab === 'members' && canManageContent && <MemberManagementTab />}
            {activeTab === 'mail' && canManageContent && <MailServiceTab />}
            {activeTab === 'applications' && canManageContent && <ApplicationsTab />}
            {activeTab === 'divisions' && canManageDivision && <DivisionManagementTab />}
            {activeTab === 'hackathons' && canManageContent && <HackathonManagementTab />}
            {activeTab === 'events' && canManageContent && <EventManagementTab />}
            {activeTab === 'achievements' && canManageSystem && <AchievementsManagementTab />}
            {activeTab === 'gallery' && canManageContent && <GalleryManagementTab />}
            {activeTab === 'cms' && canManageSystem && <WebsiteCmsTab />}
            {activeTab === 'logs' && canManageSystem && <ActivityLogsTab />}
            {activeTab === 'settings' && canManageSystem && <AdminSettingsTab />}
          </div>
        </main>
      </div>

      {/* Interactive Draggable HackLab Buddy */}
      <HackLabBuddy onNavigateTab={handleSelectTab} isAdmin={canManageContent} />
    </div>
  );
};
