import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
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
import { WebsiteCmsTab } from './tabs/WebsiteCmsTab';
import { RewardsWalletTab } from './tabs/RewardsWalletTab';
import { CalendarTasksTab } from './tabs/CalendarTasksTab';
import { AnnouncementsTab } from './tabs/AnnouncementsTab';
import { ActivityLogsTab } from './tabs/ActivityLogsTab';
import { AdminSettingsTab } from './tabs/AdminSettingsTab';
import { MemberProfileTab } from './tabs/MemberProfileTab';

interface CommandCenterLayoutProps {
  onBackToHome: () => void;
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
    switchPersona,
    availablePersonas,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  if (!currentUser) return null;

  // Workspace Nav items (visible to all members)
  const workspaceItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile & ID', icon: User },
    { id: 'tasks', label: 'Tasks & Calendar', icon: CheckSquare },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'announcements', label: 'Announcements', icon: Bell },
  ];

  // Management Nav items (gated by RBAC)
  const managementItems = [
    ...(canManageContent ? [{ id: 'members', label: 'Members', icon: Users }] : []),
    ...(canManageContent ? [{ id: 'applications', label: 'Applications', icon: FileText }] : []),
    ...(canManageDivision ? [{ id: 'divisions', label: 'Divisions', icon: Layers }] : []),
    ...(canManageContent ? [{ id: 'hackathons', label: 'Hackathons', icon: Trophy }] : []),
    ...(canManageContent ? [{ id: 'events', label: 'Events', icon: Calendar }] : []),
    ...(canManageSystem ? [{ id: 'achievements', label: 'Achievements', icon: Trophy }] : []),
    ...(canManageSystem ? [{ id: 'cms', label: 'Website CMS', icon: Globe }] : []),
    ...(canManageSystem ? [{ id: 'wallet', label: 'Rewards & Wallet', icon: Coins }] : []),
    ...(canManageSystem ? [{ id: 'logs', label: 'Activity Logs', icon: Activity }] : []),
    ...(canManageSystem ? [{ id: 'settings', label: 'Admin Settings', icon: Settings }] : []),
  ];

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
  };

  const getRoleBadgeStyle = (r: string) => {
    switch (r) {
      case 'PRESIDENT':
      case 'SUPER_ADMIN':
        return 'bg-[#FFFFFF]/15 text-[#FFFFFF] border-[#FFFFFF]/30';
      case 'VICE_PRESIDENT':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      case 'CORE_COUNCIL':
        return 'bg-purple-500/15 text-purple-400 border-purple-500/30';
      case 'DIVISION_LEAD':
        return 'bg-white/15 text-zinc-200 border-white/30';
      default:
        return 'bg-white/10 text-white/80 border-white/20';
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col antialiased">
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

          <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-white/10">
            <span className="text-xs font-mono font-bold text-white/90">COMMAND CENTER</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] border border-white/10 text-[#9CA3AF]">
              OS v2.4.0
            </span>
          </div>
        </div>

        {/* Global Controls & Persona Switcher */}
        <div className="flex items-center gap-3">
          {/* Quick Persona Switcher for demonstration */}
          <div className="relative">
            <button
              onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-xs font-mono transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-[#FFFFFF]" />
              <span className="hidden md:inline text-[#9CA3AF]">Role:</span>
              <span className="font-bold text-white">{role}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF]" />
            </button>

            {roleSwitcherOpen && (
              <div
                onClick={() => setRoleSwitcherOpen(false)}
                className="fixed inset-0 z-40"
              />
            )}

            {roleSwitcherOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-white/15 bg-[#141418] p-3 shadow-2xl z-50 space-y-1.5 animate-in slide-in-from-top-2">
                <div className="px-3 py-2 border-b border-white/10 text-[10px] font-mono uppercase text-[#FFFFFF] tracking-wider font-bold">
                  Switch Active Role Persona
                </div>
                {availablePersonas.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      switchPersona(p.id);
                      setRoleSwitcherOpen(false);
                    }}
                    className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-colors ${
                      p.id === currentUser.id
                        ? 'bg-[#FFFFFF]/10 border border-[#FFFFFF]/30'
                        : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={p.avatarUrl}
                        alt={p.fullName}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-white">{p.fullName}</p>
                        <p className="text-[10px] text-[#9CA3AF]">{p.designation}</p>
                      </div>
                    </div>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${getRoleBadgeStyle(p.role)}`}>
                      {p.role}
                    </span>
                  </button>
                ))}
              </div>
            )}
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
                  className="w-full px-3 py-2 rounded-xl text-left text-xs text-white hover:bg-white/[0.06] flex items-center gap-2"
                >
                  <User className="w-3.5 h-3.5 text-[#FFFFFF]" />
                  <span>View Member ID & Profile</span>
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
          <div className="p-4 border-t border-white/[0.06] bg-[#050507]">
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-[#9CA3AF] uppercase">Wallet Karma</p>
                <p className="text-sm font-bold text-[#FFFFFF]">{currentUser.points} PTS</p>
              </div>
              <button
                onClick={() => handleSelectTab('profile')}
                className="text-[10px] font-mono text-white/70 hover:text-white underline cursor-pointer"
              >
                View ID
              </button>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 bg-[#050507] overflow-y-auto p-4 sm:p-8">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'overview' && <OverviewTab onNavigateTab={handleSelectTab} />}
            {activeTab === 'profile' && <MemberProfileTab />}
            {activeTab === 'tasks' && <CalendarTasksTab />}
            {activeTab === 'projects' && <ProjectManagementTab />}
            {activeTab === 'announcements' && <AnnouncementsTab />}
            {activeTab === 'members' && canManageContent && <MemberManagementTab />}
            {activeTab === 'applications' && canManageContent && <ApplicationsTab />}
            {activeTab === 'divisions' && canManageDivision && <DivisionManagementTab />}
            {activeTab === 'hackathons' && canManageContent && <HackathonManagementTab />}
            {activeTab === 'events' && canManageContent && <EventManagementTab />}
            {activeTab === 'achievements' && canManageSystem && <AchievementsManagementTab />}
            {activeTab === 'cms' && canManageSystem && <WebsiteCmsTab />}
            {activeTab === 'wallet' && canManageSystem && <RewardsWalletTab />}
            {activeTab === 'logs' && canManageSystem && <ActivityLogsTab />}
            {activeTab === 'settings' && canManageSystem && <AdminSettingsTab />}
          </div>
        </main>
      </div>
    </div>
  );
};
