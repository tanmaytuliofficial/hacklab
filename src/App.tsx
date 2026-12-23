import React, { useState, useEffect, useRef } from 'react';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { PwaInstallBanner } from './components/common/PwaInstallBanner';
import { DataService } from './services/dataService';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HackLabBuddy } from './components/common/HackLabBuddy';
import { ChristmasSnow } from './components/common/ChristmasSnow';

// Public Pages
import { HomePage, HomeScrollStage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { AppsPage } from './pages/public/AppsPage';
import { TeamPage } from './pages/public/TeamPage';
import { ProjectsPage } from './pages/public/ProjectsPage';
import { AchievementsPage } from './pages/public/AchievementsPage';
import { EventsPage } from './pages/public/EventsPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { JoinPage } from './pages/public/JoinPage';
import { BeAPartPage } from './pages/public/BeAPartPage';
import { ContactPage } from './pages/public/ContactPage';
import { PublicCardPage } from './pages/public/PublicCardPage';

// Auth & Admin
import { LoginPage } from './pages/auth/LoginPage';
import { LoginGateTransition } from './components/auth/LoginGateTransition';
import { SsoPage } from './pages/auth/SsoPage';
import { CommandCenterLayout } from './pages/admin/CommandCenterLayout';

const COMMAND_CENTER_SHORTCUTS = new Set([
  '/editprofile',
  '/settings',
  '/my-activity',
  '/leaderboard',
  '/id-card',
  '/wallet',
  '/courses',
  '/mail',
  '/applications',
  '/divisions',
  '/logs',
  '/cms',
  '/admin-settings',
]);

function isCommandCenterRoute(): boolean {
  const cleanPath = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash;
  return (
    cleanPath === '/team' ||
    cleanPath.startsWith('/team/') ||
    COMMAND_CENTER_SHORTCUTS.has(cleanPath) ||
    hash === '#/team' ||
    hash === '#command-center'
  );
}

function isSsoRoute(): boolean {
  const cleanPath = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash;
  return cleanPath === '/sso' || hash.startsWith('#/sso');
}

function getCardRouteMemberId(): string | null {
  const cleanPath = window.location.pathname.replace(/\/+$/, '');
  if (cleanPath.startsWith('/card/') && cleanPath.length > '/card/'.length) {
    return decodeURIComponent(cleanPath.slice('/card/'.length));
  }
  const hash = window.location.hash;
  const prefixes = ['#verify/', '#/verify/', '#card/', '#/card/'];
  for (const prefix of prefixes) {
    if (hash.startsWith(prefix) && hash.length > prefix.length) {
      return decodeURIComponent(hash.slice(prefix.length));
    }
  }
  return null;
}

function isAppsRoute(): boolean {
  const cleanPath = window.location.pathname.replace(/\/+$/, '');
  return cleanPath === '/apps';
}

function isBeAPartRoute(): boolean {
  const cleanPath = window.location.pathname.replace(/\/+$/, '');
  return cleanPath === '/be-a-part';
}

function MainApp() {
  const { isAuthenticated, authLoading } = useAuth();
  const [cardMemberId, setCardMemberId] = useState<string | null>(() => getCardRouteMemberId());
  const [homeScrollStage, setHomeScrollStage] = useState<HomeScrollStage>('hero');

  // State / Path + Hash router
  const [currentPage, setCurrentPage] = useState<string>(() => {
    if (getCardRouteMemberId()) return 'card';
    if (isSsoRoute()) return 'sso';
    if (isCommandCenterRoute()) return 'command-center';
    if (isAppsRoute()) return 'apps';
    if (isBeAPartRoute()) return 'be-a-part';
    const hash = window.location.hash.replace('#', '');
    if (!hash || hash === 'divisions') return 'home';
    return hash;
  });

  const [heroFinished, setHeroFinished] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [showGateTransition, setShowGateTransition] = useState(false);
  const wasOnLoginScreenRef = useRef(false);

  useEffect(() => {
    DataService.syncFromSupabase();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) {
        setScrolledPastHero(true);
      } else if (window.scrollY === 0 && !heroFinished) {
        setScrolledPastHero(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [heroFinished]);

  useEffect(() => {
    if (currentPage !== 'home') {
      setHeroFinished(true);
    } else if (window.scrollY <= 10) {
      setHeroFinished(false);
      setScrolledPastHero(false);
    }
  }, [currentPage]);

  const isNavbarVisible = currentPage !== 'home' || heroFinished || scrolledPastHero;

  useEffect(() => {
    const syncRoute = () => {
      const nextCardId = getCardRouteMemberId();
      if (nextCardId) {
        setCardMemberId(nextCardId);
        setCurrentPage('card');
        return;
      }
      setCardMemberId(null);
      if (isCommandCenterRoute()) {
        setCurrentPage('command-center');
        return;
      }
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        setCurrentPage(hash === 'divisions' ? 'home' : hash);
      } else if (window.location.pathname.replace(/\/+$/, '') === '') {
        setCurrentPage('home');
      }
    };

    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Hidden team shortcut: Ctrl+Shift+H (or Cmd+Shift+H) / Alt+Shift+H opens /team Command Center
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.shiftKey && (e.ctrlKey || e.metaKey) && key === 'h') || (e.shiftKey && e.altKey && key === 'h')) {
        e.preventDefault();
        window.history.pushState(null, '', '/team');
        setCurrentPage('command-center');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navigateTo = (page: string) => {
    setCardMemberId(null);
    setCurrentPage(page);
    if (page === 'command-center') {
      window.history.pushState(null, '', '/team');
    } else {
      const nextUrl = page === 'home' ? '/' : `/#${page}`;
      window.history.pushState(null, '', nextUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // If on Public QR ID Card (/card/:memberId or /#verify/:memberId) view
  if (currentPage === 'card' && cardMemberId) {
    return <PublicCardPage memberId={cardMemberId} onBackToHome={() => navigateTo('home')} />;
  }

  // If on SSO (/sso) view
  if (currentPage === 'sso') {
    return <SsoPage onBackToHome={() => navigateTo('home')} />;
  }

  // If on Command Center (/team) view
  if (currentPage === 'command-center') {
    if (authLoading) {
      return (
        <div className="min-h-screen bg-[#050507] text-white flex items-center justify-center">
          <div className="text-xs font-mono text-zinc-400">Verifying team session...</div>
        </div>
      );
    }
    if (!isAuthenticated) {
      wasOnLoginScreenRef.current = true;
      return (
        <>
          <LoginPage
            onSuccess={() => {
              navigateTo('command-center');
            }}
            onBackToHome={() => navigateTo('home')}
          />
          <PwaInstallBanner />
        </>
      );
    }

    const triggerGateNow = wasOnLoginScreenRef.current;
    if (triggerGateNow && !showGateTransition) {
      wasOnLoginScreenRef.current = false;
      queueMicrotask(() => setShowGateTransition(true));
    }

    return (
      <>
        <CommandCenterLayout onBackToHome={() => navigateTo('home')} />
        <PwaInstallBanner />
        {(triggerGateNow || showGateTransition) && (
          <LoginGateTransition
            onComplete={() => {
              wasOnLoginScreenRef.current = false;
              setShowGateTransition(false);
            }}
          />
        )}
      </>
    );
  }

  // Public Website View
  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col font-sans selection:bg-[#0066FF]/35 selection:text-white">
      <Navbar currentPage={currentPage} onNavigate={navigateTo} visible={isNavbarVisible} />

      <main className={`flex-1 ${currentPage !== 'home' ? 'pt-20' : ''}`}>
        {currentPage === 'home' && (
          <HomePage
            onNavigate={navigateTo}
            onHeroFinishedChange={(finished) => setHeroFinished(finished)}
            onScrollStageChange={setHomeScrollStage}
          />
        )}
        {currentPage === 'about' && <AboutPage />}
        {currentPage === 'apps' && <AppsPage />}
        {currentPage === 'team' && <TeamPage onNavigate={navigateTo} />}
        {currentPage === 'projects' && <ProjectsPage onNavigate={navigateTo} />}
        {currentPage === 'achievements' && <AchievementsPage onNavigate={navigateTo} />}
        {currentPage === 'events' && <EventsPage onNavigate={navigateTo} />}
        {currentPage === 'gallery' && <GalleryPage onNavigate={navigateTo} />}
        {currentPage === 'join' && <JoinPage onNavigate={navigateTo} />}
        {currentPage === 'be-a-part' && <BeAPartPage onNavigate={navigateTo} />}
        {currentPage === 'contact' && <ContactPage onNavigate={navigateTo} />}
      </main>

      <Footer onNavigate={navigateTo} />

      <HackLabBuddy
        scrollAssist={{
          visible: currentPage !== 'home' || homeScrollStage !== 'hero',
          message:
            currentPage === 'home'
              ? homeScrollStage === 'cta'
                ? 'Want to be a part? Fill the form!'
                : homeScrollStage === 'stats'
                  ? 'These are how we are performing'
                  : 'Yay you are here! Welcome to HackLab'
              : ({
                  about: 'Not a college club — we build & ship for real!',
                  apps: 'One HackLab account across every app. Try SETTLR!',
                  projects: 'Real builds shipped by our student squads.',
                  achievements: 'Trophies, podiums, and wins from the squad.',
                  team: 'Meet the builders behind HackLab.',
                  events: 'Upcoming sprints, hackathons, and drops.',
                  gallery: 'Moments from our builds and hackathons.',
                  'be-a-part': "Fill out the form — we'd love to build with you!",
                  join: "Fill out the form — we'd love to build with you!",
                  contact: 'Got a question or idea? Drop us a message!',
                }[currentPage] ?? 'Welcome to HackLab! Drag me around.'),
        }}
      />
      <ChristmasSnow
        active={currentPage !== 'home' || homeScrollStage !== 'hero'}
        triggerIntro={currentPage === 'home' && homeScrollStage === 'about'}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
